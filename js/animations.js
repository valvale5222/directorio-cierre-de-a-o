/* =========================================================================
   ANIMACIONES · contadores, crecimiento de barras y trazado de líneas
   ========================================================================= */
function countUp(el, to, f = v => trimN(v, 2), dur = 1500) {
  if (RM.matches) { el.textContent = f(to); return; }
  const t0 = performance.now();
  const step = t => { const k = Math.min(1, (t - t0) / dur), e = 1 - Math.pow(1 - k, 3); el.textContent = f(to * e); if (k < 1) requestAnimationFrame(step); };
  requestAnimationFrame(step); later(() => el.textContent = f(to), dur + 150);
}

/** Crecimiento de barras (.grow). Con data-g las barras se escalonan por grupo (data-dl suma un retardo propio)
    y los rótulos .vlab del mismo grupo aparecen cuando su barra termina de crecer: cifras sincronizadas, sin saltos. */
function growSvg(svg, d = .1, st = .03, dur = .9) {
  $$('.grow', svg).forEach((r, i) => {
    const g = r.dataset.g != null ? +r.dataset.g : i;
    r.style.transform = 'scaleY(0)'; r.style.transformBox = 'fill-box'; r.style.transformOrigin = '50% 100%';
    r.style.transition = `transform ${dur}s cubic-bezier(.2,.8,.2,1) ${d + g * st + (+r.dataset.dl || 0)}s`;
  });
  $$('.vlab', svg).forEach(t => {
    const g0 = d + (+t.dataset.g || 0) * st, dl = +t.dataset.dl || 0;
    if (t.dataset.h) {
      // el valor acompaña a su barra: parte desde la base y sube con ella, con la misma curva y duración
      t.style.opacity = 0; t.style.transform = `translateY(${t.dataset.h}px)`;
      t.style.transition = `opacity .35s ease ${g0 + dur * .12}s, transform ${dur + dl}s cubic-bezier(.2,.8,.2,1) ${g0}s`;
    } else {
      const w = g0 + dur * .72 + dl;
      t.style.opacity = 0; t.style.transform = 'translateY(10px)';
      t.style.transition = `opacity .4s ease ${w}s, transform .45s cubic-bezier(.2,.8,.2,1) ${w}s`;
    }
  });
  requestAnimationFrame(() => requestAnimationFrame(() => {
    $$('.grow', svg).forEach(r => r.style.transform = 'scaleY(1)');
    $$('.vlab', svg).forEach(t => { t.style.opacity = 1; t.style.transform = 'none'; });
  }));
}

/** Trazado de líneas (.draw); los elementos .after (cifras, marcadores) aparecen suavemente al terminar el trazado. */
function drawLines(svg, dur = 1.1, st = .08) {
  // Web Animations: el trazado se reproduce siempre (la transición CSS se omitía al redibujar el SVG)
  const ps = $$('.draw', svg), ease = 'cubic-bezier(.3,.7,.2,1)';
  ps.forEach((p, i) => { const l = p.getTotalLength(); p.style.strokeDasharray = l;
    p.animate([{ strokeDashoffset: l }, { strokeDashoffset: 0 }], { duration: dur * 1000, delay: i * st * 1000, easing: ease, fill: 'backwards' }); });
  const end = dur + Math.max(0, ps.length - 1) * st;
  $$('.after', svg).forEach(g => g.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 500, delay: Math.max(0, end - .1) * 1000, easing: 'ease', fill: 'backwards' }));
}

/** Interpolación breve entre el valor anterior y el nuevo (filtros): no bloquea ni retrasa el resto de la vista. */
function tweenNum(el, from, to, f, dur = 450) {
  if (!el) return;
  if (RM.matches || from === to) { el.textContent = f(to); return; }
  const t0 = performance.now(), tok = (el._tw = (el._tw || 0) + 1);
  const step = t => { if (el._tw !== tok) return; const k = Math.min(1, (t - t0) / dur), e = 1 - Math.pow(1 - k, 3); el.textContent = f(from + (to - from) * e); if (k < 1) requestAnimationFrame(step); };
  el.textContent = f(from); requestAnimationFrame(step);
}
