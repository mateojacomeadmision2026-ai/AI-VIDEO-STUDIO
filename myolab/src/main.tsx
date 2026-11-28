import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { App } from './App';
import { UserDataProvider } from './lib/store';
import { registerSW } from './lib/sw-client';
import './styles/app.css';

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <UserDataProvider>
      <App />
    </UserDataProvider>
  </StrictMode>,
);
registerSW();
