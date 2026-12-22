import React from 'react';
import { createRoot } from 'react-dom/client';
import App from './App';
import { installArabicDigits } from './digits';
if (localStorage.getItem('burhan-theme') === 'dark') document.body.classList.add('dark');
import '@fontsource/tajawal/400.css';
import '@fontsource/tajawal/500.css';
import '@fontsource/tajawal/700.css';
import '@fontsource/tajawal/800.css';
import './style.css';
import './unified.css';
import './stickers.css';
import './academy-photos.css';

createRoot(document.getElementById('root')!).render(
  <React.StrictMode><App /></React.StrictMode>,
);
installArabicDigits();

if ('serviceWorker' in navigator) {
  window.addEventListener('load', () => {
    navigator.serviceWorker.register('/sw.js').catch(() => undefined);
  });
}
