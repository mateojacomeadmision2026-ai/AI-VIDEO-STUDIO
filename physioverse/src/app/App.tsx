import { lazy, useEffect } from 'react';
import { BrowserRouter, Route, Routes } from 'react-router-dom';
import { AppLayout } from './AppLayout';
import { prefersReducedMotion, useSettings } from '@/stores/settingsStore';
import { useUser } from '@/stores/userStore';

const HomePage = lazy(() => import('@/pages/HomePage'));
const AtlasPage = lazy(() => import('@/pages/AtlasPage'));
const SpecialtiesPage = lazy(() => import('@/pages/SpecialtiesPage'));
const SpecialtyPage = lazy(() => import('@/pages/SpecialtyPage'));
const RehabPage = lazy(() => import('@/pages/RehabPage'));
const RoomPage = lazy(() => import('@/pages/RoomPage'));
const BiomechanicsPage = lazy(() => import('@/pages/BiomechanicsPage'));
const InjuriesPage = lazy(() => import('@/pages/InjuriesPage'));
const InjuryPage = lazy(() => import('@/pages/InjuryPage'));
const AssessmentPage = lazy(() => import('@/pages/AssessmentPage'));
const ExercisesPage = lazy(() => import('@/pages/ExercisesPage'));
const ExercisePage = lazy(() => import('@/pages/ExercisePage'));
const AcademyPage = lazy(() => import('@/pages/AcademyPage'));
const SubjectPage = lazy(() => import('@/pages/SubjectPage'));
const QuizPage = lazy(() => import('@/pages/QuizPage'));
const IdentifyPage = lazy(() => import('@/pages/IdentifyPage'));
const CasesPage = lazy(() => import('@/pages/CasesPage'));
const CasePage = lazy(() => import('@/pages/CasePage'));
const EvidencePage = lazy(() => import('@/pages/EvidencePage'));
const TutorPage = lazy(() => import('@/pages/TutorPage'));
const ProgressPage = lazy(() => import('@/pages/ProgressPage'));
const SettingsPage = lazy(() => import('@/pages/SettingsPage'));
const NotFoundPage = lazy(() => import('@/pages/NotFoundPage'));

/** Aplica tema, escala tipográfica y movimiento reducido al documento. */
function DocumentPrefs() {
  const s = useSettings((st) => st.settings);
  useEffect(() => {
    const mq = matchMedia('(prefers-color-scheme: light)');
    const apply = () => {
      const theme = s.theme === 'system' ? (mq.matches ? 'light' : 'dark') : s.theme;
      document.documentElement.dataset.theme = theme;
      document.querySelector('meta[name="theme-color"]')?.setAttribute('content', theme === 'light' ? '#f3f5f9' : '#0b0f17');
    };
    apply();
    mq.addEventListener('change', apply);
    return () => mq.removeEventListener('change', apply);
  }, [s.theme]);
  useEffect(() => {
    document.documentElement.style.setProperty('--pv-scale', String(s.fontScale));
    document.documentElement.dataset.reducedMotion = String(prefersReducedMotion(s));
    document.documentElement.lang = s.locale === 'en' ? 'en' : 'es-419';
  }, [s]);
  return null;
}

export function App() {
  const loadSettings = useSettings((s) => s.load);
  const loadUser = useUser((s) => s.load);
  useEffect(() => { void loadSettings(); void loadUser(); }, [loadSettings, loadUser]);
  return (
    <BrowserRouter basename={import.meta.env.BASE_URL.replace(/\/$/, '')}>
      <DocumentPrefs />
      <Routes>
        <Route element={<AppLayout />}>
          <Route index element={<HomePage />} />
          <Route path="atlas" element={<AtlasPage />} />
          <Route path="atlas/:id" element={<AtlasPage />} />
          <Route path="especialidades" element={<SpecialtiesPage />} />
          <Route path="especialidades/:id" element={<SpecialtyPage />} />
          <Route path="rehab" element={<RehabPage />} />
          <Route path="rehab/:id" element={<RoomPage />} />
          <Route path="biomecanica" element={<BiomechanicsPage />} />
          <Route path="lesiones" element={<InjuriesPage />} />
          <Route path="lesiones/:id" element={<InjuryPage />} />
          <Route path="evaluacion" element={<AssessmentPage />} />
          <Route path="ejercicios" element={<ExercisesPage />} />
          <Route path="ejercicios/:id" element={<ExercisePage />} />
          <Route path="academia" element={<AcademyPage />} />
          <Route path="academia/quiz" element={<QuizPage />} />
          <Route path="academia/identificar" element={<IdentifyPage />} />
          <Route path="academia/:id" element={<SubjectPage />} />
          <Route path="casos" element={<CasesPage />} />
          <Route path="casos/:id" element={<CasePage />} />
          <Route path="evidencia" element={<EvidencePage />} />
          <Route path="tutor" element={<TutorPage />} />
          <Route path="progreso" element={<ProgressPage />} />
          <Route path="ajustes" element={<SettingsPage />} />
          <Route path="*" element={<NotFoundPage />} />
        </Route>
      </Routes>
    </BrowserRouter>
  );
}
