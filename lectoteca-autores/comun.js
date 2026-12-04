/* Lectoteca · autores — configuración y utilidades comunes del formulario y del panel */
import { initializeApp } from 'https://www.gstatic.com/firebasejs/11.0.2/firebase-app.js';

export const firebaseConfig = {
  apiKey: 'AIzaSyALBdKlvr2IpwSRGlhJYxxkLpk7F2Syhyc',
  authDomain: 'lectoteca-42d34.firebaseapp.com',
  projectId: 'lectoteca-42d34',
  storageBucket: 'lectoteca-42d34.firebasestorage.app',
  messagingSenderId: '929400694566',
  appId: '1:929400694566:web:fbe26f358a6760b17c43e7'
};
export const app = initializeApp(firebaseConfig);

export const ADMIN = 'sinocue.apps@gmail.com';
export const PLAY = 'https://play.google.com/store/apps/details?id=com.sinocue.lectoteca';

export const GENEROS = ['Novela romántica', 'Romantasy', 'Fantasía', 'Ciencia ficción', 'Thriller y suspense', 'Novela negra',
  'Terror', 'Novela histórica', 'Contemporánea', 'Juvenil', 'Infantil', 'Erótica', 'Humor', 'Poesía', 'Teatro', 'Ensayo',
  'Autoayuda y crecimiento personal', 'Biografía y memorias', 'Cómic y novela gráfica', 'Librojuegos (elige tu aventura)', 'Pasatiempos y juegos', 'Otro'];
export const IDIOMAS = [['es', 'Español'], ['ca', 'Català'], ['gl', 'Galego'], ['eu', 'Euskara'], ['en', 'English'],
  ['fr', 'Français'], ['it', 'Italiano'], ['de', 'Deutsch'], ['pt', 'Português'], ['otro', 'Otro']];

/* Texto sin tildes, en minúsculas y solo letras y números: así se busca igual «Ángel» que «angel». */
export function norm(s) {
  return String(s || '').normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase().replace(/[^a-z0-9]+/g, ' ').trim();
}

/* Palabras con las que se encuentra un libro: cada palabra de título, subtítulo, saga y autor,
   y sus comienzos desde 3 letras (para que aparezca mientras se escribe), más el ISBN. */
const VACIAS = new Set(['el', 'la', 'los', 'las', 'un', 'una', 'unos', 'unas', 'de', 'del', 'al', 'y', 'e', 'o', 'u', 'en', 'a',
  'con', 'por', 'para', 'sin', 'que', 'the', 'of', 'and', 'an', 'to', 'in', 'les', 'des', 'du', 'le', 'et', 'il', 'lo', 'di', 'da']);
export function palabras(l) {
  const out = new Set();
  const txt = [l.titulo, l.subtitulo, l.saga, l.autor].map(norm).join(' ');
  for (const w of txt.split(' ')) {
    if (!w || (w.length < 2) || VACIAS.has(w)) continue;
    out.add(w);
    for (let i = 3; i < w.length; i++) out.add(w.slice(0, i));
  }
  const isbn = String(l.isbn || '').replace(/[^0-9Xx]/g, '').toUpperCase();
  if (isbn) out.add(isbn.toLowerCase());
  return [...out].slice(0, 150);
}

export function claveAutor(nombre) { return norm(nombre).replace(/ /g, '-').slice(0, 80); }

export function esc(s) {
  return String(s == null ? '' : s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
}

/* Reduce una imagen a portada ligera (máx. 420×630, WebP). Devuelve un dataURL de menos de ~300 KB. */
export async function portadaLigera(file) {
  const url = URL.createObjectURL(file);
  try {
    const img = await new Promise((ok, ko) => { const i = new Image(); i.onload = () => ok(i); i.onerror = ko; i.src = url; });
    const k = Math.min(1, 420 / img.naturalWidth, 630 / img.naturalHeight);
    const w = Math.max(1, Math.round(img.naturalWidth * k)), h = Math.max(1, Math.round(img.naturalHeight * k));
    const c = document.createElement('canvas'); c.width = w; c.height = h;
    const g = c.getContext('2d'); g.fillStyle = '#fff'; g.fillRect(0, 0, w, h); g.drawImage(img, 0, 0, w, h);
    let out = '';
    for (const q of [0.84, 0.74, 0.62, 0.5]) {
      out = c.toDataURL('image/webp', q);
      if (!out.startsWith('data:image/webp')) out = c.toDataURL('image/jpeg', q);
      if (out.length < 300000) break;
    }
    return { data: out, w, h, ratio: img.naturalWidth / img.naturalHeight };
  } finally { URL.revokeObjectURL(url); }
}
