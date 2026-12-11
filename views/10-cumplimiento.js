/* =========================================================================
   VISTA · Cumplimiento estratégico 2026
   ========================================================================= */
DC.mount(`
<section data-view="cumplimiento" class="slide s8" data-act="3" data-title="Cumplimiento de objetivos estratégicos">
  <div class="headrow">
    <div>
      <div class="eyebrow a" style="--i:0"><b>00</b>Cumplimiento de objetivos estratégicos</div>
      <h2 class="h a" style="--i:1" id="h8"></h2>
    </div>
  </div>
  <div class="body">
    <div class="panel mx a" style="--i:2">
      <div class="mxh"><span></span><span>Objetivo comercial 2026</span><span>Meta</span><span>Resultado</span><span>Avance frente a la meta</span><span style="text-align:right">Cumplimiento</span><span>Estado</span></div>
      <div id="orows" style="flex:1;display:flex;flex-direction:column"></div>
    </div>
    <div class="smrow" id="smrow"></div>
  </div>
</section>
`);

(() => {
  /* ---- objetivos 02–05 desde DATA.objetivos; el 03 (OO.CC + EE.MM) desde NOFRIO.obj3, la misma fuente de la vista No Frío; el 01 desde las ventas ---- */
  const OD = DATA.objetivos, mm = v => v / 1e6, sum = (a, f) => a.reduce((s, r) => s + f(r), 0);
  // requerimiento del Excel (mayúsculas) en tipo oración, conservando siglas
  const sent = s => { const t = String(s || '').toLowerCase().replace(/\s+/g, ' ').trim(); return (t.charAt(0).toUpperCase() + t.slice(1)).replace(/\b(eemm|oocc|ee\.mm|oo\.cc)\b/gi, m => m.toUpperCase()); };
  const U = v => v ? `$${N(v)}` : '$0';                                   // importe completo en USD
  const pm = (a, w) => { const t = sum(a, w); return t ? sum(a, r => w(r) * r.mg) / t : 0; };   // margen ponderado
  const uniq = a => new Set(a.map(r => r.cli)).size;
  const co2P = sum(OD.co2.pipeline, r => r.imp);
  const sfO = sum(OD.sinFrio.proyectos, r => r.oocc), sfE = sum(OD.sinFrio.proyectos, r => r.eemm), sfT = sfO + sfE;
  const naV = sum(OD.noAgro.vendidos, r => r.imp), naP = sum(OD.noAgro.pipeline, r => r.imp);
  const ftV = sum(OD.frioteam.vendidos, r => r.imp), ftP = sum(OD.frioteam.pipeline, r => r.imp);
  const OBJ = [
    { num:'01', cat:'Comercial', n:'Venta comercial', ic:'trend', c:'#185FA5', t:'$', meta:DATA.meta2026, res:ADJ,
      kv:[[`Acumulado ${CORTE_P}`, M(ADJ)], ['Meta anual', M(DATA.meta2026)], ['Excedente', M(ADJ - DATA.meta2026, { sign:1 })], ['Margen 2026', MG26L]] },
    { num:'02', cat:'Tecnología CO₂', n:'Proyectos CO₂', ic:'snow', c:'#10B981', t:'n', u:'proyectos', meta:OD.co2.meta, res:OD.co2.vendidos.length,
      kv:[['Proyectos vendidos', `${N(OD.co2.vendidos.length)} / ${N(OD.co2.meta)}`], ['Vendido', OD.co2.vendidos.length ? OD.co2.vendidos.map(r => `${r.cli} · ${M(mm(r.imp))}`).join(' · ') : '—'], ['Pipeline CO₂', `${N(OD.co2.pipeline.length)} oportunidades`], ['Importe pipeline', M(mm(co2P))]],
      tt:'Pipeline activo CO₂ · oportunidades aún no vendidas', rows:[...OD.co2.pipeline].sort((a, b) => b.imp - a.imp),
      cols:[{ h:'Cliente', f:r => r.cli }, { h:'Requerimiento', f:r => r.req }, { h:'Estado', f:r => r.est }, { h:'Zona', f:r => r.zona }, { h:'Prob.', r:1, f:r => `${N(r.prob)}%` }, { h:'Importe ($)', r:1, b:1, f:r => U(r.imp) }],
      tot:['TOTAL', '', '', '', '', U(co2P)] },
    { num:'03', cat:'Nuevas líneas', n:'Valor vendido sin frío', ic:'build', c:'#0D9488', t:'$', meta:mm(OD.sinFrio.meta), res:mm(sfT),
      kv:[['Total sin frío', M(mm(sfT))], ['OOCC · obras civiles', M(mm(sfO))], ['EEMM · estructuras metálicas', M(mm(sfE))], ['Margen ponderado', P(pm(OD.sinFrio.proyectos, r => r.oocc + r.eemm))]],
      tt:'Proyectos vendidos con componente sin frío', rows:[...OD.sinFrio.proyectos].sort((a, b) => (b.oocc + b.eemm) - (a.oocc + a.eemm)),
      cols:[{ h:'Código', f:r => r.c }, { h:'Cliente', f:r => title(r.cli) }, { h:'Proyecto', f:r => sent(r.req) }, { h:'OOCC ($)', r:1, f:r => U(r.oocc) }, { h:'EEMM ($)', r:1, f:r => U(r.eemm) }, { h:'Total sin frío ($)', r:1, b:1, f:r => U(r.oocc + r.eemm) }, { h:'Margen', r:1, f:r => P(r.mg) }],
      tot:['TOTAL', '', '', U(sfO), U(sfE), U(sfT), P(pm(OD.sinFrio.proyectos, r => r.oocc + r.eemm))] },
    { num:'04', cat:'Diversificación', n:'Clientes no agro', ic:'factory', c:'#0891B2', t:'n', u:'clientes', meta:OD.noAgro.meta, res:uniq(OD.noAgro.vendidos),
      kv:[['Clientes logrados', `${N(uniq(OD.noAgro.vendidos))} / ${N(OD.noAgro.meta)}`], ['Importe vendido', M(mm(naV))], ['Pipeline no agro', `${N(OD.noAgro.pipeline.length)} oportunidades`], ['Importe pipeline', M(mm(naP))]],
      tt:'Ventas a clientes nuevos fuera del agro', rows:OD.noAgro.vendidos,
      cols:[{ h:'Cliente', f:r => r.cli }, { h:'Requerimiento', f:r => r.req }, { h:'Zona', f:r => r.zona }, { h:'Importe ($)', r:1, b:1, f:r => U(r.imp) }, { h:'Margen', r:1, f:r => P(r.mg) }],
      tot:['TOTAL', '', '', U(naV), P(pm(OD.noAgro.vendidos, r => r.imp))] },
    { num:'05', cat:'Servicios', n:'Ventas Frioteam', ic:'shield', c:'#7C5CD6', t:'$', meta:mm(OD.frioteam.meta), res:mm(ftV),
      kv:[['Vendido Frioteam', M(mm(ftV))], ['Meta', M(mm(OD.frioteam.meta))], ['Servicios vendidos', N(OD.frioteam.vendidos.length)], ['Pipeline', `${N(OD.frioteam.pipeline.length)} · ${M(mm(ftP))}`]],
      tt:'Servicios Frioteam vendidos', rows:[...OD.frioteam.vendidos].sort((a, b) => b.imp - a.imp),
      cols:[{ h:'Cliente', f:r => r.cli }, { h:'Requerimiento', f:r => r.req }, { h:'Sector', f:r => r.sector }, { h:'Mes', f:r => r.mes }, { h:'Importe ($)', r:1, b:1, f:r => U(r.imp) }, { h:'Margen', r:1, f:r => P(r.mg) }],
      tot:['TOTAL', '', '', '', U(ftV), P(pm(OD.frioteam.vendidos, r => r.imp))] }
  ].map(o => { const pct = o.res / o.meta * 100; return { ...o, pct, st: pct >= 100 ? 'ok' : pct === 0 ? 'cr' : 'wa', stx: pct > 100 ? 'Meta superada' : pct === 100 ? 'Meta cumplida' : pct === 0 ? 'En riesgo' : 'En avance' }; });
  const fv = (o, v) => o.t === '$' ? M(v) : `${N(v)} ${v === 1 ? o.u.replace(/s$/, '') : o.u}`;   // singular: 1 proyecto · 1 cliente
  const otb = o => `<div class="otl"><div class="label">${o.tt}</div><table class="otb"><thead><tr>${o.cols.map(x => `<th class="${x.r ? 'r' : ''}">${x.h}</th>`).join('')}</tr></thead>
    <tbody>${o.rows.map(r => `<tr>${o.cols.map(x => `<td class="${x.r ? 'r' : ''} ${x.b ? 'b' : ''}">${x.f(r)}</td>`).join('')}</tr>`).join('')}</tbody>
    <tfoot><tr>${o.tot.map((v, i) => `<td class="${o.cols[i].r ? 'r' : ''} ${o.cols[i].b ? 'b' : ''}">${v}</td>`).join('')}</tr></tfoot></table></div>`;
  const SMART = [
    { num:'01', n:'Flujo comercial integrado y trazable', c:'#185FA5', adv:60, resp:['Valeria Rodríguez'], ev:['obj1-1.png','obj1-2.png','obj1-3.png','obj1-4.png'], nota:'Uso consolidado de la plataforma y flujo respetado: Ejecutivos → Arquitectura → Presupuestos.',
      comps:[ { w:40, t:'Implementación y estandarización en plataforma', st:'done' }, { w:25, t:'Adopción de ejecutivos comerciales', st:'partial', e:20 }, { w:20, t:'Cumplimiento del flujo, etapas y validaciones', st:'pend' }, { w:15, t:'Actas y documentos de entrada / salida', st:'pend' } ] },
    { num:'02', n:'Estandarización de propuestas', c:'#0D9488', adv:60, resp:['Valeria Rodríguez','Jesús Chávez'], ev:['obj2-1.png','obj2-2.png','obj2-3.png'], nota:'Plantilla IA operativa: se carga el presupuesto y se genera la propuesta.',
      comps:[ { w:40, t:'Plantilla automatizada con IA', st:'done' }, { w:25, t:'Revisión de presupuestos en plazo', st:'prog' }, { w:20, t:'Incorporación de esquemas técnicos', st:'prog' }, { w:15, t:'Entrega oportuna de propuestas completas', st:'pend' } ] },
    // SMART 03: por ejecutar (0 %) · responsable a cargo: Grecia Cotrina
    { num:'03', n:'Lecciones aprendidas', c:'#7C5CD6', adv:0, resp:['Grecia Cotrina','Valeria Rodríguez','Thalia Borja','Pablo Paredes'], ev:[], nota:'Desviaciones entre lo presupuestado y lo encontrado en obra, visibles en la plataforma.',
      comps:[ { w:30, t:'Coordinación entre áreas', st:'pend' }, { w:30, t:'Reuniones con supervisores de próximos proyectos', st:'pend' }, { w:25, t:'Actas y registro de observaciones en plataforma', st:'pend' }, { w:15, t:'Hallazgos incorporados en futuras propuestas', st:'pend' } ] }
  ];
  const SC = { done:'#2EC4A6', partial:'#F5A524', prog:'#38BDF8', pend:'#CBD5E1' }, SL = { done:'Completado', partial:'En curso', prog:'En desarrollo', pend:'Pendiente' };
  {
    const ok = OBJ.filter(o => o.st === 'ok').length, best = [...OBJ].sort((a, b) => b.pct - a.pct)[0];
    $('#h8').innerHTML = `${N(ok)} de ${N(OBJ.length)} <em>objetivos cumplidos</em>`;
    $('#orows').innerHTML = OBJ.map((o, i) => `<button class="orow ${o.st === 'ok' ? 'hl' : ''}" data-o="${i}" style="--c:${o.c}"><div class="oi">${ic(o.ic)}</div><div class="on1"><small>Objetivo ${o.num} · ${o.cat}</small>${o.n}</div><div class="ov">${fv(o, o.meta)}<small>meta</small></div><div class="ov" style="color:var(--ink)">${fv(o, o.res)}<small>resultado</small></div>
      <div class="lap"><div class="sc"><span>0%</span><span>100%</span></div><div class="tk"><s class="l1" data-w="${Math.min(o.pct, 100)}"></s></div></div>
      <div class="pc num">${D2(o.pct)}<small>%</small></div><div><span class="st ${o.st}">${o.st === 'ok' ? '●' : '▲'} ${o.stx}</span></div></button>`).join('');
    $$('#orows .orow').forEach(b => b.onclick = () => { const o = OBJ[+b.dataset.o];
      modal({ c:o.c, flat:true, wide:!!o.rows, ey:`Objetivo ${o.num} · ${o.cat}`, t:o.n,
        sub:`<span class="st ${o.st}">${o.st === 'ok' ? '●' : '▲'} ${o.stx} · ${P(o.pct)}</span>`,
        body:`<div class="okv">${o.kv.map(([k, v]) => `<div><span>${k}</span><b>${v}</b></div>`).join('')}</div>${o.rows ? otb(o) : ''}` }); });
    const ring = s => { const R = 46, C = 2 * Math.PI * R; let off = 0, out = `<circle cx="55" cy="55" r="${R}" fill="none" stroke="#EEF2F7" stroke-width="12"/>`;
      s.comps.forEach(k => { const len = k.w / 100 * C - 3; out += `<circle class="sgm" cx="55" cy="55" r="${R}" fill="none" stroke="${SC[k.st]}" stroke-width="12" data-len="${len}" stroke-dasharray="0 ${C}" stroke-dashoffset="${-off}"/>`; off += k.w / 100 * C; });
      return `<div class="ring2"><svg viewBox="0 0 110 110">${out}</svg><b>${N(s.adv)}%</b></div>`; };
    $('#smrow').innerHTML = `<div class="smh a" style="--i:4"><b>Objetivos SMART de gestión</b></div>` +
      SMART.map((s, i) => `<div class="panel smt a" data-s="${i}" style="--i:${4.5 + i * .4};--c:${s.c}">${ring(s)}<div><div class="sn">SMART ${s.num} · ${s.adv ? `avance ${N(s.adv)}%` : "0% · por ejecutar"}</div><h4>${s.n}</h4><div class="sx">${N(s.comps.filter(k => k.st === 'done').length)} de ${N(s.comps.length)} componentes completados</div></div></div>`).join('');
    $$('#smrow .smt').forEach(b => b.onclick = () => { const s = SMART[+b.dataset.s];
      modal({ c:s.c, ey:`Objetivo SMART de gestión · ${s.num}`, t:s.n, sub:s.adv ? s.nota : `<span class="st cr">▲ Por ejecutar · 0%</span> ${s.nota}`,
        body:`<div class="mgrid" style="grid-template-columns:1.2fr 1fr"><div><div class="label" style="margin-bottom:10px">Componentes ponderados · ${s.adv ? `avance ${N(s.adv)}%` : "0% · por ejecutar"}</div><ul class="mlist">${s.comps.map(k => `<li style="--c:${SC[k.st]}"><span>${k.t}</span><b>${N(k.w)} pts · ${SL[k.st]}</b></li>`).join('')}</ul></div>
        <div><div class="label" style="margin-bottom:10px">Responsables</div>${s.resp.length ? `<div class="smr">${s.resp.map(r => `<div>${avatar(fotoDe(r), 60, s.c)}<b>${r}</b></div>`).join('')}</div>` : '<div class="note2">Por completar.</div>'}</div></div>
        <div class="label">Evidencias</div><div class="mev ${s.ev.length ? 'smev' : ''}" style="--n:${Math.max(s.ev.length, 3)}">${s.ev.length ? s.ev.map(f => `<button class="smph" data-src="assets/smart/${f}" style="background-image:url('assets/smart/${f}')" title="Ampliar"><i>${ic('expand')}</i></button>`).join('') : [1,2,3,4].map(() => slot('Evidencia', 'image')).join('')}</div>` });
      // evidencias: la fotografía (o su icono) se amplía sobre la ficha, sin abrir otra pestaña
      $$('#mbd .smph').forEach(p => p.onclick = () => lbxOpen(p.dataset.src)); });

    /* visor ampliado: capa propia sobre la ficha del objetivo; al cerrarlo, la ficha queda tal como estaba */
    const lbx = document.createElement('div'); lbx.className = 'lbx'; lbx.innerHTML = `<img alt=""><button class="ib x" title="Cerrar (Esc)">${ic('x')}</button>`;
    $('#stage').appendChild(lbx);
    const lbxClose = () => lbx.classList.remove('on');
    function lbxOpen(src) { $('img', lbx).src = src; lbx.classList.add('on'); }
    lbx.onclick = e => { if (!e.target.closest('img')) lbxClose(); };
    // Esc cierra primero la imagen ampliada (fase de captura: no llega a cerrar la ficha)
    addEventListener('keydown', e => { if (e.key === 'Escape' && lbx.classList.contains('on')) { e.stopImmediatePropagation(); e.preventDefault(); lbxClose(); } }, true);
  }
  // anillos SMART estáticos (sin animación adicional); barras con un solo crecimiento breve
  $$('#smrow circle.sgm').forEach(c => c.setAttribute('stroke-dasharray', `${c.dataset.len} ${2 * Math.PI * 46}`));
  DC.enter['cumplimiento'] = () => {
    $$('#orows .lap s').forEach(s => { s.style.transition = 'none'; s.style.width = 0; });
    requestAnimationFrame(() => requestAnimationFrame(() => $$('#orows .lap s').forEach(s => { s.style.transition = ''; s.style.width = s.dataset.w + '%'; })));
    later(confetti, 450);
  };
  DC.leave['cumplimiento'] = () => { const cv = $('.s8 canvas.cft'); if (cv) cv.parentNode.removeChild(cv); };

  /* celebración breve: una sola ráfaga de confeti al ingresar (≈1.9 s, sin bucles); luego se retira el lienzo */
  function confetti() {
    const sl = $('.s8'); if (!sl.classList.contains('active') || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const old = $('canvas.cft', sl); if (old) sl.removeChild(old);
    const cv = document.createElement('canvas'); cv.className = 'cft'; cv.width = 1920; cv.height = 1080; sl.appendChild(cv);
    const g = cv.getContext('2d'), COL = ['#2EC4A6', '#38BDF8', '#A78BFA', '#F5A524', '#0F9C82', '#7DD3FC'];
    const P0 = Array.from({ length: 110 }, (_, i) => { const L = i % 2 === 0, a = (L ? -60 : -120) * Math.PI / 180 + (Math.random() - .5) * .9, v = 15 + Math.random() * 13;
      return { x: L ? 260 : 1660, y: 1000, vx: Math.cos(a) * v, vy: Math.sin(a) * v, w: 8 + Math.random() * 8, h: 5 + Math.random() * 6, r: Math.random() * 6, vr: (Math.random() - .5) * .35, c: COL[i % COL.length] }; });
    const t0 = performance.now(), D = 1900;
    const step = t => {
      const k = (t - t0) / D;
      if (k >= 1 || !cv.isConnected) { if (cv.parentNode) cv.parentNode.removeChild(cv); return; }
      g.clearRect(0, 0, 1920, 1080); g.globalAlpha = k < .7 ? 1 : 1 - (k - .7) / .3;
      P0.forEach(p => { p.vy += .42; p.vx *= .985; p.x += p.vx; p.y += p.vy; p.r += p.vr; g.save(); g.translate(p.x, p.y); g.rotate(p.r); g.fillStyle = p.c; g.fillRect(-p.w / 2, -p.h / 2, p.w, p.h); g.restore(); });
      requestAnimationFrame(step);
    };
    requestAnimationFrame(step);
  }

})();
