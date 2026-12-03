import React, { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import {
  Pencil,
  Check,
  X,
  Calendar,
  MapPin,
  Trash2,
} from 'lucide-react';
import { useTrip } from '../context/TripContext';
import {
  calculateMealStats,
  emptyNutrition,
  formatCurrency,
  formatDateSlotTag,
} from '../lib/utils';
import PageHeader from '../components/PageHeader';
import MealFormFields from '../components/MealFormFields';
import { NutritionCard } from '../components/NutritionCard';
import MealImageCollage, {
  getMealIngredientImages,
} from '../components/MealImageCollage';

export default function ComidaDetailPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { meals, products, days, updateMeal, deleteMeal } = useTrip();
  const meal = meals.find((m) => m.id === id);

  const [editing, setEditing] = useState(false);
  const [draft, setDraft] = useState(null);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (meal) {
      setDraft({
        title: meal.title || '',
        category: meal.category || 'parque',
        image: meal.image || '',
        assignedDate: meal.assignedDate || '',
        mealSlot: meal.mealSlot || '',
        ingredients: Array.isArray(meal.ingredients) ? meal.ingredients : [],
        manualPrice: meal.manualPrice ?? '',
        manualNutrition: {
          ...emptyNutrition(),
          ...(meal.manualNutrition || {}),
        },
      });
    }
  }, [meal]);

  if (!meal) {
    return (
      <div>
        <PageHeader title="Comida" backTo="/comidas" />
        <div className="p-8 text-center">
          <p className="text-sm text-slate-500">Comida no encontrada.</p>
        </div>
      </div>
    );
  }

  const stats = calculateMealStats(meal, products);
  const dateTag = formatDateSlotTag(meal.assignedDate, meal.mealSlot);
  const linkedDay = days.find((d) => d.date === meal.assignedDate);

  const handleSave = async (e) => {
    e?.preventDefault();
    if (!draft.title.trim()) return;
    setSaving(true);
    try {
      await updateMeal(meal.id, {
        ...draft,
        title: draft.title.trim(),
        image: draft.image.trim(),
        manualPrice: Number(draft.manualPrice) || 0,
      });
      setEditing(false);
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async () => {
    await deleteMeal(meal.id);
    navigate('/comidas', { replace: true });
  };

  return (
    <div>
      <PageHeader
        title={editing ? 'Editar comida' : 'Detalle de comida'}
        backTo="/comidas"
        rightActions={
          editing ? (
            <>
              <button
                type="button"
                onClick={() => setEditing(false)}
                className="p-2 rounded-full bg-slate-100 text-slate-600 hover:bg-slate-200"
                aria-label="Cancelar"
              >
                <X className="w-5 h-5" />
              </button>
              <button
                type="button"
                onClick={handleSave}
                disabled={saving}
                className="p-2 rounded-full bg-brand-600 text-white hover:bg-brand-700"
                aria-label="Guardar"
              >
                <Check className="w-5 h-5" />
              </button>
            </>
          ) : (
            <button
              type="button"
              onClick={() => setEditing(true)}
              className="p-2 rounded-full bg-slate-100 text-slate-700 hover:bg-slate-200 active:scale-95 transition"
              aria-label="Editar comida"
            >
              <Pencil className="w-4 h-4" />
            </button>
          )
        }
      />

      <div className="px-4 py-4 space-y-4">
        {editing && draft ? (
          <form
            onSubmit={handleSave}
            className="bg-white rounded-3xl border border-slate-200/80 p-5 shadow-sm space-y-4"
          >
            <MealFormFields form={draft} onChange={setDraft} />

            <div className="pt-2 space-y-2">
              <button
                type="submit"
                disabled={saving}
                className="w-full py-3 rounded-xl bg-brand-600 hover:bg-brand-700 text-white font-semibold text-sm shadow-sm"
              >
                {saving ? 'Guardando...' : 'Guardar cambios'}
              </button>

              <button
                type="button"
                onClick={handleDelete}
                className="w-full py-2.5 rounded-xl bg-rose-50 hover:bg-rose-100 text-rose-600 font-semibold text-sm inline-flex items-center justify-center gap-1.5"
              >
                <Trash2 className="w-4 h-4" />
                Eliminar comida
              </button>
            </div>
          </form>
        ) : (
          <>
            <div className="bg-white rounded-3xl border border-slate-200/80 overflow-hidden shadow-sm">
              <div className="relative">
                <MealImageCollage
                  images={
                    getMealIngredientImages(meal, products).length > 0
                      ? getMealIngredientImages(meal, products)
                      : meal.image
                      ? [meal.image]
                      : []
                  }
                  alt={meal.title}
                  size="lg"
                  className="rounded-none border-0"
                />
                <span className="absolute top-3 left-3 px-3 py-1 rounded-full bg-slate-900/75 backdrop-blur-sm text-white text-xs font-semibold capitalize">
                  {meal.category || 'parque'}
                </span>
              </div>

              <div className="p-5 space-y-4">
                <div>
                  <h2 className="text-xl font-bold text-slate-900 leading-snug">
                    {meal.title}
                  </h2>

                  {/* Two tags below title: date+slot and activity */}
                  <div className="flex flex-wrap items-center gap-2 mt-2.5">
                    {dateTag ? (
                      <Link
                        to={`/agenda/${meal.assignedDate}`}
                        className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-brand-50 border border-brand-200/70 text-brand-700 text-xs font-bold"
                      >
                        <Calendar className="w-3.5 h-3.5" />
                        {dateTag}
                      </Link>
                    ) : (
                      <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-slate-100 text-slate-500 text-xs font-medium">
                        <Calendar className="w-3.5 h-3.5" />
                        Sin fecha asignada
                      </span>
                    )}

                    {linkedDay?.activity && (
                      <Link
                        to={`/agenda/${meal.assignedDate}`}
                        className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-violet-50 border border-violet-200/70 text-violet-700 text-xs font-bold"
                      >
                        <MapPin className="w-3.5 h-3.5" />
                        {linkedDay.activity}
                      </Link>
                    )}
                  </div>
                </div>

                {/* Calculated Price */}
                <div className="flex items-center justify-between px-4 py-3 rounded-2xl bg-slate-50 border border-slate-200/70">
                  <div>
                    <p className="text-xs font-semibold text-slate-500">
                      Precio calculado
                    </p>
                    <p className="text-[11px] text-slate-400">
                      {stats.isCalculated
                        ? 'Calculado según ingredientes de Compras'
                        : 'Precio cargado manualmente'}
                    </p>
                  </div>
                  <p className="text-xl font-extrabold text-slate-900 font-mono">
                    {formatCurrency(stats.price)}
                  </p>
                </div>

                {/* Linked ingredients breakdown */}
                {stats.linkedItems.length > 0 && (
                  <div className="space-y-1.5">
                    <p className="text-xs font-semibold uppercase tracking-wide text-slate-400">
                      Ingredientes usados
                    </p>
                    <ul className="divide-y divide-slate-100 rounded-2xl border border-slate-100 bg-slate-50/50 px-3">
                      {stats.linkedItems.map(({ product, servings }) => (
                        <li
                          key={product.id}
                          className="py-2 flex items-center justify-between text-xs"
                        >
                          <Link
                            to={`/compras/${product.id}`}
                            className="font-medium text-slate-700 hover:text-brand-600 truncate pr-2"
                          >
                            {product.name}{' '}
                            <span className="text-slate-400">×{servings}</span>
                          </Link>
                          <span className="font-mono font-semibold text-slate-600 shrink-0">
                            {formatCurrency(product.price * servings)}
                          </span>
                        </li>
                      ))}
                    </ul>
                  </div>
                )}
              </div>
            </div>

            <NutritionCard nutrition={stats.nutrition} />
          </>
        )}
      </div>
    </div>
  );
}
