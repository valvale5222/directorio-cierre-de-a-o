/* =========================================================================
   TOOLTIP · etiqueta flotante dentro del escenario escalado
   ========================================================================= */
const stage = $('#stage');
let SCALE = 1;
function stagePt(e) { const r = stage.getBoundingClientRect(); return [(e.clientX - r.left) / SCALE, (e.clientY - r.top) / SCALE]; }
function showTip(html, e) {
  const t = $('#tip'); t.innerHTML = html; t.classList.add('on');
  const [x, y] = stagePt(e), w = t.offsetWidth, h = t.offsetHeight;
  t.style.left = (x + 22 + w > 1900 ? x - w - 22 : x + 22) + 'px'; t.style.top = Math.max(10, Math.min(1070 - h, y - h / 2)) + 'px';
}
function hideTip() { $('#tip').classList.remove('on'); }
function tipOn(el, html) { el.addEventListener('mousemove', e => showTip(typeof html === 'function' ? html() : html, e)); el.addEventListener('mouseleave', hideTip); }


