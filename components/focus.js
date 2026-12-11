/* =========================================================================
   MODO ENFOQUE · expande un panel a ~90% de la pantalla conservando filtros e interacciones
   ========================================================================= */
/* modo enfoque (~90% de la pantalla) — mueve el panel real: conserva filtros e interacciones */
let FOC = null;
function openFocus(panel) {
  if (FOC) return closeFocus();
  const sl = panel.closest('.slide'), ph = document.createComment('focus');
  panel.before(ph); $('#fbox').appendChild(panel);
  $('#focus').classList.toggle('dk', sl.classList.contains('dk')); $('#focus').classList.add('on');
  FOC = { panel, ph }; setXp(panel, true); hideTip();
  later(() => { $$('.seg', panel).forEach(s => s._place && s._place()); panel._redraw && panel._redraw(); }, 80);
}
function closeFocus() {
  if (!FOC) return; const { panel, ph } = FOC; FOC = null;
  $('#focus').classList.remove('on'); ph.replaceWith(panel); setXp(panel, false); hideTip();
  later(() => { $$('.seg', panel).forEach(s => s._place && s._place()); panel._redraw && panel._redraw(); }, 80);
}
function setXp(panel, on) { const b = $('.xp', panel); if (b) { b.innerHTML = ic(on ? 'shrink' : 'expand'); b.title = on ? 'Cerrar modo enfoque (Esc)' : 'Ampliar'; } }
$('#fsc').onclick = closeFocus;
document.addEventListener('click', e => { const b = e.target.closest('.xp'); if (b) { const p = b.closest('[data-focus]'); if (p) openFocus(p); } });


