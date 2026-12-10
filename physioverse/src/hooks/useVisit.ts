import { useEffect } from 'react';
import { useUser, type ItemKind } from '@/stores/userStore';

/** Registra la visita en el historial de aprendizaje local. */
export function useVisit(kind: ItemKind, id: string | undefined, title: string | undefined, path: string) {
  const visit = useUser((s) => s.visit);
  const loaded = useUser((s) => s.loaded);
  useEffect(() => {
    if (loaded && id && title) visit({ kind, id, title, path });
  }, [loaded, kind, id, title, path, visit]);
}

export function useDocumentTitle(title: string) {
  useEffect(() => {
    document.title = title ? `${title} · PHYSIOVERSE Ω` : 'PHYSIOVERSE Ω';
  }, [title]);
}
