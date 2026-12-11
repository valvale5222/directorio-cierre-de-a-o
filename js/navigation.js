/* =========================================================================
   NAVEGACIÓN · escalado del escenario, actos, transición de capítulo,
   teclado, gestos táctiles y entrada a cada vista (sin recargas)
   ========================================================================= */
function fit() { SCALE = Math.min(innerWidth / 1920, innerHeight / 1080); stage.style.transform = `translate(-50%,-50%) scale(${SCALE})`; }
addEventListener('resize', fit); fit();

const slides = $$('.slide');
/* cuatro actos narrativos: ix = posiciones de sus vistas (el orden lo da index.html) */
const ACTS = [ { t:'Resultados y perspectiva', ix:[1,2,3,4,5] }, { t:'Evolución del negocio', ix:[6,7,8,9] },
  { t:'Gestión comercial', ix:[10,11,12,13] }, { t:'Consolidación comercial', ix:[14,15] } ];
/* el número de cada vista se toma de su posición en la secuencia */
slides.forEach((s, i) => { const b = s.querySelector('.eyebrow b'); if (b) b.textContent = String(i + 1).padStart(2, '0'); });
/** Rueda 3D (components/nav-wheel.js): explorar no activa vistas; solo la vista elegida entra.
    Si la navegación está ocupada (transición de bloque), la rueda vuelve a la vista vigente. */
const WHEEL = navWheel($('#wheel'), slides.map(s => s.dataset.title), n => { go(n); later(() => WHEEL.set(cur), 420); });
/** Indicador de bloque narrativo: el isotipo se compone por fases
    (I: engranaje · II: + brazo superior · III: + brazos centrales · IV: isotipo completo). Es el único indicador de avance;
    sus piezas solo cambian al pasar de un bloque a otro, nunca entre vistas del mismo bloque. */
$('#acts').innerHTML = `<div class="iso"><span class="ghost"></span>${ACTS.map((a, i) => `<button class="pc p${i + 1}" data-go="${a.ix[0]}" title="${a.t}"></button>`).join('')}</div>`
  + `<div class="isot"><b id="isoN"></b><span id="isoT"></span></div>`;
let ACT = -1;
function isoProgress(na) {
  if (na === ACT) return; ACT = na;
  const a = ACTS[na - 1], el = $('#acts');
  ACTS.forEach((x, i) => el.classList.toggle('f' + (i + 1), na >= i + 1));
  el.classList.toggle('cov0', na === 0);
  $('#isoN').textContent = '';
  $('#isoT').textContent = a ? a.t : 'Inicio';
}

let cur = -1, BUSY = false;
const enterView = n => { const f = DC.enter[slides[n].dataset.view]; f && f(); };

function go(n, quiet) {
  n = Math.max(0, Math.min(slides.length - 1, n)); if (n === cur || BUSY) return;
  closeFocus(); hideTip();
  const pa = cur >= 0 ? +slides[cur].dataset.act : 0, na = +slides[n].dataset.act;
  const sw = () => {
    const prev = slides[cur];
    slides.forEach((s, i) => { s.classList.toggle('active', i === n); s.classList.toggle('past', i < n); });
    stage.classList.toggle('dark', slides[n].hasAttribute('data-dark'));
    stage.classList.toggle('cover', n === 0);
    isoProgress(na);
    $('#counter').innerHTML = `${String(n + 1).padStart(2, '0')} <i>/ ${slides.length}</i>`;
    WHEEL.set(n);
    history.replaceState(null, '', '#' + (n + 1));
    closeModal(); cur = n;
    if (prev && DC.leave[prev.dataset.view]) DC.leave[prev.dataset.view]();
    if (!quiet) enterView(n);
  };
  // transición de bloque narrativo: solo al cambiar de bloque (I → II → III); la vista cambia bajo la capa, sin espera
  if (!quiet && na > 0 && na !== pa) {
    const a = ACTS[na - 1], ov = $('#actov');
    $('#avN').textContent = ''; $('#avT').innerHTML = `<span>${a.t}</span>`;
    ov.className = `actov b${na} ${na > pa ? 'fw' : 'bk'}`; void ov.offsetWidth; ov.classList.add('run');
    clearTimeout(ov._t); ov._t = setTimeout(() => ov.classList.remove('run'), 1500);
    BUSY = true; setTimeout(() => { BUSY = false; sw(); }, 220);
  } else sw();
}

document.addEventListener('click', e => { const g = e.target.closest('[data-go]'); if (g) go(+g.dataset.go); });
$('#prev').onclick = () => go(cur - 1); $('#next').onclick = () => go(cur + 1);
const toggleFS = () => document.fullscreenElement ? document.exitFullscreen() : document.documentElement.requestFullscreen().catch(() => {});
$('#fs').onclick = toggleFS;
addEventListener('keydown', e => {
  if (e.key === 'Escape') { if ($('#modal').classList.contains('on')) closeModal(); else closeFocus(); return; }
  if ($('#modal').classList.contains('on') || FOC) return;
  if (['ArrowRight','PageDown',' '].includes(e.key)) { e.preventDefault(); go(cur + 1); }
  else if (['ArrowLeft','PageUp'].includes(e.key)) { e.preventDefault(); go(cur - 1); }
  else if (e.key === 'Home') go(0); else if (e.key === 'End') go(slides.length - 1);
  else if (e.key.toLowerCase() === 'f') toggleFS();
});
let tx0 = null;
// el arrastre sobre la rueda no cuenta como gesto de cambio de vista
addEventListener('touchstart', e => tx0 = e.touches.length === 1 && !e.target.closest('#wheel') ? e.touches[0].clientX : null, { passive: true });
addEventListener('touchend', e => { if (tx0 === null || $('#modal').classList.contains('on') || FOC) return; const dx = e.changedTouches[0].clientX - tx0; if (Math.abs(dx) > 60) go(cur + (dx < 0 ? 1 : -1)); tx0 = null; });
