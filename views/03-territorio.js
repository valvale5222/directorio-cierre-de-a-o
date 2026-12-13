/* =========================================================================
   VISTA · Territorio y desempeño comercial
   Estados: general (venta total + tres zonas) → detalle de zona (Top 10, logos
   flotantes del Top 3, ficha del cliente con el mapa centrado en su ubicación)
   · mapa de calor en escala fría con el detalle de ventas por departamento.
   Los territorios son de Friopacking: no se asocian a vendedores; la fotografía
   del vendedor solo aparece en la ficha de cada proyecto.
   ========================================================================= */
DC.mount(`
<section data-view="territorio" class="slide s3" data-base data-act="3" data-title="Desempeño comercial por territorio">
  <div class="headrow">
    <div>
      <div class="eyebrow a" style="--i:0"><b>00</b>Desempeño comercial por territorio</div>
      <h2 class="h a" style="--i:1" id="h3"></h2>
    </div>
    <div class="right a" style="--i:2"><button class="back" id="tBack" data-ic="left">Vista general</button><div class="seg" id="segMap"><span class="pill"></span><button class="on" data-v="zona">Territorio comercial</button><button data-v="heat">Mapa de calor</button></div></div>
  </div>
  <div class="body">
    <div class="tgrid gen a" style="--i:3" id="tgrid">
      <div class="zsel" id="zsel"></div>
      <div class="panel mapP" data-focus id="mapP">
        <div class="phd"><span class="label" id="mapTtl"></span><div class="tools"><button class="back sm" id="mapBack" data-ic="left">Top 3 de la zona</button><button class="xp" data-ic="expand" title="Ampliar mapa"></button></div></div>
        <div class="mapbox" id="mapbox"><svg id="map" preserveAspectRatio="xMidYMid meet"></svg><div id="mapLeg"></div></div>
      </div>
      <div class="genP" id="genP"></div>
      <div class="panel rkP" id="rkP"></div>
      <div class="panel fcP" id="fcP"></div>
    </div>
  </div>
</section>`);

(() => {
  let mapMode = 'zona', selZ = null, selCli = null, selDep = null;
  const dv = BASE.dep[2026], dz = BASE.depZ, sh = z => BASE.zonas[z].v[2026] / PERU26 * 100;
  const semC = v => !v ? DATA.semaforoSinVenta : (DATA.semaforo.find(s => v >= s.min) || DATA.semaforo.at(-1)).c;
  const depL = d => DEP[d] ? DEP[d].label : title(d);
  // razón social completa (con forma societaria): «Bomarea S.R.L.», «Tal S.A.»
  const cname = n => title(n);
  const fecha = p => p.f ? `${+p.f.slice(8, 10)} ${MES[+p.f.slice(5, 7) - 1].toLowerCase()} ${p.f.slice(0, 4)}` : `${MESL[p.mes - 1]} 2026`;

  /* ---------- comparativo 2025 vs. 2026 · periodos comparables (BASE.comp: 1 ene → día de corte de cada año) ---------- */
  const CP = BASE.comp, [Y0, Y1] = CP.anios, perL = `${CP.desde}–${CP.hasta}`;
  const vA = z => CP.zonas[z].v[Y0], vB = z => CP.zonas[z].v[Y1];
  const TA = sum(ZONAS.map(vA)), TB = sum(ZONAS.map(vB));
  const varZ = z => vA(z) ? (vB(z) / vA(z) - 1) * 100 : null, varT = (TB / TA - 1) * 100;
  const shA = z => vA(z) / TA * 100, shB = z => vB(z) / TB * 100;
  const CMX = Math.max(...ZONAS.flatMap(z => [vA(z), vB(z)]));
  // variación porcentual con flecha (verde crecimiento · coral caída)
  const vch = v => v == null ? '' : `<span class="vch ${v >= 0 ? 'up' : 'dn'}"><i>${v >= 0 ? '▲' : '▼'}</i>${P(Math.abs(v))}</span>`;
  // el comparativo vive solo en la vista general; el detalle de cada zona muestra únicamente 2026

  /* Top 10 por zona · venta 2026 del histórico (cliente consolidado por razón social) */
  const TOP10 = {};
  ZONAS.forEach(z => TOP10[z] = BASE.top[z].map(c => ({ ...c, n: HN[c.k].n, pr: PROYS.filter(p => p.k === c.k && p.z === z) })));
  const ficha = (c, z) => {
    const hc = HN[c.k];
    return { importe: c.vz, margen: c.m, mu: c.mu, agro: hc.ag !== 0, sector: secL(c.sec), ref: c.rf || '—', desde: hc.desde, anios: hc.yrs.length,
      ubic: c.loc.map(l => depL(l.dep)) };
  };

  /* ejecutivo del cliente: si hay varios, el de mayor importe acumulado en el periodo */
  function ejecutivo(cl) {
    const m = {}; PROYS.filter(p => p.k === cl.k && p.vend).forEach(p => m[p.vend] = (m[p.vend] || 0) + p.v);
    const e = Object.entries(m).sort((a, b) => b[1] - a[1]);
    return e.length ? { n: e[0][0], v: e[0][1], t: sum(e.map(x => x[1])), k: e.length } : { n: 'Sin asignar', v: 0, t: 1, k: 0 };
  }

  /* ---------- proyectos del cliente (modal) · cada proyecto con su ejecutivo ---------- */
  function proyModal(cl, z) {
    const c = ZC(z), list = PROYS.filter(p => p.k === cl.k).sort((a, b) => b.v - a.v);
    modal({ c, ey: `Proyectos del cliente · ${DATA.corteLbl}`, t: title(cl.n), sub: `${N(list.length)} ${list.length === 1 ? 'proyecto' : 'proyectos'} 2026 · ${M(sum(list.map(p => p.v)))}`,
      body: `<div class="pfgrid">${list.map(p => `<div class="pf" style="--c:${c}">
        <div class="pfh"><span class="pfc">${p.c || 'Sin código'}</span><span class="pfm">${fecha(p)}</span></div>
        <b class="pfd">${p.d ? title(p.d) : 'Sin descripción'}</b>
        <div class="pfv"><strong>${M(p.v)}</strong><em>${p.m == null ? 'Margen —' : 'Margen ' + P(p.m)}</em></div>
        <div class="pfk"><span>${ic('pin')}${depL(p.dep)} · Zona ${ZL(p.z) || '—'}</span><span>${ic('snow')}${p.rf || '—'}</span><span>${ic('layers')}${secL(p.sec)} · ${p.t === 'na' ? 'No agro' : 'Agro'}</span></div>
        <div class="pfs">${avatar(fotoDe(p.vend), 44, c)}<div><span>Vendedor responsable</span><b>${p.vend || 'Sin asignar'}</b></div><small>${{ PR: 'Proyecto', AD: 'Adicional', VS: 'Servicio', VSI: 'Servicio' }[p.tipo] || ''}</small></div></div>`).join('')}</div>
` });
  }

  /* ---------- titular ---------- */
  function headline() {
    const srt = [...ZONAS].sort((a, b) => sh(b) - sh(a)), td = Object.entries(dv).sort((a, b) => b[1] - a[1]);
    if (mapMode === 'heat' && selDep) $('#h3').innerHTML = `${depL(selDep)}: <em>${M(dv[selDep])} · ${P(dv[selDep] / PERU26 * 100)} de la venta</em>.`;
    else if (mapMode === 'heat') $('#h3').innerHTML = `${depL(td[0][0])} y ${depL(td[1][0])} sostienen <em>${P((td[0][1] + td[1][1]) / PERU26 * 100)} de la venta</em>.`;
    else if (!selZ) $('#h3').innerHTML = `Vendimos ${M(PERU26)}, <em>${P(varT, { sign: 1 })} vs. ${Y0}</em>.`;
    else $('#h3').innerHTML = `Zona ${ZL(selZ)}: <em>${M(BASE.zonas[selZ].v[2026])} · ${P(sh(selZ))} de la venta</em>.`;
  }

  /* ---------- vista general: venta total + tres zonas ---------- */
  function renderGen() {
    // clientes únicos: un cliente con compras en dos zonas se cuenta una sola vez (la suma por zona lo duplicaría)
    const cli = HIST.filter(c => c.y[2026]).length, nd = Object.values(dv).filter(v => v >= .01).length;
    const dT = TB - TA;
    // barras 2025 / 2026 con el importe a continuación de cada barra (escala común; 76 % deja espacio a la cifra)
    const bar = (y, v, cur) => `<div class="cr ${cur ? 'cur' : ''}"><em>${y}</em><div class="ct"><s data-w="${v / CMX * 76}"></s><span class="num">${M(v)}</span></div></div>`;
    $('#genP').innerHTML = `<div class="gtot">
        <div><span class="label">Venta total Perú · ${DATA.corteLbl}</span><b class="num">${M(PERU26)}</b>
          <div class="gvs">${vch(varT)}<span>${M(dT, { sign: 1 })} vs. ${M(TA)} en el mismo periodo ${Y0}</span></div></div>
        <div class="gk"><div><b>${N(cli)}</b><span>clientes</span></div><div><b>${N(nd)}</b><span>departamentos</span></div><div><b>${MG26L}</b><span>margen</span></div></div>
      </div>
      <div class="panel zcp">
        <div class="phd"><span class="label">Comparativo por zona · ${perL}</span><span class="cleg"><span><i class="y0"></i>${Y0}</span><span><i class="y1"></i>${Y1}</span></span></div>` +
      /* orden geográfico del mapa: Norte, Centro, Sur */ ZONAS.map((z, i) => { const im = DATA.imgZona[z], dpp = shB(z) - shA(z), dv0 = vB(z) - vA(z);
        return `<button class="zg a" data-z="${z}" style="--i:${4 + i * .4};--c:${ZC(z)}"><div class="zim" style="background-image:url('${im.src}')"></div>
          <div class="zb"><div class="zt"><div class="zh"><span class="zn">Zona ${ZL(z)}</span><span class="zcl"><b>${N(BASE.zonas[z].cli[2026])}</b> clientes</span><small>${im.txt}</small></div><div class="zd"><b class="${dv0 >= 0 ? 'up' : 'dn'}">${M(dv0, { sign: 1 })}</b>${vch(varZ(z))}</div></div>
          <div class="zcmp">${bar(Y0, vA(z))}${bar(Y1, vB(z), 1)}</div>
          <div class="zpp">Participación en Perú ${P(shA(z))} → <b>${P(shB(z))}</b><i class="${dpp >= 0 ? 'up' : 'dn'}">${PP(dpp)}</i></div></div></button>`; }).join('') + `</div>`;
    $$('#genP .zg').forEach(b => { b.onclick = () => openZone(b.dataset.z); b.onmouseenter = () => hoverZone(b.dataset.z); b.onmouseleave = () => hoverZone(null); });
    $$('#genP .ct s').forEach((s, i) => later(() => s.style.width = s.dataset.w + '%', 300 + i * 90));
  }
  function hoverZone(z) { if (selZ || mapMode !== 'zona') return; $$('#map .dep').forEach(p => p.style.fillOpacity = !z || DATA.depZona[p.dataset.dep] === z ? (dv[p.dataset.dep] ? .92 : .5) : .18); }

  /* ---------- detalle de zona ---------- */
  function renderZsel() {
    $('#zsel').innerHTML = ZONAS.map(z => { const v = BASE.zonas[z].v[2026], im = DATA.imgZona[z];
      return `<button class="zc ${z === selZ ? 'on' : ''}" data-z="${z}" style="--c:${ZC(z)}"><img src="${im.src}" alt=""><div><div class="zn">Zona ${ZL(z)}</div><div class="en">${im.txt}</div></div>
        <div><div class="zm num">${M(v)}</div><div class="zs"><span class="tag nt">${P(sh(z))} de Perú</span>${N(BASE.zonas[z].cli[2026])} clientes</div></div></button>`; }).join('');
    $$('#zsel .zc').forEach(b => b.onclick = () => openZone(b.dataset.z));
  }
  /* Top 10: solo nombres; el detalle de cada cliente vive en la ficha */
  function renderRank() {
    const z = selZ, c = ZC(z), t = TOP10[z];
    $('#rkP').innerHTML = `<div class="phd" style="padding:0 10px 8px"><span class="label">Top 10 clientes · Zona ${ZL(z)}</span></div>` +
      t.map((cl, i) => `<button class="crow ${i < 3 ? 't3' : ''} ${selCli === i ? 'on' : ''}" data-c="${i}" style="--c:${c}"><div class="rk">${i + 1}</div><b title="${title(cl.n)}">${title(cl.n)}</b></button>`).join('');
    $$('#rkP .crow').forEach(b => b.onclick = () => selectCli(+b.dataset.c));
  }
  function selectCli(i) { selCli = selCli === i ? null : i; render(true); }
  function renderFicha() {
    const z = selZ, c = ZC(z);
    $('#fcP').style.setProperty('--c', c);
    $('#fcP').classList.toggle('zs', selCli == null);   // resumen de zona (jerarquía propia)
    if (selCli == null) {
      // sin cliente seleccionado: resumen de la zona y acceso a su Top 3
      const zt = BASE.zonas[z], t3 = TOP10[z].slice(0, 3), nd = Object.values(dz[z]).filter(v => v >= .005).length, np = PROYS.filter(p => p.z === z).length;
      $('#fcP').innerHTML = `<div class="fch"><img class="fzi" src="${DATA.imgZona[z].src}" alt=""><div style="min-width:0"><h3>Zona ${ZL(z)}</h3><div class="sb">${DATA.imgZona[z].txt}</div></div></div>
        <div class="fbig"><b class="num">${M(zt.v[2026])}</b><span>venta 2026 · ${P(sh(z))} de Perú</span></div>        <div class="fkv">
          <div><span>Clientes</span><b>${N(zt.cli[2026])}</b></div>
          <div><span>Margen comercial</span><b>${P(zt.m[2026])}</b></div>
          <div><span>Departamentos</span><b>${N(nd)}</b></div>
          <div><span>Proyectos 2026</span><b>${N(np)}</b></div>
        </div>
        <div class="ft3"><span class="label">Top 3 · ${P(sum(t3.map(x => x.vz)) / zt.v[2026] * 100)} de la zona</span>${t3.map((x, i) => `<button data-c="${i}"><i>${i + 1}</i><b>${title(x.n)}</b><em>${M(x.vz)}</em></button>`).join('')}</div>`;
      $$('#fcP .ft3 button').forEach(b => b.onclick = () => selectCli(+b.dataset.c));
      return;
    }
    const cl = TOP10[z][selCli], f = ficha(cl, z), ej = ejecutivo(cl);
    /* ficha del cliente · jerarquía: nombre → venta → datos clave (valores cortos, una línea) → ejecutivo → proyectos.
       El tipo agro/no agro va como etiqueta junto a la ubicación; la antigüedad se expresa en años con compra. */
    const pr0 = cl.pr[0];
    $('#fcP').innerHTML = `<div class="fch">${logoBox(cl.n, 64, c)}<div style="min-width:0"><h3>${title(cl.n)}</h3><div class="sb"><span>#${selCli + 1} · Zona ${ZL(z)} · ${f.ubic.join(' · ')}</span><i class="ftg">${f.agro ? 'Agro' : 'No agro'}</i></div></div></div>
      <div class="fbig"><b class="num">${M(f.importe)}</b><span>venta 2026 · ${P(f.importe / BASE.zonas[z].v[2026] * 100)} de la zona</span></div>
      <div class="fkv">
        <div><span>Margen comercial</span><b>${f.margen == null ? '—' : P(f.margen)}</b></div>
        <div><span>Sector</span><b>${f.sector}</b></div>
        <div><span>Sistema principal</span><b>${f.ref}</b></div>
        <div><span>Cliente desde</span><b>${f.desde <= 2014 ? '2014 o antes' : f.desde}</b></div>
      </div>
      <div class="fej">${avatar(fotoDe(ej.n), 84, c)}<div><span>Ejecutivo comercial responsable</span><b>${ej.n}</b><em>${ej.k > 1 ? `Mayor importe acumulado · ${P(ej.v / ej.t * 100)}` : '100% del importe'}</em></div></div>
      <button class="fpr" id="fpr"><span class="fpl"><span class="label">Proyectos 2026 · ${N(cl.pr.length)}</span><span class="go">Ver todos ${ic('arrow')}</span></span>${pr0 ? `<span class="fpi"><b>${pr0.d ? title(pr0.d) : pr0.c}</b><em>${M(pr0.v)}</em></span>` : ''}</button>`;
    $('#fpr').onclick = () => proyModal(cl, z);
  }

  /* ---------- mapa de calor: ranking por departamento → detalle de sus ventas ---------- */
  function renderHeatRank() {
    if (selDep) {
      // solo proyectos desde DATA.mapaCalorMinProy ($ 420k); el total del departamento sigue siendo su venta completa
      const mn = DATA.mapaCalorMinProy || 0, list = PROYS.filter(p => p.dep === selDep && p.v >= mn).sort((a, b) => b.v - a.v), tot = dv[selDep];
      $('#rkP').innerHTML = `<div class="phd hdh"><div><span class="label">Ventas 2026 · ${depL(selDep)}</span><b>${M(tot)} <small>${N(list.length)} ${list.length === 1 ? 'proyecto' : 'proyectos'} desde ${M(mn)}</small></b></div><button class="back" id="depBack" data-ic="left">Todos los departamentos</button></div>
        <div class="dtl"><table class="dt"><thead><tr><th>Cliente</th><th>Proyecto</th><th class="r">Importe</th><th class="r">Margen</th><th class="r">Fecha</th></tr></thead><tbody>${list.length ? "" : `<tr><td colspan="5" class="pd">Sin proyectos desde ${M(mn)} en este departamento.</td></tr>`}${list.map(p => `<tr><td class="cn">${cname(HN[p.k] ? HN[p.k].n : p.k)}</td><td class="pd">${p.d ? title(p.d) : '—'}</td><td class="r am">${M(p.v)}</td><td class="r">${p.m == null ? '—' : P(p.m)}</td><td class="r fe">${fecha(p)}</td></tr>`).join('')}</tbody></table></div>`;
      paintIcons($('#rkP'));
      $('#depBack').onclick = () => { selDep = null; render(false); };
      return;
    }
    const rows = Object.entries(dv).filter(([, v]) => v >= .01).sort((a, b) => b[1] - a[1]), mx = rows[0][1];
    $('#rkP').innerHTML = `<div class="phd" style="padding:0 0 8px"><span class="label">Venta 2026 por departamento · ${DATA.corteLbl}</span><span class="note2">Selecciona un departamento</span></div>` +
      rows.map(([k, v]) => `<button class="hr" data-dep="${k}"><b>${depL(k)}</b><i><s data-w="${v / mx * 100}" style="width:0;background:${semC(v)}"></s></i><em>${M(v)}</em><small>${P(v / PERU26 * 100)}</small></button>`).join('');
    $$('#rkP .hr').forEach(b => b.onclick = () => selectDep(b.dataset.dep));
    $$('#rkP .hr s').forEach((s, i) => later(() => s.style.width = s.dataset.w + '%', 150 + i * 70));
  }
  function selectDep(d) { if (!dv[d]) return; selDep = selDep === d ? null : d; render(false); }

  /* ---------- mapa ---------- */
  const svg = $('#map');
  buildPeruMap(svg).forEach(p => {
    p.onclick = () => { if (mapMode === 'heat') return selectDep(p.dataset.dep); const z = DATA.depZona[p.dataset.dep]; if (z !== selZ) openZone(z); };
    p.onmouseenter = () => hoverZone(DATA.depZona[p.dataset.dep]); p.onmouseleave = () => hoverZone(null);
    tipOn(p, () => { const k = p.dataset.dep, v = dv[k] || 0; return `<div class="tt">Zona ${ZL(DATA.depZona[k])}</div><b>${DEP[k].label}</b><div class="tr"><span>Venta 2026</span><b>${v ? M(v) : 'Sin venta'}</b></div>`; });
  });
  function paintMap(anim = true) {
    const box = $('#mapbox'), heat = mapMode === 'heat', gen = !heat && !selZ, z = selZ, zc = z ? ZC(z) : null;
    const cl = !heat && z && selCli != null ? TOP10[z][selCli] : null, ck = cl ? cl.loc.map(l => l.dep) : [];
    const fr = heat ? frameFor(svg, box, GEO.deps.map(d => d.key), 0, 170) : gen ? frameFor(svg, box, GEO.deps.map(d => d.key), 0, 0)
      : cl ? frameFor(svg, box, ck, 170, 230) : frameFor(svg, box, [...new Set([...DATA.zonas[z].focus, ...Object.keys(dz[z])])], 316, 110);
    const k = fr.k;
    box.classList.toggle('glow', gen);
    $$('.dep', svg).forEach(p => {
      const d = p.dataset.dep, gz = DATA.depZona[d], v = dv[d] || 0; p.style.strokeWidth = 1.8 * k;
      if (heat) { p.style.fill = semC(v); p.style.fillOpacity = selDep && selDep !== d ? .3 : v ? .95 : 1; }
      else if (gen) { p.style.fill = ZC(gz); p.style.fillOpacity = v ? .92 : .5; }
      // cliente seleccionado: solo sus ubicaciones resaltadas
      else if (cl) { const own = ck.includes(d); p.style.fill = own ? zc : '#CBD5E1'; p.style.fillOpacity = own ? .92 : gz === z ? .45 : .3; }
      // detalle: departamentos de la zona + departamentos con venta registrada por la zona
      else { const vz = dz[z][d] || 0, own = gz === z || vz; p.style.fill = own ? zc : '#CBD5E1'; p.style.fillOpacity = own ? (vz ? .92 : .38) : .35; }
    });
    let lab = '', pts = '', lnk = '', lg = '';
    const placed = [];
    const pin = (cx, cy, v, name, col, i, big, colX) => {
      const r = (big ? 12 : 8) * k + Math.sqrt(v) * (big ? 5 : 3.6) * k, fs = (big ? 30 : 23) * k, ls = (big ? 18 : 16) * k, gap = (big ? 66 : 54) * k;
      let ly = cy; placed.forEach(p => { if (Math.abs(ly - p) < gap) ly = p + gap; }); placed.push(ly);
      const lx = colX || cx + r + 12 * k;
      return `<g class="mpin" style="animation-delay:${.15 + i * .1}s" data-dep="${name}">
        <circle class="pulse" cx="${cx}" cy="${cy}" r="${r}" fill="${col}"/>
        <circle cx="${cx}" cy="${cy}" r="${r}" fill="${col}" fill-opacity=".95" stroke="#fff" stroke-width="${3 * k}"/>
        ${ly !== cy || colX ? `<path d="M${cx + r},${cy} L${lx - 6 * k},${ly}" stroke="#334155" stroke-width="${1.5 * k}" stroke-dasharray="${3 * k} ${3 * k}" fill="none"/>` : ''}
        <text x="${lx}" y="${ly + fs * .2}" font-family="Poppins" font-weight="800" font-size="${fs}" fill="#0F172A" paint-order="stroke" stroke="#fff" stroke-width="${6 * k}" stroke-linejoin="round">${M(v)}</text>
        <text x="${lx}" y="${ly + fs * .2 + ls * 1.25}" font-family="Inter" font-weight="700" font-size="${ls}" fill="#475569" paint-order="stroke" stroke="#fff" stroke-width="${5 * k}" stroke-linejoin="round">${DEP[name].label}</text></g>`;
    };
    if (heat) {
      const hd = Object.entries(dv).filter(([d, v]) => v >= .01 && DEP[d]).sort((a, b) => DEP[a[0]].cy - DEP[b[0]].cy);
      const colX = Math.max(...hd.map(([d, v]) => DEP[d].cx + (v > 2 ? 12 : 8) * k + Math.sqrt(v) * (v > 2 ? 5 : 3.6) * k)) + 60 * k;
      hd.forEach(([d, v], i) => { const D = DEP[d]; pts += pin(D.cx, D.cy, v, d, semC(v), i, v > 2, colX); });
      $('#mapLeg').innerHTML = `<div class="semleg">${DATA.semaforo.map(s => `<span><i style="background:${s.c}"></i>${s.txt}</span>`).join('')}<span><i style="background:${DATA.semaforoSinVenta}"></i>Sin venta</span></div>`;
      $('#mapTtl').textContent = 'Mapa de calor · venta 2026 por departamento';
    } else if (gen) {
      // una etiqueta grande por zona, sobre el centro de sus departamentos
      // etiqueta por zona: participación, venta 2026 y variación frente al mismo periodo 2025
      ZONAS.forEach((zz, i) => { const [cx, cy] = bboxCenter(svg, DATA.zonas[zz].focus), w = 300 * k, h = 128 * k, x0 = cx - w / 2 + (zz === 'NORTE' ? 30 : zz === 'SUR' ? 40 : 60) * k, y0 = cy - h / 2;
        const vz = varZ(zz), up = vz >= 0, bx = x0 + 26 * k, cw = 96 * k, ch = 28 * k, cy0 = y0 + 84 * k;
        pts += `<g class="mpin zlab" data-z="${zz}" style="animation-delay:${.2 + i * .15}s;cursor:pointer">
          <rect x="${x0}" y="${y0}" width="${w}" height="${h}" rx="${18 * k}" fill="#0F172A" stroke="${ZC(zz)}" stroke-width="${3 * k}"/>
          <rect x="${x0}" y="${y0}" width="${10 * k}" height="${h}" rx="${5 * k}" fill="${ZC(zz)}"/>
          <text x="${bx}" y="${y0 + 30 * k}" font-family="Inter" font-weight="800" font-size="${16 * k}" letter-spacing="${1.5 * k}" fill="${ZC(zz)}">ZONA ${ZL(zz).toUpperCase()} · ${P(sh(zz))}</text>
          <text x="${bx}" y="${y0 + 68 * k}" font-family="Poppins" font-weight="800" font-size="${34 * k}" fill="#fff">${M(BASE.zonas[zz].v[2026])}</text>
          <rect x="${bx}" y="${cy0}" width="${cw}" height="${ch}" rx="${ch / 2}" fill="${up ? 'rgba(46,196,166,.2)' : 'rgba(240,80,110,.22)'}"/>
          <text x="${bx + cw / 2}" y="${cy0 + ch * .68}" text-anchor="middle" font-family="Poppins" font-weight="800" font-size="${15 * k}" fill="${up ? '#6EE7C8' : '#FF9AAE'}">${up ? '▲' : '▼'} ${P(Math.abs(vz))}</text>
          <text x="${bx + cw + 12 * k}" y="${cy0 + ch * .68}" font-family="Inter" font-weight="600" font-size="${14 * k}" fill="#94A3B8">${Y0}: ${M(vA(zz))}</text></g>`; });
      $('#mapLeg').innerHTML = `<div class="semleg">${ZONAS.map(zz => `<span><i style="background:${ZC(zz)}"></i>${ZL(zz)}</span>`).join('')}<span class="hint">Selecciona una zona para ver su detalle</span></div>`;
      $('#mapTtl').textContent = `Tres zonas comerciales · ${Y1} vs. ${Y0}`;
    } else if (cl) {
      // cliente seleccionado: mapa centrado en su ubicación y solo sus marcadores
      cl.loc.filter(l => DEP[l.dep]).sort((a, b) => DEP[a.dep].cy - DEP[b.dep].cy).forEach((l, i) => { const D = DEP[l.dep]; pts += pin(D.cx, D.cy, l.v, l.dep, zc, i, true); });
      GEO.deps.filter(d => !ck.includes(d.key)).forEach(d => lab += `<text class="mlab" x="${d.cx}" y="${d.cy}" font-size="${16 * k}" stroke-width="${5 * k}" style="fill:#64748B">${d.label}</text>`);
      $('#mapLeg').innerHTML = '';
      $('#mapTtl').textContent = 'Ubicación del cliente';
    } else {
      Object.entries(dz[z]).filter(([d, v]) => v >= .005).sort((a, b) => DEP[a[0]].cy - DEP[b[0]].cy).forEach(([d, v], i) => { const D = DEP[d]; if (D) pts += pin(D.cx, D.cy, v, d, zc, i, true); });
      GEO.deps.filter(d => DATA.depZona[d.key] === z && !dz[z][d.key] && DATA.zonas[z].focus.includes(d.key)).forEach(d => lab += `<text class="mlab" x="${d.cx}" y="${d.cy}" font-size="${16 * k}" stroke-width="${5 * k}" style="fill:#64748B">${d.label}</text>`);
      // logos flotantes únicamente del Top 3, vinculados a su ubicación
      const vb = fr.vb, slotsY = [.2, .48, .76].map(f => vb[1] + vb[3] * f);
      TOP10[z].slice(0, 3).forEach((c, j) => {
        const nm = title(c.n), two = nm.length > 22, cut = two ? (nm.lastIndexOf(' ', Math.ceil(nm.length / 2) + 4) > 0 ? nm.lastIndexOf(' ', Math.ceil(nm.length / 2) + 4) : 22) : 0;
        const D = DEP[c.loc[0].dep], ax = D.cx + (j - 1) * 14 * k, ay = D.cy + (j - 1) * 12 * k, cw = 286 * k, ch = (two ? 98 : 78) * k, lx = vb[0] + 10 * k, ly = slotsY[j] - ch / 2;
        lnk += `<path class="lnk" d="M${lx + cw},${ly + ch / 2} C${lx + cw + 60 * k},${ly + ch / 2} ${ax - 60 * k},${ay} ${ax},${ay}" stroke="${zc}" stroke-width="${2.5 * k}" stroke-dasharray="${6 * k} ${8 * k}"/><circle cx="${ax}" cy="${ay}" r="${6 * k}" fill="#0F172A" stroke="#fff" stroke-width="${2 * k}"/>`;
        lg += `<g class="flogo" data-c="${j}" style="animation-delay:${.4 + j * .15}s"><g class="bob" style="animation-delay:${j * .7}s">
          <rect x="${lx}" y="${ly}" width="${cw}" height="${ch}" rx="${16 * k}" fill="#fff" stroke="${zc}" stroke-width="${2 * k}" filter="url(#msh)"/>
          ${DATA.logos[c.n] ? `<image href="${DATA.logos[c.n]}" x="${lx + 8 * k}" y="${ly + 10 * k}" width="${56 * k}" height="${56 * k}" preserveAspectRatio="xMidYMid meet"/>`
            : `<circle cx="${lx + 36 * k}" cy="${ly + ch / 2}" r="${26 * k}" fill="${zc}" fill-opacity=".14"/><text x="${lx + 36 * k}" y="${ly + ch / 2 + 7 * k}" text-anchor="middle" font-family="Poppins" font-weight="800" font-size="${20 * k}" fill="${zc}">${initials(c.n)}</text>`}
          <text x="${lx + 70 * k}" y="${ly + 30 * k}" font-family="Poppins" font-weight="600" font-size="${16 * k}" fill="#0F172A">${two ? `<tspan x="${lx + 70 * k}">${nm.slice(0, cut).trim()}</tspan><tspan x="${lx + 70 * k}" dy="${19 * k}">${nm.slice(cut).trim()}</tspan>` : nm}</text>
          <text x="${lx + 70 * k}" y="${ly + (two ? 80 : 60) * k}" font-family="Poppins" font-weight="800" font-size="${22 * k}" fill="${zc}">#${j + 1} · ${M(c.vz)}</text></g></g>`;
      });
      $('#mapLeg').innerHTML = '';
      $('#mapTtl').textContent = `Zona ${ZL(z)} · Top 3 clientes`;
    }
    $('#mapBack').style.display = cl ? '' : 'none';
    $('#mlab').innerHTML = lab; $('#lnks').innerHTML = lnk; $('#pts').innerHTML = pts; $('#logos').innerHTML = lg;
    $$('#logos .flogo').forEach(g => g.onclick = () => selectCli(+g.dataset.c));
    $$('#pts .zlab').forEach(g => { g.onclick = () => openZone(g.dataset.z); g.onmouseenter = () => hoverZone(g.dataset.z); g.onmouseleave = () => hoverZone(null); });
    $$('#pts .mpin[data-dep]').forEach(g => { const d = g.dataset.dep;
      if (heat) g.onclick = () => selectDep(d);
      tipOn(g, () => {
        if (heat) return `<div class="tt">${DEP[d].label}</div><div class="tr"><span>Venta 2026</span><b>${M(dv[d])}</b></div><div class="tr"><span>% de Perú</span><b>${P(dv[d] / PERU26 * 100)}</b></div>`;
        if (cl) { const v = cl.loc.find(l => l.dep === d).v; return `<div class="tt">${DEP[d].label}</div><b>${title(cl.n)}</b><div class="tr"><span>Venta 2026</span><b>${M(v)}</b></div><div class="tr"><span>% del cliente</span><b>${P(v / cl.vz * 100)}</b></div>`; }
        const v = dz[z][d], zt = BASE.zonas[z].v[2026];
        return `<div class="tt">Zona ${ZL(z)} · ${DEP[d].label}</div><div class="tr"><span>Venta 2026</span><b>${M(v)}</b></div><div class="tr"><span>% de la zona</span><b>${P(v / zt * 100)}</b></div><div class="tr"><span>% de Perú</span><b>${P(v / PERU26 * 100)}</b></div>`; }); });
    if (anim) animVB(svg, fr.vb); else { cancelAnimationFrame(svg._raf); svg.setAttribute('viewBox', fr.vb.join(' ')); svg._vb = fr.vb; }
  }

  /* ---------- orquestación de estados ---------- */
  function openZone(z) { selZ = z; selCli = null; selDep = null; if (mapMode !== 'zona') { mapMode = 'zona'; $('#segMap')._set('zona'); } render(true); }
  function render(anim = true) {
    const heat = mapMode === 'heat', state = heat ? 'heat' : selZ ? 'det' : 'gen';
    ['gen', 'det', 'heat'].forEach(s => $('#tgrid').classList.toggle(s, s === state));
    $('#tBack').style.display = state === 'det' ? '' : 'none';
    headline();
    if (state === 'gen') renderGen();
    else if (state === 'det') { renderZsel(); renderRank(); renderFicha(); }
    else renderHeatRank();
    paintMap(anim);
  }
  $('#mapP')._redraw = () => paintMap(false);
  $('#tBack').onclick = () => { selZ = null; selCli = null; render(true); };
  $('#mapBack').onclick = () => { selCli = null; render(true); };
  seg($('#segMap'), v => { mapMode = v; selDep = null; render(true); });
  DC.enter['territorio'] = () => { $('#segMap')._place(); render(true);
    // iluminación progresiva del mapa: cada zona aparece con el mismo ritmo que su indicador (--i de .zg)
    if (!RM.matches) $$('.slide[data-view="territorio"] path.dep').forEach(p => { const z = DATA.depZona[p.dataset.dep], i = ZONAS.indexOf(z);
      if (i >= 0) p.animate([{ opacity: .12 }, { opacity: 1 }], { duration: 650, delay: 80 + (4 + i * .4) * 60 + 120, easing: 'cubic-bezier(.22,1,.36,1)', fill: 'backwards' }); });
  };
})();
