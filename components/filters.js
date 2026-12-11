/* =========================================================================
   FILTROS · control segmentado con indicador animado
   ========================================================================= */
function seg(el, cb) {
  const pill = $('.pill', el), btns = $$('button', el);
  const place = b => { if (!b) return; pill.style.left = b.offsetLeft + 'px'; pill.style.width = b.offsetWidth + 'px'; };
  btns.forEach(b => b.onclick = () => { btns.forEach(x => x.classList.toggle('on', x === b)); place(b); cb(b.dataset.v); });
  el._place = () => place($('button.on', el));
  el._set = v => { btns.forEach(x => x.classList.toggle('on', x.dataset.v === v)); el._place(); };
  return el;
}

