import { Component, type ErrorInfo, type ReactNode } from 'react';

interface State { error: Error | null }

export class ErrorBoundary extends Component<{ children: ReactNode }, State> {
  state: State = { error: null };
  static getDerivedStateFromError(error: Error): State {
    return { error };
  }
  componentDidCatch(error: Error, info: ErrorInfo) {
    console.error('Error de interfaz', error, info.componentStack);
  }
  render() {
    if (!this.state.error) return this.props.children;
    const chunk = /dynamically imported module|Loading chunk|Failed to fetch/i.test(this.state.error.message);
    return (
      <div role="alert" className="card mx-auto max-w-lg p-6 text-center">
        <p className="mb-2 text-lg font-semibold">{chunk ? 'No se pudo cargar esta sección' : 'Algo ha fallado en esta pantalla'}</p>
        <p className="mb-4 text-sm text-muted">
          {chunk ? 'Puede que estés sin conexión y esta parte aún no esté guardada en el dispositivo.' : this.state.error.message}
          {' '}Tu progreso guardado no se ha perdido.
        </p>
        <button type="button" className="btn btn-primary" onClick={() => window.location.reload()}>
          Recargar
        </button>
      </div>
    );
  }
}
