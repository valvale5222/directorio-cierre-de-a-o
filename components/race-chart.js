/* =========================================================================
   CARRERA HACIA LA META (race chart)
   Un carril por ejecutivo: la barra crece mes a mes con su venta acumulada,
   la fotografía avanza en la punta de la barra y los carriles se reordenan
   según el avance. Puede superar el 100 % de la meta.
   · Escala en % de meta cuando todos los carriles tienen meta; mientras falte
     alguna, escala en $ MM (la meta de cada carril se marca con su bandera).
   · Modo «exec» (venta ejecutada) o «proy» (proyección de cierre): el tramo
     proyectado se dibuja rayado a continuación de lo ejecutado.
   · Un solo bucle requestAnimationFrame durante la animación; transform/opacity.
   lanes: [{ n, sub, tag, foto, c, cum:[acumulado por mes], desde:índice de mes de inicio,
             meta:$MM|null, proy:$MM|null }]
   ========================================================================= */
function raceChart(box, lanes, o = {}) {
  const F = lanes[0].cum.length, LBL = o.labels || MES, DUR = o.dur || 3600, pend = '<span class="pendv">Por completar</span>';
  let mode = 'exec', f = 0, raf = 0, sel = o.sel == null ? null : o.sel, scale = null, W = 0, LH = 0, ranks = [];
  const hasProy = l => l.proy != null && l.proy > 0;
  const end = l => mode === 'proy' && hasProy(l) ? l.proy : l.cum[F - 1];
  /* escala: % de meta (todas las metas cargadas) o importe */
  function calcScale() {
    if (lanes.every(l => l.meta > 0)) {
      const mx = Math.max(100, ...lanes.map(l => Math.max(l.cum[F - 1], hasProy(l) ? l.proy : 0) / l.meta * 100));
      return { pct: true, max: Math.max(125, Math.ceil(mx * 1.12 / 25) * 25) };
    }
    // escala ajustada al mayor valor: paso «redondo» (1, 2, 2.5, 5…) y máximo = múltiplo del paso
    const mx = Math.max(...lanes.map(l => Math.max(l.cum[F - 1], hasProy(l) ? l.proy : 0, l.meta || 0))) * 1.12 || 1, st = niceMax(mx / 5);
    return { pct: false, max: Math.ceil(mx / st) * st, step: st };
  }
  const fx = (l, v) => scale.pct ? v / l.meta * 100 / scale.max : v / scale.max;
  /* valor de un carril en el instante f (0 → F: meses ejecutados · F → F+1: tramo proyectado) */
  const valAt = (l, t) => {
    if (t >= F) { const e = l.cum[F - 1]; return mode === 'proy' && hasProy(l) ? e + (l.proy - e) * Math.min(1, t - F) : e; }
    const m = Math.floor(t), p = m > 0 ? l.cum[m - 1] : 0; return p + (l.cum[m] - p) * (t - m);
  };

  box.innerHTML = `<div class="rc">
    <div class="rc-mo"><b></b><span></span></div>
    <div class="rc-grid"><div class="rc-ticks"></div><div class="rc-goal"><span>Meta 100 %</span></div></div>
    <div class="rc-lanes">${lanes.map((l, i) => `<div class="rc-l" data-i="${i}" style="--c:${l.c}">
      <div class="rc-who"><b>${l.n}</b><small>${l.sub}</small>${l.tag ? `<em>${l.tag}</em>` : ''}</div>
      <div class="rc-trk"><i class="rc-rail"></i><s class="rc-fill"></s><s class="rc-proj"></s><i class="rc-flag"><span>Meta</span></i>
        <div class="rc-head"><span class="rc-ph" style="background-image:url('${l.foto}')"></span><span class="rc-val"><b class="num"></b><em class="num"></em></span></div></div>
      <div class="rc-kpi"></div></div>`).join('')}</div>
    <div class="rc-axis"></div>
  </div>`;
  const root = $('.rc', box), L = $$('.rc-l', box).map(el => ({ el, fill: $('.rc-fill', el), proj: $('.rc-proj', el), flag: $('.rc-flag', el), head: $('.rc-head', el), vb: $('.rc-val b', el), ve: $('.rc-val em', el), kpi: $('.rc-kpi', el), trk: $('.rc-trk', el) }));

  function layout() {
    scale = calcScale(); W = L[0].trk.clientWidth; LH = $('.rc-lanes', box).clientHeight / lanes.length;
    root.classList.toggle('pct', scale.pct);
    // sin metas cargadas no hay columna de indicadores: la cifra viaja con la fotografía
    root.classList.toggle('nokpi', !lanes.some(l => l.meta > 0));
    W = L[0].trk.clientWidth;
    const tk = scale.pct ? Array.from({ length: Math.floor(scale.max / 25) + 1 }, (_, i) => i * 25)
      : Array.from({ length: Math.round(scale.max / scale.step) + 1 }, (_, i) => i * scale.step);
    $('.rc-ticks', box).innerHTML = tk.map(t => `<i style="left:${t / scale.max * 100}%"></i>`).join('');
    // rótulos del eje: si no caben (< 96 px entre marcas), se muestran en marcas alternas para que no se encimen
    const ev = W / Math.max(1, tk.length - 1) < 96 ? 2 : 1;
    $('.rc-axis', box).innerHTML = tk.map((t, i) => i % ev ? '' : `<span style="left:${t / scale.max * 100}%">${scale.pct ? t + ' %' : t ? M(t) : '0'}</span>`).join('');
    $('.rc-goal', box).style.left = scale.pct ? `${100 / scale.max * 100}%` : '';
    L.forEach((e, i) => {
      const l = lanes[i];
      e.flag.style.display = !scale.pct && l.meta > 0 ? '' : 'none';
      if (!scale.pct && l.meta > 0) e.flag.style.transform = `translateX(${fx(l, l.meta) * W}px)`;
      e.el.style.height = LH + 'px';
    });
  }
  /* indicadores del carril: % de cumplimiento, meta y brecha (o excedente) */
  /* sin meta: solo la venta del carril (el aviso de datos pendientes es único y lo muestra la vista) */
  function kpi(i, v) {
    const l = lanes[i], has = l.meta > 0, p = has ? v / l.meta * 100 : null, pr = mode === 'proy' && hasProy(l);
    if (!has) return `<div class="rk-p"><b class="num">${M(v)}</b><span>${pr ? 'proyectado' : 'acumulado'}</span></div>`;
    return `<div class="rk-p cm ${p >= 100 ? 'ok' : ''}"><span>${pr ? 'Cumplimiento proyectado' : 'Cumplimiento'}</span><b class="num">${P(p)}</b></div>
      <div class="rk-r"><span>Meta</span><b>${M(l.meta)}</b></div>
      <div class="rk-r"><span>${p >= 100 ? 'Excedente' : 'Brecha'}</span><b>${M(Math.abs(l.meta - v))}</b></div>`;
  }
  function paint(t) {
    const vals = lanes.map(l => valAt(l, t));
    L.forEach((e, i) => {
      const l = lanes[i], v = vals[i], x = Math.max(0, fx(l, v)), ex = Math.max(0, fx(l, Math.min(v, l.cum[F - 1])));
      e.fill.style.transform = `scaleX(${ex.toFixed(4)})`;
      e.proj.style.transform = `translateX(${(ex * W).toFixed(1)}px) scaleX(${Math.max(0, x - ex).toFixed(4)})`;
      e.head.style.transform = `translateX(${(x * W).toFixed(1)}px)`;
      e.vb.textContent = M(v);
      e.ve.textContent = l.meta > 0 ? P(v / l.meta * 100) : '';
      e.el.classList.toggle('wait', t < l.desde);
      e.el.classList.toggle('win', l.meta > 0 && v >= l.meta);
    });
    // los carriles se reordenan según el avance (solo cuando cambia el orden)
    const ord = lanes.map((l, i) => i).sort((a, b) => fx(lanes[b], vals[b]) - fx(lanes[a], vals[a]) || a - b);
    ord.forEach((i, r) => { if (ranks[i] !== r) { ranks[i] = r; L[i].el.style.transform = `translateY(${r * LH}px)`; } });
    const m = Math.min(F - 1, Math.floor(t));
    $('.rc-mo b', box).textContent = t > F ? 'Cierre' : LBL[m];
    $('.rc-mo span', box).textContent = t > F ? 'proyección 2026' : `acumulado ${o.year || ''}`;
  }
  const finalKpis = () => L.forEach((e, i) => e.kpi.innerHTML = kpi(i, end(lanes[i])));
  function run(from, to, dur, done) {
    cancelAnimationFrame(raf); const t0 = performance.now();
    const step = t => { const k = Math.min(1, (t - t0) / dur), ez = k < .5 ? 2 * k * k : 1 - Math.pow(-2 * k + 2, 2) / 2; f = from + (to - from) * ez; paint(f);
      if (k < 1) raf = requestAnimationFrame(step); else { raf = 0; done && done(); } };
    raf = requestAnimationFrame(step);
  }
  L.forEach((e, i) => e.el.onclick = () => api.select(i));
  // tooltip opcional por carril (p. ej. importes mes a mes)
  if (o.tip) L.forEach((e, i) => tipOn(e.el, () => o.tip(i)));
  const api = {
    /** estado inicial (enero, barras en cero) sin animar */
    reset() { cancelAnimationFrame(raf); raf = 0; layout(); ranks = []; f = 0; paint(0); finalKpis(); },
    play() { api.reset(); root.classList.add('run'); run(0, mode === 'proy' ? F + 1 : F, DUR, () => root.classList.remove('run')); },
    setMode(m) { if (m === mode) return; mode = m; root.classList.toggle('proy', m === 'proy'); const a = f; layout(); finalKpis(); run(a, m === 'proy' ? F + 1 : F, 1000); },
    select(i) { sel = sel === i && o.toggle ? null : i; L.forEach((e, j) => e.el.classList.toggle('on', j === sel)); root.classList.toggle('sel', sel != null); o.onSelect && o.onSelect(sel); },
    stop() { cancelAnimationFrame(raf); raf = 0; },
    redraw() { layout(); paint(f); }
  };
  if (sel != null) L[sel].el.classList.add('on'), root.classList.add('sel');
  return api;
}
