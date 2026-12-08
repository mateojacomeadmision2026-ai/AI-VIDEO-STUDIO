import { Link } from 'react-router';
import { EmptyState } from '@/components/ui/primitives';

export default function NotFoundPage() {
  return (
    <div className="mx-auto max-w-lg py-16">
      <h1 className="sr-only">Página no encontrada</h1>
      <EmptyState icon="compass" title="Esta página no existe en el atlas">
        <p>Puede que el enlace sea antiguo o esté mal escrito.</p>
        <Link to="/" className="mt-3 inline-flex h-11 items-center rounded-full bg-accent px-5 text-sm font-medium text-white">Volver al inicio</Link>
      </EmptyState>
    </div>
  );
}
