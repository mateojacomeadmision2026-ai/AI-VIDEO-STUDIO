import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import './styles/app.css';
import { App } from './App';
import { SettingsProvider } from './lib/settings';
import { ToastProvider } from './components/common';
import { initPwa } from './lib/pwa';

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <SettingsProvider>
      <ToastProvider>
        <App />
      </ToastProvider>
    </SettingsProvider>
  </StrictMode>,
);

if (import.meta.env.PROD) initPwa();
