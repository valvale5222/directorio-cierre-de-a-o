/* =========================================================================
   VISTA · Desarrollo y consolidación de cartera · Captamos · Recuperamos · Fidelizamos
   Mosaico proporcional por categoría (Platinum/Gold/Classic) o por relación
   (nuevos/reactivados/recurrentes): distribución macro + 3–4 principales
   clientes por segmento + «Otros clientes».
   ========================================================================= */
DC.mount(`
<section data-view="cartera" class="slide s4" data-base data-act="3" data-title="Desarrollo y fidelización de clientes">
  <div class="headrow">
    <div>
      <div class="eyebrow a" style="--i:0"><b>00</b>Desarrollo y fidelización de clientes</div>
      <h2 class="h a" style="--i:1">Captamos<em> · </em>Recuperamos<em> · </em>Fidelizamos</h2>
    </div>
  </div>
  <div class="body">
    <div class="pils" id="pils"></div>
    <div class="c4">
      <div class="panel tmP a" style="--i:5" data-focus>
        <div class="phd"><span class="label" id="mzTtl"></span><div class="tools"><button class="xp" data-ic="expand" title="Ampliar mosaico"></button></div></div>
        <div class="mz" id="tm"></div>
      </div>
      <div class="side4">
        <div class="panel evP a" style="--i:6" data-focus>
          <div class="phd"><span class="label">Clientes con ventas 2021–2026</span><button class="xp" data-ic="expand" title="Ampliar gráfico"></button></div>
          <svg id="evc" viewBox="0 0 440 210"></svg>
        </div>
        <div class="acc a" style="--i:7" id="acc"></div>
      </div>
    </div>
  </div>
</section>`);

(() => {
  /* relación comercial sobre la historia completa del cliente (histórico desde 2014) */
  const relacion = c => NUEVOS.has(c.k) ? 'nuevo' : c.y[2025] ? 'recurrente' : 'reactivado';
  const desdeL = y => y <= 2014 ? '2014 o antes' : String(y);
  const prevY = c => Math.max(...c.yrs.filter(y => y < 2026), 0);
  const CL26 = HIST.filter(c => c.y[2026]).map(c => ({ ...c, v: c.y[2026], rel: relacion(c), cat: DATA.categorias.find(k => c.y[2026] >= k.min && c.y[2026] < k.max).id })).sort((a, b) => b.v - a.v);
  /* relación comercial 2026 · categorías mutuamente excluyentes sobre clientes únicos (razón social consolidada):
     nuevo = primera compra en 2026 · reactivado = compró antes pero no en 2025 · fidelizado = compró en 2025 y en 2026.
     nuevos + reactivados + fidelizados = clientes con venta 2026 */
  const REL = { nuevo:{ n:'Nuevos', s:'Nuevo', c:'#2EC4A6', d:'Primera compra en 2026' }, reactivado:{ n:'Reactivados', s:'Reactivado', c:'#38BDF8', d:'Volvieron en 2026 sin haber comprado en 2025' }, recurrente:{ n:'Fidelizados', s:'Fidelizado', c:'#A78BFA', d:'Compraron en 2025 y en 2026' } };
  const RELK = ['nuevo', 'reactivado', 'recurrente'];
  const CATC = Object.fromEntries(DATA.categorias.map(k => [k.id, k]));
  const TOT26 = sum(CL26.map(c => c.v));
  const relV = k => sum(CL26.filter(c => c.rel === k).map(c => c.v)), relN = k => CL26.filter(c => c.rel === k).length;
  let tmHi = null;

  /* ---------- pilares (suman los clientes y la venta 2026) ---------- */
  const fidY = sum(CL26.filter(c => c.rel === 'recurrente').map(c => c.yrs.length)) / (relN('recurrente') || 1);
  const PIL = [
    { k:'nuevo', v:'Captamos', i:'plus', c:'#2EC4A6', n:relN('nuevo'), s:'clientes' },
    { k:'reactivado', v:'Recuperamos', i:'undo', c:'#38BDF8', n:relN('reactivado'), s:'clientes' },
    { k:'recurrente', v:'Fidelizamos', i:'heart', c:'#A78BFA', n:relN('recurrente'), s:'clientes' }
  ];
  $('#pils').innerHTML = PIL.map((p, i) => `<button class="pil a" style="--i:${2 + i * .5};--c:${p.c}" data-k="${p.k}"><div class="pi">${ic(p.i)}</div><div><div class="pv">${p.v}</div><div class="prw"><b class="num">${N(p.n)}</b><span>${p.s}</span></div></div></button>`).join('');
  $$('#pils .pil').forEach(b => b.onclick = () => { tmHi = tmHi === b.dataset.k ? null : b.dataset.k; drawTm(); });

  /* ---------- accesos a Top 10 (cada uno abre solo su propia lista) ---------- */
  const acc = [
    { id:'ant', t:'Top 10 · Antigüedad', c:'#F5B841' }, { id:'nue', t:'Top 10 · Nuevos', c:'#2EC4A6' }, { id:'rea', t:'Top 10 · Reactivados', c:'#38BDF8' },
    { id:'fid', t:'Top 10 · Fidelizados', c:'#A78BFA' }, { id:'pot', t:'Top 10 · Por recuperar', c:'#FF9AAE' }
  ];
  $('#acc').innerHTML = acc.map(a => `<button class="lb" style="--c:${a.c}" data-l="${a.id}"><b>${a.t}</b></button>`).join('');
  $$('#acc .lb').forEach(b => b.onclick = () => lensModal(b.dataset.l, b.dataset.s || undefined));

  /* modal simple: solo la información del elemento seleccionado, sin pestañas ni filtros */
  function lensModal(id, sub, list) {
    const tot = c => sum(Object.values(c.y));
    let rows = [], cols = [], c = '#2EC4A6', t = '', st = '';
    // última columna: solo el importe de venta (sin barra), el espacio liberado amplía el minicalendario
    const vbar = (h, key) => ({ h, r:1, cls:'big', f:r => M(r[key]) });
    const nm = { h:'Cliente', cls:'nm', f:r => title(r.n) };
    const relTag = r => `<span class="tag" style="background:${REL[r.rel].c}22;color:${REL[r.rel].c}">${REL[r.rel].s}</span>`;
    if (id === 'pot') {
      rows = HIST.filter(x => DATA.potencialUltimaCompra.includes(Math.max(...x.yrs))).map(x => ({ ...x, t:tot(x), last:Math.max(...x.yrs) })).sort((a, b) => b.t - a.t).slice(0, 10); c = '#FF9AAE';
      t = 'Top 10 · Clientes por recuperar'; st = `Última compra en ${DATA.potencialUltimaCompra.join(', ')}`;
      cols = [nm, { h:'Última compra', f:r => r.last }, { h:'Años con compra', f:r => yrDots(r.yrs) }, vbar('Venta histórica', 't')];
    } else if (id === 'ant') {
      rows = CL26.slice().sort((a, b) => a.desde - b.desde || b.yrs.length - a.yrs.length || b.v - a.v).slice(0, 10); c = '#F5B841';
      t = 'Top 10 · Antigüedad'; st = 'Clientes 2026 con mayor trayectoria';
      cols = [nm, { h:'Cliente desde', f:r => desdeL(r.desde) }, { h:'Años con compra', f:r => yrDots(r.yrs) }, vbar('Venta 2026', 'v')];
    } else if (id === 'otros') {
      rows = list; c = sub; t = list._t; st = `${N(list.length)} clientes · ${M(sum(list.map(r => r.v)))}`;
      cols = [nm, { h:'Relación', f:relTag }, { h:'Sector', f:r => r.ag ? 'Agro' : 'No agro' }, vbar('Venta 2026', 'v')];
    } else {
      const k = { rea:'reactivado', fid:'recurrente', nue:'nuevo' }[id];
      rows = CL26.filter(x => x.rel === k).slice(0, 10).map(x => ({ ...x, prev:prevY(x) })); c = REL[k].c;
      t = `Top 10 · ${REL[k].n}`; st = `${REL[k].d} · ${N(relN(k))} clientes · ${M(relV(k))}`;
      const c2 = k === 'reactivado' ? { h:'Años con compra', f:r => yrDots(r.yrs) } : k === 'recurrente' ? { h:'Años con compra', f:r => yrDots(r.yrs) } : { h:'Sector', f:r => r.ag ? 'Agro' : 'No agro' };
      cols = [nm, c2, vbar('Venta 2026', 'v')];
    }
    rows._mx = Math.max(...rows.map(r => id === 'pot' ? r.t : r.v));
    modal({ c, ey:'Desarrollo de cartera', t, sub:st, body:`<div class="lensT" style="max-height:640px;overflow:auto">${table(rows, cols, c)}</div>` });
  }

  function cliModal(c) {
    const tot = sum(Object.values(c.y)), yb = [2021, 2022, 2023, 2024, 2025, 2026], mx = Math.max(...yb.map(y => c.y[y] || 0)), pr = PROYS.filter(p => p.k === c.k);
    const pre = sum(c.yrs.filter(y => y < 2021).map(y => c.y[y]));
    modal({ c:REL[c.rel].c, ey:`Ficha de cliente · ${REL[c.rel].s} · ${c.ag ? 'Agro' : 'No agro'}`, t:title(c.n), sub:`${REL[c.rel].d} · cliente desde ${desdeL(c.desde)} · ${M(tot)} acumulado`,
      body:`<div class="mkv"><div><span class="label">Venta 2026</span><b>${M(c.v)}</b></div><div><span class="label">Participación 2026</span><b>${P(c.v / TOT26 * 100)}</b></div><div><span class="label">Cliente desde</span><b>${desdeL(c.desde)}</b></div><div><span class="label">Años con compra</span><b>${N(c.yrs.length)}</b></div></div>
      <div class="label">Compras por año${pre ? ` · antes de 2021: ${M(pre)}` : ''}</div>
      <div style="display:flex;align-items:flex-end;gap:16px;height:190px">${yb.map(y => `<div style="flex:1;display:flex;flex-direction:column;align-items:center;justify-content:flex-end;gap:6px;height:100%;font:600 16px Inter;color:var(--muted)"><b style="font:700 17px Poppins;color:var(--ink)">${c.y[y] ? M(c.y[y]) : '—'}</b><span style="width:100%;border-radius:10px 10px 3px 3px;height:${c.y[y] ? Math.max(3, c.y[y] / mx * 130) : 3}px;background:${y === 2026 ? REL[c.rel].c : '#CBD5E1'}"></span>${y}</div>`).join('')}</div>
      ${pr.length ? `<div class="label">Proyectos 2026 · ${N(pr.length)}</div>${table(pr.slice(0, 5), [{ h:'Código', f:p => p.c || '—' }, { h:'Proyecto', cls:'nm', f:p => p.d ? title(p.d) : '—' }, { h:'Vendedor', f:p => p.vend || '—' }, { h:'Margen', r:1, f:p => p.m == null ? '—' : P(p.m) }, { h:'Importe', r:1, cls:'big', f:p => M(p.v) }], REL[c.rel].c)}` : ''}` });
  }

  /* ---------- mosaico ---------- */
  function drawTm() {
    // mismo orden y colores que los indicadores superiores (Captamos · Recuperamos · Fidelizamos)
    const groups = RELK.map(k => ({ k, n: REL[k].n, c: REL[k].c, items: CL26.filter(c => c.rel === k).map(c => ({ n: c.n, v: c.v, ref: c })) }));
    $('#mzTtl').textContent = 'Venta 2026 por relación comercial';
    renderMosaic($('#tm'), groups, { total: TOT26, hi: tmHi, keepOrder: true, onItem: cliModal,
      onOthers: g => { const list = g.items.slice(g._kids ? g._kids.filter(k => !k.others).length : 0).map(i => i.ref); list._t = `${g.n} · otros clientes`; lensModal('otros', g.c, list); } });
    $$('#pils .pil').forEach(p => p.classList.toggle('on', p.dataset.k === tmHi));
  }

  /* ---------- clientes con ventas por año ---------- */
  /* ampliado (modo enfoque): cada columna muestra cuántos clientes son nuevos y cuántos con historial, con su participación */
  function drawEvcFull(svg, tot, nue) {
    const W = 1600, H = 760, L = 40, B = 60, Tp = 110, bw = 170, mx = Math.max(...YRS.map(tot)) * 1.04;
    const x = i => L + 110 + i * (W - L - 220) / (YRS.length - 1), sc = v => v / mx * (H - Tp - B);
    svg.setAttribute('viewBox', `0 0 ${W} ${H}`);
    let h = `<rect x="${L}" y="14" width="22" height="22" rx="5" fill="#2EC4A6"/>` + T(L + 32, 33, 'Nuevos en el año', { sz: 24, c: '#334155', w: 700 })
      + `<rect x="${L + 270}" y="14" width="22" height="22" rx="5" fill="#94A3B8"/>` + T(L + 302, 33, 'Con historial', { sz: 24, c: '#334155', w: 700 })
      + T(W - 10, 33, 'Clientes únicos con venta en el año · número y participación', { sz: 20, c: '#64748B', w: 600, a: 'end' });
    // rótulo de un tramo: número + % dentro si cabe; si el tramo es bajo, al costado de la columna
    const seg = (cx, y0, hh, n, p, fill, ink) => hh >= 70
      ? T(cx, y0 + hh / 2 - 2, N(n), { sz: 34, w: 800, f: 'Poppins', c: ink, a: 'middle' }) + T(cx, y0 + hh / 2 + 28, P(p), { sz: 22, w: 700, c: ink, a: 'middle', ex: 'opacity=".9"' })
      : T(cx + bw / 2 + 12, y0 + hh / 2 + 8, `${N(n)} · ${P(p)}`, { sz: 22, w: 800, f: 'Poppins', c: fill });
    YRS.forEach((y, i) => { const t = tot(y), nw = nue(y), hi = t - nw, k = y === 2026, cx = x(i);
      const yH = H - B - sc(hi), yN = H - B - sc(t);
      h += `<rect class="grow" x="${cx - bw / 2}" y="${yH}" width="${bw}" height="${sc(hi)}" rx="12" fill="${k ? '#64748B' : '#94A3B8'}"/>`;
      if (nw) h += `<rect class="grow" x="${cx - bw / 2}" y="${yN}" width="${bw}" height="${sc(nw) - 3}" rx="12" fill="${k ? '#0F9C82' : '#2EC4A6'}"/>`;
      h += `<g class="vlab">${seg(cx, yH, sc(hi), hi, hi / t * 100, '#475569', '#fff')}${nw ? seg(cx, yN, sc(nw), nw, nw / t * 100, '#0F9C82', '#fff') : ''}</g>`;
      h += T(cx, yN - 18, `${N(t)} clientes`, { sz: k ? 30 : 26, w: 800, f: 'Poppins', c: k ? '#0F172A' : '#334155', a: 'middle' })
        + T(cx, H - 18, y, { sz: 26, w: 800, f: 'Poppins', c: k ? '#0F9C82' : '#475569', a: 'middle' });
    });
    svg.innerHTML = h; growSvg(svg);
  }
  function drawEvc() {
    const svg = $('#evc'), W = 440, H = 210, L = 10, B = 28, Tp = 50;
    const tot = y => HIST.filter(c => c.y[y]).length, nue = y => HIST.filter(c => c.y[y] && c.yrs[0] === y).length;
    if (typeof FOC !== 'undefined' && FOC && FOC.panel === $('.evP')) return drawEvcFull(svg, tot, nue);
    svg.setAttribute('viewBox', `0 0 ${W} ${H}`);
    const mx = Math.max(...YRS.map(tot)) * 1.05, bw = 46, x = i => L + 30 + i * (W - L - 60) / (YRS.length - 1), sc = v => v / mx * (H - Tp - B);
    let h = '';
    YRS.forEach((y, i) => { const t = tot(y), nw = nue(y), k = y === 2026;
      h += `<rect class="grow" x="${x(i) - bw / 2}" y="${H - B - sc(t - nw)}" width="${bw}" height="${sc(t - nw)}" rx="8" fill="${k ? '#94A3B8' : '#CBD5E1'}"/>`;
      if (nw) h += `<rect class="grow" x="${x(i) - bw / 2}" y="${H - B - sc(t)}" width="${bw}" height="${sc(nw)}" rx="8" fill="#2EC4A6" opacity="${k ? 1 : .55}"/>`;
      h += T(x(i), H - B - sc(t) - 10, N(t), { sz: k ? 26 : 21, w: 800, f: 'Poppins', c: k ? '#0F172A' : '#334155', a: 'middle' }) + T(x(i), H - 6, y, { sz: 18, w: k ? 800 : 600, c: k ? '#0F9C82' : '#64748B', a: 'middle' });
      h += `<rect class="hz" data-y="${y}" x="${x(i) - bw / 2 - 8}" y="${Tp - 30}" width="${bw + 16}" height="${H - Tp - B + 30}" fill="transparent"/>`; });
    h += `<rect x="10" y="0" width="14" height="14" rx="3" fill="#2EC4A6"/>` + T(30, 13, 'Nuevos en el año', { sz: 17, c: '#334155', w: 600 }) + `<rect x="196" y="0" width="14" height="14" rx="3" fill="#CBD5E1"/>` + T(216, 13, 'Con historial', { sz: 17, c: '#334155', w: 600 });
    svg.innerHTML = h; growSvg(svg);
    $$('.hz', svg).forEach(r => { const y = +r.dataset.y; tipOn(r, `<div class="tt">${y}</div><div class="tr"><span>Clientes con ventas</span><b>${N(tot(y))}</b></div><div class="tr"><span>Nuevos en el año</span><b>${N(nue(y))}</b></div>`); });
  }

  $('.tmP')._redraw = drawTm; $('.evP')._redraw = drawEvc;
  DC.enter['cartera'] = () => { later(drawTm, 450); later(drawEvc, 500); };
})();
