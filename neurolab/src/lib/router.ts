// Enrutador por hash (#/ruta?x=y): funciona en cualquier subcarpeta y offline sin configurar el servidor.
import { useEffect, useState } from 'react';

export interface Route {
  path: string[];
  query: URLSearchParams;
  raw: string;
}

export function parseHash(hash: string): Route {
  const h = hash.replace(/^#/, '') || '/';
  const [p, q = ''] = h.split('?');
  const path = p.split('/').filter(Boolean).map(decodeURIComponent);
  return { path, query: new URLSearchParams(q), raw: h };
}

export function useRoute(): Route {
  const [route, setRoute] = useState(() => parseHash(window.location.hash));
  useEffect(() => {
    const on = () => setRoute(parseHash(window.location.hash));
    window.addEventListener('hashchange', on);
    return () => window.removeEventListener('hashchange', on);
  }, []);
  return route;
}

export function navigate(to: string) {
  const target = to.startsWith('#') ? to : '#' + to;
  if (window.location.hash !== target) window.location.hash = target;
}
