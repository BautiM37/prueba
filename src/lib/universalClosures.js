const UNIVERSAL_CONTENT_URL =
  'https://www.universalorlando.com/contentdata/uor/es/us/plan-your-visit/hours-information/park-hours/index.html';

export const UNIVERSAL_HOURS_PAGE_URL =
  'https://www.universalorlando.com/web/es/us/plan-your-visit/hours-information/park-hours';

export const TRIP_START = '2027-01-29';
export const TRIP_END = '2027-02-10';

const STORAGE_CACHE_KEY = 'orlando2027_universal_closures_v1';

// In-memory cache so we fetch at most once per app open
let memoryCache = null;
let inflightPromise = null;

const SPANISH_MONTHS = {
  enero: 1,
  febrero: 2,
  marzo: 3,
  abril: 4,
  mayo: 5,
  junio: 6,
  julio: 7,
  agosto: 8,
  septiembre: 9,
  setiembre: 9,
  octubre: 10,
  noviembre: 11,
  diciembre: 12,
};

function toIsoDate(year, month, day) {
  const y = String(year).padStart(4, '0');
  const m = String(month).padStart(2, '0');
  const d = String(day).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export function detectUniversalParkKey(activity = '') {
  const text = activity.toLowerCase();
  if (text.includes('epic')) return 'epic';
  if (text.includes('island')) return 'ioa';
  if (text.includes('universal studios') || text.includes('usf')) return 'usf';
  if (text.includes('volcano')) return 'volcano';
  return null;
}

function headingToParkKey(heading = '') {
  const text = heading.toLowerCase();
  if (text.includes('epic')) return 'epic';
  if (text.includes('islands of adventure')) return 'ioa';
  if (text.includes('studios')) return 'usf';
  if (text.includes('volcano')) return 'volcano';
  return null;
}

function seasonEndIso(season, year) {
  const s = season.toLowerCase();
  if (s === 'primavera') return toIsoDate(year, 6, 20);
  if (s === 'verano') return toIsoDate(year, 9, 22);
  if (s === 'otoño' || s === 'otono') return toIsoDate(year, 12, 20);
  if (s === 'invierno') return toIsoDate(year, 12, 31);
  return null;
}

/**
 * Parses Spanish date range strings used on Universal Orlando's park-hours page.
 * Returns { start: 'YYYY-MM-DD' | null, end: 'YYYY-MM-DD' | null, openEnded: boolean }
 */
export function parseSpanishDateRange(dateText = '') {
  const clean = dateText
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .trim();

  // 1. "Del 11 al 15 de diciembre de 2026"
  let m = clean.match(
    /del?\s+(\d{1,2})\s+al\s+(\d{1,2})\s+de\s+([a-z]+)\s+de\s+(\d{4})/
  );
  if (m) {
    const [, d1, d2, mon, yr] = m;
    const monthNum = SPANISH_MONTHS[mon];
    if (monthNum) {
      return {
        start: toIsoDate(yr, monthNum, d1),
        end: toIsoDate(yr, monthNum, d2),
        openEnded: false,
      };
    }
  }

  // 2. "Del 20 de diciembre de 2026 al 5 de enero de 2027"
  m = clean.match(
    /del?\s+(\d{1,2})\s+de\s+([a-z]+)\s+de\s+(\d{4})\s+al\s+(\d{1,2})\s+de\s+([a-z]+)\s+de\s+(\d{4})/
  );
  if (m) {
    const [, d1, mon1, y1, d2, mon2, y2] = m;
    const m1 = SPANISH_MONTHS[mon1];
    const m2 = SPANISH_MONTHS[mon2];
    if (m1 && m2) {
      return {
        start: toIsoDate(y1, m1, d1),
        end: toIsoDate(y2, m2, d2),
        openEnded: false,
      };
    }
  }

  // 3. "Del 25 de enero al 4 de febrero de 2027"
  m = clean.match(
    /del?\s+(\d{1,2})\s+de\s+([a-z]+)\s+al\s+(\d{1,2})\s+de\s+([a-z]+)\s+de\s+(\d{4})/
  );
  if (m) {
    const [, d1, mon1, d2, mon2, y2] = m;
    const m1 = SPANISH_MONTHS[mon1];
    const m2 = SPANISH_MONTHS[mon2];
    if (m1 && m2) {
      const y1 = m1 > m2 ? Number(y2) - 1 : Number(y2);
      return {
        start: toIsoDate(y1, m1, d1),
        end: toIsoDate(y2, m2, d2),
        openEnded: false,
      };
    }
  }

  // 4. "Del 12 de enero de 2026 al invierno de 2026"
  m = clean.match(
    /del?\s+(\d{1,2})\s+de\s+([a-z]+)\s+de\s+(\d{4})\s+al?\s+(invierno|primavera|verano|otono)\s+de\s+(\d{4})/
  );
  if (m) {
    const [, d1, mon1, y1, season, y2] = m;
    const m1 = SPANISH_MONTHS[mon1];
    if (m1) {
      return {
        start: toIsoDate(y1, m1, d1),
        end: seasonEndIso(season, y2),
        openEnded: false,
      };
    }
  }

  // 5. "A partir del 3 de octubre de 2026"
  m = clean.match(
    /(?:a partir del?|desde el?)\s+(\d{1,2})\s+de\s+([a-z]+)\s+de\s+(\d{4})/
  );
  if (m) {
    const [, d1, mon1, y1] = m;
    const m1 = SPANISH_MONTHS[mon1];
    if (m1) {
      return {
        start: toIsoDate(y1, m1, d1),
        end: null,
        openEnded: true,
      };
    }
  }

  // 6. Single date: "5 de febrero de 2027"
  m = clean.match(/(\d{1,2})\s+de\s+([a-z]+)\s+de\s+(\d{4})/);
  if (m) {
    const [, d1, mon1, y1] = m;
    const m1 = SPANISH_MONTHS[mon1];
    if (m1) {
      const iso = toIsoDate(y1, m1, d1);
      return { start: iso, end: iso, openEnded: false };
    }
  }

  return { start: null, end: null, openEnded: false };
}

export function doesRangeIncludeDate(range, isoDate) {
  if (!range?.start || !isoDate) return false;
  if (range.openEnded || !range.end) {
    return isoDate >= range.start;
  }
  return isoDate >= range.start && isoDate <= range.end;
}

export function doesRangeOverlapTrip(
  range,
  tripStart = TRIP_START,
  tripEnd = TRIP_END
) {
  if (!range?.start) return false;
  if (range.openEnded || !range.end) {
    return range.start <= tripEnd;
  }
  return range.start <= tripEnd && range.end >= tripStart;
}

function parseClosuresHtml(htmlString) {
  const parser = new DOMParser();
  const doc = parser.parseFromString(`<div>${htmlString}</div>`, 'text/html');
  const root = doc.body.firstElementChild;
  if (!root) return {};

  const parks = { epic: [], ioa: [], usf: [], volcano: [] };
  let currentParkKey = null;

  for (const node of Array.from(root.childNodes)) {
    if (node.nodeType === Node.ELEMENT_NODE) {
      const tag = node.tagName.toLowerCase();
      if (tag === 'strong' || tag === 'b' || tag === 'h3') {
        const key = headingToParkKey(node.textContent || '');
        if (key) currentParkKey = key;
      } else if (tag === 'ul' && currentParkKey) {
        const items = Array.from(node.querySelectorAll('li'));
        for (const li of items) {
          const fullText = (li.textContent || '').trim();
          if (!fullText) continue;
          const colonIdx = fullText.indexOf(':');
          const name =
            colonIdx > -1 ? fullText.slice(0, colonIdx).trim() : fullText;
          const dateText =
            colonIdx > -1 ? fullText.slice(colonIdx + 1).trim() : '';
          const range = parseSpanishDateRange(dateText);
          parks[currentParkKey].push({
            name,
            dateText,
            range,
          });
        }
      }
    }
  }

  return parks;
}

export async function fetchUniversalClosures({ force = false } = {}) {
  if (memoryCache && !force) {
    return memoryCache;
  }
  if (inflightPromise && !force) {
    return inflightPromise;
  }

  inflightPromise = (async () => {
    try {
      const res = await fetch(UNIVERSAL_CONTENT_URL, { cache: 'no-store' });
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const json = await res.json();

      const comp = (json.ComponentPresentations || []).find((cp) => {
        const title = cp?.Component?.Title || '';
        const heading = cp?.Component?.Fields?.heading?.Values?.[0] || '';
        return (
          title.includes('Temporary Attraction Closures') ||
          heading.toLowerCase().includes('cierres temporales')
        );
      });

      const html = comp?.Component?.Fields?.shortDescription?.Values?.[0] || '';
      const parks = parseClosuresHtml(html);

      const payload = {
        parks,
        fetchedAt: Date.now(),
        source: 'live',
      };

      memoryCache = payload;
      try {
        localStorage.setItem(STORAGE_CACHE_KEY, JSON.stringify(payload));
      } catch {
        // Ignore storage errors
      }
      return payload;
    } catch (err) {
      // Fall back to last cached snapshot for offline park usage
      try {
        const raw = localStorage.getItem(STORAGE_CACHE_KEY);
        if (raw) {
          const cached = JSON.parse(raw);
          memoryCache = { ...cached, source: 'cache' };
          return memoryCache;
        }
      } catch {
        // Ignore parse errors
      }
      throw err;
    } finally {
      inflightPromise = null;
    }
  })();

  return inflightPromise;
}
