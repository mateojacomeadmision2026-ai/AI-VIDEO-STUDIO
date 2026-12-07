import { Component, type ReactNode } from "react";

/** Evita que un error en una página deje la aplicación en blanco. */
export class ErrorBoundary extends Component<{ children: ReactNode; resetKey?: string }, { error: Error | null }> {
  state = { error: null as Error | null };

  static getDerivedStateFromError(error: Error) {
    return { error };
  }

  componentDidUpdate(prev: { resetKey?: string }) {
    if (prev.resetKey !== this.props.resetKey && this.state.error) this.setState({ error: null });
  }

  render() {
    if (!this.state.error) return this.props.children;
    return (
      <div className="container">
        <h1 className="page-title">Se produjo un error en esta sección</h1>
        <p className="muted" style={{ marginBottom: 12 }}>
          Tu progreso está a salvo en la base de datos local. Puedes cambiar de sección o reintentar.
        </p>
        <pre className="notice small" style={{ whiteSpace: "pre-wrap" }}>{String(this.state.error.message)}</pre>
        <button className="btn" style={{ marginTop: 12 }} onClick={() => this.setState({ error: null })}>Reintentar</button>
      </div>
    );
  }
}
