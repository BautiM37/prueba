import React from 'react';
import { Plus, Trash2 } from 'lucide-react';
import { useTrip } from '../context/TripContext';
import { formatCurrency, parseTripDate } from '../lib/utils';
import ImagePicker from './ImagePicker';
import { NutritionFields } from './NutritionCard';

export default function MealFormFields({ form, onChange }) {
  const { days, products } = useTrip();
  const ingredients = Array.isArray(form.ingredients) ? form.ingredients : [];
  const usesIngredients = ingredients.length > 0;

  const addIngredient = () => {
    const firstProductId = products[0]?.id || '';
    onChange({
      ...form,
      ingredients: [...ingredients, { productId: firstProductId, servings: 1 }],
    });
  };

  const updateIngredient = (index, patch) => {
    const next = ingredients.map((item, idx) =>
      idx === index ? { ...item, ...patch } : item
    );
    onChange({ ...form, ingredients: next });
  };

  const removeIngredient = (index) => {
    onChange({
      ...form,
      ingredients: ingredients.filter((_, idx) => idx !== index),
    });
  };

  return (
    <div className="space-y-4">
      <div>
        <label className="block text-xs font-semibold text-slate-600 uppercase tracking-wide mb-1">
          Título *
        </label>
        <input
          type="text"
          required
          placeholder="Ej: Wraps de pollo"
          value={form.title}
          onChange={(e) => onChange({ ...form, title: e.target.value })}
          className="w-full px-3 py-2.5 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-brand-500"
        />
      </div>

      {/* Category toggle */}
      <div>
        <label className="block text-xs font-semibold text-slate-600 uppercase tracking-wide mb-1">
          Tipo
        </label>
        <div className="grid grid-cols-2 gap-2 p-1 rounded-xl bg-slate-100">
          {['parque', 'casa'].map((cat) => (
            <button
              key={cat}
              type="button"
              onClick={() => onChange({ ...form, category: cat })}
              className={`py-2 rounded-lg text-sm font-semibold capitalize transition ${
                form.category === cat
                  ? 'bg-white text-slate-900 shadow-sm'
                  : 'text-slate-500'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>
      </div>

      {/* Assigned date & meal slot */}
      <div className="grid grid-cols-2 gap-3">
        <div>
          <label className="block text-xs font-semibold text-slate-600 uppercase tracking-wide mb-1">
            Fecha asignada
          </label>
          <select
            value={form.assignedDate || ''}
            onChange={(e) => onChange({ ...form, assignedDate: e.target.value })}
            className="w-full px-3 py-2.5 rounded-xl border border-slate-200 bg-white text-sm focus:outline-none focus:ring-2 focus:ring-brand-500"
          >
            <option value="">Sin asignar</option>
            {days.map((day) => {
              const p = parseTripDate(day.date);
              return (
                <option key={day.date} value={day.date}>
                  {p?.shortLabel} · {day.activity}
                </option>
              );
            })}
          </select>
        </div>

        <div>
          <label className="block text-xs font-semibold text-slate-600 uppercase tracking-wide mb-1">
            Momento
          </label>
          <select
            value={form.mealSlot || ''}
            onChange={(e) => onChange({ ...form, mealSlot: e.target.value })}
            className="w-full px-3 py-2.5 rounded-xl border border-slate-200 bg-white text-sm focus:outline-none focus:ring-2 focus:ring-brand-500"
          >
            <option value="">Sin asignar</option>
            <option value="mediodia">Mediodía</option>
            <option value="noche">Noche</option>
          </select>
        </div>
      </div>

      <ImagePicker
        label="Imagen (solo si no hay ingredientes; si hay, se usa collage)"
        value={form.image}
        onChange={(image) => onChange({ ...form, image })}
      />

      {/* Optional Compras ingredients for auto-calculation */}
      <div className="rounded-2xl border border-slate-200 bg-slate-50/70 p-3.5 space-y-2.5">
        <div className="flex items-center justify-between">
          <div>
            <p className="text-xs font-semibold text-slate-700 uppercase tracking-wide">
              Ingredientes de Compras
            </p>
            <p className="text-[11px] text-slate-500">
              Opcional: calcula precio y nutrición automáticamente.
            </p>
          </div>
          {products.length > 0 && (
            <button
              type="button"
              onClick={addIngredient}
              className="px-2.5 py-1.5 rounded-lg bg-white border border-slate-200 text-xs font-semibold text-brand-600 inline-flex items-center gap-1 hover:bg-brand-50"
            >
              <Plus className="w-3.5 h-3.5" />
              Sumar
            </button>
          )}
        </div>

        {ingredients.length > 0 && (
          <div className="space-y-2">
            {ingredients.map((ing, idx) => (
              <div key={idx} className="flex items-center gap-2">
                <select
                  value={ing.productId}
                  onChange={(e) =>
                    updateIngredient(idx, { productId: e.target.value })
                  }
                  className="flex-1 min-w-0 px-2.5 py-2 rounded-xl border border-slate-200 bg-white text-xs"
                >
                  {products.map((p) => (
                    <option key={p.id} value={p.id}>
                      {p.name} ({formatCurrency(p.price)})
                    </option>
                  ))}
                </select>
                <input
                  type="number"
                  step="0.25"
                  min="0.1"
                  value={ing.servings}
                  onChange={(e) =>
                    updateIngredient(idx, { servings: e.target.value })
                  }
                  className="w-16 px-2 py-2 rounded-xl border border-slate-200 bg-white text-xs text-center"
                  title="Porciones / unidades"
                />
                <button
                  type="button"
                  onClick={() => removeIngredient(idx)}
                  className="p-2 rounded-lg text-rose-500 hover:bg-rose-50"
                  aria-label="Quitar ingrediente"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Manual price & nutrition if not calculated from ingredients */}
      {!usesIngredients ? (
        <>
          <div>
            <label className="block text-xs font-semibold text-slate-600 uppercase tracking-wide mb-1">
              Precio ($)
            </label>
            <input
              type="number"
              step="0.01"
              min="0"
              placeholder="0.00"
              value={form.manualPrice ?? ''}
              onChange={(e) => onChange({ ...form, manualPrice: e.target.value })}
              className="w-full px-3 py-2.5 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-brand-500"
            />
          </div>

          <NutritionFields
            value={form.manualNutrition}
            onChange={(manualNutrition) =>
              onChange({ ...form, manualNutrition })
            }
          />
        </>
      ) : (
        <div>
          <label className="block text-xs font-semibold text-slate-600 uppercase tracking-wide mb-1">
            Notas de la comida (opcional)
          </label>
          <textarea
            rows={2}
            placeholder="Ej: Cena rápida al volver del parque..."
            value={form.manualNutrition?.notes ?? ''}
            onChange={(e) =>
              onChange({
                ...form,
                manualNutrition: {
                  ...(form.manualNutrition || {}),
                  notes: e.target.value,
                },
              })
            }
            className="w-full px-3 py-2 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-brand-500 resize-none"
          />
        </div>
      )}
    </div>
  );
}
