import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { ChevronRight, Pencil, Check, Clock, X } from 'lucide-react';
import { useTrip } from '../context/TripContext';
import { parseTripDate } from '../lib/utils';
import PageHeader from '../components/PageHeader';

export default function AgendaPage() {
  const { days, updateDay, loading } = useTrip();
  const [editMode, setEditMode] = useState(false);
  const [draftActivities, setDraftActivities] = useState({});
  const [saving, setSaving] = useState(false);

  const startEditing = () => {
    const initial = {};
    days.forEach((d) => {
      initial[d.date] = d.activity || '';
    });
    setDraftActivities(initial);
    setEditMode(true);
  };

  const cancelEditing = () => {
    setEditMode(false);
    setDraftActivities({});
  };

  const saveAll = async () => {
    setSaving(true);
    try {
      const updates = days
        .filter((d) => (draftActivities[d.date] ?? d.activity) !== d.activity)
        .map((d) =>
          updateDay(d.date, {
            activity: (draftActivities[d.date] || '').trim() || 'Sin actividad',
          })
        );
      await Promise.all(updates);
      setEditMode(false);
    } finally {
      setSaving(false);
    }
  };

  return (
    <div>
      <PageHeader
        title="Agenda"
        subtitle="29 Ene – 10 Feb 2027 · Orlando"
        rightActions={
          editMode ? (
            <>
              <button
                type="button"
                onClick={cancelEditing}
                className="p-2 rounded-full bg-slate-100 text-slate-600 hover:bg-slate-200"
                aria-label="Cancelar"
              >
                <X className="w-5 h-5" />
              </button>
              <button
                type="button"
                onClick={saveAll}
                disabled={saving}
                className="p-2 rounded-full bg-brand-600 text-white hover:bg-brand-700"
                aria-label="Guardar agenda"
              >
                <Check className="w-5 h-5" />
              </button>
            </>
          ) : (
            <button
              type="button"
              onClick={startEditing}
              className="p-2 rounded-full bg-slate-100 text-slate-700 hover:bg-slate-200 active:scale-95 transition"
              aria-label="Editar actividades por fecha"
            >
              <Pencil className="w-4 h-4" />
            </button>
          )
        }
      />

      <div className="px-4 py-4 space-y-2.5">
        {editMode && (
          <div className="px-4 py-2.5 rounded-2xl bg-brand-50 border border-brand-200/70 text-xs font-medium text-brand-800">
            Editá la actividad de cada día y tocá el tilde arriba para guardar.
          </div>
        )}

        {loading ? (
          <div className="space-y-2.5">
            {[1, 2, 3, 4].map((n) => (
              <div
                key={n}
                className="h-20 rounded-2xl bg-slate-200/70 animate-pulse"
              />
            ))}
          </div>
        ) : (
          days.map((day) => {
            const parsed = parseTripDate(day.date);

            if (editMode) {
              return (
                <div
                  key={day.date}
                  className="bg-white rounded-2xl border border-slate-200/80 p-3 flex items-center gap-3 shadow-sm"
                >
                  <div className="w-12 h-12 rounded-xl bg-slate-900 text-white flex flex-col items-center justify-center shrink-0">
                    <span className="text-[10px] font-semibold uppercase tracking-wider text-brand-300 leading-none">
                      {parsed?.monthShort}
                    </span>
                    <span className="text-lg font-extrabold leading-tight">
                      {parsed?.dayStr}
                    </span>
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-[11px] font-semibold text-slate-400 mb-1">
                      {parsed?.weekdayFull}
                    </p>
                    <input
                      type="text"
                      value={draftActivities[day.date] ?? ''}
                      onChange={(e) =>
                        setDraftActivities((prev) => ({
                          ...prev,
                          [day.date]: e.target.value,
                        }))
                      }
                      placeholder="Actividad del día..."
                      className="w-full px-3 py-1.5 rounded-xl border border-slate-200 text-sm font-medium text-slate-900 focus:outline-none focus:ring-2 focus:ring-brand-500"
                    />
                  </div>
                </div>
              );
            }

            return (
              <Link
                key={day.date}
                to={`/agenda/${day.date}`}
                className="bg-white rounded-2xl border border-slate-200/80 p-3 flex items-center gap-3 shadow-sm hover:border-brand-300 active:scale-[0.99] transition"
              >
                {/* Calendar date badge */}
                <div className="w-12 h-14 rounded-xl bg-slate-900 text-white flex flex-col items-center justify-center shrink-0">
                  <span className="text-[10px] font-semibold uppercase tracking-wider text-brand-300 leading-none">
                    {parsed?.monthShort}
                  </span>
                  <span className="text-lg font-extrabold leading-tight">
                    {parsed?.dayStr}
                  </span>
                  <span className="text-[9px] font-medium text-slate-400 leading-none">
                    {parsed?.weekdayShort}
                  </span>
                </div>

                {/* Activity info */}
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-bold text-slate-900 truncate">
                    {day.activity || 'Sin actividad'}
                  </p>
                  {day.openingHours && (
                    <p className="text-xs text-slate-500 mt-1 inline-flex items-center gap-1">
                      <Clock className="w-3 h-3 text-slate-400 shrink-0" />
                      <span className="truncate">{day.openingHours}</span>
                    </p>
                  )}
                </div>

                {/* Thumbnail */}
                {day.image && (
                  <div className="w-12 h-12 rounded-xl overflow-hidden bg-slate-100 border border-slate-200/70 shrink-0">
                    <img
                      src={day.image}
                      alt={day.activity}
                      className="w-full h-full object-cover"
                    />
                  </div>
                )}

                <ChevronRight className="w-5 h-5 text-slate-400 shrink-0" />
              </Link>
            );
          })
        )}
      </div>
    </div>
  );
}
