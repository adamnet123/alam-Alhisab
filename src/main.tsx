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
import './responsive.css';

// يكبّر الواجهة بسلاسة حسب حجم الشاشة: هاتف، تابلت، كمبيوتر، تلفاز 4K. المقياس يُحسب من عرض الشاشة وارتفاعها.
function fitScale() {
  const w = window.innerWidth, h = window.innerHeight;
  const byWidth = w < 600 ? 1.1 : w < 1024 ? 1.25 : w < 1440 ? 1.4 : w < 1920 ? 1.6 : w < 2560 ? 2 : 2.5;
  const byHeight = h < 500 ? 1 : h < 800 ? 1.15 : byWidth;
  document.documentElement.style.setProperty('--ui-scale', String(Math.min(byWidth, byHeight)));
}
fitScale();
window.addEventListener('resize', fitScale);

createRoot(document.getElementById('root')!).render(
  <React.StrictMode><App /></React.StrictMode>,
);
installArabicDigits();

// لا يسجّل التطبيق Service Worker حتى يصل كل تحديث فوراً من الإنترنت.
