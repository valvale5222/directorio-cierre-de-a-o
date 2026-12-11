/* =========================================================================
   VISTA · Hitos y casos de éxito 2026
   Casos tomados del histórico 2026 (proyectos agrupados por código PR).
   Línea de tiempo: como máximo dos proyectos por mes (uno por cliente),
   priorizando mayor importe, clientes reactivados y proyectos No Agro.
   ========================================================================= */
DC.mount(`
<section data-view="casos" class="slide s7" data-act="1" data-title="Hitos comerciales 2026">
  <div class="bgp"></div><div class="bgs"></div>
  <div class="headrow">
    <div>
      <div class="eyebrow a" style="--i:0"><b>00</b>Hitos comerciales 2026</div>
      <h2 class="h a" style="--i:1" id="h7"></h2>
    </div>
    <div class="right a" style="--i:2"><div class="seg" id="segCase"><span class="pill"></span><button class="on" data-v="dst">Destacados 2026</button><button data-v="g0">Ene – Abr</button><button data-v="g1">May – Ago</button><button data-v="g2">Set – Dic</button></div></div>
  </div>
  <div class="body a" style="--i:3" id="cbody"></div>
</section>
`);

(() => {
  /* ---------- casos desde el histórico ---------- */
  const relCli = k => { const c = HN[k]; return !c ? 'Nuevo' : c.desde === 2026 ? 'Nuevo' : c.y[2025] ? 'Fidelizado' : 'Reactivado'; };
  // prioridad estratégica: importe, potenciado si el cliente es reactivado o el proyecto es No Agro
  const score = p => p.v * (1 + (relCli(p.k) === 'Reactivado' ? .6 : 0) + (p.t === 'na' ? .6 : 0));
  /* selección de proyectos icónicos (no un listado exhaustivo):
     · ene–abr: solo el proyecto de mayor importe de cada mes
     · may–ago: relevancia estratégica (importe, No Agro, reactivación) · máximo dos por mes
     · set–dic: misma selección estratégica · en diciembre, los próximos cierres (aparte, no suman) */
  const CASOS = [];
  const EXC = new Set(DATA.casosExcluir || []), AJ = DATA.casosAjuste || {}, INC = DATA.casosIncluir || [];
  const TLX = new Set(DATA.lineaTiempoExcluir || []);   // ocupan su lugar en la selección pero no se muestran
  const addCaso = (p, nombre) => { const aj = AJ[p.k] || {};
    CASOS.push({ id: CASOS.length, mes: p.mes, k: p.k, c: nombre || (HN[p.k] ? HN[p.k].n : p.k), z: p.z, dep: p.dep, d: aj.d || p.d || p.c, v: aj.v != null ? aj.v : p.v, rf: p.rf || '—',
      sec: [p.t === 'na' ? 'No agro' : 'Agro', secL(p.sec)].filter((s, i, a) => a.findIndex(x => x.toLowerCase() === s.toLowerCase()) === i).join(' · '), na: p.t === 'na', rel: relCli(p.k), rtx: relCliente(p.k).txt, vend: p.vend || 'Sin asignar', cod: p.c }); };
  for (let m = 1; m <= 12; m++) {
    const seen = new Set(), cap = m <= 4 ? 1 : 2, ord = m <= 4 ? (a, b) => b.v - a.v : (a, b) => score(b) - score(a);
    PROYS.filter(p => p.mes === m && p.v >= .05 && !EXC.has(p.k)).sort(ord).forEach(p => {
      if (seen.has(p.k) || seen.size >= cap) return; seen.add(p.k);
      if (!TLX.has(p.k)) addCaso(p);
    });
    // proyectos incorporados expresamente (p. ej. RINTI S.A. · PRY 2026-0000017), sin repetir cliente
    INC.forEach(i => { const p = PROYS.find(q => q.c === i.c); if (p && p.mes === m && !CASOS.some(c => c.mes === m && c.k === p.k)) addCaso(p, i.n); });
  }
  const NREG = CASOS.length;
  // responsables y esfuerzo desde la matriz validada (DATA.esfuerzo): por código PRY / VSR; sin código, por nombre del cliente
  const conEsfuerzo = c => { c.ef = esfuerzoDe(c.cod, c.k, c.c); c.com = c.ef ? c.ef.com : [c.vend]; c.vend = c.com.join(' / '); return c; };
  CASOS.forEach(conEsfuerzo);
  // próximos cierres: no figuran en el histórico; se identifican como tales y no duplican ventas registradas
  const regK = new Set(CASOS.map(c => String(c.c).toUpperCase()));
  (DATA.proximosCierres || []).filter(p => !regK.has(String(p.n).toUpperCase()) && !TLX.has(String(p.n).toUpperCase())).forEach(p => CASOS.push({ id: CASOS.length, mes: p.mes, k: p.n, c: p.n, z: p.z, dep: '', d: p.d, v: p.v, rf: p.rf || '—',
    sec: p.pais, na: false, rel: p.estado === 'cerrado' ? 'Cerrado · pendiente de registro' : 'Próximo cierre', vend: p.vend || 'Sin asignar', cod: '', prox: true, top: !!p.destacado, pais: p.pais, cerr: p.estado === 'cerrado',
    rtx: p.estado === 'cerrado' ? 'Cierre confirmado · pendiente de registro en el sistema · no suma a las ventas oficiales' : '' }));
  // ventas confirmadas aún sin datos (DATA.ventasPorConfirmar · p. ej. FRUGLOBE, provisionalmente en noviembre):
  // misma tarjeta e interacción; no entran en destacados, titular ni totales hasta registrarse
  (DATA.ventasPorConfirmar || []).filter(x => !x.registrada && x.mes).forEach(x => CASOS.push({ id: CASOS.length, mes: x.mes, k: x.k, c: x.n, z: x.z, dep: x.dep || '', d: '', v: x.importe, rf: x.rf || '',
    sec: '', na: false, rel: 'Por registrar', vend: x.vend || 'Sin asignar', cod: x.codigo || '', conf: true, prov: !!x.provisional, fotos: x.fotos || [] }));
  CASOS.slice(NREG).forEach(conEsfuerzo);
  const DEST = [...CASOS.slice(0, NREG)].sort((a, b) => score({ ...b, t: b.na ? 'na' : 'ag' }) - score({ ...a, t: a.na ? 'na' : 'ag' })).slice(0, 3);
  // destacados: los tres mayores registrados + los cierres confirmados pendientes de registro (identificados, fuera del histórico oficial)
  DEST.push(...CASOS.filter(c => c.prox && c.cerr));
  const GRUPOS = { g0:[1, 2, 3, 4], g1:[5, 6, 7, 8], g2:[9, 10, 11, 12] };
  // por mes: ventas registradas primero; los próximos cierres ocupan los espacios restantes (máximo dos por mes)
  const porMes = m => { const r = CASOS.filter(c => c.mes === m && !c.prox && !c.conf), x = CASOS.filter(c => c.mes === m && c.prox).sort((a, b) => b.top - a.top || b.v - a.v); return [...r, ...x].slice(0, 2); };
  // ventas confirmadas por registrar del mes: se suman a la línea de tiempo sin desplazar a las registradas
  const confMes = m => CASOS.filter(c => c.mes === m && c.conf);
  const RELC = { Nuevo:'up', Reactivado:'sk', Fidelizado:'vi', 'Cerrado · pendiente de registro':'vi' };
  // nombre comercial sin forma societaria
  const cn = n => title(n).split(' - ')[0].replace(/\s+(Sociedad\s+An[oó]nima(\s+Cerrada)?|S\.?\s?a\.?\s?c\.?|S\.?\s?r\.?\s?l\.?|S\.?\s?a\.?)$/i, '').trim();
  {
    const reg = CASOS.slice(0, NREG), top = [...reg].sort((a, b) => b.v - a.v)[0], px = CASOS.find(c => c.prox && c.top);
    $('#h7').innerHTML = `${N(reg.length)} proyectos icónicos 2026; <em>el mayor, ${M(top.v)}</em>${px ? ` · próximo cierre: ${px.c}, ${M(px.v)}` : ''}.`;
  }
  function dcard(c, i) {
    const ev = DATA.evidenciasCaso[c.c] || {};
    return `<button class="dcard" data-id="${c.id}" style="transition-delay:${.1 + i * .12}s">
      ${slot('Render 3D o fotografía del proyecto', 'cube', 'Espacio para evidencia', ev.render || ev.foto).replace('class="slot', 'class="dimg slot')}
      <span class="dmon">${MESL[c.mes - 1]} 2026</span>
      <div class="dbd"><h4>${cn(c.c)}</h4><div class="dpj">${c.cerr ? 'Cliente nuevo · No Agro' : title(c.d)}</div>
        <div class="dtg"><span class="tag ${RELC[c.rel]}">${c.cerr ? 'Cierre confirmado' : c.rel}</span>${c.na ? '<span class="tag wa">No agro</span>' : ''}<span class="tag nt">Zona ${ZL(c.z)}</span></div>
        <div class="drs">${c.cerr ? '' : c.rtx}</div>
        <div class="dam"><b class="num">${M(c.v)}</b></div>
        <div class="dft"><span class="dav">${c.com.map(n => avatar(fotoDe(n), 40, ZC(c.z))).join('')}</span><span class="dvn">${c.com.map(n => `<span>${n}</span>`).join('')}</span><span class="go">Ver caso ${ic('arrow')}</span></div></div></button>`;
  }
  // línea de tiempo: razón social completa (p. ej. «Tal S.A.») y descripción sin recortes
  function hcard(c, x, up, i) {
    const pos = `left:${x}px;${up ? 'bottom:calc(50% + 70px)' : 'top:calc(50% + 70px)'};transition-delay:${.3 + i * .12}s`;
    if (c.conf) return `<button class="hcard conf" data-id="${c.id}" style="${pos}">
      ${slot('Foto', 'camera', '', c.fotos[0])}<div class="hb"><span class="m">Cerrado · pendiente de registro</span><b>${c.c}</b>${c.d ? `<span class="pj">${c.d}</span>` : ''}
      <strong class="num">${c.v == null ? '<span class="pendv">Importe por confirmar</span>' : M(c.v)}</strong></div></button>`;
    if (c.prox) return `<button class="hcard prox ${c.top ? 'star' : ''}" data-id="${c.id}" style="left:${x}px;${up ? 'bottom:calc(50% + 70px)' : 'top:calc(50% + 70px)'};transition-delay:${.3 + i * .12}s">
      <div class="hb"><span class="m">${c.cerr ? 'Cierre confirmado' : c.top ? 'Próximo cierre estratégico' : 'Por cerrar en diciembre'}</span><b>${c.c}</b>${c.cerr ? '' : `<span class="pj">${c.d}</span>`}<strong class="num">${c.top ? 'US$ ' + (+c.v.toFixed(2)) + ' millones' : M(c.v)}</strong>${c.pais && !c.cerr ? `<span class="px">${ic('pin')}${c.pais}</span>` : ''}</div></button>`;
    return `<button class="hcard" data-id="${c.id}" style="left:${x}px;${up ? 'bottom:calc(50% + 70px)' : 'top:calc(50% + 70px)'};transition-delay:${.3 + i * .12}s">
      ${slot('Foto', 'camera', '', (DATA.evidenciasCaso[c.c] || {}).foto)}<div class="hb"><b>${title(c.c)}</b><span class="pj">${title(c.d)}</span><strong class="num">${M(c.v)}</strong></div></button>`;
  }
  function emptyCard(m, x, up) {
    return `<div class="hcard empty" style="left:${x}px;${up ? 'bottom:calc(50% + 70px)' : 'top:calc(50% + 70px)'}"><div class="hb"><span class="m">${MESL[m - 1]} 2026</span><b style="color:var(--muted)">Por definir al cierre del año</b></div></div>`;
  }
  function renderCases(v) {
    const body = $('#cbody');
    let h = `<div class="cview ${v === 'dst' ? 'on' : ''}" data-v="dst"><div class="dst ${DEST.length > 3 ? 'd4' : ''}">${DEST.map((c, i) => dcard(c, i)).join('')}</div></div>`;
    Object.entries(GRUPOS).forEach(([g, ms0]) => {
      const ms = ms0.filter(m => porMes(m).length || confMes(m).length), W = 1728;
      if (!ms.length) ms.push(...ms0);
      const xs = ms.map((_, i) => (i + .5) / ms.length * W);
      let k = 0;
      // ocupación de cada lado del eje por mes (para ubicar las ventas por registrar sin superponer tarjetas)
      const occ = ms.map(() => ({ up: false, dn: false }));
      h += `<div class="cview ${v === g ? 'on' : ''}" data-v="${g}"><div class="tl2"><div class="ax"><span></span></div>` +
        ms.map((m, i) => { const cs = porMes(m);
          // dos por mes: el primero arriba y el segundo abajo del eje · con uno solo, se alterna arriba / abajo por mes
          const upAt = j => cs.length > 1 ? !j : i % 2 === 0;
          if (cs.length) cs.forEach((_, j) => occ[i][upAt(j) ? 'up' : 'dn'] = true); else occ[i][i % 2 === 0 ? 'up' : 'dn'] = true;
          return `<div class="mk" style="left:${xs[i]}px"><i class="${cs.length || confMes(m).length ? '' : 'no'}"></i><b>${MES[m - 1]}</b></div>` +
            (cs.length ? cs.map((c, j) => `<div class="stem ${upAt(j) ? '' : 'd'}" style="left:${xs[i]}px;${upAt(j) ? 'bottom:50%' : 'top:50%'};height:70px"></div>` + hcard(c, xs[i], upAt(j), k++)).join('') : confMes(m).length ? '' : emptyCard(m, xs[i], i % 2 === 0)); }).join('');
      /* ventas por registrar: en un lado libre de su mes; si está ocupado, en el lado libre del mes vecino,
         unidas a su mes con un conector discontinuo */
      ms.forEach((m, i) => confMes(m).forEach(c => {
        const opts = [[i, 'up'], [i, 'dn'], [i - 1, 'up'], [i - 1, 'dn'], [i + 1, 'up'], [i + 1, 'dn']].filter(([j, s]) => j >= 0 && j < ms.length && !occ[j][s]);
        if (!opts.length) return;
        const [j, s] = opts[0], up = s === 'up'; occ[j][s] = true;
        if (j === i) h += `<div class="stem cf ${up ? '' : 'd'}" style="left:${xs[i]}px;${up ? 'bottom:50%' : 'top:50%'};height:70px"></div>`;
        else { const l = Math.min(xs[i], xs[j]), w = Math.abs(xs[i] - xs[j]);
          h += `<div class="cfl ${up ? 'u' : 'd'} ${j < i ? 'l' : 'r'}" style="left:${l}px;width:${w}px"></div><div class="stem cf ${up ? '' : 'd'}" style="left:${xs[i]}px;${up ? 'bottom:50%' : 'top:50%'};height:35px"></div>`; }
        h += hcard(c, xs[j], up, k++);
      }));
      h += `</div></div>`;
    });
    body.innerHTML = h;
    $$('#cbody [data-id]').forEach(b => b.onclick = () => caseModal(CASOS[+b.dataset.id]));
  }
  /* ficha del caso: composición común con la vista 07 (fichaProyecto · tres niveles), en un modal sin cabecera propia
     1 · cliente, proyecto, importe y datos clave · 2 · fotografías del proyecto | equipo · 3 · Arquitectura | Presupuestos */
  function caseModal(c) {
    const ev = DATA.evidenciasCaso[c.c] || {}, pend = '<span class="pendv">Por completar</span>';
    // próximo cierre y venta por registrar: misma ficha, identificados (no suman a las ventas registradas)
    const px = !!c.prox, cf = !!c.conf;
    const GH = DATA.gestionHitos || {}, g = GH[c.cod] || GH[c.k] || {};
    const lugar = [`Zona ${ZL(c.z)}`, px ? c.pais : DEP[c.dep] ? DEP[c.dep].label : c.dep ? title(c.dep) : ''].filter(Boolean).join(' · ');
    const ey = cf ? `${MESL[c.mes - 1]} 2026 · Cierre confirmado · pendiente de registro`
      : px ? `${MESL[c.mes - 1]} 2026 · ${c.cerr ? 'Cierre confirmado' : 'Por cerrar'} · no registrado en ventas` : `${MESL[c.mes - 1]} 2026 · Caso de éxito`;
    const rel = px || cf ? '' : `<div class="hrel ${c.rel.toLowerCase()}"><b>${c.rel}</b>${c.rtx}</div>`;
    modal({ bare:true, wide:true, c: cf ? '#7C3AED' : px ? '#0369A1' : '#2EC4A6',
      body: fichaProyecto({ c: cf ? '#7C3AED' : px ? '#0369A1' : '#0F9C82', ef: c.ef, vend: c.vend, trv: g.transversal || transversalDe(c.mes),
        fotos: cf ? c.fotos : [ev.foto, ev.render, ev.plano, ev.esquema], cod: px || cf ? '' : c.cod,
        ey, n: px || cf ? c.c : title(c.c), sub: `<span>${lugar}</span>${rel}`,
        pj: cf ? '<span class="kfnote">Cierre confirmado por el cliente; se sumará a las ventas cuando figure en el sistema.</span>' : px ? c.d : title(c.d),
        amL: cf ? 'Importe' : px ? 'Importe negociado' : 'Importe adjudicado', am: cf && c.v == null ? pend : M(c.v),
        kv: [['Solución técnica', c.rf && c.rf !== '—' ? c.rf : pend], ...(px || cf ? [] : [['Sector', c.sec]])] }) });
  }
  seg($('#segCase'), v => renderCases(v));
  DC.enter['casos'] = () => { $('#segCase')._place(); renderCases($('#segCase button.on').dataset.v); };

})();
