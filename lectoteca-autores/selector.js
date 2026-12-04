/* Lectoteca · autores — desplegables con el aspecto de Lectoteca.
   El <select> de verdad se queda (guarda el valor y avisa con «change»); encima va un botón que abre una hoja
   con las opciones, en vez de la ventana gris de Android. */
const ABIERTOS = [];
function etiqueta(sel) { const o = sel.options[sel.selectedIndex]; return o ? o.textContent : ''; }
function refrescar(sel) {
  const b = sel._lt; if (!b) return;
  const vacio = !sel.value;
  b.querySelector('.txt').textContent = etiqueta(sel) || 'Elige una opción…';
  b.classList.toggle('vacio', vacio);
}
function cerrar() {
  const h = ABIERTOS.pop(); if (!h) return;
  h.classList.remove('on'); document.body.classList.remove('hoja-abierta');
  setTimeout(() => h.remove(), 200);
  if (h._sel && h._sel._lt) h._sel._lt.focus();
}
function abrir(sel) {
  const lab = document.querySelector('label[for="' + sel.id + '"]');
  const titulo = lab ? lab.childNodes[0].textContent.trim() : '';
  const h = document.createElement('div'); h.className = 'hoja'; h._sel = sel;
  h.innerHTML = '<div class="hoja-fondo"></div><div class="hoja-panel" role="dialog" aria-modal="true" aria-label="' + titulo.replace(/"/g, '&quot;') + '">' +
    '<div class="hoja-asa"></div><div class="hoja-tit"></div><div class="hoja-lista" role="listbox"></div></div>';
  h.querySelector('.hoja-tit').textContent = titulo;
  const L = h.querySelector('.hoja-lista');
  for (const o of sel.options) {
    if (!o.value) continue;                                   // «Elige…» no es una opción
    const b = document.createElement('button'); b.type = 'button'; b.className = 'hoja-op' + (o.value === sel.value ? ' on' : '');
    b.setAttribute('role', 'option'); b.setAttribute('aria-selected', o.value === sel.value);
    b.innerHTML = '<span></span><i aria-hidden="true"></i>'; b.firstChild.textContent = o.textContent;
    b.onclick = () => { sel.value = o.value; sel.dispatchEvent(new Event('change', { bubbles: true })); refrescar(sel); cerrar(); };
    L.appendChild(b);
  }
  h.querySelector('.hoja-fondo').onclick = cerrar;
  document.body.appendChild(h); document.body.classList.add('hoja-abierta'); ABIERTOS.push(h);
  requestAnimationFrame(() => { h.classList.add('on'); const on = L.querySelector('.on') || L.firstChild; if (on) { on.scrollIntoView({ block: 'center' }); on.focus({ preventScroll: true }); } });
}
document.addEventListener('keydown', (e) => { if (e.key === 'Escape' && ABIERTOS.length) cerrar(); });

export function mejorarSelects(raiz = document) {
  for (const sel of raiz.querySelectorAll('select:not([data-nativo])')) {
    if (sel._lt) { refrescar(sel); continue; }
    const b = document.createElement('button'); b.type = 'button'; b.className = 'selbtn'; b.setAttribute('aria-haspopup', 'listbox');
    b.innerHTML = '<span class="txt"></span><svg viewBox="0 0 24 24" aria-hidden="true"><path d="m6 9 6 6 6-6" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg>';
    b.onclick = () => abrir(sel);
    sel._lt = b; sel.classList.add('sel-oculto'); sel.tabIndex = -1; sel.after(b);
    const lab = document.querySelector('label[for="' + sel.id + '"]'); if (lab) lab.onclick = (e) => { if (e.target === lab) { e.preventDefault(); b.focus(); } };
    sel.addEventListener('change', () => refrescar(sel));
    refrescar(sel);
  }
}
window.refrescarSelects = () => mejorarSelects();
mejorarSelects();
