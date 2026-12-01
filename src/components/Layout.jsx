import React from 'react';
import { NavLink, Outlet } from 'react-router-dom';
import { ShoppingCart, Carrot, Calendar, Cloud, HardDrive } from 'lucide-react';
import { useTrip } from '../context/TripContext';

const TABS = [
  { to: '/compras', label: 'Compras', icon: ShoppingCart },
  { to: '/comidas', label: 'Comidas', icon: Carrot },
  { to: '/agenda', label: 'Agenda', icon: Calendar },
];

export default function Layout() {
  const { syncMode } = useTrip();

  return (
    <div className="min-h-[100dvh] bg-slate-100 flex justify-center">
      <div className="w-full max-w-md min-h-[100dvh] bg-slate-50 flex flex-col relative shadow-xl shadow-slate-900/5">
        <main className="flex-1 pb-24">
          <Outlet />
        </main>

        {/* Bottom Navigation Bar */}
        <nav
          aria-label="Navegación principal"
          className="fixed bottom-0 left-1/2 -translate-x-1/2 w-full max-w-md bg-white/95 backdrop-blur-lg border-t border-slate-200/80 z-30 safe-bottom"
        >
          <div className="grid grid-cols-3 h-16 px-2">
            {TABS.map(({ to, label, icon: Icon }) => (
              <NavLink
                key={to}
                to={to}
                className={({ isActive }) =>
                  `flex flex-col items-center justify-center gap-1 rounded-2xl my-1 transition-colors ${
                    isActive
                      ? 'text-brand-600 bg-brand-50/70 font-semibold'
                      : 'text-slate-400 hover:text-slate-600 font-medium'
                  }`
                }
              >
                {({ isActive }) => (
                  <>
                    <Icon
                      className={`w-5 h-5 ${isActive ? 'stroke-[2.4]' : 'stroke-[1.9]'}`}
                    />
                    <span className="text-[11px] leading-none">{label}</span>
                  </>
                )}
              </NavLink>
            ))}
          </div>

          <div className="flex items-center justify-center pb-1.5 -mt-0.5">
            <span className="inline-flex items-center gap-1 text-[10px] text-slate-400">
              {syncMode === 'cloud' ? (
                <>
                  <Cloud className="w-2.5 h-2.5 text-emerald-500" />
                  Sincronizado en la nube
                </>
              ) : (
                <>
                  <HardDrive className="w-2.5 h-2.5 text-slate-400" />
                  Modo local (sin Firebase)
                </>
              )}
            </span>
          </div>
        </nav>
      </div>
    </div>
  );
}
