import { Link } from 'react-router-dom';

export default function NotFoundPage() {
  return (
    <div className="grid h-full place-items-center p-6 text-center">
      <div>
        <p className="eyebrow">Error 404</p>
        <h1 className="mt-2 text-2xl font-semibold text-white">Esta sección no existe</h1>
        <Link to="/" className="mt-6 inline-flex h-10 items-center rounded-full bg-clinical-500 px-5 text-sm font-medium text-white">Volver al inicio</Link>
      </div>
    </div>
  );
}
