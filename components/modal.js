/* =========================================================================
   MODAL · ficha centrada reutilizable
   ========================================================================= */
/** flat: cabecera compacta sobre fondo blanco (sin bloque oscuro) · bare: sin cabecera (el cuerpo trae la suya), solo el cierre */
function modal({ c = '#2EC4A6', ey = '', t = '', sub = '', body = '', wide = false, flat = false, bare = false }) {
  const m = $('#modal'); m.style.setProperty('--mc', c); m.classList.toggle('wide', wide); m.classList.toggle('flat', flat); m.classList.toggle('bare', bare);
  $('#mhd').innerHTML = `<div class="mey">${ey}</div><h3>${t}</h3>${sub ? `<div class="msub">${sub}</div>` : ''}<button class="ib x" id="mx">${ic('x')}</button>`;
  $('#mbd').innerHTML = body; $('#mbd').scrollTop = 0; $('#mx').onclick = closeModal;
  m.classList.add('on'); $('#scrim').classList.add('on'); hideTip();
}
function closeModal() { $('#modal').classList.remove('on'); $('#scrim').classList.remove('on'); }
$('#scrim').onclick = closeModal;

