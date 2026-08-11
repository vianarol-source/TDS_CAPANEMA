import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { registerSW } from 'virtual:pwa-register';
import './App.css';
import App from './App.jsx';

registerSW({ immediate: true });

// Recarrega automaticamente quando um novo service worker assume o controle.
// Combinado com registerType:'autoUpdate', garante que todos os dispositivos
// recebem a versão nova logo após o deploy, sem intervenção manual.
if ('serviceWorker' in navigator) {
  navigator.serviceWorker.addEventListener('controllerchange', () => {
    window.location.reload();
  });
}

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <App />
  </StrictMode>
);
