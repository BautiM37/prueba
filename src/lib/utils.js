export function formatCurrency(amount) {
  const num = Number(amount);
  if (!Number.isFinite(num)) return '$0.00';
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(num);
}

export function generateId(prefix = 'item') {
  const rand = Math.random().toString(36).slice(2, 8);
  return `${prefix}_${Date.now().toString(36)}_${rand}`;
}

const WEEKDAYS_SHORT = ['Dom', 'Lun', 'Mar', 'Mié', 'Jue', 'Vie', 'Sáb'];
const WEEKDAYS_FULL = [
  'Domingo',
  'Lunes',
  'Martes',
  'Miércoles',
  'Jueves',
  'Viernes',
  'Sábado',
];
const MONTHS_SHORT = [
  'Ene',
  'Feb',
  'Mar',
  'Abr',
  'May',
  'Jun',
  'Jul',
  'Ago',
  'Sep',
  'Oct',
  'Nov',
  'Dic',
];
const MONTHS_FULL = [
  'Enero',
  'Febrero',
  'Marzo',
  'Abril',
  'Mayo',
  'Junio',
  'Julio',
  'Agosto',
  'Septiembre',
  'Octubre',
  'Noviembre',
  'Diciembre',
];

export function parseTripDate(dateStr) {
  if (!dateStr) return null;
  const [year, month, day] = dateStr.split('-').map(Number);
  if (!year || !month || !day) return null;
  const date = new Date(year, month - 1, day);
  return {
    year,
    month,
    day,
    dayStr: String(day),
    weekdayShort: WEEKDAYS_SHORT[date.getDay()],
    weekdayFull: WEEKDAYS_FULL[date.getDay()],
    monthShort: MONTHS_SHORT[month - 1],
    monthFull: MONTHS_FULL[month - 1],
    shortLabel: `${day} ${MONTHS_SHORT[month - 1]}`,
    fullLabel: `${WEEKDAYS_FULL[date.getDay()]} ${day} de ${MONTHS_FULL[month - 1]}`,
  };
}

export function formatDateSlotTag(dateStr, mealSlot) {
  const parsed = parseTripDate(dateStr);
  if (!parsed) return null;
  const slotLabel =
    mealSlot === 'mediodia'
      ? 'mediodía'
      : mealSlot === 'noche'
      ? 'noche'
      : mealSlot || '';
  return slotLabel ? `${parsed.dayStr} - ${slotLabel}` : parsed.dayStr;
}

export function emptyNutrition() {
  return {
    servingSize: '',
    calories: '',
    protein: '',
    carbs: '',
    fat: '',
    fiber: '',
    sodium: '',
    notes: '',
  };
}

function toNum(val) {
  if (val === '' || val === null || val === undefined) return 0;
  const n = Number(val);
  return Number.isFinite(n) ? n : 0;
}

function round1(n) {
  return Math.round(n * 10) / 10;
}

export function calculateMealStats(meal, products) {
  const ingredients = Array.isArray(meal?.ingredients) ? meal.ingredients : [];
  const validLinks = ingredients
    .map((ing) => {
      const product = products.find((p) => p.id === ing.productId);
      const servings = toNum(ing.servings) || 0;
      return product && servings > 0 ? { product, servings } : null;
    })
    .filter(Boolean);

  if (validLinks.length > 0) {
    let totalPrice = 0;
    let calories = 0;
    let protein = 0;
    let carbs = 0;
    let fat = 0;
    let fiber = 0;
    let sodium = 0;
    let hasCalories = false;
    let hasProtein = false;
    let hasCarbs = false;
    let hasFat = false;
    let hasFiber = false;
    let hasSodium = false;

    for (const { product, servings } of validLinks) {
      totalPrice += toNum(product.price) * servings;
      const nut = product.nutrition || {};
      if (nut.calories !== '' && nut.calories !== undefined) {
        calories += toNum(nut.calories) * servings;
        hasCalories = true;
      }
      if (nut.protein !== '' && nut.protein !== undefined) {
        protein += toNum(nut.protein) * servings;
        hasProtein = true;
      }
      if (nut.carbs !== '' && nut.carbs !== undefined) {
        carbs += toNum(nut.carbs) * servings;
        hasCarbs = true;
      }
      if (nut.fat !== '' && nut.fat !== undefined) {
        fat += toNum(nut.fat) * servings;
        hasFat = true;
      }
      if (nut.fiber !== '' && nut.fiber !== undefined) {
        fiber += toNum(nut.fiber) * servings;
        hasFiber = true;
      }
      if (nut.sodium !== '' && nut.sodium !== undefined) {
        sodium += toNum(nut.sodium) * servings;
        hasSodium = true;
      }
    }

    return {
      price: Math.round(totalPrice * 100) / 100,
      isCalculated: true,
      linkedItems: validLinks,
      nutrition: {
        servingSize: meal?.manualNutrition?.servingSize || 'Por porción calculada',
        calories: hasCalories ? Math.round(calories) : '',
        protein: hasProtein ? round1(protein) : '',
        carbs: hasCarbs ? round1(carbs) : '',
        fat: hasFat ? round1(fat) : '',
        fiber: hasFiber ? round1(fiber) : '',
        sodium: hasSodium ? Math.round(sodium) : '',
        notes: meal?.manualNutrition?.notes || '',
      },
    };
  }

  return {
    price: toNum(meal?.manualPrice),
    isCalculated: false,
    linkedItems: [],
    nutrition: {
      ...emptyNutrition(),
      ...(meal?.manualNutrition || {}),
    },
  };
}

export function compressImageFile(file, maxWidth = 720, quality = 0.72) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = () => reject(new Error('No se pudo leer la imagen'));
    reader.onload = (event) => {
      const img = new Image();
      img.onerror = () => reject(new Error('Imagen no válida'));
      img.onload = () => {
        const scale = Math.min(1, maxWidth / img.width);
        const width = Math.round(img.width * scale);
        const height = Math.round(img.height * scale);
        const canvas = document.createElement('canvas');
        canvas.width = width;
        canvas.height = height;
        const ctx = canvas.getContext('2d');
        ctx.drawImage(img, 0, 0, width, height);
        resolve(canvas.toDataURL('image/jpeg', quality));
      };
      img.src = event.target.result;
    };
    reader.readAsDataURL(file);
  });
}
