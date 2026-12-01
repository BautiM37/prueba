import React from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowLeft } from 'lucide-react';

export default function PageHeader({
  title,
  subtitle,
  backTo,
  rightActions,
}) {
  const navigate = useNavigate();

  const handleBack = () => {
    if (backTo) {
      navigate(backTo);
    } else {
      navigate(-1);
    }
  };

  return (
    <header className="sticky top-0 z-20 bg-white/90 backdrop-blur-lg border-b border-slate-200/80 safe-top">
      <div className="flex items-center justify-between gap-2 px-4 h-14">
        <div className="flex items-center gap-2 min-w-0">
          {backTo !== undefined && (
            <button
              type="button"
              onClick={handleBack}
              className="p-2 -ml-2 rounded-full text-slate-600 hover:bg-slate-100 active:scale-95 transition"
              aria-label="Volver"
            >
              <ArrowLeft className="w-5 h-5" />
            </button>
          )}
          <div className="min-w-0">
            <h1 className="text-lg font-bold text-slate-900 truncate leading-tight">
              {title}
            </h1>
            {subtitle && (
              <p className="text-[11px] font-medium text-slate-500 truncate">
                {subtitle}
              </p>
            )}
          </div>
        </div>

        {rightActions && (
          <div className="flex items-center gap-1.5 shrink-0">{rightActions}</div>
        )}
      </div>
    </header>
  );
}
