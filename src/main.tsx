/// <reference types="vite/client" />
import {StrictMode} from 'react';
import {createRoot} from 'react-dom/client';
import 'leaflet/dist/leaflet.css';
import './index.css';

import LiveApp from './live/LiveApp';
import {retireSamples} from './live/retireSamples';

try {
  void retireSamples(window.localStorage);
} catch { /* Private browsing can disable storage. */ }

createRoot(document.getElementById('root')!).render(<StrictMode><LiveApp /></StrictMode>);
if (import.meta.env.PROD && 'serviceWorker' in navigator) {
  navigator.serviceWorker.register('/bb-sw.js').catch(() => console.warn('Offline screen unavailable'));
}
