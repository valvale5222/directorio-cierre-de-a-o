/* =========================================================================
   VISTA · Cierre estratégico · compromiso 2027
   Dos pilares (Diversificación · Sinergia del grupo) como columnas fotográficas
   con profundidad 3D sutil. Estado inicial: dos columnas iguales. Al seleccionar
   una, se expande al 70 % (galería con reproducción automática + mensaje) y la
   otra se repliega al 30 % mostrando su fotografía y mensaje; desde ahí se puede
   cambiar de pilar o contraer (Esc) para volver a las dos columnas. Sin modales.
   ========================================================================= */
DC.mount(`
<section data-view="cierre" class="slide s11" data-act="4" data-title="Seguimos construyendo">
  <div class="ph"></div><div class="sh"></div>
  <div class="wrap" id="cwrap">
    <div class="eyebrow a" style="--i:0"><b>00</b>Seguimos construyendo</div>
    <h2 class="a" style="--i:1">Consolidar lo construido.<span>Impulsar lo que sigue.</span></h2>
    <div class="ax3 a" style="--i:3" id="ax3"></div>
    <div class="closing a" style="--i:6"><b>Un equipo. Una estrategia. <em>Un objetivo compartido.</em></b><img src="assets/img/logo-grupo-navy.png" alt="Grupo Friopacking"></div>
  </div>
</section>
`);

(() => {
  const AX = [
    // mos: composición fija de tres fotografías (1 principal + 2 complementarias) en lugar de carrusel
    { t:'Diversificación', i:'layers', c:'#5EEAD4', p:'Crecimiento hacia nuevos sectores, mercados y soluciones.', mos:true },
    { t:'Sinergia del grupo', i:'link', c:'#C4B5FD', p:'Integración de capacidades y generación de oportunidades comerciales conjuntas.' }
  ];
  const GAL = DATA.galeriaCompromiso || {}, DUR = 4500;
  let sel = null, gi = 0, timer = null;
  const cover = a => (GAL[a.t] || [])[0];

  $('#ax3').innerHTML = AX.map((a, i) => `<div class="axc p${i}" data-i="${i}" style="--c:${a.c}" tabindex="0">
      <div class="axbg" style="${cover(a) ? `background-image:url('${cover(a)}')` : ''}"></div><div class="axsh"></div>
      <div class="axf"><div class="n">${String(i + 1).padStart(2, '0')}</div><div class="ai">${ic(a.i)}</div><h3>${a.t}</h3><p>${a.p}</p>
        <span class="axgo">Ver pilar ${ic('arrow')}</span></div>
      <div class="axv"><div class="ai">${ic(a.i)}</div><h3>${a.t}</h3><p>${a.p}</p><span class="axgo">Ver pilar ${ic('arrow')}</span></div>
      <div class="axx"></div>
    </div>`).join('');

  /* pilar expandido (70 %): galería con reproducción automática + mensaje protagonista */
  function detail(i) {
    const a = AX[i], ph = GAL[a.t] || [];
    const gal = a.mos && ph.length > 1
      ? `<div class="axg axm">${ph.map((src, k) => `<div class="axq${k ? ' sec' : ''}" style="--k:${k}"><img src="${src}" alt="" decoding="async"></div>`).join('')}</div>`
      : `<div class="axg ${ph.length === 1 ? 'one' : ''}">${ph.length ? ph.map((src, k) => `<div class="axs ${k === 0 ? 'on' : ''}"><div class="axb" style="background-image:url('${src}')"></div><img src="${src}" alt="" decoding="async"></div>`).join('')
        : `<div class="axs on">${slot('Fotografías del pilar', 'camera', 'Espacio para evidencia')}</div>`}
        ${ph.length > 1 ? `<div class="axdots">${ph.map((_, k) => `<button data-k="${k}" class="${k === 0 ? 'on' : ''}"></button>`).join('')}</div><div class="axbar"><s></s></div>` : ''}</div>`;
    return `${gal}
      <div class="axi"><div class="axh"><span class="n2">${String(i + 1).padStart(2, '0')}</span><button class="ib axc0" data-x title="Contraer (Esc)">${ic('shrink')}</button></div>
        <div class="ai">${ic(a.i)}</div><h3>${a.t}</h3><p>${a.p}</p></div>`;
  }
  function slideTo(k) {
    const box = $(`#ax3 .axc[data-i="${sel}"] .axg`); if (!box) return;
    const ss = $$('.axs', box); if (!ss.length) return;
    gi = (k + ss.length) % ss.length;
    ss.forEach((s, j) => s.classList.toggle('on', j === gi));
    $$('.axdots button', box).forEach((b, j) => b.classList.toggle('on', j === gi));
    const bar = $('.axbar s', box); if (!bar) return; bar.style.transition = 'none'; bar.style.width = 0;
    requestAnimationFrame(() => requestAnimationFrame(() => { bar.style.transition = `width ${DUR}ms linear`; bar.style.width = '100%'; }));
  }
  const stop = () => { clearInterval(timer); timer = null; };
  const play = () => { stop(); if (!AX[sel].mos && (GAL[AX[sel].t] || []).length > 1) timer = setInterval(() => slideTo(gi + 1), DUR); };

  function render() {
    $('#cwrap').classList.toggle('ex', sel != null);
    $('#ax3').classList.toggle('sel', sel != null);
    $$('#ax3 .axc').forEach((el, i) => {
      const on = sel === i, x = $('.axx', el);
      el.classList.toggle('on', on);
      el.classList.toggle('lf', sel != null && i < sel); el.classList.toggle('rt', sel != null && i > sel);
      if (on) { x.innerHTML = detail(i); x.classList.remove('in'); void x.offsetWidth; x.classList.add('in'); }
      else if (x.innerHTML) later(() => { if (sel !== i) x.innerHTML = ''; }, 600);
    });
    stop();
    if (sel != null) { gi = 0; later(() => { slideTo(0); play(); }, 450); }
  }
  $$('#ax3 .axc').forEach(el => el.onclick = e => {
    const i = +el.dataset.i;
    if (e.target.closest('[data-x]')) { sel = null; return render(); }
    const d = e.target.closest('.axdots button'); if (d) { slideTo(+d.dataset.k); return play(); }
    if (sel !== i) { sel = i; render(); }
  });
  addEventListener('keydown', e => { if (e.key === 'Escape' && sel != null && $('.s11').classList.contains('active')) { sel = null; render(); } });
  DC.enter['cierre'] = () => { sel = null; render(); };
  DC.leave['cierre'] = () => { stop(); };
})();
