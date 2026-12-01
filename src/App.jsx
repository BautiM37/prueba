import React from 'react';
import { Navigate, Route, Routes } from 'react-router-dom';
import { TripProvider } from './context/TripContext';
import PasswordGate, { usePasswordAuth } from './components/PasswordGate';
import Layout from './components/Layout';
import ComprasPage from './pages/ComprasPage';
import CompraDetailPage from './pages/CompraDetailPage';
import ComidasPage from './pages/ComidasPage';
import ComidaDetailPage from './pages/ComidaDetailPage';
import AgendaPage from './pages/AgendaPage';
import AgendaDetailPage from './pages/AgendaDetailPage';

export default function App() {
  const { unlocked, unlock } = usePasswordAuth();

  if (!unlocked) {
    return <PasswordGate onUnlock={unlock} />;
  }

  return (
    <TripProvider>
      <Routes>
        <Route element={<Layout />}>
          <Route index element={<Navigate to="/compras" replace />} />
          <Route path="/compras" element={<ComprasPage />} />
          <Route path="/compras/:id" element={<CompraDetailPage />} />
          <Route path="/comidas" element={<ComidasPage />} />
          <Route path="/comidas/:id" element={<ComidaDetailPage />} />
          <Route path="/agenda" element={<AgendaPage />} />
          <Route path="/agenda/:date" element={<AgendaDetailPage />} />
          <Route path="*" element={<Navigate to="/compras" replace />} />
        </Route>
      </Routes>
    </TripProvider>
  );
}
