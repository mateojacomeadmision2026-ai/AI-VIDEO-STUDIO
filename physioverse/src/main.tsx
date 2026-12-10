import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { registerSW } from 'virtual:pwa-register';
import { App } from '@/app/App';
import '@/design-system/index.css';

registerSW({ immediate: true });

// GitHub Pages no tiene reescrituras: su 404.html redirige aquí con ?redirect=<ruta> para abrir rutas profundas.
const redirect = new URLSearchParams(location.search).get('redirect');
if (redirect && redirect.startsWith('/')) history.replaceState(null, '', redirect);

const root = document.getElementById('root');
if (!root) throw new Error('No se encontró #root');
createRoot(root).render(
  <StrictMode>
    <App />
  </StrictMode>,
);
