/* =========================================================================
   NAVEGACIÓN · escalado del escenario,
   teclado, gestos táctiles y entrada a cada vista (sin recargas)
   ========================================================================= */
function fit() { SCALE = Math.min(innerWidth / 1920, innerHeight / 1080); stage.style.transform = `translate(-50%,-50%) scale(${SCALE})`; }
addEventListener('resize', fit); fit();

/* vistas ocultas (DATA.vistasOcultas): permanecen en el DOM sin mostrarse ni formar parte de la navegación */
const OCULTAS = DATA.vistasOcultas || [];
$$('.slide').forEach(s => { if (OCULTAS.includes(s.dataset.view)) { s.hidden = true; s.classList.add('off'); } });
const slides = $$('.slide').filter(s => !s.hidden);
/* el número de cada vista se toma de su posición en la secuencia */
slides.forEach((s, i) => { const b = s.querySelector('.eyebrow b'); if (b) b.textContent = String(i + 1).padStart(2, '0'); });
/* logo original de Comercial · esquina superior derecha (solo en las vistas indicadas, sin animación) */
const LOGO_VISTAS = ['resultado', 'cumplimiento', 'hitosg', 'altovalor', 'territorio', 'nofrio', 'divers', 'negocio', 'porcerrar', 'pipeline', 'agenda'];   // todas salvo la portada (ya lo lleva)
slides.forEach(s => { if (LOGO_VISTAS.includes(s.dataset.view)) s.insertAdjacentHTML('beforeend', '<img class="cmlogo" src="assets/img/institucional/logo-comercial.png" alt="Comercial">'); });
/** Rueda 3D (components/nav-wheel.js): explorar no activa vistas; solo la vista elegida entra.
    Si la navegación está ocupada (transición de bloque), la rueda vuelve a la vista vigente. */
const WHEEL = navWheel($('#wheel'), slides.map(s => s.dataset.title), n => { go(n); later(() => WHEEL.set(cur), 420); });

let cur = -1, BUSY = false;
const enterView = n => { const f = DC.enter[slides[n].dataset.view]; f && f(); };

function go(n, quiet) {
  n = Math.max(0, Math.min(slides.length - 1, n)); if (n === cur || BUSY) return;
  closeFocus(); hideTip(); clearLater();   // cancela animaciones pendientes de la vista anterior
  // el sentido de la transición lo dan las clases .past / futuro de cada vista (sin clases en el escenario)
  const sw = () => {
    const prev = slides[cur];
    slides.forEach((s, i) => { s.classList.toggle('active', i === n); s.classList.toggle('past', i < n); });
    stage.classList.toggle('dark', slides[n].hasAttribute('data-dark'));
    stage.classList.toggle('cover', n === 0);
    $('#counter').innerHTML = `${String(n + 1).padStart(2, '0')} <i>/ ${slides.length}</i>`;
    WHEEL.set(n);
    history.replaceState(null, '', '#' + (n + 1));
    closeModal(); cur = n;
    if (prev && DC.leave[prev.dataset.view]) DC.leave[prev.dataset.view]();
    if (!quiet) enterView(n);
  };
  sw();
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
