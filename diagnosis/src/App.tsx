import { lazy, Suspense, useEffect, type ReactNode } from 'react';
import { HashRouter, Navigate, Route, Routes } from 'react-router-dom';
import { Layout } from '@/components/Layout';
import { ErrorBoundary } from '@/components/ErrorBoundary';
import { useProgress } from '@/store/progress';
import { flushSession } from '@/store/session';
import { registerSW } from 'virtual:pwa-register';
import Hospital from '@/pages/Hospital';

const Triaje = lazy(() => import('@/pages/Triaje'));
const Casos = lazy(() => import('@/pages/Casos'));
const CasePage = lazy(() => import('@/pages/case/CasePage'));
const Emergencias = lazy(() => import('@/pages/Emergencias'));
const Laboratorio = lazy(() => import('@/pages/Laboratorio'));
const Imagen = lazy(() => import('@/pages/Imagen'));
const Uci = lazy(() => import('@/pages/Uci'));
const Especialidades = lazy(() => import('@/pages/Especialidades'));
const Atlas = lazy(() => import('@/pages/Atlas'));
const Aula = lazy(() => import('@/pages/Aula'));
const Leccion = lazy(() => import('@/pages/Leccion'));
const Quiz = lazy(() => import('@/pages/Quiz'));
const Biblioteca = lazy(() => import('@/pages/Biblioteca'));
const Carrera = lazy(() => import('@/pages/Carrera'));
const Modos = lazy(() => import('@/pages/Modos'));
const Ajustes = lazy(() => import('@/pages/Ajustes'));
const Acerca = lazy(() => import('@/pages/Acerca'));
const Bienvenida = lazy(() => import('@/pages/Bienvenida'));

function Loading() {
  return (
    <p role="status" className="py-16 text-center text-muted">
      Cargando…
    </p>
  );
}

function Page({ children }: { children: ReactNode }) {
  return (
    <ErrorBoundary>
      <Suspense fallback={<Loading />}>{children}</Suspense>
    </ErrorBoundary>
  );
}

export function App() {
  const load = useProgress((s) => s.load);
  useEffect(() => {
    void load();
    const onHide = () => {
      if (document.visibilityState === 'hidden') void flushSession().catch(() => undefined);
    };
    document.addEventListener('visibilitychange', onHide);
    window.addEventListener('pagehide', onHide);
    if (import.meta.env.PROD) registerSW({ immediate: true });
    return () => {
      document.removeEventListener('visibilitychange', onHide);
      window.removeEventListener('pagehide', onHide);
    };
  }, [load]);

  return (
    <HashRouter>
      <Layout>
        <Routes>
          <Route path="/" element={<Page><Hospital /></Page>} />
          <Route path="/bienvenida" element={<Page><Bienvenida /></Page>} />
          <Route path="/triaje" element={<Page><Triaje /></Page>} />
          <Route path="/casos" element={<Page><Casos /></Page>} />
          <Route path="/caso/:id" element={<Page><CasePage /></Page>} />
          <Route path="/emergencias" element={<Page><Emergencias /></Page>} />
          <Route path="/laboratorio" element={<Page><Laboratorio /></Page>} />
          <Route path="/imagen" element={<Page><Imagen /></Page>} />
          <Route path="/uci" element={<Page><Uci /></Page>} />
          <Route path="/especialidades" element={<Page><Especialidades /></Page>} />
          <Route path="/atlas" element={<Page><Atlas /></Page>} />
          <Route path="/aula" element={<Page><Aula /></Page>} />
          <Route path="/aula/leccion/:id" element={<Page><Leccion /></Page>} />
          <Route path="/aula/preguntas" element={<Page><Quiz /></Page>} />
          <Route path="/biblioteca" element={<Page><Biblioteca /></Page>} />
          <Route path="/biblioteca/:id" element={<Page><Biblioteca /></Page>} />
          <Route path="/carrera" element={<Page><Carrera /></Page>} />
          <Route path="/modos" element={<Page><Modos /></Page>} />
          <Route path="/ajustes" element={<Page><Ajustes /></Page>} />
          <Route path="/acerca" element={<Page><Acerca /></Page>} />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </Layout>
    </HashRouter>
  );
}
