import { Link } from 'react-router-dom';
import { Button, EmptyState } from '@/design-system/components';

export default function NotFoundPage() {
  return <div className="py-16"><EmptyState title="Página no encontrada" body="El contenido que buscas no existe o cambió de dirección." action={<Link to="/"><Button variant="primary">Volver al inicio</Button></Link>} /></div>;
}
