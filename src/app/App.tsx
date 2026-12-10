import { lazy, useEffect } from 'react';
import { BrowserRouter, Route, Routes } from 'react-router-dom';
import { AppLayout } from '@/layouts/AppLayout';
import { useProgress } from '@/stores/progressStore';
import { useSettings } from '@/stores/settingsStore';

const HomePage = lazy(() => import('@/pages/HomePage'));
const AtlasPage = lazy(() => import('@/pages/AtlasPage'));
const OperatingRoomPage = lazy(() => import('@/pages/OperatingRoomPage'));
const SutureLabPage = lazy(() => import('@/pages/SutureLabPage'));
const InstrumentsPage = lazy(() => import('@/pages/InstrumentsPage'));
const ChallengesPage = lazy(() => import('@/pages/ChallengesPage'));
const LibraryPage = lazy(() => import('@/pages/LibraryPage'));
const ProgressPage = lazy(() => import('@/pages/ProgressPage'));
const SettingsPage = lazy(() => import('@/pages/SettingsPage'));
const NotFoundPage = lazy(() => import('@/pages/NotFoundPage'));

export function App() {
  useEffect(() => {
    void useSettings.getState().hydrate();
    void useProgress.getState().hydrate();
  }, []);

  return (
    <BrowserRouter basename={import.meta.env.BASE_URL.replace(/\/$/, '') || '/'}>
      <Routes>
        <Route element={<AppLayout />}>
          <Route index element={<HomePage />} />
          <Route path="atlas" element={<AtlasPage />} />
          <Route path="quirofano" element={<OperatingRoomPage />} />
          <Route path="suturas" element={<SutureLabPage />} />
          <Route path="instrumental" element={<InstrumentsPage />} />
          <Route path="desafios" element={<ChallengesPage />} />
          <Route path="biblioteca" element={<LibraryPage />} />
          <Route path="progreso" element={<ProgressPage />} />
          <Route path="configuracion" element={<SettingsPage />} />
          <Route path="*" element={<NotFoundPage />} />
        </Route>
      </Routes>
    </BrowserRouter>
  );
}
