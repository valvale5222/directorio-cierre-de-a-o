/* =========================================================================
   GRÁFICO DE COLUMNAS APILADAS · 2021–2026 con identificación directa
   Las categorías se rotulan sobre el propio gráfico (sin leyenda aparte):
   nombre al costado de la última columna e importes dentro de cada tramo;
   los tramos demasiado bajos se rotulan bajo el año, en el color de su serie.
   ========================================================================= */
/**
 * @param svg   elemento <svg viewBox="0 0 820 470">
 * @param ser   [{ k, n:'Agro', c:'#color', tc:'#texto', v:{ 2022: n, … } }] — de abajo hacia arriba
 * @param unit  'imp' (importe) | 'pct' (participación)
 * @param opts  { onSeg(serie, año), years, tip(serie, año) → filas extra del tooltip }
 */
function stackChart(svg, ser, unit, opts = {}) {
  // formato angosto (tres gráficos por vista): series rotuladas en una leyenda superior y columnas a todo el ancho
  const vb = svg.viewBox.baseVal, yrs = opts.years || YRS, W = vb.width || 820, H = vb.height || 470, nar = W < 700, L = nar ? 74 : 96, R = nar ? 8 : 178, Tp = nar ? 92 : 44, B = 96, slot = (W - L - R) / yrs.length, bw = Math.min(118, slot * .84);
  const tot = y => sum(ser.map(s => s.v[y] || 0)), val = (s, y) => unit === 'pct' ? (s.v[y] || 0) / tot(y) * 100 : (s.v[y] || 0);
  const max = unit === 'pct' ? 100 : niceMax(Math.max(...yrs.map(tot)) * 1.12), sc = v => v / max * (H - Tp - B), x = i => L + (i + .5) * slot, last = yrs.length - 1;
  const fmtV = v => unit === 'pct' ? P(v) : M(v).replace(/\sMM$/, '');
  let h = `<rect x="${x(last) - slot / 2 + 6}" y="${Tp - 26}" width="${slot - 12}" height="${H - Tp - B + 26}" rx="14" fill="rgba(46,196,166,.07)"/>`;
  for (let k = 0; k <= 4; k++) { const v = max / 4 * k, yy = H - B - sc(v); h += `<line x1="${L}" x2="${W - R + 6}" y1="${yy}" y2="${yy}" stroke="#E8EDF4"/>` + T(L - 12, yy + 7, unit === 'pct' ? N(v) + '%' : M(v).replace(/\sMM$/, ''), { sz: 19, c: '#64748B', a: 'end', w: 600 }); }
  const mids = {};
  yrs.forEach((y, i) => {
    let yy = H - B, below = [];
    ser.forEach((s, si) => { const v = val(s, y), hh = sc(v); if (hh <= .5) { below.push([s, v]); return; } yy -= hh;
      h += `<rect class="grow stk" data-y="${y}" data-s="${si}" x="${x(i) - bw / 2}" y="${yy}" width="${bw}" height="${Math.max(hh - 2, 1.5)}" rx="7" fill="${s.c}"/>`;
      if (i === last) mids[si] = yy + hh / 2;
      if (hh > 34) h += T(x(i), yy + hh / 2 + 7, fmtV(v), { sz: yrs.length > 5 ? 18 : 20, w: 800, f: 'Poppins', c: s.tc || '#fff', a: 'middle', ex: 'pointer-events="none"' });
      else below.push([s, v]); });
    if (unit === 'imp') h += T(x(i), yy - 14, fmtV(tot(y)), { sz: i === last ? 28 : 23, w: 800, f: 'Poppins', c: '#0F172A', a: 'middle' });
    h += T(x(i), H - B + 32, y, { sz: 21, w: i === last ? 800 : 600, f: 'Poppins', c: i === last ? '#0F9C82' : '#334155', a: 'middle' });
    below.forEach(([s, v], j) => h += T(x(i), H - B + 62 + j * 24, `${fmtV(v)}`, { sz: 19, w: 800, f: 'Poppins', c: s.c, a: 'middle' }));
  });
  // rótulos directos de cada serie junto a la última columna (con separación mínima)
  if (nar) { let lx = L; [...ser].reverse().forEach(s => { h += `<circle cx="${lx + 8}" cy="24" r="8" fill="${s.c}"/>` + T(lx + 24, 32, s.n, { sz: 22, w: 700, f: "Poppins", c: s.c }); lx += 52 + s.n.length * 12.5; }); }
  const lab = nar ? [] : ser.map((s, si) => ({ s, y: mids[si] != null ? mids[si] : H - B - 6 })).sort((a, b) => a.y - b.y);
  for (let i = 1; i < lab.length; i++) if (lab[i].y - lab[i - 1].y < 32) lab[i].y = lab[i - 1].y + 32;
  lab.forEach(l => h += `<circle cx="${x(last) + bw / 2 + 14}" cy="${l.y}" r="6" fill="${l.s.c}"/>` + T(x(last) + bw / 2 + 26, l.y + 7, l.s.n, { sz: 21, w: 700, f: 'Poppins', c: l.s.c === '#94A3B8' ? '#475569' : l.s.c }));
  svg.innerHTML = h; growSvg(svg);
  $$('.stk', svg).forEach(r => { const y = +r.dataset.y, s = ser[+r.dataset.s];
    tipOn(r, `<div class="tt">${y}</div><b>${s.n}</b><div class="tr"><span>Importe</span><b>${M(s.v[y] || 0)}</b></div><div class="tr"><span>Participación</span><b>${P((s.v[y] || 0) / tot(y) * 100)}</b></div>${opts.tip ? opts.tip(s, y) : ""}`);
    if (opts.onSeg) { r.style.cursor = 'pointer'; r.onclick = () => opts.onSeg(s, y); } });
}
