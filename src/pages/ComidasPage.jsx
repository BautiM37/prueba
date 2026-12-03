import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ChevronRight,
  Pencil,
  Plus,
  Trash2,
  Check,
  Utensils,
} from 'lucide-react';
import { useTrip } from '../context/TripContext';
import {
  calculateMealStats,
  emptyNutrition,
  formatCurrency,
  formatDateSlotTag,
} from '../lib/utils';
import PageHeader from '../components/PageHeader';
import ModalSheet from '../components/ModalSheet';
import MealFormFields from '../components/MealFormFields';
import MealImageCollage, {
  getMealIngredientImages,
} from '../components/MealImageCollage';

function createEmptyMeal(category) {
  return {
    title: '',
    category,
    image: '',
    assignedDate: '',
    mealSlot: '',
    ingredients: [],
    manualPrice: '',
    manualNutrition: emptyNutrition(),
  };
}

export default function ComidasPage() {
  const { meals, products, days, addMeal, deleteMeal, loading } = useTrip();
  const [category, setCategory] = useState('parque');
  const [editMode, setEditMode] = useState(false);
  const [showAdd, setShowAdd] = useState(false);
  const [form, setForm] = useState(() => createEmptyMeal('parque'));
  const [saving, setSaving] = useState(false);

  const filteredMeals = meals.filter(
    (m) => (m.category || 'parque') === category
  );

  const handleOpenAdd = () => {
    setForm(createEmptyMeal(category));
    setShowAdd(true);
  };

  const handleAddSubmit = async (e) => {
    e.preventDefault();
    if (!form.title.trim()) return;
    setSaving(true);
    try {
      await addMeal({
        ...form,
        title: form.title.trim(),
        image: form.image.trim(),
        manualPrice: Number(form.manualPrice) || 0,
      });
      setShowAdd(false);
    } finally {
      setSaving(false);
    }
  };

  return (
    <div>
      <PageHeader
        title="Comidas"
        subtitle="Planificación de comidas"
        rightActions={
          <>
            <button
              type="button"
              onClick={handleOpenAdd}
              className="p-2 rounded-full bg-brand-600 text-white hover:bg-brand-700 active:scale-95 transition shadow-sm"
              aria-label="Agregar comida"
            >
              <Plus className="w-5 h-5" />
            </button>
            <button
              type="button"
              onClick={() => setEditMode((v) => !v)}
              className={`p-2 rounded-full transition active:scale-95 ${
                editMode
                  ? 'bg-slate-900 text-white'
                  : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
              }`}
              aria-label={editMode ? 'Terminar edición' : 'Editar lista'}
            >
              {editMode ? (
                <Check className="w-5 h-5" />
              ) : (
                <Pencil className="w-4 h-4" />
              )}
            </button>
          </>
        }
      />

      <div className="px-4 py-4 space-y-4">
        {/* Top segmented toggle: parque / casa */}
        <div className="grid grid-cols-2 p-1 rounded-2xl bg-slate-200/80">
          {[
            { value: 'parque', label: 'Parque' },
            { value: 'casa', label: 'Casa' },
          ].map((opt) => (
            <button
              key={opt.value}
              type="button"
              onClick={() => setCategory(opt.value)}
              className={`py-2.5 rounded-xl text-sm font-bold transition ${
                category === opt.value
                  ? 'bg-white text-slate-900 shadow-sm'
                  : 'text-slate-500 hover:text-slate-700'
              }`}
            >
              {opt.label}
            </button>
          ))}
        </div>

        {/* Meals list */}
        {loading ? (
          <div className="space-y-3">
            {[1, 2, 3].map((n) => (
              <div
                key={n}
                className="h-18 rounded-2xl bg-slate-200/70 animate-pulse"
              />
            ))}
          </div>
        ) : filteredMeals.length === 0 ? (
          <div className="bg-white rounded-3xl border border-slate-200/80 px-6 py-12 text-center shadow-sm">
            <Utensils className="w-10 h-10 text-slate-300 mx-auto mb-2" />
            <p className="text-sm font-medium text-slate-500">
              No hay comidas cargadas para {category}.
            </p>
            <p className="text-xs text-slate-400 mt-1">
              Tocá el botón + arriba para agregar una comida.
            </p>
          </div>
        ) : (
          <div className="bg-white rounded-3xl border border-slate-200/80 shadow-sm overflow-hidden">
            <ul className="divide-y divide-slate-100">
              {filteredMeals.map((meal) => {
                const stats = calculateMealStats(meal, products);
                const dateTag = formatDateSlotTag(meal.assignedDate, meal.mealSlot);
                const linkedDay = days.find((d) => d.date === meal.assignedDate);

                return (
                  <li
                    key={meal.id}
                    className="flex items-center gap-3 px-4 py-3 hover:bg-slate-50/80 transition"
                  >
                    {editMode && (
                      <button
                        type="button"
                        onClick={() => deleteMeal(meal.id)}
                        className="p-2 rounded-xl bg-rose-50 text-rose-600 hover:bg-rose-100 active:scale-95 transition shrink-0"
                        aria-label={`Eliminar ${meal.title}`}
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    )}

                    <Link
                      to={`/comidas/${meal.id}`}
                      className="flex-1 flex items-center gap-3 min-w-0"
                    >
                      <MealImageCollage
                        images={
                          getMealIngredientImages(meal, products).length > 0
                            ? getMealIngredientImages(meal, products)
                            : meal.image
                            ? [meal.image]
                            : []
                        }
                        alt={meal.title}
                        size="sm"
                        className="shrink-0"
                      />

                      <div className="flex-1 min-w-0">
                        <p className="text-sm font-semibold text-slate-900 truncate">
                          {meal.title}
                        </p>
                        <div className="flex flex-wrap items-center gap-1.5 mt-1">
                          {dateTag && (
                            <span className="text-[11px] font-semibold px-2 py-0.5 rounded-full bg-brand-50 text-brand-700">
                              {dateTag}
                            </span>
                          )}
                          {linkedDay?.activity && (
                            <span className="text-[11px] font-medium px-2 py-0.5 rounded-full bg-slate-100 text-slate-600 truncate max-w-[140px]">
                              {linkedDay.activity}
                            </span>
                          )}
                          {stats.price > 0 && (
                            <span className="text-[11px] font-mono font-semibold text-slate-500">
                              {formatCurrency(stats.price)}
                            </span>
                          )}
                        </div>
                      </div>

                      <ChevronRight className="w-5 h-5 text-slate-400 shrink-0" />
                    </Link>
                  </li>
                );
              })}
            </ul>
          </div>
        )}
      </div>

      {/* Add Meal Modal */}
      <ModalSheet
        open={showAdd}
        onClose={() => setShowAdd(false)}
        title="Nueva comida"
      >
        <form onSubmit={handleAddSubmit} className="space-y-4">
          <MealFormFields form={form} onChange={setForm} />

          <div className="flex gap-2 pt-2">
            <button
              type="button"
              onClick={() => setShowAdd(false)}
              className="flex-1 py-3 rounded-xl border border-slate-200 text-slate-700 font-semibold text-sm"
            >
              Cancelar
            </button>
            <button
              type="submit"
              disabled={saving}
              className="flex-1 py-3 rounded-xl bg-brand-600 hover:bg-brand-700 text-white font-semibold text-sm shadow-sm disabled:opacity-60"
            >
              {saving ? 'Guardando...' : 'Agregar'}
            </button>
          </div>
        </form>
      </ModalSheet>
    </div>
  );
}
