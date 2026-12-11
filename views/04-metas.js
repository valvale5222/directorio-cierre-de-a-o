/* =========================================================================
   VISTA · Desempeño comercial y perspectiva de cierre 2026
   Carrera hacia la meta (components/race-chart.js): una barra por ejecutivo
   con su venta INDIVIDUAL acumulada (campo «Vendedor» del histórico) desde el
   inicio de su periodo de gestión (DATA.metasComerciales). Alterna entre venta
   ejecutada y proyección de cierre, y admite cumplimientos sobre el 100 %.
   Panel lateral del ejecutivo seleccionado:
     · indicadores + curva acumulada (se adaptan a la selección)
     · ejecutivos con periodo parcial (Víctor Ramírez, desde agosto): selector
       «Territorio Norte» (ene–dic, gestión anterior vs. actual) / «Gestión de
       Víctor» (solo sus resultados individuales desde agosto)
     · hasta 5 proyectos del ejecutivo en su periodo, de mayor a menor importe,
       en filas expandibles (cliente, proyecto, importe y estado)
   Metas y proyecciones pendientes: un único aviso; no se estiman ni prorratean.
   ========================================================================= */
DC.mount(`
<section data-view="metas" class="slide smeta" data-base data-act="3" data-title="Cumplimiento de metas comerciales">
  <div class="headrow">
    <div>
      <div class="eyebrow a" style="--i:0"><b>00</b>Cumplimiento de metas comerciales</div>
      <h2 class="h a" style="--i:1">Venta individual <em>frente a la meta ${DATA.metasComerciales.anio}</em></h2>
    </div>
    <div class="right a" style="--i:2"><button class="ib" id="mtPlay" data-ic="undo" title="Repetir carrera"></button></div>
  </div>
  <div class="body mtg">
    <div class="panel mtR a" style="--i:3">
      <div class="phd"><span class="label" id="mtLbl"></span><span class="mtpd" id="mtNote"></span></div>
      <div class="mtRace" id="mtRace"></div>
      <p class="mtfn">Fruglobe y Emergent Cold Perú están considerados en el cierre comercial 2026, pendientes de registro en el sistema.</p>
    </div>
    <div class="panel mtD a" style="--i:4" id="mtD"></div>
  </div>
</section>`);

(() => {
  const MC = DATA.metasComerciales, NM = BASE.zonaMes.NORTE.length, Y = MC.anio;
  const mesR = (a, b) => a === b ? MESL[a - 1] : `${MESL[a - 1].slice(0, 3)}–${MESL[b - 1].slice(0, 3)}`;
  const vm = n => BASE.vendMes[n] || {}, first = n => n.split(' ')[0];
  const TIPO = { PR: 'Proyecto', AD: 'Adicional', VS: 'Servicio', VSI: 'Servicio' };
  /* cierres comerciales 2026 pendientes de registro (DATA.cierresComerciales): importe y responsable desde
     DATA.ventasPorConfirmar / DATA.proximosCierres; descripción desde el pipeline. No están en el histórico (sin duplicar).
     Suman a la venta individual en el mes de corte (o su mes, si es anterior); el histórico no se modifica. */
  const CIERRES = (DATA.cierresComerciales || []).map(n => {
    const a = (DATA.ventasPorConfirmar || []).find(x => x.n === n), b = (DATA.proximosCierres || []).find(x => x.n === n);
    const s = a ? { v: a.importe, vend: a.vend, mes: a.mes } : b ? { v: b.v, vend: b.vend, mes: b.mes } : null;
    if (!s) return null;
    const pp = BASE.pipeline.find(o => String(o.n).toUpperCase().startsWith(n.split(' ')[0].toUpperCase()) && Math.abs((o.m || 0) - s.v) < .005);
    // descripción validada en los objetivos (p. ej. Greenfield ECLA = CO₂); si no, la del pipeline
    const ov = Object.values(DATA.objetivos || {}).flatMap(o => o.vendidos || []).find(r => Math.abs(r.imp / 1e6 - s.v) < .005);
    return { k: n, n, v: s.v, vend: s.vend, mes: Math.min(s.mes, NM), d: ov ? ov.req : pp ? pp.d : '', cierre: true };
  }).filter(Boolean);
  /* serie individual del ejecutivo: todas sus ventas registradas, solo desde el inicio de su periodo, más sus cierres por registrar */
  const EJ = MC.ejecutivos.map(e => {
    const o = vm(e.nombre), zs = Object.keys(o), cz = CIERRES.filter(c => c.vend === e.nombre && c.mes >= e.desde);
    const mes = Array.from({ length: NM }, (_, i) => i + 1 < e.desde ? 0 : sum(zs.map(z => o[z][i] || 0)) + sum(cz.filter(c => c.mes === i + 1).map(c => c.v)));
    // proyectos del ejecutivo en su periodo (histórico 2026 agrupado por código + cierres por registrar), de mayor a menor importe
    const pr = [...PROYS.filter(p => p.vend === e.nombre && p.mes >= e.desde), ...cz].sort((a, b) => b.v - a.v);
    // pipeline vigente del ejecutivo (estados activos, sin PR adjudicado ni oportunidades ya cerradas), de mayor a menor importe
    const pp = BASE.pipeline.filter(o => o.com === e.nombre && BASE.vigentes.includes(o.st) && !o.pr).sort((a, b) => (b.m || 0) - (a.m || 0));   // incluye Delice (proyecto por cerrar)
    // ventas del territorio (todos los vendedores, año completo), de mayor a menor importe
    const tp = PROYS.filter(p => p.z === e.zona).sort((a, b) => b.v - a.v);
    return { ...e, foto: foto(e.id), c: ZC(e.zona), mes, cum: cumul(mes), total: sum(mes), pr, pp, tp };
  });
  const ex = EJ.length && EJ.every(e => e.meta > 0), allProy = EJ.every(e => e.proyeccion > 0);
  const lanes = EJ.map(e => ({ n: e.nombre, sub: `Zona ${ZL(e.zona)} · desde ${MESL[e.desde - 1]}`, tag: e.desde > 1 ? `Inicia en ${MESL[e.desde - 1]}` : '',
    foto: e.foto, c: e.c, cum: e.cum, desde: e.desde - 1, meta: e.meta, proy: e.proyeccion }));

  function heads() {
    $('#mtLbl').textContent = `Venta individual acumulada · ${DATA.corteLbl}`;
    // un solo aviso de datos pendientes para toda la vista
    const pd = [!ex && 'metas'].filter(Boolean);
    $('#mtNote').innerHTML = pd.length ? `<i></i>${pd.join(' y ').replace(/^./, c => c.toUpperCase())} por registrar` : '';
  }

  /* ---------- curva acumulada genérica (meses m0 → dic) ----------
     o: { cum[NM], m0, c, split (mes donde cambia de gestión), bands[], meta, proy } */
  function chart(o) {
    const W = 620, H = 164, pl = 70, pr = 18, pt = 34, pb = 30, m0 = o.m0 || 0, nM = 12 - m0, cw = (W - pl - pr) / nM;
    const end = o.cum[NM - 1] || 0, mxv = Math.max(end, o.meta || 0, o.proy || 0) * 1.2 || 1, stp = niceMax(mxv / 2), top = Math.ceil(mxv / stp) * stp;
    const x = i => pl + cw * (i - m0 + .5), y = v => pt + (H - pt - pb) * (1 - v / top);
    // franjas de gestión con su rótulo en una fila propia sobre el área de datos (no compite con la curva ni con su cifra)
    let g = (o.bands || []).map(b => `<rect x="${pl + cw * (b.a - m0)}" y="4" width="${cw * (b.b - b.a)}" height="${H - pb - 4}" rx="10" fill="${b.fill}" fill-opacity="${b.op || 1}"/>`
      + T(pl + cw * ((b.a + b.b) / 2 - m0), 22, b.t, { sz: 14, w: 800, c: b.tc, a: 'middle', ex: 'letter-spacing="1.2"' })).join('');
    [0, .5, 1].forEach(k => { const v = top * k; g += `<line x1="${pl}" x2="${W - pr}" y1="${y(v)}" y2="${y(v)}" stroke="#E3E9F1" ${k ? 'stroke-dasharray="3 5"' : ''}/>` + T(pl - 10, y(v) + 5, v ? M(v) : '0', { sz: 15, c: '#94A3B8', a: 'end' }); });
    for (let i = m0; i < 12; i++) g += T(x(i), H - 8, MES[i], { sz: 16, w: i < NM ? 700 : 500, c: i < NM ? '#334155' : '#A0AEC0', a: 'middle' });
    if (o.meta > 0) g += `<line x1="${pl}" x2="${W - pr}" y1="${y(o.meta)}" y2="${y(o.meta)}" stroke="#F5A524" stroke-width="2.5" stroke-dasharray="8 6"/>` + T(W - pr, y(o.meta) - 8, `Meta ${M(o.meta)}`, { sz: 16, w: 800, c: '#B7791F', a: 'end' });
    const pts = (a, b) => { const r = []; for (let i = a; i <= b; i++) r.push([x(i), y(o.cum[i])]); return r; };
    const all = pts(m0, NM - 1), line = (p, col) => `<path class="draw" d="M${p.map(q => q.join(',')).join(' L')}" fill="none" stroke="${col}" stroke-width="4" stroke-linejoin="round" stroke-linecap="round"/>`;
    g += `<path class="after" d="M${all[0][0]},${y(0)} L${all.map(q => q.join(',')).join(' L')} L${all.at(-1)[0]},${y(0)} Z" fill="${o.c}" fill-opacity=".14"/>`;
    if (o.split != null && o.split > m0) g += line(pts(m0, o.split - 1), '#94A3B8') + line(pts(o.split - 1, NM - 1), o.c);
    else g += line(all, o.c);
    if (o.proy > 0) g += `<path class="after" d="M${all.at(-1).join(',')} L${x(11)},${y(o.proy)}" stroke="${o.c}" stroke-width="3" stroke-dasharray="7 7" fill="none"/><circle class="after" cx="${x(11)}" cy="${y(o.proy)}" r="6" fill="#fff" stroke="${o.c}" stroke-width="3"/>` + T(x(11) - 10, y(o.proy) - 12, `Proy. ${M(o.proy)}`, { sz: 16, w: 800, c: o.c, a: 'end', ex: 'class="after"' });
    g += `<g class="after"><circle cx="${all.at(-1)[0]}" cy="${all.at(-1)[1]}" r="7" fill="${o.c}" stroke="#fff" stroke-width="3"/>${T(all.at(-1)[0] - 12, all.at(-1)[1] - 14, M(end), { sz: 20, w: 800, c: '#0F172A', a: 'end', f: 'Poppins' })}</g>`;
    // zonas de lectura por mes (tooltip con el importe del mes y el acumulado): guía y punto al pasar el cursor
    for (let i = m0; i < NM; i++) g += `<g class="mhv" data-i="${i}"><rect x="${pl + cw * (i - m0)}" y="4" width="${cw}" height="${H - pb - 4}" fill="transparent"/>
      <line x1="${x(i)}" x2="${x(i)}" y1="${pt - 6}" y2="${H - pb}" stroke="${o.c}" stroke-width="1.5" stroke-dasharray="3 4"/><circle cx="${x(i)}" cy="${y(o.cum[i])}" r="6" fill="#fff" stroke="${o.c}" stroke-width="3"/></g>`;
    return `<svg viewBox="0 0 ${W} ${H}" class="mtSvg"><defs><pattern id="mtHatch" width="10" height="10" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><rect width="10" height="10" fill="#F4F6F9"/><line y2="10" stroke="#E2E8F0" stroke-width="4"/></pattern></defs>${g}</svg>`;
  }

  /* ---------- indicadores + curva según la selección ---------- */
  const kv = (lbl, val, cls = '') => `<div class="${cls}"><span>${lbl}</span><b class="num">${val}</b></div>`;
  /* tooltip mes a mes de la curva vigente (se define al dibujar cada vista) */
  let TIP = () => '';
  const tr = (k, v, b) => `<div class="tr"><span>${k}</span><b${b ? ' style="color:var(--teal2)"' : ''}>${v}</b></div>`;
  const bindTips = root => $$('.mhv', root).forEach(g => tipOn(g, () => TIP(+g.dataset.i)));
  function body(e, mode) {
    const last = NM, s0 = e.desde - 1;
    if (mode === 'terr') {
      // territorio: acumulado de la zona ene–dic, gestión anterior (gris) y actual (color de la zona)
      const zm = BASE.zonaMes[e.zona], zc = cumul(zm), prev = zc[s0 - 1] || 0, tot = zc.at(-1), own = vm(e.nombre)[e.zona] || [];
      TIP = i => `<div class="tt">${cap(MESL[i])} ${Y} · ${i < s0 ? 'gestión anterior' : 'gestión actual'}</div>${tr(`Venta del territorio`, M(zm[i] || 0))}${i >= s0 ? tr(`Atribuible a ${first(e.nombre)}`, M(own[i] || 0)) : ''}${tr('Acumulado', M(zc[i]), 1)}`;
      return `<div class="mdk">${kv(`Territorio · ${mesR(1, last)}`, M(tot), 'big')}${kv(`Anterior · ${mesR(1, s0)}`, M(prev), 'pv')}${kv(`Actual · ${mesR(e.desde, last)}`, M(tot - prev), 'cu')}</div>
        <div class="mdc"><span class="label">Venta acumulada del territorio · ene–dic ${Y}</span>${chart({ cum: zc, m0: 0, c: e.c, split: s0,
          bands: [{ a: 0, b: s0, fill: 'url(#mtHatch)', t: 'GESTIÓN ANTERIOR', tc: '#94A3B8' }, { a: s0, b: 12, fill: e.c, op: .08, t: 'GESTIÓN ACTUAL', tc: e.c }] })}</div>`;
    }
    // individual: solo desde el inicio de su periodo
    const has = e.meta > 0, p = has ? e.total / e.meta * 100 : null;
    TIP = i => `<div class="tt">${cap(MESL[i])} ${Y} · ${e.nombre}</div>${tr('Venta del mes', M(e.mes[i] || 0))}${tr('Acumulado', M(e.cum[i]), 1)}${has ? tr('Avance de la meta', P(e.cum[i] / e.meta * 100)) : ''}`;
    const cells = has ? kv('Meta asignada', M(e.meta)) + kv(p >= 100 ? 'Excedente' : 'Brecha', M(Math.abs(e.meta - e.total)))
      : kv('Proyectos vendidos', N(e.pr.length)) + kv('Pipeline activo', M(sum(e.pp.map(o => o.m || 0))), 'cu');
    return `<div class="mdk">${kv(`Venta · ${mesR(e.desde, last)}`, M(e.total), 'big')}${cells}</div>
      <div class="mdc"><span class="label">Venta individual acumulada · ${mesR(e.desde, 12)} ${Y}</span>${chart({ cum: e.cum, m0: s0, c: e.c, meta: e.meta })}</div>`;
  }

  /* ---------- proyectos del ejecutivo (máximo 5 por lista) · pestañas Pipeline / Ventas · filas expandibles ---------- */
  const cap = s => s ? s.charAt(0).toUpperCase() + s.slice(1).toLowerCase() : '';
  const row = (j, cli, imp, desc, chips) => `<div class="mpr ${j ? '' : 'op'}" style="--d:${j}">
      <button class="mprh"><i>${j + 1}</i><b>${cli}</b><em class="num">${imp}</em><span class="chev">${ic('right')}</span></button>
      <div class="mprb"><div><p>${desc}</p><div class="mprm">${chips}</div></div></div></div>`;
  function rows(e, tab) {
    if (tab === 'pipe') {
      const top = e.pp.slice(0, 5);
      if (!top.length) return '<p class="mpe">Sin oportunidades activas en el pipeline.</p>';
      return top.map((o, j) => row(j, title(o.n), o.m ? M(o.m) : '—', o.d ? cap(o.d) : 'Sin descripción',
        `<span class="st pi">${DATA.etapas[o.st] || o.st}</span>${o.p != null ? `<span>${N(o.p)}% probabilidad</span>` : ''}${o.mes && o.y ? `<span>Cierre ${MESL[o.mes - 1]} ${o.y}</span>` : ''}${o.rf ? `<span>${o.rf}</span>` : ''}`)).join('');
    }
    if (tab === 'top') {
      // Top 5 ventas del territorio (todos los vendedores, ene–dic): se identifica al vendedor; las ventas de este ejecutivo se resaltan
      const tt = e.tp.slice(0, 5);
      if (!tt.length) return '<p class="mpe">Sin ventas registradas en el territorio.</p>';
      return tt.map((p, j) => row(j, HN[p.k] ? short(HN[p.k].n) : title(p.k), M(p.v), p.d ? title(p.d) : p.c || 'Sin descripción',
        `<span class="st ${p.vend === e.nombre && p.mes >= e.desde ? 'vc' : 'tr'}">${p.vend === e.nombre && p.mes >= e.desde ? 'Venta de ' + first(e.nombre) : 'Territorio'}</span><span>Vendedor: ${p.vend || 'Sin asignar'}</span>${p.f ? `<span>${fechaL(p.f)}</span>` : ''}${p.c ? `<span>${p.c}</span>` : ''}`)).join('');
    }
    const top = e.pr.slice(0, 5);
    if (!top.length) return '<p class="mpe">Sin ventas registradas en su periodo.</p>';
    return top.map((p, j) => row(j, HN[p.k] ? short(HN[p.k].n) : title(p.k), M(p.v), p.d ? title(p.d) : p.c || 'Sin descripción',
      `<span class="st ${p.cierre ? 'tr' : e.desde > 1 ? 'vc' : ''}">${p.cierre ? 'Cierre comercial · por registrar' : e.desde > 1 ? 'Venta de ' + first(e.nombre) : 'Adjudicado'}</span>${p.c ? `<span>${p.c}</span>` : ''}${p.f ? `<span>${fechaL(p.f)}</span>` : ''}${TIPO[p.tipo] ? `<span>${TIPO[p.tipo]}</span>` : ''}`)).join('');
  }
  let TAB = 'pipe', TABT = 'top';
  const pipeSub = e => `${M(sum(e.pp.map(o => o.m || 0)))} activos · ${N(e.pp.length)} oportunidades`;
  /* ejecutivos con periodo parcial: Gestión → solo su pipeline · Territorio → Top 5 ventas / ventas del ejecutivo */
  const projects = (e, mode) => {
    const part = e.desde > 1;
    if (part && mode === 'ind') return `<div class="mplh"><span class="label">Pipeline · ${N(Math.min(5, e.pp.length))}</span><small>${pipeSub(e)}</small></div><div class="mprs" id="mpRows">${rows(e, 'pipe')}</div>`;
    const tab = part ? TABT : TAB, sub = t => t === 'pipe' ? pipeSub(e) : t === 'top' ? `${N(e.tp.length)} ventas del territorio · mayor importe` : part ? `${N(e.pr.length)} ventas de ${first(e.nombre)} desde ${MESL[e.desde - 1]}` : `${N(e.pr.length)} proyectos · mayor importe`;
    const tabs = part ? [['top', 'Top 5 ventas'], ['sale', `Ventas de ${first(e.nombre)}`]] : [['pipe', `Pipeline · ${N(Math.min(5, e.pp.length))}`], ['sale', `Ventas · ${N(Math.min(5, e.pr.length))}`]];
    return `<div class="mplh"><div class="seg sm mptb" id="mpTab"><span class="pill"></span>${tabs.map(([v, l]) => `<button class="${tab === v ? 'on' : ''}" data-v="${v}">${l}</button>`).join('')}</div>
      <small id="mpSub">${sub(tab)}</small></div><div class="mprs" id="mpRows">${rows(e, tab)}</div>`;
  };
  const bindRows = box => $$('.mpr', box).forEach(r => $('.mprh', r).onclick = () => { const on = !r.classList.contains('op'); $$('.mpr', box).forEach(x => x.classList.remove('op')); if (on) r.classList.add('op'); });

  /* ---------- panel lateral ---------- */
  const VIEW = {};  // vista elegida por ejecutivo con periodo parcial: 'terr' | 'ind'
  function detail(i) {
    const box = $('#mtD'); if (i == null) { box.innerHTML = ''; return; }
    const e = EJ[i], part = e.desde > 1, mode = part ? (VIEW[e.id] = VIEW[e.id] || 'ind') : 'ind';
    box.style.setProperty('--c', e.c);
    box.innerHTML = `<div class="mdh"><img class="mdf" src="${e.foto}" alt=""><div class="mdn"><span class="label">Zona ${ZL(e.zona)}</span><h3>${e.nombre}</h3>
        <div class="mdp">${ic('clock')}Gestión: <b>${mesR(e.desde, NM)} ${Y}</b></div></div></div>
      ${part ? `<div class="seg sm mdsg" id="mdSeg"><span class="pill"></span><button class="${mode === 'ind' ? 'on' : ''}" data-v="ind">Gestión de ${first(e.nombre)}</button><button class="${mode === 'terr' ? 'on' : ''}" data-v="terr">Territorio ${ZL(e.zona)}</button></div>` : ''}
      <div class="mdv" id="mdV">${body(e, mode)}</div>
      <div class="mpl" id="mpl">${projects(e, mode)}</div>`;
    paintIcons(box); drawLines($('.mtSvg', box), 1.2); bindTips(box);
    if (part) { const sg = seg($('#mdSeg'), v => { VIEW[e.id] = v; swap(e, v); }); requestAnimationFrame(() => sg._place()); }
    bindRows(box); bindTabs(e, mode);
  }
  // pestañas del listado: solo se renueva la lista
  function bindTabs(e, mode) {
    const t = $('#mpTab'); if (!t) return;
    const tb = seg(t, v => { if (e.desde > 1) TABT = v; else TAB = v; const r = $('#mpRows');
      $('#mpSub').textContent = v === 'pipe' ? pipeSub(e) : v === 'top' ? `${N(e.tp.length)} ventas del territorio · mayor importe` : e.desde > 1 ? `${N(e.pr.length)} ventas de ${first(e.nombre)} desde ${MESL[e.desde - 1]}` : `${N(e.pr.length)} proyectos · mayor importe`;
      r.innerHTML = rows(e, v); paintIcons(r); bindRows(r); });
    requestAnimationFrame(() => tb._place());
  }
  // cambio territorio ↔ gestión individual: solo se redibujan indicadores y curva
  function swap(e, mode) {
    const v = $('#mdV'); v.classList.remove('in'); void v.offsetWidth;
    v.innerHTML = body(e, mode); v.classList.add('in'); drawLines($('.mtSvg', v), 1.1); bindTips(v);
    const L = $('#mpl'); L.innerHTML = projects(e, mode); paintIcons(L); bindRows(L); bindTabs(e, mode);
  }

  let RC = null, sel = 0;
  /* tooltip del carril: venta de cada mes del periodo de gestión y total */
  const laneTip = i => { const e = EJ[i], ms = []; for (let k = e.desde - 1; k < NM; k++) ms.push(k);
    return `<div class="tt">${e.nombre} · venta por mes</div>${ms.map(k => tr(cap(MESL[k]), M(e.mes[k] || 0))).join('')}${tr(`Total ${mesR(e.desde, NM)}`, M(e.total), 1)}`; };
  const mount = () => { RC = raceChart($('#mtRace'), lanes, { year: Y, sel, tip: laneTip, onSelect: i => { sel = i; detail(i); } }); };
  $('#mtPlay').onclick = () => RC && RC.play();
  DC.enter['metas'] = () => {
    heads();
    if (!RC) mount();
    // la vista vuelve a su estado inicial (venta ejecutada) y la carrera se reproduce una vez
    RC.setMode('exec'); RC.reset();
    RC.select(sel); later(() => RC.play(), 380);
  };
  DC.leave['metas'] = () => RC && RC.stop();
})();
