/* =========================================================================
   MOSAICO PROPORCIONAL · distribución macro por segmento + principales clientes
   Nivel 1: un bloque por segmento (área ∝ venta) con importe y % destacados.
   Nivel 2: dentro de cada segmento, los 3–4 principales clientes y un bloque
            «Otros clientes» que agrupa el resto.
   ========================================================================= */
/** Algoritmo squarified: reparte `items` ({ v }) en un rectángulo W×H. */
function squarify(items, W, H) {
  const total = sum(items.map(i => i.v)) || 1, area = W * H, its = items.map(i => ({ ...i, a: i.v / total * area })), out = [];
  let rect = { x: 0, y: 0, w: W, h: H }, row = [];
  const worst = (r, l) => { const s = sum(r.map(x => x.a)), mx = Math.max(...r.map(x => x.a)), mn = Math.min(...r.map(x => x.a)); return Math.max(l * l * mx / (s * s), s * s / (l * l * mn)); };
  const lay = (r, R) => { const s = sum(r.map(x => x.a)); if (R.w >= R.h) { const cw = s / R.h; let yy = R.y; r.forEach(x => { const hh = x.a / cw; out.push({ ...x, x: R.x, y: yy, w: cw, h: hh }); yy += hh; }); return { x: R.x + cw, y: R.y, w: R.w - cw, h: R.h }; } const rh = s / R.w; let xx = R.x; r.forEach(x => { const ww = x.a / rh; out.push({ ...x, x: xx, y: R.y, w: ww, h: rh }); xx += ww; }); return { x: R.x, y: R.y + rh, w: R.w, h: R.h - rh }; };
  let i = 0; while (i < its.length) { const it = its[i], l = Math.min(rect.w, rect.h); if (!row.length || worst([...row, it], l) <= worst(row, l)) { row.push(it); i++; } else { rect = lay(row, rect); row = []; } }
  if (row.length) lay(row, rect); return out;
}

/**
 * @param box     contenedor (position:relative)
 * @param groups  [{ k, n, c, items:[{ n, v, ref }] }] — items ordenados de mayor a menor
 * @param opts    { total, top:4, minShare:.22, onItem(ref), onOthers(group), hi:k|null }
 *                minShare: área mínima por segmento para que los segmentos pequeños sigan siendo
 *                legibles; la franja superior muestra la proporción por cantidad de clientes.
 */
function renderMosaic(box, groups, opts = {}) {
  const W = box.clientWidth, H0 = box.clientHeight; if (!W || !H0) return;
  const total = opts.total || sum(groups.flatMap(g => g.items.map(i => i.v))), G = 6, SH = 54, H = H0 - SH;
  const ms = opts.minShare == null ? .22 : opts.minShare;
  let gs = groups.map(g => ({ ...g, v: sum(g.items.map(i => i.v)) })).filter(g => g.v > 0);
  if (!opts.keepOrder) gs.sort((a, b) => b.v - a.v);
  const rects = squarify(gs.map(g => ({ ...g, real: g.v, v: Math.max(g.v / total, ms) })), W, H).map(r => ({ ...r, v: r.real, y: r.y + SH }));
  // franja superior: proporción por cantidad de clientes (los bloques conservan el % por importe)
  const nCli = sum(gs.map(g => g.items.length)) || 1;
  let html = `<div class="mz-strip">${gs.map(g => { const sc = g.items.length / nCli; return `<div class="${opts.hi && opts.hi !== g.k ? 'dim' : ''}" style="flex:${g.items.length};--c:${g.c}" title="${g.n} · ${N(g.items.length)} clientes · ${P(sc * 100)} de los clientes"><b>${sc > .07 ? `${g.n} · ${N(g.items.length)}${sc > .25 ? " clientes" : ""} · ${P(sc * 100)}` : ''}</b></div>`; }).join('')}</div>`;
  rects.forEach((g, gi) => {
    const x = g.x + G / 2, y = g.y + G / 2, w = g.w - G, h = g.h - G, big = w > 440 && h > 230, mid = w > 150 && h > 170;
    const hd = big ? 92 : mid ? 100 : 0, share = g.v / total * 100;
    html += `<div class="mz-g ${opts.hi && opts.hi !== g.k ? 'dim' : ''}" data-k="${g.k}" style="left:${x}px;top:${y}px;width:${w}px;height:${h}px;--c:${g.c};transition-delay:${gi * 90}ms">`;
    if (!hd) {
      html += `<div class="mz-solo"><b>${g.n}</b><strong>${M(g.v)}</strong><em>${P(share)}</em></div></div>`; return;
    }
    html += `<div class="mz-h ${big ? '' : 'st'}" style="height:${hd}px"><div><span>${g.n}</span><small>${N(g.items.length)} clientes</small></div><div class="mz-hv"><strong>${M(g.v)}</strong><em>${P(share)}</em></div></div>`;
    const n = Math.min(opts.top || 4, w * (h - hd) > 90000 ? 4 : 3, g.items.length), top = g.items.slice(0, n), rest = g.items.slice(n);
    const kids = top.map(i => ({ ...i })); if (rest.length) kids.push({ n: 'Otros clientes', v: sum(rest.map(i => i.v)), others: rest.length });
    kids.sort((a, b) => b.v - a.v);
    const iw = w - 12, ih = h - hd - 8, kr = squarify(kids, iw, ih);
    kr.forEach((c, ci) => {
      const cw = c.w - 6, ch = c.h - 6, sz = cw * ch, cls = cw < 90 || ch < 56 ? 'xs' : cw < 170 || ch < 140 ? 'sm' : sz > 60000 ? 'lg' : '';
      const ps = c.v / g.v * 100, nm = c.others ? `Otros clientes · ${N(c.others)}` : short(c.n);
      html += `<button class="mz-c ${c.others ? 'oth' : ''} ${cls}" data-g="${gi}" data-i="${ci}" style="left:${c.x + 6}px;top:${c.y + hd + 2}px;width:${cw}px;height:${ch}px;transition-delay:${gi * 90 + 200 + ci * 60}ms">
        <b>${nm}</b><strong>${M(c.v)}</strong><em>${P(ps)} del segmento</em></button>`;
      c._g = g; c._ref = c.ref;
    });
    g._kids = kr;
    html += `</div>`;
  });
  box.innerHTML = html;
  requestAnimationFrame(() => later(() => $$('.mz-g, .mz-c', box).forEach(e => e.classList.add('in')), 30));
  $$('.mz-c', box).forEach(b => {
    const g = rects[+b.dataset.g], c = g._kids[+b.dataset.i];
    b.onclick = () => c.others ? opts.onOthers && opts.onOthers(g) : opts.onItem && opts.onItem(c.ref);
    tipOn(b, `<div class="tt">${g.n}</div><b>${c.others ? `Otros clientes (${N(c.others)})` : title(c.n)}</b><div class="tr"><span>Venta 2026</span><b>${M(c.v)}</b></div><div class="tr"><span>% del segmento</span><b>${P(c.v / g.v * 100)}</b></div><div class="tr"><span>% del total</span><b>${P(c.v / total * 100)}</b></div>`);
  });
  $$('.mz-solo', box).forEach(s => { const g = rects.find(r => r.k === s.parentNode.dataset.k); s.parentNode.onclick = () => opts.onOthers && opts.onOthers(g); });
}
