/* Lectoteca · autores — configuración y utilidades comunes del formulario y del panel */
import { initializeApp } from 'https://www.gstatic.com/firebasejs/11.0.2/firebase-app.js';
import { initializeAppCheck, ReCaptchaEnterpriseProvider, getToken } from 'https://www.gstatic.com/firebasejs/11.0.2/firebase-app-check.js';

export const firebaseConfig = {
  apiKey: 'AIzaSyALBdKlvr2IpwSRGlhJYxxkLpk7F2Syhyc',
  authDomain: 'lectoteca-42d34.firebaseapp.com',
  projectId: 'lectoteca-42d34',
  storageBucket: 'lectoteca-42d34.firebasestorage.app',
  messagingSenderId: '929400694566',
  appId: '1:929400694566:web:fbe26f358a6760b17c43e7'
};
export const app = initializeApp(firebaseConfig);

/* App Check: demuestra a Firebase que las peticiones vienen de esta web (con reCAPTCHA, invisible para el usuario).
   Clave de sitio de reCAPTCHA del proyecto lectoteca-42d34 (es pública). Vacía = sin App Check. */
export const RECAPTCHA_KEY = '6LewOD8uAAAAAK8YrIUfuO-taVq3B11w0jwXTcqG';
export const appCheck = RECAPTCHA_KEY
  ? initializeAppCheck(app, { provider: new ReCaptchaEnterpriseProvider(RECAPTCHA_KEY), isTokenAutoRefreshEnabled: true })
  : null;
/* Cabecera para las lecturas directas (sin la librería de Firestore), como la de compartir.html. */
export async function cabecerasAppCheck() {
  if (!appCheck) return {};
  try { const t = await getToken(appCheck, false); return { 'X-Firebase-AppCheck': t.token }; } catch (e) { return {}; }
}

export const ADMIN = 'sinocue.apps@gmail.com';
/* Día en que el estante se abre en la app (el mismo que en correos-autores.gs). Antes, la imagen y los textos dicen «a partir del 1 de enero». */
export const ESTRENO = new Date('2027-01-01T00:00:00+01:00');
export const ESTRENO_TXT = '1 de enero';
export const antesDelEstreno = () => Date.now() < ESTRENO.getTime();
export const PLAY = 'https://play.google.com/store/apps/details?id=com.sinocue.lectoteca';
// Correos automáticos a los autores (Google Apps Script en la cuenta de Lectoteca, ver servidor/correos-autores.gs).
// Vacío = sin correos automáticos (el panel abre el correo ya escrito, como antes).
export const AVISOS_URL = 'https://script.google.com/macros/s/AKfycbxx04SkSBhEdY7DimtYFzeGMtokiV_pcw_PPdKc4Kqb_hayc8AkszUHkqhUgZLB2Ugm/exec';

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

/* Clave de un libro (título + autor). Es el nombre del documento de la solicitud: Firebase no deja crear
   dos solicitudes con la misma clave, así que el mismo libro no se puede enviar dos veces. */
export function claveLibro(titulo, autor) { return ('k-' + norm(titulo).replace(/ /g, '-').slice(0, 100) + '--' + claveAutor(autor)).slice(0, 200); }
export const isbnLimpio = (s) => String(s || '').replace(/[^0-9Xx]/g, '').toLowerCase();

/* Huella de una portada (dHash de 64 bits): dos imágenes casi iguales dan huellas casi iguales,
   aunque cambien el tamaño, la compresión o un poco el color. */
export function huellaImagen(src) {
  return new Promise((ok) => {
    const im = new Image();
    im.onload = () => {
      try {
        const c = document.createElement('canvas'); c.width = 9; c.height = 8;
        const x = c.getContext('2d', { willReadFrequently: true }); x.drawImage(im, 0, 0, 9, 8);
        const p = x.getImageData(0, 0, 9, 8).data; let bits = '';
        for (let y = 0; y < 8; y++) for (let i = 0; i < 8; i++) {
          const a = (y * 9 + i) * 4, b = a + 4;
          bits += (p[a] * .3 + p[a + 1] * .59 + p[a + 2] * .11) > (p[b] * .3 + p[b + 1] * .59 + p[b + 2] * .11) ? '1' : '0';
        }
        ok(bits);
      } catch (e) { ok(''); }
    };
    im.onerror = () => ok(''); im.src = src;
  });
}
export function distanciaHuellas(a, b) { if (!a || !b || a.length !== b.length) return 99; let n = 0; for (let i = 0; i < a.length; i++) if (a[i] !== b[i]) n++; return n; }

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

/* ---------- imagen para compartir (1080×1350, Instagram) ---------- */
const cargaImg = (src) => new Promise((ok, ko) => { const i = new Image(); i.onload = () => ok(i); i.onerror = ko; i.src = src; });
function lineas(g, txt, max) {
  const out = []; let cur = '';
  for (const w of String(txt).split(/\s+/)) { const t = cur ? cur + ' ' + w : w; if (g.measureText(t).width > max && cur) { out.push(cur); cur = w; } else cur = t; }
  if (cur) out.push(cur); return out;
}
export async function imagenCompartir(l, portada) {
  await document.fonts.load('600 56px Fraunces'); await document.fonts.load('700 30px "Nunito Sans"'); await document.fonts.load('600 30px "Nunito Sans"');
  const W = 1080, H = 1350, c = document.createElement('canvas'); c.width = W; c.height = H; const g = c.getContext('2d');
  const bg = g.createLinearGradient(0, 0, 0, H); bg.addColorStop(0, '#F8EBD3'); bg.addColorStop(1, '#EAD3AE'); g.fillStyle = bg; g.fillRect(0, 0, W, H);
  const glow = g.createRadialGradient(W / 2, 600, 40, W / 2, 600, 700); glow.addColorStop(0, 'rgba(255,247,232,0.9)'); glow.addColorStop(1, 'rgba(255,247,232,0)');
  g.fillStyle = glow; g.fillRect(0, 0, W, H);
  g.strokeStyle = 'rgba(201,142,34,0.55)'; g.lineWidth = 3; g.strokeRect(36, 36, W - 72, H - 72);
  g.textAlign = 'center'; g.fillStyle = '#B0483C';
  g.font = '700 40px "Nunito Sans"'; g.letterSpacing = '6px'; g.fillText(antesDelEstreno() ? 'DESDE EL ' + ESTRENO_TXT.toUpperCase() + ', MI LIBRO EN' : 'MI LIBRO YA ESTÁ EN', W / 2, 122); g.letterSpacing = '0px';
  const logo = await cargaImg('img/lectoteca-nombre.webp'); const lw = 470, lh = lw * logo.height / logo.width; g.drawImage(logo, (W - lw) / 2, 146, lw, lh);
  let y = 146 + lh + 46;
  if (portada) {
    const cv = await cargaImg(portada); const k = Math.min(500 / cv.width, 680 / cv.height);
    const cw = cv.width * k, ch = cv.height * k, cx = (W - cw) / 2;
    g.save(); g.shadowColor = 'rgba(60,30,10,0.35)'; g.shadowBlur = 44; g.shadowOffsetY = 20; g.fillStyle = '#000'; g.fillRect(cx, y, cw, ch); g.restore();
    g.drawImage(cv, cx, y, cw, ch);
    try { const s = await cargaImg(l.fundador ? 'img/sello_fundador_rojo.webp' : (l.tipo === 'editorial' ? 'img/sello_editorial.webp' : 'img/sello_indie.webp')); const ss = 160; g.drawImage(s, cx + cw - ss * 0.6, y + ch - ss * 0.78, ss, ss); } catch (e) {}
    y += ch + 92;
  }
  g.fillStyle = '#6E2230'; g.font = '600 56px Fraunces';
  for (const ln of lineas(g, l.titulo, 900).slice(0, 2)) { g.fillText(ln, W / 2, y); y += 62; }
  g.fillStyle = '#7A6450'; g.font = '600 32px "Nunito Sans"'; g.fillText(l.autor, W / 2, y + 4);
  g.fillStyle = '#6E2230'; g.font = '700 30px "Nunito Sans"'; g.fillText(antesDelEstreno() ? 'Búscalo en la app desde el ' + ESTRENO_TXT + ' · Gratis en Google Play' : 'Búscalo en la app · Disponible en Google Play', W / 2, H - 62);
  return c;
}
export function descargarCanvas(c, nombre) {
  c.toBlob((b) => { const a = document.createElement('a'); a.href = URL.createObjectURL(b); a.download = nombre; document.body.appendChild(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(a.href), 4000); }, 'image/png');
}
