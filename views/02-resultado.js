/* =========================================================================
   VISTA · Resultado comercial 2026
   Cifra protagonista, indicadores clave, win rate (importe + línea por cantidad)
   y evolución 2021–2026 (comparativo anual / curva acumulada).
   ========================================================================= */
DC.mount(`
<section data-view="resultado" class="slide s2" data-base data-act="1" data-title="Resultados comerciales 2026">
  <div class="headrow">
    <div>
      <div class="eyebrow a" style="--i:0"><b>00</b>Resultados comerciales 2026</div>
      <h2 class="h a" style="--i:1" id="h2"></h2>
    </div>
  </div>
  <div class="body">
    <div class="lft">
      <div class="hero"><div class="label a" style="--i:2">Venta adjudicada · <span id="corteTxt"></span></div>
      <div class="big a num" style="--i:3"><small>$</small><span id="bigN">0</span><sup>MM</sup></div>
      <div class="bigcap a" style="--i:4" id="bigCap"></div></div>
      <div class="kp4 a" style="--i:5" id="kp4"></div>
      <div class="wr a" style="--i:6" id="wr"></div>
    </div>
    <div class="panel evoP a" style="--i:4" data-focus>
      <div class="phd"><div class="label">Evolución 2021 – 2026 · venta en $ MM</div><div class="tools"><div class="seg" id="segView"><span class="pill"></span><button class="on" data-v="year">Comparativo anual</button><button data-v="cum">Curva acumulada</button></div><button class="xp" data-ic="expand" title="Ampliar gráfico"></button></div></div>
      <div class="yrs" id="yrsLeg"></div>
      <svg id="evo" viewBox="0 0 1120 640"></svg>
    </div>
  </div>
</section>`);

(() => {
  const YC = { 2021:'#B4BCCB', 2022:'#5D6E94', 2023:'#8A7FC4', 2024:'#4C8BD1', 2025:'#9CC9F5', 2026:'#2EC4A6' };
  const YON = { 2021:true, 2022:true, 2023:true, 2024:true, 2025:true, 2026:true };
  let evoView = 'year';
  const V25p = sum(MENSUAL[2025].slice(0, C26.length)), gr = (ADJ / V25p - 1) * 100, mg = MARGEN[2026] - MARGEN[2025];
  const cump = ADJ / DATA.meta2026 * 100;
  /* meta de margen (DATA.metaMargen2026): brecha en pp sobre el margen mostrado (redondeado, igual que MG26L) */
  // escala con pasos finos (p. ej. 52.8 → 60, no 100) para que las barras no queden aplastadas
  const niceMaxF = v => { const p = Math.pow(10, Math.floor(Math.log10(v))), n = v / p; return [1, 1.2, 1.5, 2, 2.5, 3, 4, 5, 6, 7.5, 8, 10].find(s => n <= s) * p; };
  const MM_ = DATA.metaMargen2026, MG = Math.round(MARGEN[2026]), bM = MG - MM_, bMp = DATA.margenProy2026 - MM_;
  const ppL = v => (v >= 0 ? '+' : '−') + trimN(Math.abs(v), 2) + ' pp';

  $('#h2').innerHTML = `${mesMeta >= 0 ? `Superamos la meta en ${MESL[mesMeta]}` : `Avanzamos al ${P(cump)} de la meta`} y <em>proyectamos cerrar en ${M(PROY)}</em>.`;
  $('#corteTxt').textContent = DATA.corteLbl;
  $('#bigCap').innerHTML = `<span class="tag ${gr >= 0 ? 'up' : 'dn'}">${P(gr, { sign: 1 })} vs. ${CORTE_P} 2025</span><span>(${M(V25p)})</span>`;

  /* indicadores clave 2×2 · la proyección proviene del cuadro comparativo (análisis de mano de obra) */
  $('#kp4').innerHTML = `
    <div title="Proyección ene–dic 2026 · margen proyectado ${P(DATA.margenProy2026)} (${M(DATA.margenProyUsd2026)}) · ${ppL(bMp)} vs. meta de margen ${MM_}%"><span><i style="background:repeating-linear-gradient(-45deg,#14B8A6 0 3px,transparent 3px 6px)"></i>Proyección de cierre</span><b>${M(PROY)}</b><em>+${M(FC)} al cierre</em></div>
    <div><span><i style="background:#F5A524"></i>Meta 2026</span><b>${M(DATA.meta2026)}</b><em>Objetivo comercial 01</em></div>
    <div class="hl"><span><i style="background:#2EC4A6"></i>Cumplimiento</span><b>${P(cump)}</b><div class="mb"><s style="width:${Math.min(100, 100 / (PROY / DATA.meta2026 * 100) * cump)}%"></s><s class="p" style="width:${100 - Math.min(100, 100 / (PROY / DATA.meta2026 * 100) * cump)}%"></s></div><em>${P(PROY / DATA.meta2026 * 100)} con proyección</em></div>
    <div class="mgk" title="Margen 2026 ${P(MARGEN[2026])} · 2025 ${P(MARGEN[2025])} (${PP(mg)}) · margen proyectado al cierre ${P(DATA.margenProy2026)}"><span><i style="background:#A78BFA"></i>Margen comercial</span><b>${MG26L}<small> / meta ${MM_}%</small></b><div class="mb mgb"><s style="width:${Math.min(100, MG / MM_ * 100)}%"></s></div><em><span class="tag ${bM >= 0 ? 'up' : 'dn'}">${ppL(bM)}</span> ${bM >= 0 ? 'sobre' : 'frente a'} la meta</em></div>`;

  /* win rate: barra principal por importe + línea sutil por cantidad
     ganados = proyectos PRY adjudicados 2026 (histórico) · perdidos = oportunidades «Perdido» del pipeline (cruce por PR, sin duplicar) */
  const W = BASE.winRate, nT = W.ganados + W.perdidos, wrN = W.ganados / nT * 100, iT = W.importeGanado + W.importePerdido, wrI = W.importeGanado / iT * 100;
  $('#wr').innerHTML = `
    <div class="wrh"><div><span class="label">Win rate · proyectos adjudicados</span><b class="num">${P(wrI)}</b></div><em>de ${M(iT)}<br>en disputa</em></div>
    <div class="wrb"><s class="g" data-w="${wrI}"><i>${M(W.importeGanado)} en proyectos ganados</i></s><s class="l" data-w="${100 - wrI}"><i>${M(W.importePerdido)}</i></s></div>
    <div class="wrl"><s data-w="${wrN}"></s><b data-l="${wrN}">Por cantidad · ${P(wrN)} <small>(${N(W.ganados)} de ${N(nT)} proyectos)</small></b></div>`;

  // al pasar el cursor: el importe de las oportunidades perdidas
  tipOn($('#wr'), `<div class="tt">Oportunidades perdidas 2026</div><div class="tr"><span>Importe perdido</span><b>${M(W.importePerdido)}</b></div>`);

  function evoLegend() {
    $('#yrsLeg').innerHTML = YRS.map(y => `<button data-y="${y}" class="${YON[y] ? '' : 'off'} ${y === 2026 ? 'k' : ''}"><i style="background:${YC[y]};${y === 2026 ? 'height:6px' : ''}"></i>${y}</button>`).join('')
      + `<span class="st"><i style="background:repeating-linear-gradient(90deg,#14B8A6 0 5px,transparent 5px 9px)"></i>Proyección</span><span class="st"><i style="background:#F5A524"></i>Meta 2026</span>`;
    $$('#yrsLeg button').forEach(b => b.onclick = () => { const y = +b.dataset.y; if (y === 2026) return; YON[y] = !YON[y]; evoLegend(); drawEvo(); });
  }

  function drawEvo() {
    const svg = $('#evo'), W = 1120, H = 640, L = 92, R = 196, Tp = 26, B = 50, A = '#64748B', G = '#E2E8F0';
    const vis = YRS.filter(y => YON[y]);
    const n = C26.length - 1, pend = 11 - n, PR = [...C26]; for (let k = 1; k <= pend; k++) PR.push(C26[n] + FC * k / pend);
    const S = {}; vis.forEach(y => S[y] = y === 2026 ? C26 : cumul(MENSUAL[y]));
    let h = `<defs><linearGradient id="ar26" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#2EC4A6" stop-opacity=".32"/><stop offset="1" stop-color="#2EC4A6" stop-opacity="0"/></linearGradient>
      <filter id="glow" x="-10%" y="-10%" width="120%" height="120%"><feGaussianBlur stdDeviation="5" result="b"/><feMerge><feMergeNode in="b"/><feMergeNode in="SourceGraphic"/></feMerge></filter>
      <pattern id="hatch" width="10" height="10" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><rect width="10" height="10" fill="rgba(46,196,166,.12)"/><line x1="0" y1="0" x2="0" y2="10" stroke="#2EC4A6" stroke-width="4" opacity=".6"/></pattern></defs>`;
    if (evoView === 'cum') {
      const max = niceMax(Math.max(PROY, DATA.meta2026, ...vis.map(y => S[y].at(-1))) * 1.06);
      const x = i => L + i * (W - L - R) / 11, y = v => H - B - v / max * (H - Tp - B);
      for (let k = 0; k <= 4; k++) { const v = max / 4 * k; h += `<line x1="${L}" x2="${W - R + 10}" y1="${y(v)}" y2="${y(v)}" stroke="${G}"/>` + T(L - 14, y(v) + 7, M(v), { sz: 19, c: A, a: 'end', w: 600 }); }
      MES.forEach((m, i) => h += T(x(i), H - 12, m, { sz: 19, a: 'middle', c: i === n ? '#0F9C82' : A, w: i === n ? 800 : 600 }));
      const path = (arr, f = 0, t = 11) => arr.slice(f, t + 1).map((v, i) => `${i ? 'L' : 'M'}${x(i + f).toFixed(1)},${y(v).toFixed(1)}`).join('');
      h += `<rect x="${x(n)}" y="${Tp}" width="${x(11) - x(n) + 14}" height="${H - B - Tp}" rx="10" fill="rgba(56,189,248,.08)"/>` + T(x(n) + 12, Tp + 24, 'PROYECTADO', { sz: 16, w: 700, c: '#0369A1', ex: 'letter-spacing="1.5"' });
      h += `<line x1="${L}" x2="${W - R + 10}" y1="${y(DATA.meta2026)}" y2="${y(DATA.meta2026)}" stroke="#F5A524" stroke-width="2.5" stroke-dasharray="8 8"/>`;
      const labs = [];
      vis.filter(yy => yy !== 2026).forEach(yy => { h += `<path class="ln draw" d="${path(S[yy])}" stroke="${YC[yy]}" stroke-width="${yy === 2025 ? 3.5 : 2.8}" opacity=".9"/>`; labs.push({ y: y(S[yy][11]), t: `${yy} · ${M(S[yy][11])}`, c: YC[yy], w: 600 }); });
      // cifras, marcadores y proyección: aparecen suavemente cuando termina el trazado de las curvas (.after)
      let aft = '';
      if (YON[2026]) {
        h += `<path d="${path(C26, 0, n)}L${x(n)},${H - B}L${x(0)},${H - B}Z" fill="url(#ar26)"/>`;
        h += `<path class="ln draw" d="${path(C26, 0, n)}" stroke="#2EC4A6" stroke-width="7" filter="url(#glow)"/>`;
        aft += `<path class="ln" d="${path(PR, n, 11)}" stroke="#14B8A6" stroke-width="4.5" stroke-dasharray="2 10"/>`;
        if (mesMeta >= 0) aft += `<circle cx="${x(mesMeta)}" cy="${y(C26[mesMeta])}" r="16" fill="#F5A524" opacity=".22"/><circle cx="${x(mesMeta)}" cy="${y(C26[mesMeta])}" r="7" fill="#F5A524"/>` + T(x(mesMeta) - 16, y(C26[mesMeta]) - 18, `Meta alcanzada · ${MES[mesMeta]}`, { sz: 20, w: 700, f: 'Poppins', c: '#B7791F', a: 'end' });
        aft += `<circle cx="${x(n)}" cy="${y(C26[n])}" r="10" fill="#fff" stroke="#2EC4A6" stroke-width="5"/>`;
        aft += `<circle cx="${x(11)}" cy="${y(PR[11])}" r="9" fill="#14B8A6"/>`;
        labs.push({ y: y(PR[11]), t: `2026p · ${M(PR[11])}`, c: '#0F9C82', w: 800, big: 1 });
      }
      labs.push({ y: y(DATA.meta2026), t: `Meta · ${M(DATA.meta2026)}`, c: '#B7791F', w: 700 });
      labs.sort((a, b) => a.y - b.y); for (let i = 1; i < labs.length; i++) if (labs[i].y - labs[i - 1].y < 28) labs[i].y = labs[i - 1].y + 28;
      labs.forEach(l => aft += T(W - R + 20, l.y + 7, l.t, { sz: l.big ? 22 : 19, w: l.w, f: 'Poppins', c: l.c }));
      h += `<g class="after">${aft}</g>`;
      h += `<g id="hov"></g><rect id="hovR" x="${L}" y="${Tp}" width="${W - L - R}" height="${H - Tp - B}" fill="transparent"/>`;
      svg.innerHTML = h; drawLines(svg, 1.9, .14);   // trazado progresivo; cifras al finalizar
      const hv = $('#hovR', svg);
      hv.onmousemove = e => {
        const pt = svg.createSVGPoint(); pt.x = e.clientX; pt.y = e.clientY; const p = pt.matrixTransform(svg.getScreenCTM().inverse());
        const i = Math.max(0, Math.min(11, Math.round((p.x - L) / ((W - L - R) / 11))));
        let g = `<line x1="${x(i)}" x2="${x(i)}" y1="${Tp}" y2="${H - B}" stroke="rgba(15,23,42,.3)" stroke-dasharray="3 5"/>`, rows = '';
        [...vis].reverse().forEach(yy => { const v = yy === 2026 ? PR[i] : S[yy][i]; const pr = yy === 2026 && i > n;
          g += `<circle cx="${x(i)}" cy="${y(v)}" r="6" fill="${YC[yy]}" stroke="#fff" stroke-width="2"/>`;
          rows += `<div class="tr"><span><i style="background:${YC[yy]}"></i>${yy}${pr ? ' proyección' : ''}</span><b>${M(v)}</b></div>`; });
        $('#hov', svg).innerHTML = g; showTip(`<div class="tt">Acumulado a ${MESL[i]}</div>${rows}`, e);
      };
      hv.onmouseleave = () => { $('#hov', svg).innerHTML = ''; hideTip(); };
    } else {
      /* comparativo anual: la meta se rotula en una etiqueta a la izquierda, fuera de las columnas */
      const max = niceMaxF(Math.max(PROY, DATA.meta2026, ...vis.map(y => VENTAS[y])) * 1.2), L2 = 290, PW = 176;
      const bw = Math.min(130, (W - L2 - 40) / vis.length * .55), x = i => L2 + (i + .5) * (W - L2 - 40) / vis.length, y = v => H - B - 30 - v / max * (H - Tp - B - 30);
      for (let k = 0; k <= 4; k++) { const v = max / 4 * k; h += `<line x1="${L}" x2="${W - 20}" y1="${y(v)}" y2="${y(v)}" stroke="${G}"/>` + T(L - 14, y(v) + 7, M(v), { sz: 19, c: A, a: 'end', w: 600 }); }
      vis.forEach((yr, i) => {
        const a = VENTAS[yr], f = yr === 2026 ? FC : 0, k = yr === 2026;
        // cada columna crece en secuencia (data-g); la proyección (rayada) crece después de lo adjudicado
        h += `<rect class="grow bar" data-g="${i}" data-y="${yr}" x="${x(i) - bw / 2}" y="${y(a)}" width="${bw}" height="${y(0) - y(a)}" rx="14" fill="${YC[yr]}" ${k ? 'filter="url(#glow)"' : 'opacity=".9"'}/>`;
        if (f) h += `<rect class="grow" data-g="${i}" data-dl=".6" x="${x(i) - bw / 2}" y="${y(a + f)}" width="${bw}" height="${y(a) - y(a + f)}" rx="12" fill="url(#hatch)" stroke="#14B8A6" stroke-width="2" stroke-dasharray="6 6"/>`;
        // valor sobre la columna (aparece al terminar su crecimiento); si cae sobre la línea de meta se desplaza por encima
        let ty = y(a + f) - 22; if (Math.abs(ty - y(DATA.meta2026)) < 30) ty = y(DATA.meta2026) - 36;
        const vl = `class="vlab" data-g="${i}" data-dl="${f ? .6 : 0}" data-h="${(y(0) - y(a + f)).toFixed(1)}"`;
        h += T(x(i), ty, M(a + f).replace(/\sMM$/, ''), { sz: k ? 38 : 29, w: 800, f: 'Poppins', c: k ? '#0F172A' : '#334155', a: 'middle', ex: vl });
        if (k) h += T(x(i), ty - 44, `Adjudicado ${M(a)}`, { sz: 16, w: 700, c: '#0F9C82', a: 'middle', ex: `letter-spacing="1" ${vl}` });
        h += T(x(i), H - B + 6, yr, { sz: 24, w: 800, f: 'Poppins', c: k ? '#0F9C82' : '#334155', a: 'middle' }) + T(x(i), H - 10, yr === 2026 ? MG26L : P(MARGEN[yr]), { sz: 19, w: 600, c: A, a: 'middle' });
      });
      h += T(L2 - 30, H - 10, `Margen · meta ${MM_}%`, { sz: 19, w: 700, c: A, a: 'end' });
      const ym = y(DATA.meta2026);
      h += `<line x1="${L}" x2="${W - 20}" y1="${ym}" y2="${ym}" stroke="#F5A524" stroke-width="2.5" stroke-dasharray="8 8"/>
        <rect x="${L + 4}" y="${ym - 20}" width="${PW}" height="40" rx="20" fill="#FFF4E0" stroke="#F5A524" stroke-width="1.5"/>` + T(L + 4 + PW / 2, ym + 7, `Meta ${M(DATA.meta2026)}`, { sz: 19, w: 700, f: 'Poppins', c: '#B7791F', a: 'middle' });
      svg.innerHTML = h; growSvg(svg, .2, .24, 1.1);   // velocidad intermedia: crecimiento escalonado y perceptible
      $$('.bar', svg).forEach(r => { const yr = +r.dataset.y, cob = BASE.margenCob[yr];
        tipOn(r, `<div class="tt">${yr}${yr === 2026 ? ' · ' + DATA.corteLbl : ''}</div><div class="tr"><span>Venta adjudicada</span><b>${M(VENTAS[yr])}</b></div>${yr === 2026 ? `<div class="tr"><span>Proyección cierre</span><b>${M(PROY)}</b></div>` : ''}<div class="tr"><span>Margen comercial</span><b>${yr === 2026 ? MG26L : P(MARGEN[yr])}</b></div><div class="tr"><span>vs. meta de margen ${MM_}%</span><b>${ppL((yr === 2026 ? MG : MARGEN[yr]) - MM_)}</b></div><div class="tr"><span>Margen en dólares</span><b>${M(BASE.margenUsd[yr])}</b></div>${VENTAS[yr - 1] ? `<div class="tr"><span>vs. año anterior</span><b>${P(((yr === 2026 ? PROY : VENTAS[yr]) / VENTAS[yr - 1] - 1) * 100, { sign: 1 })}</b></div>` : ''}${cob < 99 ? `<div class="tr"><span>Margen calculado sobre</span><b>${P(cob)} del importe</b></div>` : ''}`); });
    }
  }

  $('.evoP')._redraw = drawEvo;
  seg($('#segView'), v => { evoView = v; drawEvo(); });
  evoLegend();
  DC.enter['resultado'] = () => {
    $('#segView')._place(); drawEvo(); countUp($('#bigN'), ADJ);
    $$('#wr [data-w]').forEach(s => { s.style.width = 0; later(() => s.style.width = s.dataset.w + '%', 500); });
    const lb = $('#wr [data-l]'); lb.style.left = `min(max(0px, calc(${lb.dataset.l}% - 140px)), calc(100% - 420px))`;
  };
})();
