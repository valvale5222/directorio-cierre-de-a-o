/* =========================================================================
   NÚCLEO · utilidades DOM, catálogos, iconos y registro de vistas
   ========================================================================= */
/** Registro de vistas: cada archivo de views/ monta su sección y registra su función de entrada. */
const DC = {
  enter: {},
  /** salida opcional de una vista: detiene temporizadores y animaciones propias al ocultarse */
  leave: {},
  mount(html) { document.getElementById('actov').insertAdjacentHTML('beforebegin', html.trim()); }
};
const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
const sum = a => a.reduce((x, y) => x + y, 0);
// temporizadores de animación: se registran para poder cancelarlos al cambiar de vista (clearLater)
const _LT = new Set();
const later = (fn, ms = 60) => { const id = setTimeout(() => { _LT.delete(id); fn(); }, ms); _LT.add(id); return id; };
const clearLater = () => { _LT.forEach(clearTimeout); _LT.clear(); };
const RM = matchMedia('(prefers-reduced-motion: reduce)');   // movimiento reducido del sistema
const MES = ['Ene','Feb','Mar','Abr','May','Jun','Jul','Ago','Set','Oct','Nov','Dic'];
const MESL = ['enero','febrero','marzo','abril','mayo','junio','julio','agosto','setiembre','octubre','noviembre','diciembre'];
const ZONAS = ['NORTE', 'CENTRO', 'SUR'];
const ZL = z => DATA.zonas[z].lbl, ZC = z => DATA.zonas[z].c;
const PC = p => DATA.probColor[[80, 60, 40, 20, 0].find(v => (p || 0) >= v)];   // color por tramo de probabilidad
const EJZ = z => DATA.ejecutivos.find(e => e.zona === z);
const foto = id => `assets/team/${id}.jpg`;
const title = s => String(s || '').toLowerCase().replace(/(^|[\s(\/-])([a-záéíóúñ])/g, (m, a, b) => a + b.toUpperCase()).replace(/\bs\.a\.c\.|\bs\.r\.l\.?|\bs\.a\.?(?![a-z])|\b(sac|sa|srl|eirl|iqf|ecla)\b/gi, x => x.toUpperCase()).replace(/\b(\d+)([a-z])\b/g, (m, d, l) => d + l.toUpperCase());   // p. ej. «2m» → «2M»
const short = s => title(s).replace(/\s+(S\.A\.C\.|S\.A\.|S\.R\.L\.|SAC|SA|Sociedad Anonima)$/, '');
const hash = s => { let h = 7; for (const ch of String(s)) h = (h * 31 + ch.charCodeAt(0)) >>> 0; return h; };
const initials = s => title(s).replace(/\b(S\.A\.C\.|S\.A\.|S\.R\.L\.|SAC|SA)\b/g, '').split(/\s+/).filter(w => w.length > 2 || /^[A-Z&]/.test(w)).slice(0, 2).map(w => w[0]).join('').toUpperCase();
const cumul = a => a.reduce((acc, v) => (acc.push((acc.at(-1) || 0) + v), acc), []);
const niceMax = v => { const p = Math.pow(10, Math.floor(Math.log10(v))), n = v / p; return (n <= 1 ? 1 : n <= 2 ? 2 : n <= 2.5 ? 2.5 : n <= 5 ? 5 : 10) * p; };
const IC = {
  arrow:'<path d="M5 12h14M13 6l6 6-6 6"/>', left:'<path d="M15 6l-6 6 6 6"/>', right:'<path d="M9 6l6 6-6 6"/>',
  full:'<path d="M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5"/>', x:'<path d="M6 6l12 12M18 6L6 18"/>',
  expand:'<path d="M14 4h6v6M10 20H4v-6M20 4l-7 7M4 20l7-7"/>', shrink:'<path d="M4 14h6v6M20 10h-6V4M10 14l-7 7M14 10l7-7"/>',
  info:'<circle cx="12" cy="12" r="9"/><path d="M12 11v5M12 8h.01"/>', image:'<rect x="3" y="4" width="18" height="16" rx="2"/><circle cx="9" cy="10" r="2"/><path d="M21 16l-5-5-8 9"/>',
  cube:'<path d="M12 2l9 5v10l-9 5-9-5V7z"/><path d="M12 22V12M21 7l-9 5-9-5"/>', plan:'<rect x="3" y="3" width="18" height="18" rx="2"/><path d="M3 9h8v12M11 14h10M15 3v6"/>',
  schema:'<circle cx="6" cy="6" r="2.5"/><circle cx="18" cy="6" r="2.5"/><circle cx="12" cy="18" r="2.5"/><path d="M8 7.5l3 8M16 7.5l-3 8M8.5 6h7"/>',
  camera:'<path d="M4 7h3l2-3h6l2 3h3v13H4z"/><circle cx="12" cy="13" r="4"/>', screen:'<rect x="3" y="4" width="18" height="12" rx="2"/><path d="M8 20h8M12 16v4"/>',
  search:'<circle cx="11" cy="11" r="6"/><path d="M20 20l-4-4"/>', pin:'<path d="M12 21s-6-5.5-6-11a6 6 0 0112 0c0 5.5-6 11-6 11z"/><circle cx="12" cy="10" r="2"/>',
  user:'<circle cx="12" cy="8" r="4"/><path d="M4 21c1-4 4.5-6 8-6s7 2 8 6"/>', users:'<circle cx="9" cy="8" r="3.5"/><path d="M2 20c.8-3.5 3.5-5.5 7-5.5s6.2 2 7 5.5"/><circle cx="17" cy="9" r="2.5"/><path d="M17 14c2.5 0 4.3 1.5 5 4"/>',
  shield:'<path d="M12 3l8 3v6c0 5-3.5 8-8 9-4.5-1-8-4-8-9V6z"/><path d="M9 12l2 2 4-4"/>', target:'<circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="5"/><circle cx="12" cy="12" r="1"/>',
  loop:'<path d="M4 12a8 8 0 0114-5l2 2M20 12a8 8 0 01-14 5l-2-2M20 4v5h-5M4 20v-5h5"/>', bolt:'<path d="M13 2L4 14h7l-1 8 9-12h-7z"/>',
  trend:'<path d="M3 17l6-6 4 4 8-8M15 7h6v6"/>', link:'<path d="M10 14a4 4 0 006 0l3-3a4 4 0 00-6-6l-1 1M14 10a4 4 0 00-6 0l-3 3a4 4 0 006 6l1-1"/>',
  plano:'<rect x="3" y="4" width="18" height="16" rx="1.5"/><path d="M3 10h7v10M10 14h11M15 4v6"/>',
  doc:'<path d="M6 3h8l4 4v14H6z"/><path d="M14 3v4h4M9 13h6M9 17h6"/>', cap:'<path d="M2 9l10-5 10 5-10 5z"/><path d="M6 11v5c2 2 10 2 12 0v-5"/>',
  snow:'<path d="M12 2v20M4.9 6l14.2 12M4.9 18L19.1 6M9 4l3 2 3-2M9 20l3-2 3 2"/>', build:'<path d="M3 21h18M5 21V9l7-5 7 5v12M9 21v-6h6v6"/>',
  factory:'<path d="M3 21V10l6 4V10l6 4V6h6v15z"/><path d="M7 18h2M12 18h2M17 18h2"/>', clock:'<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',
  layers:'<path d="M12 3l9 5-9 5-9-5z"/><path d="M3 13l9 5 9-5"/>', undo:'<path d="M9 14L4 9l5-5"/><path d="M4 9h10a6 6 0 010 12h-3"/>',
  heart:'<path d="M12 20s-7-4.5-7-10a4 4 0 017-2.6A4 4 0 0119 10c0 5.5-7 10-7 10z"/>', plus:'<circle cx="12" cy="12" r="9"/><path d="M12 8v8M8 12h8"/>',
  chip:'<rect x="6" y="6" width="12" height="12" rx="2"/><path d="M9 2v4M15 2v4M9 18v4M15 18v4M2 9h4M2 15h4M18 9h4M18 15h4"/>', rocket:'<path d="M5 15c-1.5 1.5-2 5-2 5s3.5-.5 5-2M9 15l-3-3c1-4 4-8 10-9 0 0 .5 6-9 12z"/><circle cx="15" cy="9" r="1.5"/>',
  grid:'<rect x="3" y="3" width="7" height="7" rx="1.5"/><rect x="14" y="3" width="7" height="7" rx="1.5"/><rect x="3" y="14" width="7" height="7" rx="1.5"/><rect x="14" y="14" width="7" height="7" rx="1.5"/>',
  megaphone:'<path d="M3 10v4h4l7 4V6L7 10z"/><path d="M18 8a5 5 0 010 8"/>', sprout:'<path d="M12 21V11M12 11c0-4-3-6-7-6 0 4 3 6 7 6zM12 13c0-4 3-6 7-6 0 4-3 6-7 6z"/>'
};
const ic = n => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">${IC[n] || ''}</svg>`;
function paintIcons(root = document) { $$('[data-ic]', root).forEach(el => { if (!el.dataset.done) { el.insertAdjacentHTML('afterbegin', ic(el.dataset.ic)); el.dataset.done = 1; } }); }

/** Texto SVG con la tipografía del sistema */
const T = (x, y, s, { sz = 16, w = 600, f = 'Inter', c = '#64748B', a = 'start', ex = '' } = {}) => `<text x="${x}" y="${y}" text-anchor="${a}" font-family="${f}" font-weight="${w}" font-size="${sz}" fill="${c}" ${ex}>${s}</text>`;
