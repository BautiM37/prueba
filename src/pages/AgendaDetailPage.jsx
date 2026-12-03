import React, { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import {
  Pencil,
  Check,
  X,
  Clock,
  Sun,
  Moon,
  ChevronRight,
  Calendar,
} from 'lucide-react';
import { useTrip } from '../context/TripContext';
import { parseTripDate } from '../lib/utils';
import PageHeader from '../components/PageHeader';
import ImagePicker from '../components/ImagePicker';
import UniversalClosuresCard from '../components/UniversalClosuresCard';
import MealImageCollage, {
  getMealIngredientImages,
} from '../components/MealImageCollage';

function MealSlotCard({ label, icon: Icon, iconBg, slotMeals, products }) {
  return (
    <div className="bg-white rounded-2xl border border-slate-200/80 p-4 shadow-sm">
      <div className="flex items-center gap-2 mb-3">
        <div className={`w-7 h-7 rounded-lg flex items-center justify-center ${iconBg}`}>
          <Icon className="w-4 h-4" />
        </div>
        <h3 className="text-sm font-bold text-slate-900">{label}</h3>
      </div>

      {slotMeals.length === 0 ? (
        <p className="text-xs text-slate-400 italic">
          Sin comida asignada. Tocá el lápiz arriba para elegir una.
        </p>
      ) : (
        <div className="space-y-2">
          {slotMeals.map((meal) => {
            const collageImages = getMealIngredientImages(meal, products);
            return (
              <Link
                key={meal.id}
                to={`/comidas/${meal.id}`}
                className="flex items-center gap-3 p-2 rounded-xl bg-slate-50 hover:bg-slate-100/80 transition"
              >
                <MealImageCollage
                  images={
                    collageImages.length > 0
                      ? collageImages
                      : meal.image
                      ? [meal.image]
                      : []
                  }
                  alt={meal.title}
                  size="sm"
                  className="!w-11 !h-11 !rounded-xl shrink-0"
                />
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-semibold text-slate-900 truncate">
                    {meal.title}
                  </p>
                  <span className="text-[11px] font-medium text-slate-500 capitalize">
                    {meal.category || 'parque'}
                  </span>
                </div>
                <ChevronRight className="w-4 h-4 text-slate-400 shrink-0" />
              </Link>
            );
          })}
        </div>
      )}
    </div>
  );
}

export default function AgendaDetailPage() {
  const { date } = useParams();
  const { days, meals, products, updateDay, updateMeal } = useTrip();
  const day = days.find((d) => d.date === date);
  const parsed = parseTripDate(date);

  const noonMeals = meals.filter(
    (m) => m.assignedDate === date && m.mealSlot === 'mediodia'
  );
  const nightMeals = meals.filter(
    (m) => m.assignedDate === date && m.mealSlot === 'noche'
  );

  const [editing, setEditing] = useState(false);
  const [draft, setDraft] = useState(null);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (day) {
      setDraft({
        activity: day.activity || '',
        openingHours: day.openingHours || '',
        image: day.image || '',
        noonMealId: noonMeals[0]?.id || '',
        nightMealId: nightMeals[0]?.id || '',
      });
    }
  }, [day, meals]);

  if (!day) {
    return (
      <div>
        <PageHeader title="Fecha" backTo="/agenda" />
        <div className="p-8 text-center">
          <p className="text-sm text-slate-500">Fecha no encontrada.</p>
        </div>
      </div>
    );
  }

  const handleSave = async (e) => {
    e?.preventDefault();
    setSaving(true);
    try {
      await updateDay(day.date, {
        activity: draft.activity.trim() || 'Sin actividad',
        openingHours: draft.openingHours.trim(),
        image: draft.image.trim(),
      });

      // Sync noon meal assignment
      const prevNoonId = noonMeals[0]?.id || '';
      if (draft.noonMealId !== prevNoonId) {
        if (prevNoonId) {
          await updateMeal(prevNoonId, { assignedDate: '', mealSlot: '' });
        }
        if (draft.noonMealId) {
          await updateMeal(draft.noonMealId, {
            assignedDate: day.date,
            mealSlot: 'mediodia',
          });
        }
      }

      // Sync night meal assignment
      const prevNightId = nightMeals[0]?.id || '';
      if (draft.nightMealId !== prevNightId) {
        if (prevNightId) {
          await updateMeal(prevNightId, { assignedDate: '', mealSlot: '' });
        }
        if (draft.nightMealId) {
          await updateMeal(draft.nightMealId, {
            assignedDate: day.date,
            mealSlot: 'noche',
          });
        }
      }

      setEditing(false);
    } finally {
      setSaving(false);
    }
  };

  return (
    <div>
      <PageHeader
        title={parsed?.shortLabel || date}
        subtitle={parsed?.weekdayFull}
        backTo="/agenda"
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
              aria-label="Editar día"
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
            <ImagePicker
              label="Imagen de la actividad"
              value={draft.image}
              onChange={(image) => setDraft({ ...draft, image })}
            />

            <div>
              <label className="block text-xs font-semibold text-slate-600 uppercase tracking-wide mb-1">
                Actividad
              </label>
              <input
                type="text"
                value={draft.activity}
                onChange={(e) =>
                  setDraft({ ...draft, activity: e.target.value })
                }
                placeholder="Ej: Magic Kingdom"
                className="w-full px-3 py-2.5 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-brand-500"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-600 uppercase tracking-wide mb-1">
                Horarios de apertura
              </label>
              <input
                type="text"
                value={draft.openingHours}
                onChange={(e) =>
                  setDraft({ ...draft, openingHours: e.target.value })
                }
                placeholder="Ej: 09:00 - 22:00"
                className="w-full px-3 py-2.5 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-brand-500"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-600 uppercase tracking-wide mb-1">
                Comida del mediodía
              </label>
              <select
                value={draft.noonMealId}
                onChange={(e) =>
                  setDraft({ ...draft, noonMealId: e.target.value })
                }
                className="w-full px-3 py-2.5 rounded-xl border border-slate-200 bg-white text-sm focus:outline-none focus:ring-2 focus:ring-brand-500"
              >
                <option value="">Sin comida asignada</option>
                {meals.map((m) => (
                  <option key={m.id} value={m.id}>
                    {m.title} ({m.category})
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-600 uppercase tracking-wide mb-1">
                Comida de la noche
              </label>
              <select
                value={draft.nightMealId}
                onChange={(e) =>
                  setDraft({ ...draft, nightMealId: e.target.value })
                }
                className="w-full px-3 py-2.5 rounded-xl border border-slate-200 bg-white text-sm focus:outline-none focus:ring-2 focus:ring-brand-500"
              >
                <option value="">Sin comida asignada</option>
                {meals.map((m) => (
                  <option key={m.id} value={m.id}>
                    {m.title} ({m.category})
                  </option>
                ))}
              </select>
            </div>

            <button
              type="submit"
              disabled={saving}
              className="w-full py-3 rounded-xl bg-brand-600 hover:bg-brand-700 text-white font-semibold text-sm shadow-sm"
            >
              {saving ? 'Guardando...' : 'Guardar cambios'}
            </button>
          </form>
        ) : (
          <>
            {/* Activity hero card */}
            <div className="bg-white rounded-3xl border border-slate-200/80 overflow-hidden shadow-sm">
              <div className="h-56 bg-slate-100 flex items-center justify-center overflow-hidden">
                {day.image ? (
                  <img
                    src={day.image}
                    alt={day.activity}
                    className="w-full h-full object-cover"
                  />
                ) : (
                  <Calendar className="w-12 h-12 text-slate-300" />
                )}
              </div>

              <div className="p-5">
                <p className="text-xs font-semibold uppercase tracking-wider text-brand-600">
                  {parsed?.fullLabel}
                </p>
                <h2 className="text-xl font-bold text-slate-900 mt-1">
                  {day.activity || 'Sin actividad'}
                </h2>

                <div className="mt-3 inline-flex items-center gap-2 px-3 py-1.5 rounded-xl bg-slate-100 text-slate-700 text-xs font-semibold">
                  <Clock className="w-4 h-4 text-brand-600" />
                  <span>
                    {day.openingHours || 'Horario no especificado'}
                  </span>
                </div>
              </div>
            </div>

            {/* Universal temporary closures (auto-shown on Universal parks) */}
            <UniversalClosuresCard day={day} />

            {/* Noon & Night meals */}
            <MealSlotCard
              label="Mediodía"
              icon={Sun}
              iconBg="bg-amber-100 text-amber-600"
              slotMeals={noonMeals}
              products={products}
            />

            <MealSlotCard
              label="Noche"
              icon={Moon}
              iconBg="bg-indigo-100 text-indigo-600"
              slotMeals={nightMeals}
              products={products}
            />
          </>
        )}
      </div>
    </div>
  );
}
