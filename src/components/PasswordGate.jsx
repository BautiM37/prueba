import React, { useState } from 'react';
import { Lock, Sparkles, ArrowRight } from 'lucide-react';

const AUTH_STORAGE_KEY = 'orlando2027_unlocked';

export function usePasswordAuth() {
  const [unlocked, setUnlocked] = useState(() => {
    try {
      return localStorage.getItem(AUTH_STORAGE_KEY) === 'true';
    } catch {
      return false;
    }
  });

  const unlock = () => {
    try {
      localStorage.setItem(AUTH_STORAGE_KEY, 'true');
    } catch {
      // Ignore storage errors
    }
    setUnlocked(true);
  };

  return { unlocked, unlock };
}

export default function PasswordGate({ onUnlock }) {
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');

  const handleSubmit = (e) => {
    e.preventDefault();
    if (password.trim().toLowerCase() === 'universal') {
      setError('');
      onUnlock();
    } else {
      setError('Contraseña incorrecta. Probá de nuevo.');
    }
  };

  return (
    <div className="min-h-[100dvh] bg-gradient-to-b from-slate-900 via-slate-900 to-brand-900 flex flex-col items-center justify-center px-6 safe-top safe-bottom">
      <div className="w-full max-w-sm">
        <div className="flex flex-col items-center text-center mb-8">
          <div className="w-16 h-16 rounded-2xl bg-white/10 backdrop-blur-md border border-white/15 flex items-center justify-center mb-4 shadow-lg">
            <Sparkles className="w-8 h-8 text-amber-300" />
          </div>
          <p className="text-xs font-semibold uppercase tracking-[0.2em] text-brand-300 mb-1">
            29 Ene – 10 Feb 2027
          </p>
          <h1 className="text-3xl font-bold text-white tracking-tight">
            Orlando 2027
          </h1>
          <p className="text-sm text-slate-300 mt-1.5">
            Universal &amp; Disney Trip Planner
          </p>
        </div>

        <form
          onSubmit={handleSubmit}
          className="bg-white/10 backdrop-blur-xl border border-white/15 rounded-3xl p-6 shadow-2xl space-y-4"
        >
          <div>
            <label
              htmlFor="trip-password"
              className="block text-xs font-medium text-slate-200 mb-2"
            >
              Contraseña de acceso
            </label>
            <div className="relative">
              <Lock className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                id="trip-password"
                type="password"
                autoComplete="current-password"
                autoCapitalize="none"
                autoCorrect="off"
                placeholder="Ingresá la contraseña"
                value={password}
                onChange={(e) => {
                  setPassword(e.target.value);
                  if (error) setError('');
                }}
                className="w-full pl-10 pr-4 py-3 rounded-xl bg-white/95 text-slate-900 placeholder:text-slate-400 text-base font-medium focus:outline-none focus:ring-2 focus:ring-brand-400"
              />
            </div>
            {error && (
              <p className="text-xs text-rose-300 font-medium mt-2">{error}</p>
            )}
          </div>

          <button
            type="submit"
            className="w-full py-3.5 px-4 rounded-xl bg-brand-500 hover:bg-brand-600 active:scale-[0.99] text-white font-semibold text-base flex items-center justify-center gap-2 transition shadow-lg shadow-brand-900/40"
          >
            <span>Entrar</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        </form>
      </div>
    </div>
  );
}
