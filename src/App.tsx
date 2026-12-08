import { lazy } from 'react';
import { createBrowserRouter, createHashRouter, RouterProvider } from 'react-router';
import { AppShell } from '@/components/layout/AppShell';
import HomePage from '@/pages/HomePage';

const AtlasPage = lazy(() => import('@/pages/AtlasPage'));
const GlobePage = lazy(() => import('@/pages/GlobePage'));
const TimelinePage = lazy(() => import('@/pages/TimelinePage'));
const ComparePage = lazy(() => import('@/pages/ComparePage'));
const CivilizationsPage = lazy(() => import('@/pages/CivilizationsPage'));
const CivilizationDetail = lazy(() => import('@/pages/CivilizationDetail'));
const PeoplePage = lazy(() => import('@/pages/PeoplePage'));
const PersonDetail = lazy(() => import('@/pages/PersonDetail'));
const EventsPage = lazy(() => import('@/pages/EventsPage'));
const EventDetail = lazy(() => import('@/pages/EventDetail'));
const PlacesPage = lazy(() => import('@/pages/PlacesPage'));
const PlaceDetail = lazy(() => import('@/pages/PlaceDetail'));
const LatamPage = lazy(() => import('@/pages/LatamPage'));
const LearnPage = lazy(() => import('@/pages/LearnPage'));
const LibraryPage = lazy(() => import('@/pages/LibraryPage'));
const SourcesPage = lazy(() => import('@/pages/SourcesPage'));
const SettingsPage = lazy(() => import('@/pages/SettingsPage'));
const NotFoundPage = lazy(() => import('@/pages/NotFoundPage'));

export const routes = [
  {
    path: '/',
    element: <AppShell />,
    children: [
      { index: true, element: <HomePage /> },
      { path: 'atlas', element: <AtlasPage /> },
      { path: 'globo', element: <GlobePage /> },
      { path: 'cronologia', element: <TimelinePage /> },
      { path: 'comparar', element: <ComparePage /> },
      { path: 'civilizaciones', element: <CivilizationsPage /> },
      { path: 'civilizaciones/:id', element: <CivilizationDetail /> },
      { path: 'personajes', element: <PeoplePage /> },
      { path: 'personajes/:id', element: <PersonDetail /> },
      { path: 'acontecimientos', element: <EventsPage /> },
      { path: 'acontecimientos/:id', element: <EventDetail /> },
      { path: 'lugares', element: <PlacesPage /> },
      { path: 'lugares/:id', element: <PlaceDetail /> },
      { path: 'america-latina', element: <LatamPage /> },
      { path: 'aprender', element: <LearnPage /> },
      { path: 'biblioteca', element: <LibraryPage /> },
      { path: 'fuentes', element: <SourcesPage /> },
      { path: 'ajustes', element: <SettingsPage /> },
      { path: '*', element: <NotFoundPage /> },
    ],
  },
];

// En el visor de artefactos solo se permite el enrutado por hash.
const router = import.meta.env.VITE_ARTIFACT ? createHashRouter(routes) : createBrowserRouter(routes);

export default function App() {
  return <RouterProvider router={router} />;
}
