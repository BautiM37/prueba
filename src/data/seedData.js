export const INITIAL_DAYS = [
  {
    date: '2027-01-29',
    activity: 'Llegada a Orlando & Supermercado',
    openingHours: 'Check-in 15:00',
    image:
      'https://images.unsplash.com/photo-1575089776834-8be34696ffb9?auto=format&fit=crop&w=900&q=80',
  },
  {
    date: '2027-01-30',
    activity: 'Magic Kingdom',
    openingHours: '09:00 - 22:00',
    image:
      'https://images.unsplash.com/photo-1597466599360-3b9775841aec?auto=format&fit=crop&w=900&q=80',
  },
  {
    date: '2027-01-31',
    activity: 'Universal Studios Florida',
    openingHours: '09:00 - 21:00',
    image:
      'https://images.unsplash.com/photo-1618944847828-82e943c3bdb7?auto=format&fit=crop&w=900&q=80',
  },
  {
    date: '2027-02-01',
    activity: 'Islands of Adventure',
    openingHours: '09:00 - 21:00',
    image:
      'https://images.unsplash.com/photo-1513889961551-628c1e5e2ee9?auto=format&fit=crop&w=900&q=80',
  },
  {
    date: '2027-02-02',
    activity: 'EPCOT',
    openingHours: '09:00 - 21:00',
    image:
      'https://images.unsplash.com/photo-1505832018823-50331d70d237?auto=format&fit=crop&w=900&q=80',
  },
  {
    date: '2027-02-03',
    activity: 'Día de Descanso & Outlets',
    openingHours: '10:00 - 21:00',
    image:
      'https://images.unsplash.com/photo-1555529669-e69e7aa0ba9a?auto=format&fit=crop&w=900&q=80',
  },
  {
    date: '2027-02-04',
    activity: 'Disney’s Hollywood Studios',
    openingHours: '09:00 - 21:00',
    image:
      'https://images.unsplash.com/photo-1608889175123-8ee362201f81?auto=format&fit=crop&w=900&q=80',
  },
  {
    date: '2027-02-05',
    activity: 'Universal Epic Universe',
    openingHours: '09:00 - 22:00',
    image:
      'https://images.unsplash.com/photo-1513889961551-628c1e5e2ee9?auto=format&fit=crop&w=900&q=80',
  },
  {
    date: '2027-02-06',
    activity: 'Disney’s Animal Kingdom',
    openingHours: '08:00 - 19:00',
    image:
      'https://images.unsplash.com/photo-1534274988757-a28bf1a57c17?auto=format&fit=crop&w=900&q=80',
  },
  {
    date: '2027-02-07',
    activity: 'Disney Springs & Pileta',
    openingHours: '10:00 - 23:00',
    image:
      'https://images.unsplash.com/photo-1565958011703-44f9829ba187?auto=format&fit=crop&w=900&q=80',
  },
  {
    date: '2027-02-08',
    activity: 'Universal Park-to-Park',
    openingHours: '09:00 - 21:00',
    image:
      'https://images.unsplash.com/photo-1618944847828-82e943c3bdb7?auto=format&fit=crop&w=900&q=80',
  },
  {
    date: '2027-02-09',
    activity: 'Magic Kingdom (Último día)',
    openingHours: '09:00 - 22:00',
    image:
      'https://images.unsplash.com/photo-1597466599360-3b9775841aec?auto=format&fit=crop&w=900&q=80',
  },
  {
    date: '2027-02-10',
    activity: 'Vuelo de Regreso',
    openingHours: 'Check-out 11:00',
    image:
      'https://images.unsplash.com/photo-1436491865332-7a61a109cc05?auto=format&fit=crop&w=900&q=80',
  },
];

export const INITIAL_PRODUCTS = [
  {
    id: 'prod_chicken',
    name: 'Pechuga de Pollo Grillada',
    price: 7.48,
    quantity: 2,
    image:
      'https://images.unsplash.com/photo-1604908176997-125f25cc6f3d?auto=format&fit=crop&w=500&q=80',
    nutrition: {
      servingSize: '100g',
      calories: 165,
      protein: 31,
      carbs: 0,
      fat: 3.6,
      fiber: 0,
      sodium: 74,
      notes: 'Pack refrigerado de Walmart.',
    },
  },
  {
    id: 'prod_tortillas',
    name: 'Tortillas Integrales (x8)',
    price: 3.98,
    quantity: 2,
    image:
      'https://images.unsplash.com/photo-1565299585323-38d6b0865b47?auto=format&fit=crop&w=500&q=80',
    nutrition: {
      servingSize: '1 tortilla (45g)',
      calories: 110,
      protein: 4,
      carbs: 19,
      fat: 2.5,
      fiber: 5,
      sodium: 290,
      notes: 'Ideales para wraps rápidos a la noche.',
    },
  },
  {
    id: 'prod_yogurt',
    name: 'Yogur Griego Natural',
    price: 5.24,
    quantity: 1,
    image:
      'https://images.unsplash.com/photo-1488477181946-6428a0291777?auto=format&fit=crop&w=500&q=80',
    nutrition: {
      servingSize: '170g',
      calories: 100,
      protein: 18,
      carbs: 6,
      fat: 0,
      fiber: 0,
      sodium: 65,
      notes: 'Sin azúcar agregada.',
    },
  },
  {
    id: 'prod_water',
    name: 'Pack Agua Mineral (x24)',
    price: 5.36,
    quantity: 2,
    image:
      'https://images.unsplash.com/photo-1548839140-29a749e1cf4d?auto=format&fit=crop&w=500&q=80',
    nutrition: {
      servingSize: '500ml',
      calories: 0,
      protein: 0,
      carbs: 0,
      fat: 0,
      fiber: 0,
      sodium: 0,
      notes: 'Para llevar en la mochila a los parques.',
    },
  },
];

export const INITIAL_MEALS = [
  {
    id: 'meal_wraps_pollo',
    title: 'Wraps de Pollo Grillado',
    category: 'casa',
    image:
      'https://images.unsplash.com/photo-1626700051175-6818013e1d4f?auto=format&fit=crop&w=600&q=80',
    assignedDate: '2027-01-30',
    mealSlot: 'noche',
    ingredients: [
      { productId: 'prod_chicken', servings: 0.5 },
      { productId: 'prod_tortillas', servings: 0.5 },
    ],
    manualPrice: 0,
    manualNutrition: {
      servingSize: '2 wraps',
      calories: '',
      protein: '',
      carbs: '',
      fat: '',
      fiber: '',
      sodium: '',
      notes: 'Cena rápida al volver de Magic Kingdom.',
    },
  },
  {
    id: 'meal_mk_burger',
    title: 'Cosmic Ray’s Angus Burger',
    category: 'parque',
    image:
      'https://images.unsplash.com/photo-1568901346375-23c9450c58cd?auto=format&fit=crop&w=600&q=80',
    assignedDate: '2027-01-30',
    mealSlot: 'mediodia',
    ingredients: [],
    manualPrice: 14.99,
    manualNutrition: {
      servingSize: '1 combo',
      calories: 820,
      protein: 38,
      carbs: 68,
      fat: 42,
      fiber: 4,
      sodium: 1350,
      notes: 'Tomorrowland, pedir por Mobile Order.',
    },
  },
  {
    id: 'meal_butterbeer_lunch',
    title: 'Fish & Chips en Leaky Cauldron',
    category: 'parque',
    image:
      'https://images.unsplash.com/photo-1579208030886-b937da0925dc?auto=format&fit=crop&w=600&q=80',
    assignedDate: '2027-01-31',
    mealSlot: 'mediodia',
    ingredients: [],
    manualPrice: 18.99,
    manualNutrition: {
      servingSize: '1 plato',
      calories: 910,
      protein: 34,
      carbs: 84,
      fat: 46,
      fiber: 5,
      sodium: 1180,
      notes: 'Diagon Alley, Universal Studios.',
    },
  },
];
