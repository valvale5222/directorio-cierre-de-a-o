/* =========================================================================
   VISTA · Pipeline comercial 2027
   ========================================================================= */
DC.mount(`
<section data-view="pipeline" class="slide s10" data-base data-act="1" data-title="Pipeline 2027">
  <div class="headrow">
    <div>
      <div class="eyebrow a" style="--i:0"><b>00</b>Pipeline 2027<span class="eyt" id="plTot"></span></div>
      <h2 class="h a" style="--i:1" id="h10"></h2>
      <p class="hsub a" style="--i:2" id="h10s"></p>
    </div>
  </div>
  <div class="body">
    <div class="panel bubp a" style="--i:3" id="bubp" data-focus>
      <div class="flt">
        <div class="seg sm multi" id="fEt" title="Etapa comercial · selección múltiple"></div>
        <div class="seg sm multi" id="fPr" title="Probabilidad de cierre · selección múltiple"></div>
        <span style="margin-left:auto"></span>
        <button class="xp" data-ic="expand" title="Ampliar gráfico"></button>
      </div>
      <svg id="bub" viewBox="0 0 1100 520"></svg>
      <div class="pk" id="pk"></div>
    </div>
    <div class="rcol">
      <div class="panel plist a" style="--i:4">
        <div class="plh">
          <span class="label">Principales oportunidades</span>
          <b>Proyectos con importe desde $${N(DATA.pipelineMontoMin * 1000)}k</b>
          <em id="plCnt"></em>
        </div>
        <div class="pth"><span>Cliente · proyecto</span><span>Importe</span><span>Cierre</span><span>Prob.</span></div>
        <div id="plist" style="display:flex;flex-direction:column;gap:2px;flex:1;min-height:0;overflow:auto"></div>
      </div>
    </div>
  </div>
</section>
`);

(() => {
  let fMd = 'tot';
  /* Tres universos (no confundir):
     · PIPE  — Pipeline total 2027: todas las oportunidades vigentes (estados abiertos, sin PR adjudicado), referencia fija.
     · F     — Pipeline seleccionado: PIPE filtrado por etapas y probabilidades (sin restricción de importe): titular, gráfico e indicadores.
     · FL    — Principales oportunidades: F con importe ≥ AMIN ($ MM), solo para la lista.
     Probabilidad por tramos (< 20 · 20 · 40 · 60 · 80); por defecto desde PMIN % (selección inicial, no restricción). */
  const PMIN = DATA.pipelineProbMin, AMIN = DATA.pipelineMontoMin || 0;
  const ALL = BASE.pipeline, ET = DATA.etapas;
  // solo cierres 2027 (o sin fecha)
  const PIPE = ALL.filter(o => ET[o.st] && !o.pr && !pipeRetirada(o) && (!o.y || o.y >= 2027)).map(o => ({ ...o, et: o.st, m: o.m || 0, p: o.p || 0 }));
  $('#plTot').textContent = '· ' + M(sum(PIPE.map(o => o.m)));   // importe total del Pipeline 2027 (fuente: PIPELINE2027.xlsx)
  const TRS = [0, 20, 40, 60, 80], tramo = p => [...TRS].reverse().find(v => p >= v);
  const TRL = v => v ? `${v}%` : '< 20%';
  const TRP = TRS.filter(v => PIPE.some(o => tramo(o.p) === v));
  const fEt = new Set(Object.keys(ET)), fPr = new Set(TRP.filter(v => v >= PMIN));
  const ETC = { 'Prospecto':'#94A3B8', 'En proceso de cotización':'#7C8DB5', 'En análisis del cliente':'#38BDF8', 'Negociación':'#14B8A6', 'Postpuesto':'#F5A524' };
  const ZPL = { NORTE:'Norte', CENTRO:'Centro', SUR:'Sur', EXTERIOR:'Exterior' };
  // eje temporal: ene-2027 … dic-2027 + «sin fecha»
  const T0 = { y: 2027, m: 1 }, NS = (2027 - T0.y) * 12 + 12 - T0.m + 1 + 1;
  const slotOf = o => !o.y || !o.mes ? NS - 1 : Math.max(0, Math.min(NS - 2, (o.y - T0.y) * 12 + o.mes - T0.m));
  const cierre = o => !o.y || !o.mes ? 'Sin fecha' : `${MESL[o.mes - 1]} ${o.y}`;
  const pv = o => fMd === 'tot' ? o.m : o.m * o.p / 100;
  // selectores múltiples: etapas (desde los estados vigentes configurados) y tramos de probabilidad presentes en el pipeline
  $('#fEt').innerHTML = Object.entries(ET).map(([k, v]) => `<button data-v="${k}">${v}</button>`).join('');
  $('#fPr').innerHTML = TRP.map(v => `<button data-v="${v}">${TRL(v)}</button>`).join('');
  const lista = a => a.length > 1 ? a.slice(0, -1).join(', ') + ' y ' + a[a.length - 1] : a[0] || 'ninguna';
  function oppModal(o) {
    const c = ETC[o.et];
    modal({ c, ey:`Oportunidad · ${ET[o.et]} · no adjudicada`, t:title(o.n), sub:o.d || '—',
      body:`<div class="mkv"><div><span class="label">Importe estimado</span><b>${o.m ? M(o.m) : 'Por cotizar'}</b></div><div><span class="label">Probabilidad</span><b>${N(o.p)}%</b></div><div><span class="label">Ponderado</span><b>${M(o.m * o.p / 100)}</b></div><div><span class="label">Cierre estimado</span><b>${cierre(o)}</b></div></div>
      <div class="okv" style="--c:${c}">
        <div><span>Estado</span><b><i style="background:${c}"></i>${o.et}</b></div>
        <div><span>Zona · país</span><b>${ZPL[o.z] || '—'}${o.pais ? ' · ' + o.pais : ''}</b></div>
        <div><span>Sistema / alcance</span><b>${o.rf || '—'}</b></div>
        <div><span>Duración estimada</span><b>${o.dur ? N(o.dur) + (o.dur === 1 ? ' mes' : ' meses') : '—'}</b></div>
        <div class="ocm">${avatar(fotoDe(o.com), 44, c)}<div><span>Comercial</span><b>${o.com || '—'}</b></div></div>
      </div>
      <div class="note2">Una oportunidad no es venta hasta su adjudicación.</div>` });
  }
  function drawPipe() {
    const F = PIPE.filter(o => fEt.has(o.et) && fPr.has(tramo(o.p))), svg = $('#bub'), W = 1100, H = 520, L = 76, R = 30, Tp = 20, B = 46;
    const sw = (W - L - R) / NS, x = s => L + (s + .5) * sw, y = p => Tp + 34 + (1 - p / 100) * (H - Tp - B - 64);
    let h = '';
    // bandas: trimestres 2027 · sin fecha
    const bands = [[-1]]; for (let q = 0; q < 4; q++) bands.push([q * 3, q * 3 + 2, `T${q + 1} 2027`]); bands.push([NS - 1, NS - 1, 'S/F']);
    bands.forEach(([a, b, t], q) => q && (h += `<rect x="${L + a * sw}" y="${Tp}" width="${(b - a + 1) * sw}" height="${H - Tp - B}" fill="${q === 0 ? 'rgba(46,196,166,.07)' : q % 2 ? '#F6F8FB' : 'transparent'}"/>` + T(L + (a + b + 1) / 2 * sw, Tp + 20, t, { sz: 17, w: 700, c: q === 0 ? '#0F9C82' : '#94A3B8', a: 'middle', ex: 'letter-spacing="1.5"' })));
    [0, 20, 40, 60, 80, 100].forEach(p => h += `<line x1="${L}" x2="${W - R}" y1="${y(p)}" y2="${y(p)}" stroke="#E8EDF4"/>` + T(L - 12, y(p) + 7, p + '%', { sz: 19, c: '#64748B', a: 'end', w: 600 }));
    for (let s = 0; s < NS; s++) { const mi = (T0.m - 1 + s) % 12; h += T(x(s), H - 14, s === NS - 1 ? 'S/F' : MES[mi], { sz: 18, w: 600, c: '#475569', a: 'middle' }); }
    h += T(W - R, H - B - 9, 'Tamaño = importe · cifras en $ MM', { sz: 17, w: 500, c: '#64748B', a: 'end' });
    // posiciones: mes × probabilidad; separación en ambos ejes acotada a la celda (mes ± 0.6 · probabilidad ± 7 pts)
    const B2 = [...F].sort((a, b) => pv(b) - pv(a)).map(o => { const s = slotOf(o); return { o, i: PIPE.indexOf(o), r: 6 + Math.sqrt(pv(o)) * 15, x0: x(s), y0: y(o.p), cx: x(s) + ((PIPE.indexOf(o) * 37) % 9 - 4), cy: y(o.p) + ((PIPE.indexOf(o) * 53) % 7 - 3) }; });
    for (let it = 0; it < 160; it++) {
      for (let a = 0; a < B2.length; a++) for (let b = a + 1; b < B2.length; b++) {
        const A = B2[a], Bb = B2[b], dx = Bb.cx - A.cx, dy = Bb.cy - A.cy, d = Math.hypot(dx, dy) || .01, need = A.r + Bb.r + 2;
        if (d < need) { const k = (need - d) / 2 / d; A.cx -= dx * k; A.cy -= dy * k * .7; Bb.cx += dx * k; Bb.cy += dy * k * .7; } }
      B2.forEach(q => { const mx = sw * .6, my = (H - Tp - B - 64) * .07;
        q.cx = Math.max(q.x0 - mx, Math.min(q.x0 + mx, q.cx)); q.cy = Math.max(q.y0 - my, Math.min(q.y0 + my, q.cy));
        q.cx = Math.max(L + q.r * .5, Math.min(W - R - q.r * .5, q.cx)); });
    }
    B2.forEach(({ o, i, r, cx, cy }) => {
      const ex = 'pointer-events="none"';
      h += `<g class="bub" data-i="${i}"><circle cx="${cx}" cy="${cy}" r="${r}" fill="${ETC[o.et]}" fill-opacity=".86" stroke="#fff" stroke-width="2.5"/>${r >= 30
        ? T(cx, cy + 6, M(pv(o)).replace(/\sMM$/, ''), { sz: r >= 38 ? 20 : 16, w: 800, f: 'Poppins', c: '#fff', a: 'middle', ex }) : ''}</g>`; });
    if (!F.length) h += T(W / 2, H / 2, 'Sin oportunidades con este filtro', { sz: 22, w: 700, f: 'Poppins', c: '#64748B', a: 'middle' });
    svg.innerHTML = h;
    $$('#bub .bub circle').forEach((c, k) => { const r = c.getAttribute('r'); c.setAttribute('r', 0); c.style.transition = 'r .6s cubic-bezier(.34,1.56,.64,1)'; later(() => c.setAttribute('r', r), 100 + k * 18); });
    $$('#bub .bub').forEach(g => { const o = PIPE[+g.dataset.i]; g.onmouseenter = () => hlP(+g.dataset.i); g.onmouseleave = () => { hlP(null); hideTip(); }; g.onclick = () => oppModal(o);
      g.onmousemove = e => showTip(`<div class="tt">${ET[o.et]} · ${cierre(o)}</div><b>${title(o.n)}</b><div style="font:500 14px Inter;color:#94A3B8;margin:2px 0 6px">${o.d}</div><div class="tr"><span>Monto</span><b>${o.m ? M(o.m) : 'Por cotizar'}</b></div><div class="tr"><span>Probabilidad</span><b>${N(o.p)}%</b></div><div class="tr"><span>Ponderado</span><b>${M(o.m * o.p / 100)}</b></div><div class="tr"><span>Zona · comercial</span><b>${ZPL[o.z] || '—'} · ${o.com || '—'}</b></div>`, e); });
    const t = sum(F.map(o => o.m)), w = sum(F.map(o => o.m * o.p / 100)), Mt = DATA.meta2027, sc = Math.max(100, w / Mt * 100) * 1.05;
    // cobertura de la meta 2027: siempre sobre el importe ponderado (monto × probabilidad)
    // títulos: alcance según los filtros activos
    const etL = fEt.size === Object.keys(ET).length ? 'todas' : lista(Object.keys(ET).filter(k => fEt.has(k)).map(k => ET[k]));
    const prL = fPr.size === TRP.length ? 'todas' : lista(TRP.filter(v => fPr.has(v)).map(TRL));
    $('#h10').innerHTML = `Pipeline seleccionado: ${M(t)} · <em>${P(w / Mt * 100)} de la meta 2027 ponderado</em>`;
    $('#h10s').textContent = `${N(F.length)} de ${N(PIPE.length)} oportunidades del Pipeline 2027 · Etapas: ${etL} · Probabilidad de cierre: ${prL}`;
    $('#pk').innerHTML = `<div><span>Pipeline seleccionado</span><b style="color:${fMd === 'tot' ? 'var(--ink)' : 'var(--muted2)'}">${M(t)}</b><em>${N(F.length)} de ${N(PIPE.length)} oportunidades</em></div>
      <div><span>Pipeline ponderado</span><b style="color:${fMd === 'pon' ? 'var(--teal2)' : 'var(--muted2)'}">${M(w)}</b><em>monto × probabilidad</em></div>
      <div><span>Cobertura meta 2027 · ${M(Mt)}</span><b>${P(w / Mt * 100)}</b><em>pipeline ponderado ÷ meta</em>
        <div class="cov"><s style="width:${w / Mt * 100 / sc * 100}%;background:var(--teal)"></s><i style="left:${100 / sc * 100}%"></i></div></div>`;
    // principales oportunidades: filtros activos + importe ≥ AMIN, de mayor a menor importe
    const FL = F.filter(o => o.m >= AMIN);
    $('#plCnt').textContent = `${N(FL.length)} de ${N(F.length)} oportunidades seleccionadas`;
    $('#plist').innerHTML = FL.length ? [...FL].sort((a, b) => b.m - a.m).map(o => { const i = PIPE.indexOf(o); return `<div class="pr" data-i="${i}"><b>${title(o.n)}</b><span>${o.d}</span><div class="am">${o.m ? M(o.m) : '—'}</div><div class="mo">${o.mes && o.y ? MES[o.mes - 1] + ' ' + String(o.y).slice(2) : 'S/F'}</div><div class="pp" style="background:${ETC[o.et]}">${N(o.p)}%</div></div>`; }).join('') : `<div class="empty">Sin oportunidades con este filtro</div>`;
    $$('#plist .pr').forEach(r => { r.onmouseenter = () => hlP(+r.dataset.i); r.onmouseleave = () => hlP(null); r.onclick = () => oppModal(PIPE[+r.dataset.i]); });
  }
  function hlP(i) { $('#bubp').classList.toggle('hov', i != null); $$('#bub .bub').forEach(g => g.classList.toggle('hl', +g.dataset.i === i)); $$('#plist .pr').forEach(r => r.classList.toggle('hl', +r.dataset.i === i)); }
  $('#bubp')._redraw = drawPipe;
  // selección múltiple: cada opción se activa o desactiva por separado
  function multi(el, set, cast) {
    const bs = $$('button', el), paint = () => bs.forEach(b => b.classList.toggle('on', set.has(cast(b.dataset.v))));
    bs.forEach(b => b.onclick = () => { const v = cast(b.dataset.v); if (set.has(v)) set.delete(v); else set.add(v); paint(); drawPipe(); });
    el._place = paint;
  }
  multi($('#fEt'), fEt, String); multi($('#fPr'), fPr, Number);
  DC.enter['pipeline'] = () => { ['#fEt', '#fPr'].forEach(s => $(s)._place()); drawPipe(); };

})();
