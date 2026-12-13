/* =========================================================================
   VISTA · El peso de nuestras cuentas de alto valor
   Clientes con venta 2026 desde $ 500k (cliente consolidado por razón social, HIST).
   Titular: «El X% de nuestros clientes genera el Y% de la venta».
   Bloque superior: dos barras al 100 % con el mismo inicio y escala (clientes · venta 2026),
   unidas por un trapecio que parte del ancho real del tramo de clientes y llega al de su venta;
   a la derecha, la relación clientes / venta como dato de apoyo.
   Bloque inferior: ranking completo en dos columnas, con una escala común para todas las barras
   y color por tramo (≥ $ 2 MM · $ 1–2 MM · $ 0.5–1 MM); cada cliente abre su detalle.
   ========================================================================= */
DC.mount(`
<section data-view="altovalor" class="slide sav" data-base data-act="2" data-title="Pareto de clientes 2026 · Enero – Noviembre">
  <div class="headrow">
    <div>
      <div class="eyebrow a" style="--i:0"><b>00</b>Pareto de clientes 2026 · Enero – Noviembre</div>
      <h2 class="h a" style="--i:1" id="avH"></h2>
    </div>
  </div>
  <div class="body">
    <div class="panel avTop a" style="--i:2" id="avTop"></div>
    <div class="avRk a" style="--i:3" id="avRk"></div>
  </div>
</section>`);

(() => {
  const MIN = .5;                                   // $ 500k (en $ MM)
  const ALL = HIST.filter(c => c.y[2026]).map(c => ({ ...c, v: c.y[2026] })).sort((a, b) => b.v - a.v);
  const TOT = sum(ALL.map(c => c.v)), AV = ALL.filter(c => c.v >= MIN), AVT = sum(AV.map(c => c.v));
  const pC = AV.length / ALL.length * 100, pV = AVT / TOT * 100;
  const TR = [
    { k:'t1', lbl:'Desde $ 2 MM', ley:'Desde $2 MM', min:2, max:Infinity, c:'#0F9C82' },
    { k:'t2', lbl:'Desde $ 1 MM hasta menos de $ 2 MM', ley:'$1–2 MM', min:1, max:2, c:'#1E9BD7' },
    { k:'t3', lbl:'Desde $ 500k hasta menos de $ 1 MM', ley:'$500k–1 MM', min:MIN, max:1, c:'#7C5CF0' }
  ].map(t => { const cl = AV.filter(c => c.v >= t.min && c.v < t.max); return { ...t, cl, v: sum(cl.map(c => c.v)) }; });
  const trOf = c => TR.find(t => c.v >= t.min && c.v < t.max);
  const MX = AV.length ? AV[0].v : 1;               // escala común para todas las barras del ranking
  // nombre completo con la forma societaria abreviada y siglas en mayúsculas (Sociedad Anónima Cerrada → S.A.C.)
  const nm = n => title(n).replace(/\s*Sociedad\s+An[oó]nima\s+Cerrada\.?$/i, ' S.A.C.').replace(/\s*Sociedad\s+An[oó]nima\.?$/i, ' S.A.')
    .replace(/\b([A-Za-z])\.([A-Za-z])\.(?:([A-Za-z])\.?)?/g, m => m.toUpperCase().replace(/([A-Z])$/, '$1.'))
    .replace(/\b([A-Za-z])\.([A-Za-z])$/, (m, x, y) => `${x}.${y}.`.toUpperCase());
  // importe: un valor que redondea a $ 1 MM se lee en millones ($ 1.00 MM, no $ 1,000k)
  const mn = v => v >= .9995 && v < 1 ? '$ 1.00 MM' : M(v);

  $('#avH').innerHTML = `El <span class="avg">${Math.round(pC)}%</span> de nuestros clientes genera el <span class="avbl2">${Math.round(pV)}%</span> de la venta.`;

  /* ---------- bloque superior: barras conectadas + relación ---------- */
  function top() {
    const row = (lbl, cls, p, rest, val) => `<div class="avrow ${cls}"><span class="avlb">${lbl}</span>
        <div class="avtr"><i class="avfl" style="--w:${p.toFixed(2)}%"><b class="num">${P(p)}</b></i><em class="num">${rest}</em></div>
        <div class="avvl">${val}</div></div>`;
    $('#avTop').innerHTML = `<div class="avbars">
        ${row('Clientes', 'c', pC, `${N(ALL.length - AV.length)} clientes · ${P(100 - pC)}`, `<b class="num">${N(AV.length)} de ${N(ALL.length)}</b><span>clientes</span>`)}
        <div class="avcx"><svg preserveAspectRatio="none" viewBox="0 0 100 100"><defs><linearGradient id="avLg" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stop-color="#2EC4A6" stop-opacity=".34"/><stop offset="1" stop-color="#1E5FBF" stop-opacity=".22"/></linearGradient></defs>
          <polygon points="0,0 ${pC.toFixed(2)},0 ${pV.toFixed(2)},100 0,100" fill="url(#avLg)"/></svg></div>
        ${row('Venta 2026', 'v', pV, P(100 - pV), `<b class="num">${M(AVT)}</b><span>de ${M(TOT)}</span>`)}
      </div>
      <div class="avrel"><span>Relación</span><b class="num"><i>${Math.round(pC)}</i>/<em>${Math.round(pV)}</em></b><small>clientes / venta</small></div>`;
  }

  /* ---------- ranking en dos columnas ---------- */
  function rank() {
    const half = Math.ceil(AV.length / 2);
    const rowH = (c, i) => { const t = trOf(c); return `<button class="avr ${i < 6 ? 't6' : ''}" data-k="${c.k}" style="--c:${t.c};--j:${i}">
        <span class="avps num">${String(i + 1).padStart(2, '0')}</span><b>${nm(c.n)}</b>
        <span class="avbr"><s style="--w:${(c.v / MX * 100).toFixed(2)}%"></s></span>
        <strong class="num">${mn(c.v)}</strong><em class="num">${P(c.v / TOT * 100)}</em></button>`; };
    $('#avRk').innerHTML = `<div class="avrh"><h3>Quiénes son los ${N(AV.length)}</h3>
        <div class="avlg">${TR.map(t => `<span style="--c:${t.c}"><i></i>${t.ley} · ${P(t.v / TOT * 100)}</span>`).join('')}</div></div>
      <div class="panel avls"><div class="avcol">${AV.slice(0, half).map((c, i) => rowH(c, i)).join('')}</div>
        <div class="avcol">${AV.slice(half).map((c, i) => rowH(c, half + i)).join('')}</div></div>`;
    $$('#avRk .avr').forEach(b => b.onclick = () => { const c = AV.find(x => x.k === b.dataset.k); cliModal(c, trOf(c)); });
  }

  /* ---------- secuencia: clientes → conexión → venta → cifras → relación → ranking ---------- */
  let T = [];
  function play() {
    T.forEach(clearTimeout); T = [];
    const tp = $('#avTop'), rk = $('#avRk'), st = ['s1', 's2', 's3', 's4', 's5'];
    tp.classList.remove(...st); rk.classList.remove('go'); void tp.offsetWidth;
    [[150, 's1'], [450, 's2'], [650, 's3'], [950, 's4'], [1150, 's5']].forEach(([ms, k]) => T.push(setTimeout(() => tp.classList.add(k), ms)));
    T.push(setTimeout(() => rk.classList.add('go'), 1050));
  }

  /* ---------- detalle del cliente: proyectos 2026, importes y ejecutivo ---------- */
  const TIPO = { PR:'Proyecto', AD:'Adicional', VS:'Servicio', VSI:'Servicio' };
  function cliModal(c, t) {
    const pr = PROYS.filter(p => p.k === c.k).sort((a, b) => b.v - a.v), ej = {};
    pr.forEach(p => { const n = p.vend || 'Sin asignar'; ej[n] = (ej[n] || 0) + p.v; });
    const eo = Object.entries(ej).sort((a, b) => b[1] - a[1]), e0 = eo[0] || ['Sin asignar', 0];
    modal({ c: t.c, ey:`Cuenta de alto valor · ${t.lbl}`, t: title(c.n), sub:`${M(c.v)} · ${P(c.v / TOT * 100)} de la venta 2026 · ${N(pr.length)} ${pr.length === 1 ? 'registro' : 'registros'}`,
      body:`<div class="avmh">
          <div class="avme">${avatar(fotoDe(e0[0]), 72, t.c)}<div><span class="label">Ejecutivo comercial</span><b>${e0[0]}</b><em>${eo.length > 1 ? `${P(e0[1] / c.v * 100)} del importe · ${N(eo.length)} ejecutivos` : '100% del importe'}</em></div></div>
          ${eo.length > 1 ? `<div class="avmo">${eo.slice(1).map(([n, v]) => `<span>${avatar(fotoDe(n), 34, t.c)}${n}<b>${M(v)}</b></span>`).join('')}</div>` : ''}
        </div>
        <div style="max-height:520px;overflow:auto">${table(pr, [{ h:'Código', f:p => p.c || '—' }, { h:'Proyecto', cls:'nm', f:p => p.d ? title(p.d) : '—' }, { h:'Tipo', f:p => TIPO[p.tipo] || '—' },
          { h:'Ejecutivo', f:p => p.vend || 'Sin asignar' }, { h:'Fecha', f:p => p.f ? fechaL(p.f) : '—' }, { h:'Importe', r:1, cls:'big', f:p => M(p.v) }], t.c)}</div>` });
  }

  top(); rank();
  DC.enter['altovalor'] = play;
  DC.leave['altovalor'] = () => { T.forEach(clearTimeout); T = []; };
})();
