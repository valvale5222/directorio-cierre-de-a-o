/* =========================================================================
   VISTA · Proyectos cerrados de septiembre a noviembre
   Fichas por cliente (sin repetir empresas): proyectos logrados, próximos
   cierres y cierres confirmados pendientes de registro. Al seleccionar una
   ficha, las demás se comprimen y la elegida se expande en la misma vista
   (sin modales) con todos sus proyectos, fotografías y datos comerciales.
   Los cierres pendientes de registro no suman a las ventas oficiales.
   ========================================================================= */
DC.mount(`
<section data-view="hitosg" class="slide s6 mist" data-act="1" data-title="Proyectos cerrados entre septiembre y noviembre">
  <div class="headrow">
    <div>
      <div class="eyebrow a" style="--i:0"><b>00</b>Proyectos cerrados entre septiembre y noviembre</div>
      <h2 class="h a" style="--i:1" id="h6"></h2>
    </div>
    <div class="right a" style="--i:2"><div class="hleg" id="hleg"></div></div>
  </div>
  <div class="body"><div class="hrow a" style="--i:3" id="hrow"></div></div>
</section>
`);

(() => {
  const H = DATA.hitos, FOT = DATA.fotosHitos || {};
  const ST = {
    ok:  { n:'Logrado', c:'#0F9C82', bg:'#DDF6EF' },
    nx:  { n:'Próximo cierre', c:'#0369A1', bg:'#E0F2FE' },
    pr:  { n:'Confirmado · por registrar', c:'#7C3AED', bg:'#EDE9FE' }
  };
  const norm = s => String(s || '').normalize('NFD').replace(/[̀-ͯ]/g, '').toUpperCase().trim();
  const depL = d => DEP[d] ? DEP[d].label : title(d);
  const fecha = p => p.f ? `${+p.f.slice(8, 10)} ${MES[+p.f.slice(5, 7) - 1].toLowerCase()} ${p.f.slice(0, 4)}` : '';
  // los próximos cierres se ubican en diciembre 2026 dentro de la línea de tiempo
  const cierre = (o, st) => st === 'nx' ? 'diciembre 2026' : o.y && o.mes ? `${MESL[o.mes - 1]} ${o.y}` : 'Por definir';
  const GH = DATA.gestionHitos || {}, pend = '<span class="pendv">Por completar</span>';

  /* ---------- fichas agrupadas por cliente ---------- */
  const CARDS = [];
  const logros = PROYS.filter(p => H.logros.includes(p.c));
  [...new Set(logros.map(p => p.k))].forEach(k => {
    const pr = logros.filter(p => p.k === k).sort((a, b) => b.v - a.v);
    CARDS.push({ st:'ok', k, n: short(HN[k] ? HN[k].n : k), z: pr[0].z, dep: pr[0].dep, v: sum(pr.map(p => p.v)),
      items: pr.map(p => ({ id: p.c, t: p.d ? title(p.d) : p.c, v: p.v, kv: [['Margen', p.m == null ? '—' : P(p.m)], ['Fecha', fecha(p)], ['Sistema', p.rf || '—'], ['Ejecutivo', p.vend || '—']], vend: p.vend, mes: p.mes, ft: FOT[p.c] || FOT[k] || [] })) });
  });
  CARDS.sort((a, b) => b.v - a.v);
  const opps = (names, st, onlyActive) => names.forEach(nm => {
    const list = BASE.pipeline.filter(o => norm(o.n) === norm(nm) && (!onlyActive || (DATA.etapas[o.st] && o.st !== 'Postpuesto' && (o.p || 0) >= DATA.pipelineProbMin))).sort((a, b) => (b.m || 0) - (a.m || 0));
    if (!list.length) return;
    CARDS.push({ st, k: nm, n: title(list[0].n), z: list[0].z, dep: '', v: sum(list.map(o => o.m || 0)),
      items: list.map((o, i) => ({ id: nm + i, t: o.d ? o.d.charAt(0).toUpperCase() + o.d.slice(1) : '—', v: o.m || 0, kv: [['Probabilidad', `${N(o.p || 0)}%`], ['Cierre estimado', cierre(o, st)], ['Sistema', o.rf || '—'], ['Ejecutivo', o.com || '—']], vend: o.com, ft: FOT[nm] || [] })) });
  });
  // solo hitos concretados: los próximos cierres del pipeline no se muestran en esta vista
  /* ventas confirmadas aún sin datos completos (DATA.ventasPorConfirmar, p. ej. FRUGLOBE): misma ficha, identificada
     como «Confirmado · por registrar». No suman al titular ni a las ventas oficiales; los campos vacíos quedan «Por completar». */
  (DATA.ventasPorConfirmar || []).filter(x => !x.registrada && x.mes >= 9 && x.mes <= 11 && x.k !== 'FRUGLOBE')   // Fruglobe se presenta en «Proyectos por cerrar» (diciembre)
.forEach(x => CARDS.push({ st:'pr', manual:true, k: x.k, n: x.n, z: x.z, dep: x.dep || '', v: x.importe,
    items: [{ id: x.codigo || x.k, t: '', v: x.importe, vend: x.vend, mes: x.mes, ft: (x.fotos && x.fotos.length ? x.fotos : FOT[x.k] || []),
      kv: [['Mes', `${MESL[x.mes - 1]} 2026${x.provisional ? ' · provisional' : ''}`], ['Sistema', x.rf || pend], ['Código', x.codigo || pend], ['Ejecutivo', x.vend || '—']] }] }));
  // importe pendiente: se indica sin cifra
  const amt = v => v == null ? '<span class="pendv">Importe por confirmar</span>' : M(v);

  const vOk = sum(CARDS.filter(c => c.st === 'ok').map(c => c.v)), nOk = sum(CARDS.filter(c => c.st === 'ok').map(c => c.items.length));
  $('#h6').innerHTML = `${N(nOk)} proyectos concretados <em>por ${M(vOk)}</em>.`;
  $('#hleg').innerHTML = '';

  const photo = (src, lbl) => src ? `<div class="hph img" style="background-image:url('${src}')"></div>` : `<div class="hph">${ic('camera')}<span>${lbl}</span></div>`;
  const zoneL = z => z && DATA.zonas[z] ? `Zona ${ZL(z)}` : '';
  // nombre comercial: sin forma societaria ni razón social repetida
  CARDS.forEach(c => c.n = title(HN[c.k] ? HN[c.k].n : c.n).split(' - ')[0].replace(/\s+(Sociedad\s+An[oó]nima(\s+Cerrada)?|S\.?\s?a\.?\s?c\.?|S\.?\s?r\.?\s?l\.?|S\.?\s?a\.?)$/i, '').trim());
  // esfuerzo comercial y técnico (DATA.esfuerzo): por código; sin código, por nombre · un registro por caso
  CARDS.forEach(c => c.ef = esfuerzoDe(c.items.map(p => p.id), c.k, c.n));

  /* ---------- render: las fichas se crean una vez; seleccionar solo cambia clases (transición fluida) ---------- */
  let sel = null, item = 0;
  const loc = c => [zoneL(c.z), c.dep ? depL(c.dep) : ''].filter(Boolean).join(' · ');
  $('#hrow').style.setProperty('--n', CARDS.length);
  $('#hrow').innerHTML = CARDS.map((c, i) => `<div class="hc ${c.st}" data-i="${i}" style="--c:${ST[c.st].c};--bg:${ST[c.st].bg}">
      <div class="hcol"><span class="hst ${c.st}">${ST[c.st].n}</span><b>${c.n}</b><strong>${c.v == null ? "—" : M(c.v)}</strong></div>
      <div class="hfc">
        ${photo(c.items[0].ft[0], 'Fotografía del proyecto')}
        <span class="hst ${c.st} fl">${ST[c.st].n}</span>
        <div class="hcb"><small>${loc(c)}</small><b>${c.n}</b>
          <strong>${amt(c.v)}</strong><em>${c.manual ? '1 proyecto' : `${N(c.items.length)} ${c.items.length === 1 ? (c.st === 'ok' ? 'proyecto' : 'oportunidad') : (c.st === 'ok' ? 'proyectos' : 'oportunidades')}${c.st === 'pr' ? ' · fuera de ventas oficiales' : c.st === 'nx' ? ' · cierre en diciembre' : ''}`}</em></div>
      </div>
      <div class="hx"></div>
    </div>`).join('');
  /* ficha expandida: composición común con la vista 08 (fichaProyecto · tres niveles)
     1 · cliente, proyectos (selector si hay más de uno), importe y datos clave · 2 · fotografías | equipo · 3 · Arquitectura | Presupuestos */
  function detail(i, still) {
    const c = CARDS[i], it = c.items[item], g = gdat(c, it);
    const tabs = c.items.length > 1 ? c.items.map((p, j) => `<button class="kftab ${j === item ? 'on' : ''}" data-j="${j}"><span>${p.id}<em>${amt(p.v)}</em></span><b>${p.t}</b></button>`).join('') : '';
    return fichaProyecto({ c: ST[c.st].c, ef: c.ef, vend: it.vend, trv: g.transversal || transversalDe(it.mes), fotos: it.ft, still,
      cod: c.items.length === 1 && c.st === 'ok' ? it.id : '',
      ey: `<span class="hst ${c.st}">${ST[c.st].n}</span>`,
      act: `<button class="back" data-x>${ic('shrink')}Vista general</button>`,
      n: c.n, sub: `<span>${loc(c)}</span>${c.st === 'ok' ? relTag(c.k) : ''}`,
      pj: tabs || (c.st === 'pr' ? '<span class="kfnote">Cierre confirmado por el cliente; se sumará a las ventas cuando figure en el sistema.</span>' : it.t),
      amL: c.st === 'pr' ? 'Importe' : 'Importe adjudicado', am: amt(it.v), kv: it.kv.filter(([k]) => k !== 'Ejecutivo') });
  }
  /* seguimiento transversal propio desde DATA.gestionHitos (por código PR o cliente); responsables y esfuerzo desde DATA.esfuerzo */
  const gdat = (c, it) => GH[it.id] || GH[c.k] || {};
  // relación del cliente: fidelizado / reactivado con su antigüedad · nuevo con la fecha de su primera compra
  const relTag = k => { const r = relCliente(k); return `<div class="hrel ${r.rel.toLowerCase()}"><b>${r.rel}</b>${r.txt}</div>`; };


  let shown = null;   // ficha visible: al cambiar de proyecto dentro de ella, se actualiza sin repetir la entrada
  function render() {
    $('#hrow').classList.toggle('sel', sel != null);
    $('.s6').classList.toggle('hxsel', sel != null);
    $$('#hrow .hc').forEach((el, i) => {
      const on = sel === i, hx = $('.hx', el);
      el.classList.toggle('on', on);
      if (on && shown === i) hx.innerHTML = detail(i, true);
      else if (on) { hx.innerHTML = detail(i); hx.classList.remove('in'); void hx.offsetWidth; hx.classList.add('in'); }
      else if (hx.innerHTML) later(() => { if (sel !== i) hx.innerHTML = ''; }, 500);
    });
    shown = sel;
  }
  $$('#hrow .hc').forEach(el => el.onclick = e => {
    const i = +el.dataset.i;
    if (e.target.closest('[data-x]')) { sel = null; item = 0; return render(); }
    const j = e.target.closest('[data-j]'); if (j) { item = +j.dataset.j; return render(); }
    if (sel !== i) { sel = i; item = 0; render(); }
  });
  // Esc contrae la ficha expandida (solo con esta vista activa)
  addEventListener('keydown', e => { if (e.key === 'Escape' && sel != null && $('.s6').classList.contains('active')) { sel = null; item = 0; render(); } });
  DC.enter['hitosg'] = () => { sel = null; item = 0; render(); };
})();
