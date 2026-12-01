import React from 'react';
import { Flame } from 'lucide-react';

const METRICS = [
  { key: 'calories', label: 'Calorías', unit: 'kcal', highlight: true },
  { key: 'protein', label: 'Proteínas', unit: 'g' },
  { key: 'carbs', label: 'Carbohidratos', unit: 'g' },
  { key: 'fat', label: 'Grasas', unit: 'g' },
  { key: 'fiber', label: 'Fibra', unit: 'g' },
  { key: 'sodium', label: 'Sodio', unit: 'mg' },
];

export function NutritionCard({ nutrition }) {
  const data = nutrition || {};
  const hasAny =
    data.servingSize ||
    data.notes ||
    METRICS.some(
      (m) => data[m.key] !== '' && data[m.key] !== undefined && data[m.key] !== null
    );

  return (
    <div className="bg-white rounded-2xl border border-slate-200/80 p-4 shadow-sm">
      <div className="flex items-center justify-between mb-3">
        <div className="flex items-center gap-2">
          <Flame className="w-4 h-4 text-amber-500" />
          <h3 className="text-sm font-bold text-slate-900">
            Información nutricional
          </h3>
        </div>
        {data.servingSize && (
          <span className="text-xs font-medium text-slate-500 bg-slate-100 px-2.5 py-0.5 rounded-full">
            {data.servingSize}
          </span>
        )}
      </div>

      {!hasAny ? (
        <p className="text-sm text-slate-400 italic">
          Sin información nutricional cargada. Tocá el lápiz arriba para agregarla.
        </p>
      ) : (
        <div className="space-y-3">
          <div className="grid grid-cols-3 gap-2">
            {METRICS.map(({ key, label, unit, highlight }) => {
              const val = data[key];
              const display =
                val !== '' && val !== undefined && val !== null
                  ? `${val}${unit === 'kcal' ? '' : unit}`
                  : '—';
              return (
                <div
                  key={key}
                  className={`rounded-xl p-2.5 text-center ${
                    highlight
                      ? 'bg-amber-50 border border-amber-200/70'
                      : 'bg-slate-50 border border-slate-100'
                  }`}
                >
                  <p className="text-[11px] font-medium text-slate-500">
                    {label}
                  </p>
                  <p
                    className={`text-base font-bold mt-0.5 ${
                      highlight ? 'text-amber-700' : 'text-slate-900'
                    }`}
                  >
                    {display}
                    {highlight && display !== '—' && (
                      <span className="text-[10px] font-medium ml-0.5">kcal</span>
                    )}
                  </p>
                </div>
              );
            })}
          </div>

          {data.notes && (
            <p className="text-xs text-slate-600 bg-slate-50 rounded-xl p-3 leading-relaxed">
              {data.notes}
            </p>
          )}
        </div>
      )}
    </div>
  );
}

export function NutritionFields({ value, onChange }) {
  const data = value || {};

  const update = (field, nextVal) => {
    onChange({ ...data, [field]: nextVal });
  };

  return (
    <div className="space-y-3 pt-1">
      <p className="text-xs font-semibold text-slate-600 uppercase tracking-wide">
        Información nutricional (opcional)
      </p>

      <div>
        <label className="block text-xs text-slate-500 mb-1">Porción</label>
        <input
          type="text"
          placeholder="Ej: 100g, 1 unidad, 1 plato"
          value={data.servingSize ?? ''}
          onChange={(e) => update('servingSize', e.target.value)}
          className="w-full px-3 py-2 rounded-xl border border-slate-200 bg-white text-sm focus:outline-none focus:ring-2 focus:ring-brand-500"
        />
      </div>

      <div className="grid grid-cols-2 gap-2.5">
        {METRICS.map(({ key, label, unit }) => (
          <div key={key}>
            <label className="block text-xs text-slate-500 mb-1">
              {label} ({unit})
            </label>
            <input
              type="number"
              step="any"
              min="0"
              placeholder="0"
              value={data[key] ?? ''}
              onChange={(e) => update(key, e.target.value)}
              className="w-full px-3 py-2 rounded-xl border border-slate-200 bg-white text-sm focus:outline-none focus:ring-2 focus:ring-brand-500"
            />
          </div>
        ))}
      </div>

      <div>
        <label className="block text-xs text-slate-500 mb-1">Notas</label>
        <textarea
          rows={2}
          placeholder="Notas adicionales..."
          value={data.notes ?? ''}
          onChange={(e) => update('notes', e.target.value)}
          className="w-full px-3 py-2 rounded-xl border border-slate-200 bg-white text-sm focus:outline-none focus:ring-2 focus:ring-brand-500 resize-none"
        />
      </div>
    </div>
  );
}
