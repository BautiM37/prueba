import React, { createContext, useContext, useEffect, useRef, useState } from 'react';
import {
  collection,
  deleteDoc,
  doc,
  getDocs,
  onSnapshot,
  setDoc,
  writeBatch,
} from 'firebase/firestore';
import { db, isFirebaseConfigured } from '../lib/firebase';
import { INITIAL_DAYS, INITIAL_MEALS, INITIAL_PRODUCTS } from '../data/seedData';
import { generateId } from '../lib/utils';
import { fetchUniversalClosures } from '../lib/universalClosures';

const STORAGE_KEYS = {
  products: 'orlando2027_products',
  meals: 'orlando2027_meals',
  days: 'orlando2027_days',
};

const TripContext = createContext(null);

function loadLocal(key, fallback) {
  try {
    const raw = localStorage.getItem(key);
    if (!raw) return fallback;
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : fallback;
  } catch {
    return fallback;
  }
}

function saveLocal(key, value) {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // Ignore storage quota errors gracefully
  }
}

export function TripProvider({ children }) {
  const [products, setProducts] = useState(() =>
    isFirebaseConfigured ? [] : loadLocal(STORAGE_KEYS.products, INITIAL_PRODUCTS)
  );
  const [meals, setMeals] = useState(() =>
    isFirebaseConfigured ? [] : loadLocal(STORAGE_KEYS.meals, INITIAL_MEALS)
  );
  const [days, setDays] = useState(() =>
    isFirebaseConfigured ? INITIAL_DAYS : loadLocal(STORAGE_KEYS.days, INITIAL_DAYS)
  );
  const [loading, setLoading] = useState(isFirebaseConfigured);
  const seededRef = useRef(false);

  // Fetch Universal Orlando closures once per app open
  useEffect(() => {
    fetchUniversalClosures().catch(() => {});
  }, []);

  useEffect(() => {
    if (!isFirebaseConfigured || !db) return;

    let active = true;

    async function ensureSeeded() {
      if (seededRef.current) return;
      seededRef.current = true;
      try {
        const [daysSnap, productsSnap, mealsSnap] = await Promise.all([
          getDocs(collection(db, 'days')),
          getDocs(collection(db, 'products')),
          getDocs(collection(db, 'meals')),
        ]);

        if (daysSnap.empty && productsSnap.empty && mealsSnap.empty) {
          const batch = writeBatch(db);
          INITIAL_DAYS.forEach((day) => {
            batch.set(doc(db, 'days', day.date), day);
          });
          INITIAL_PRODUCTS.forEach((product) => {
            batch.set(doc(db, 'products', product.id), product);
          });
          INITIAL_MEALS.forEach((meal) => {
            batch.set(doc(db, 'meals', meal.id), meal);
          });
          await batch.commit();
        }
      } catch (err) {
        console.error('Error seeding Firestore:', err);
      }
    }

    ensureSeeded();

    let loadedCount = 0;
    const markLoaded = () => {
      loadedCount += 1;
      if (active && loadedCount >= 3) setLoading(false);
    };

    const unsubProducts = onSnapshot(collection(db, 'products'), (snap) => {
      if (!active) return;
      const list = snap.docs
        .map((d) => ({ id: d.id, ...d.data() }))
        .sort((a, b) => (a.createdAt || 0) - (b.createdAt || 0));
      setProducts(list);
      markLoaded();
    });

    const unsubMeals = onSnapshot(collection(db, 'meals'), (snap) => {
      if (!active) return;
      const list = snap.docs
        .map((d) => ({ id: d.id, ...d.data() }))
        .sort((a, b) => (a.createdAt || 0) - (b.createdAt || 0));
      setMeals(list);
      markLoaded();
    });

    const unsubDays = onSnapshot(collection(db, 'days'), (snap) => {
      if (!active) return;
      const map = new Map(snap.docs.map((d) => [d.id, { date: d.id, ...d.data() }]));
      const merged = INITIAL_DAYS.map((baseDay) => ({
        ...baseDay,
        ...(map.get(baseDay.date) || {}),
      }));
      setDays(merged);
      markLoaded();
    });

    return () => {
      active = false;
      unsubProducts();
      unsubMeals();
      unsubDays();
    };
  }, []);

  // Persist locally when in localStorage fallback mode
  useEffect(() => {
    if (!isFirebaseConfigured) saveLocal(STORAGE_KEYS.products, products);
  }, [products]);

  useEffect(() => {
    if (!isFirebaseConfigured) saveLocal(STORAGE_KEYS.meals, meals);
  }, [meals]);

  useEffect(() => {
    if (!isFirebaseConfigured) saveLocal(STORAGE_KEYS.days, days);
  }, [days]);

  const addProduct = async (productData) => {
    const newProduct = {
      id: generateId('prod'),
      createdAt: Date.now(),
      quantity: 1,
      image: '',
      nutrition: {},
      ...productData,
      price: Number(productData.price) || 0,
    };

    if (isFirebaseConfigured && db) {
      await setDoc(doc(db, 'products', newProduct.id), newProduct);
    } else {
      setProducts((prev) => [...prev, newProduct]);
    }
    return newProduct;
  };

  const updateProduct = async (id, updates) => {
    const existing = products.find((p) => p.id === id);
    if (!existing) return;
    const updated = {
      ...existing,
      ...updates,
      id,
      price: Number(updates.price ?? existing.price) || 0,
      quantity: Math.max(1, Number(updates.quantity ?? existing.quantity) || 1),
    };

    if (isFirebaseConfigured && db) {
      await setDoc(doc(db, 'products', id), updated, { merge: true });
    } else {
      setProducts((prev) => prev.map((p) => (p.id === id ? updated : p)));
    }
  };

  const deleteProduct = async (id) => {
    if (isFirebaseConfigured && db) {
      await deleteDoc(doc(db, 'products', id));
    } else {
      setProducts((prev) => prev.filter((p) => p.id !== id));
    }
  };

  const addMeal = async (mealData) => {
    const newMeal = {
      id: generateId('meal'),
      createdAt: Date.now(),
      category: 'parque',
      image: '',
      assignedDate: '',
      mealSlot: '',
      ingredients: [],
      manualPrice: 0,
      manualNutrition: {},
      ...mealData,
    };

    if (isFirebaseConfigured && db) {
      await setDoc(doc(db, 'meals', newMeal.id), newMeal);
    } else {
      setMeals((prev) => [...prev, newMeal]);
    }
    return newMeal;
  };

  const updateMeal = async (id, updates) => {
    const existing = meals.find((m) => m.id === id);
    if (!existing) return;
    const updated = {
      ...existing,
      ...updates,
      id,
    };

    if (isFirebaseConfigured && db) {
      await setDoc(doc(db, 'meals', id), updated, { merge: true });
    } else {
      setMeals((prev) => prev.map((m) => (m.id === id ? updated : m)));
    }
  };

  const deleteMeal = async (id) => {
    if (isFirebaseConfigured && db) {
      await deleteDoc(doc(db, 'meals', id));
    } else {
      setMeals((prev) => prev.filter((m) => m.id !== id));
    }
  };

  const updateDay = async (date, updates) => {
    const existing = days.find((d) => d.date === date) || { date };
    const updated = { ...existing, ...updates, date };

    if (isFirebaseConfigured && db) {
      await setDoc(doc(db, 'days', date), updated, { merge: true });
    } else {
      setDays((prev) => prev.map((d) => (d.date === date ? updated : d)));
    }
  };

  return (
    <TripContext.Provider
      value={{
        products,
        meals,
        days,
        loading,
        syncMode: isFirebaseConfigured ? 'cloud' : 'local',
        addProduct,
        updateProduct,
        deleteProduct,
        addMeal,
        updateMeal,
        deleteMeal,
        updateDay,
      }}
    >
      {children}
    </TripContext.Provider>
  );
}

export function useTrip() {
  const ctx = useContext(TripContext);
  if (!ctx) throw new Error('useTrip must be used within TripProvider');
  return ctx;
}
