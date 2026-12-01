import React, { useEffect, useState } from 'react';
import {
  AlertTriangle,
  ExternalLink,
  RefreshCw,
  Wrench,
} from 'lucide-react';
import {
  UNIVERSAL_HOURS_PAGE_URL,
  detectUniversalParkKey,
  doesRangeIncludeDate,
  doesRangeOverlapTrip,
  fetchUniversalClosures,
} from '../lib/universalClosures';

export default function UniversalClosuresCard({ day }) {
  const parkKey = detectUniversalParkKey(day?.activity);
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(Boolean(parkKey));
  const [error, setError] = useState(false);

  const load = async (force = false) => {
    setLoading(true);
    setError(false);
    try {
      const result = await fetchUniversalClosures({ force });
      setData(result);
    } catch {
      setError(true);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (!parkKey) return;
    load(false);
  }, [parkKey]);

  if (!parkKey) return null;

  const closures = data?.parks?.[parkKey] || [];

  // Sort so closures affecting this day or trip appear first
  const enriched = closures
    .map((item) => {
      const affectsThisDay = doesRangeIncludeDate(item.range, day.date);
      const affectsTrip = doesRangeOverlapTrip(item.range);
      return { ...item, affectsThisDay, affectsTrip };
    })
    .sort((a, b) => {
      const score = (x) => (x.affectsThisDay ? 2 : x.affectsTrip ? 1 : 0);
      return score(b) - score(a);
    });

  const hasAnyConflict = enriched.some((c) => c.affectsThisDay || c.affectsTrip);

  return (
    <div className="bg-white rounded-2xl border border-slate-200/80 p-4 shadow-sm space-y-3">
      <div className="flex items-center justify-between gap-2">
        <div className="flex items-center gap-2 min-w-0">
          <div
            className={`w-7 h-7 rounded-lg flex items-center justify-center shrink-0 ${
              hasAnyConflict
                ? 'bg-rose-100 text-rose-600'
                : 'bg-slate-100 text-slate-600'
            }`}
          >
            {hasAnyConflict ? (
              <AlertTriangle className="w-4 h-4" />
            ) : (
              <Wrench className="w-4 h-4" />
            )}
          </div>
          <div className="min-w-0">
            <h3 className="text-sm font-bold text-slate-900 leading-tight">
              Cierres temporales (Universal)
            </h3>
            <p className="text-[11px] text-slate-400">
              En rojo los que coinciden con nuestro viaje
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={() => load(true)}
          disabled={loading}
          className="p-1.5 rounded-full text-slate-400 hover:text-slate-700 hover:bg-slate-100 transition disabled:opacity-50"
          aria-label="Actualizar cierres de Universal"
          title="Actualizar desde Universal"
        >
          <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />
        </button>
      </div>

      {loading && !data ? (
        <div className="space-y-2">
          <div className="h-12 rounded-xl bg-slate-100 animate-pulse" />
          <div className="h-12 rounded-xl bg-slate-100 animate-pulse" />
        </div>
      ) : error && !data ? (
        <p className="text-xs text-slate-500">
          No se pudieron cargar los cierres desde Universal. Probá actualizar más tarde.
        </p>
      ) : enriched.length === 0 ? (
        <p className="text-xs text-slate-500">
          No hay cierres temporales informados para este parque.
        </p>
      ) : (
        <ul className="space-y-2">
          {enriched.map((item, idx) => {
            const isRed = item.affectsThisDay || item.affectsTrip;
            return (
              <li
                key={`${item.name}-${idx}`}
                className={`rounded-xl p-3 border transition ${
                  item.affectsThisDay
                    ? 'bg-rose-50 border-rose-300 text-rose-950'
                    : item.affectsTrip
                    ? 'bg-rose-50/60 border-rose-200 text-rose-900'
                    : 'bg-slate-50 border-slate-100 text-slate-700'
                }`}
              >
                <div className="flex items-start justify-between gap-2">
                  <p
                    className={`text-sm font-bold leading-snug ${
                      isRed ? 'text-rose-700' : 'text-slate-800'
                    }`}
                  >
                    {item.name}
                  </p>
                  {item.affectsThisDay ? (
                    <span className="px-2 py-0.5 rounded-full bg-rose-600 text-white text-[10px] font-bold shrink-0">
                      Cerrado este día
                    </span>
                  ) : item.affectsTrip ? (
                    <span className="px-2 py-0.5 rounded-full bg-rose-100 text-rose-700 border border-rose-200 text-[10px] font-bold shrink-0">
                      Fechas del viaje
                    </span>
                  ) : null}
                </div>
                {item.dateText && (
                  <p
                    className={`text-xs mt-1 ${
                      isRed ? 'text-rose-600 font-medium' : 'text-slate-500'
                    }`}
                  >
                    {item.dateText}
                  </p>
                )}
              </li>
            );
          })}
        </ul>
      )}

      <a
        href={UNIVERSAL_HOURS_PAGE_URL}
        target="_blank"
        rel="noopener noreferrer"
        className="w-full py-2 px-3 rounded-xl bg-slate-50 hover:bg-slate-100 border border-slate-200/70 text-slate-600 text-xs font-semibold inline-flex items-center justify-center gap-1.5 transition"
      >
        <span>Ver horarios y cierres en Universal</span>
        <ExternalLink className="w-3.5 h-3.5" />
      </a>
    </div>
  );
}
