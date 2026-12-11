/* =========================================================================
   MAPA DEL PERÚ · geometría departamental, encuadre y zoom animado
   Depende de data/mapa-geo.js (window.MapaGeo).
   ========================================================================= */
const GEO = window.MapaGeo, DEP = {}; GEO.deps.forEach(d => DEP[d.key] = d);

/** Dibuja los 25 departamentos dentro de un <svg> y deja capas para etiquetas, enlaces, pines y logos. */
function buildPeruMap(svg, layers = ['mlab', 'lnks', 'pts', 'logos']) {
  let h = `<defs><filter id="msh" x="-20%" y="-20%" width="140%" height="140%"><feDropShadow dx="0" dy="8" stdDeviation="10" flood-color="#0F172A" flood-opacity=".18"/></filter></defs><g filter="url(#msh)">`;
  GEO.deps.forEach(d => h += `<path class="dep" data-dep="${d.key}" d="${d.d}"></path>`);
  h += `</g>` + layers.map(id => `<g id="${id}"></g>`).join('');
  svg.innerHTML = h; svg._vb = [0, 0, 1000, 1470]; svg.setAttribute('viewBox', '0 0 1000 1470');
  return $$('.dep', svg);
}

/**
 * Calcula un viewBox que encuadra los departamentos `keys` dentro de la caja,
 * reservando `padL` / `padR` píxeles (logos flotantes o etiquetas). Devuelve { vb, k } (k = unidades SVG por píxel).
 */
function frameFor(svg, box, keys, padL = 0, padR = 0) {
  const W = box.clientWidth || 600, H = box.clientHeight || 560;
  let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9;
  keys.forEach(k => { const p = $(`.dep[data-dep="${k}"]`, svg); if (!p) return; const b = p.getBBox(); x0 = Math.min(x0, b.x); y0 = Math.min(y0, b.y); x1 = Math.max(x1, b.x + b.width); y1 = Math.max(y1, b.y + b.height); });
  const aw = W - padL - padR, ah = H - 40, k = Math.max((x1 - x0) / aw, (y1 - y0) / ah);
  const cx = (x0 + x1) / 2, cy = (y0 + y1) / 2;
  return { vb: [cx - (padL + aw / 2) * k, cy - (H / 2) * k, W * k, H * k], k };
}

/** Interpola el viewBox para un zoom suave entre encuadres. */
function animVB(svg, to, dur = 900) {
  const from = svg._vb || to, t0 = performance.now(); cancelAnimationFrame(svg._raf);
  const st = t => { const q = Math.min(1, (t - t0) / dur), e = q < .5 ? 4 * q * q * q : 1 - Math.pow(-2 * q + 2, 3) / 2; const v = from.map((a, i) => a + (to[i] - a) * e); svg.setAttribute('viewBox', v.join(' ')); svg._vb = v; if (q < 1) svg._raf = requestAnimationFrame(st); };
  svg._raf = requestAnimationFrame(st);
}

/** Centroide aproximado (bbox) de un conjunto de departamentos, en unidades SVG. */
function bboxCenter(svg, keys) {
  let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9;
  keys.forEach(k => { const p = $(`.dep[data-dep="${k}"]`, svg); if (!p) return; const b = p.getBBox(); x0 = Math.min(x0, b.x); y0 = Math.min(y0, b.y); x1 = Math.max(x1, b.x + b.width); y1 = Math.max(y1, b.y + b.height); });
  return [(x0 + x1) / 2, (y0 + y1) / 2];
}
