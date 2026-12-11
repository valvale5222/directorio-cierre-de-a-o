/* =========================================================================
   VISTA · Más allá de la refrigeración · evolución y composición del negocio No Frío
   Fuente principal: consolidado No Frío (data/no-frio.js · tools/build-nofrio.js).
   Izquierda (60 %): columnas apiladas Frío + No Frío por año, total sobre cada
   columna y línea de participación No Frío (doble eje). Cada año es seleccionable.
   Derecha (40 %): composición No Frío del año elegido en cuatro barras
   (VSR · OO.CC. · EE.MM. · campamentos y otros proyectos sin frío); cada barra abre su sustento.
   ========================================================================= */
DC.mount(`
<section data-view="nofrio" class="slide snf" data-act="2" data-title="Evolución del negocio no frío">
  <div class="headrow">
    <div>
      <div class="eyebrow a" style="--i:0"><b>00</b>Evolución del negocio no frío</div>
      <h2 class="h a" style="--i:1">Más allá del frío: <em>una nueva dimensión de crecimiento</em>.</h2>
    </div>
    <!-- evolución del modelo: ampliación de capacidades (la refrigeración se mantiene como base) -->
    <div class="right a" style="--i:2"><div class="nfev"><span style="--c:#7DD3FC"><i></i>Refrigeración</span><b></b><span style="--c:#1E9BD7"><i></i>Proyectos EPC</span><b></b><span style="--c:#2EC4A6"><i></i>Negocio No Frío</span></div></div>
  </div>
  <div class="body nfg">
    <div class="panel nfL a" style="--i:3">
      <div class="phd"><span class="label">Evolución histórica de las ventas · US$</span><div class="nflg" id="nflg"></div></div>
      <div class="nfcw"><svg id="nfc" viewBox="0 0 1000 640"></svg><div class="nfh" id="nfh"></div></div>
    </div>
    <div class="panel nfR a" style="--i:4" id="nfR"></div>
  </div>
</section>`);

(() => {
  const A = NOFRIO.anual, D26 = NOFRIO.det2026, mm = v => v / 1e6, YS = A.map(a => a.y), byY = y => A.find(a => a.y === y);
  const pct = a => a.nf / a.total * 100;
  const C = { frio:'#CBD5E1', frioT:'#64748B', nf:'#1E9BD7', line:'#F5A524', lineT:'#B7791F' };
  const COMP = [
    { k:'serv', n:'Venta de servicios', s:'VSR', c:'#38BDF8' },
    { k:'oocc', n:'Obras civiles', s:'OO.CC.', c:'#1E9BD7' },
    { k:'eemm', n:'Estructuras metálicas', s:'EE.MM.', c:'#13245A' },
    { k:'camp', n:'Proyectos sin frío', s:'Campamentos · otros proyectos', c:'#2EC4A6' }
  ];
  let sel = YS.includes(2026) ? 2026 : YS.at(-1);

  /* ---------- encabezado: participación histórica → 2026 ---------- */
  const prev = A.filter(a => a.y < 2026), p0 = sum(prev.map(a => a.nf)) / sum(prev.map(a => a.total)) * 100, p1 = pct(byY(2026)), r0 = `${prev[0].y}–${prev.at(-1).y}`;
  // evolución horizontal: promedio histórico → 2026 (protagonista) · incremento en puntos porcentuales
  $('#nfh').innerHTML = `<span class="label">Participación No Frío en la venta</span>
    <div class="nfhr"><div class="o"><b class="num">${P(p0)}</b><small>promedio ${r0}</small></div><i class="nfha"></i>
    <div class="n"><b class="num">${P(p1)}</b><small>2026</small></div><span class="nfpp num">${PP(p1 - p0)}</span></div>`;
  $('#nflg').innerHTML = `<span><i style="background:${C.frio}"></i>Frío</span><span><i style="background:${C.nf}"></i>No Frío</span><span class="ln"><i style="background:${C.line}"></i>% No Frío</span>`;

  /* ---------- gráfico combinado · doble eje ---------- */
  function chart(anim = true) {
    const svg = $('#nfc'), W = 1000, H = 640, L = 84, R = 76, Tp = 40, B = 64, ph = H - Tp - B, n = YS.length, slot = (W - L - R) / n, bw = Math.min(100, slot * .56);
    const mxT = Math.max(...A.map(a => mm(a.total))), st = [5, 10, 15, 20, 25, 50, 100].find(s => s * 4 >= mxT / .62) || 100, top = st * 4;
    const mxP = Math.max(...A.map(pct)), pst = Math.ceil(mxP / .78 / 4), ptop = pst * 4;
    const x = i => L + (i + .5) * slot, y = v => Tp + ph * (1 - v / top), yp = v => Tp + ph * (1 - v / ptop);
    let h = '';
    /* zonas ocupadas por la línea de participación (trazo, puntos y etiquetas %): el total de cada columna
       sube desde su posición sobre la barra hasta la primera altura libre (sin cruces con la línea) */
    const pts = YS.map((yr, i) => [x(i), yp(pct(byY(yr)))]);
    const pills = pts.map(([px, py], i) => { const w = P(pct(byY(YS[i]))).length * 10.5 + 18; return [px - w / 2 - 4, py - 48, px + w / 2 + 4, py + 12]; });
    const hitBox = ([x0, y0, x1, y1]) => pills.some(([a, b, c, d]) => x0 < c && x1 > a && y0 < d && y1 > b)
      || pts.slice(1).some(([bx, by], s) => { const [ax, ay] = pts[s];
        for (let t = 0; t <= 1; t += .005) { const qx = ax + (bx - ax) * t, qy = ay + (by - ay) * t; if (qx > x0 - 10 && qx < x1 + 10 && qy > y0 - 8 && qy < y1 + 8) return true; }
        return false; });
    const totalY = (cx, y0, txt, sz) => { const w = txt.length * sz * .6;
      for (let ly = y0; ly > Tp - 20; ly -= 4) if (!hitBox([cx - w / 2, ly - sz, cx + w / 2, ly + 5])) return ly;
      return y0; };
    for (let k = 0; k <= 4; k++) { const yy = Tp + ph * (1 - k / 4);
      h += `<line x1="${L}" x2="${W - R}" y1="${yy}" y2="${yy}" stroke="#E8EDF4" ${k ? 'stroke-dasharray="3 6"' : ''}/>` + T(L - 12, yy + 6, k ? M(st * k) : '$ 0', { sz: 17, c: '#94A3B8', a: 'end' }) + T(W - R + 12, yy + 6, N(pst * k) + '%', { sz: 17, c: C.lineT, a: 'start', w: 700 }); }
    YS.forEach((yr, i) => { const a = byY(yr), on = yr === sel, cx = x(i), hN = ph * mm(a.nf) / top, hF = ph * mm(a.frio) / top, y0 = Tp + ph;
      if (on) h += `<rect x="${cx - slot / 2 + 8}" y="${Tp - 30}" width="${slot - 16}" height="${ph + 30 + 50}" rx="16" fill="rgba(30,155,215,.08)" stroke="rgba(30,155,215,.35)" stroke-width="1.5"/>`;
      h += `<rect class="grow" x="${cx - bw / 2}" y="${y0 - hN}" width="${bw}" height="${Math.max(hN - 2, 1.5)}" rx="8" fill="${C.nf}" opacity="${on ? 1 : .78}"/>`
        + `<rect class="grow" x="${cx - bw / 2}" y="${y0 - hN - hF}" width="${bw}" height="${Math.max(hF - 2, 1.5)}" rx="8" fill="${on ? '#94A3B8' : C.frio}"/>`;
      if (hN >= 34) h += T(cx, y0 - hN / 2 + 7, M(mm(a.nf)), { sz: 17, w: 800, c: '#fff', a: 'middle', f: 'Poppins', ex: 'class="vlab"' });
      h += T(cx, totalY(cx, y0 - hN - hF - 12, M(mm(a.total)), on ? 22 : 19), M(mm(a.total)), { sz: on ? 22 : 19, w: 800, c: on ? '#0F172A' : '#334155', a: 'middle', f: 'Poppins', ex: 'class="vlab"' });
      h += T(cx, H - B + 36, yr, { sz: on ? 24 : 21, w: 800, c: on ? '#0369A1' : '#475569', a: 'middle', f: 'Poppins' });
    });
    // línea de participación No Frío con etiqueta por año (pts calculado arriba)
    h += `<path class="draw" d="M${pts.map(p => p.join(',')).join(' L')}" fill="none" stroke="${C.line}" stroke-width="4" stroke-linejoin="round" stroke-linecap="round"/>`;
    h += `<g class="after">${YS.map((yr, i) => { const [px, py] = pts[i], t = P(pct(byY(yr))), w = t.length * 10.5 + 18, on = yr === sel;
      return `<circle cx="${px}" cy="${py}" r="${on ? 8 : 6.5}" fill="#fff" stroke="${C.line}" stroke-width="3.5"/>
        <rect x="${px - w / 2}" y="${py - 44}" width="${w}" height="28" rx="14" fill="${on ? C.line : '#fff'}" stroke="${C.line}" stroke-width="1.5"/>`
        + T(px, py - 24, t, { sz: 17, w: 800, c: on ? '#fff' : C.lineT, a: 'middle', f: 'Poppins' }); }).join('')}</g>`;
    // zonas seleccionables por año
    YS.forEach((yr, i) => h += `<rect class="nfhz" data-y="${yr}" x="${x(i) - slot / 2}" y="${Tp - 30}" width="${slot}" height="${ph + 80}" fill="transparent"/>`);
    svg.innerHTML = h; if (anim) { growSvg(svg); drawLines(svg, 1.2); }
    $$('.nfhz', svg).forEach(r => { const yr = +r.dataset.y, a = byY(yr);
      r.onclick = () => { if (sel === yr) return; sel = yr; chart(false); comp(); };
      tipOn(r, () => `<div class="tt">${yr}</div><div class="tr"><span>Venta total</span><b>${M(mm(a.total))}</b></div><div class="tr"><span>Frío</span><b>${M(mm(a.frio))}</b></div><div class="tr"><span>No Frío</span><b>${M(mm(a.nf))}</b></div><div class="tr"><span>% No Frío</span><b>${P(pct(a))}</b></div>`); });
  }

  /* ---------- sustento por componente y año ---------- */
  const TIPO = c => /^PRD/.test(c) ? 'Adicional' : /^VS/.test(c) ? 'Servicio' : 'Proyecto';
  const CONC_SF = r => /CAMPAMENTO/i.test(r.p) ? 'Campamento' : 'Otro proyecto sin frío';
  function rowsOf(y, k) {
    const tot = byY(y)[k];
    if (y === 2026) return D26.filter(r => r[k] > 0).map(r => ({ c: r.c, cli: r.cli, p: r.p, v: r[k],
      con: k === 'camp' ? CONC_SF(r) : k === 'serv' ? 'VSR' :`${TIPO(r.c)} · partida ${k === 'oocc' ? 'OO.CC.' : 'EE.MM.'}` })).sort((a, b) => b.v - a.v);
    // años anteriores: detalle por proyecto de OO.CC. / EE.MM. del histórico, solo si cuadra con el consolidado
    if ((k === 'oocc' || k === 'eemm') && BASE.frio[y]) {
      const r = BASE.frio[y].proy.map(([c, cli, oo, ee]) => ({ c, cli, p: '', v: (k === 'oocc' ? oo : ee) * 1e6, con: `${TIPO(c)} · partida ${k === 'oocc' ? 'OO.CC.' : 'EE.MM.'}` })).filter(x => x.v > 0);
      if (r.length && Math.abs(sum(r.map(x => x.v)) - tot) <= Math.max(1000, tot * .005)) return r.sort((a, b) => b.v - a.v);
    }
    return null;
  }
  function compModal(k) {
    const cp = COMP.find(c => c.k === k), a = byY(sel), v = a[k], rows = rowsOf(sel, k), sh = a.nf ? v / a.nf * 100 : 0;
    const sf = k === 'camp' && rows ? ['Campamento', 'Otro proyecto sin frío'].map(n => { const g = rows.filter(r => r.con === n); return `<span><b>${n}</b>${g.length ? `${M(mm(sum(g.map(r => r.v))))} · ${N(g.length)}` : 'Sin registros'}</span>`; }).join('') : '';
    modal({ c: cp.c, ey:`Negocio No Frío · ${sel} · consolidado No Frío`, t:`${cp.n} · ${cp.s}`, sub:`${P(sh)} del total No Frío ${sel} (${M(mm(a.nf))})`,
      body:`<div class="mkv"><div><span class="label">Importe acumulado</span><b>${M(mm(v))}</b></div><div><span class="label">Registros</span><b>${rows ? N(rows.length) : '—'}</b></div><div><span class="label">Participación No Frío</span><b>${P(sh)}</b></div></div>
        ${sf ? `<div class="nfsf">${sf}</div>` : ''}
        ${rows && rows.length ? `<div style="max-height:500px;overflow:auto">${table(rows, [{ h:'Código', f:r => r.c || '—' }, { h:'Cliente', cls:'nm', f:r => title(r.cli) }, { h:'Proyecto o servicio', f:r => r.p ? title(r.p) : '—' },
          { h:'Concepto', f:r => r.con }, { h:'Importe', r:1, cls:'big', f:r => M(mm(r.v)) }], cp.c)}</div>`
          : `<p class="note2">${v ? `El consolidado No Frío no incluye el detalle por registro de ${sel} para este componente.` : `Sin importes de este componente en ${sel}.`}</p>`}` });
  }

  /* ---------- composición del año seleccionado ---------- */
  function comp() {
    const a = byY(sel), sh = v => a.nf ? v / a.nf * 100 : 0, oe = a.oocc + a.eemm;
    // barras en escala común: su longitud es la participación de cada categoría dentro del No Frío
    const bar = (c, i, big) => { const v = a[c.k], s = sh(v);
      return `<button class="nfb ${big ? 'nfbig' : ''}" data-k="${c.k}" style="--c:${c.c};--j:${i}"><div class="nfbh"><span class="nfn"><i>${i + 1}</i><b>${c.n}</b><small>${c.s}</small></span><span class="nfv"><b class="num">${v ? M(mm(v)) : '$ 0'}</b><em class="num">${P(s)}</em></span></div>
          <i class="nft"><s data-w="${s.toFixed(2)}"></s></i></button>`; };
    $('#nfR').innerHTML = `<div class="phd"><span class="label">Composición económica del negocio No Frío</span><span class="nfy num">${sel}</span></div>
      <div class="nfbs">${bar(COMP[0], 0)}
        <div class="nfgrp">${bar(COMP[1], 1, true)}${bar(COMP[2], 2, true)}
          <div class="nfgt"><span>Obras civiles + Estructuras metálicas</span><b class="num">${M(mm(oe))}</b><em class="num">${P(sh(oe))}</em><small>del negocio No Frío</small></div></div>
        ${bar(COMP[3], 3)}</div>
      <div class="nfft"><span>Total No Frío ${sel}</span><b class="num">${M(mm(a.nf))}</b><em class="num">${P(pct(a))} de la venta total ${sel}</em></div>`;
    $$('#nfR .nfb').forEach(b => b.onclick = () => compModal(b.dataset.k));
    $$('#nfR .nft s').forEach((s, i) => later(() => s.style.width = s.dataset.w + '%', 120 + i * 110));
  }

  DC.enter['nofrio'] = () => { sel = YS.includes(2026) ? 2026 : YS.at(-1); chart(); comp(); };
})();
