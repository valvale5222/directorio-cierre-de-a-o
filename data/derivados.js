/* =========================================================================
   DERIVADOS · series y conjuntos calculados a partir de BASE (data/base.js)
   ========================================================================= */
const YRS = DATA.anios;
const VENTAS = BASE.ventas, MENSUAL = BASE.mensual, MARGEN = BASE.margen, AGRO = BASE.agro, TEC = BASE.tec;
const ADJ = VENTAS[2026], V25 = VENTAS[2025];
const PROY = DATA.proyeccion2026, FC = Math.max(0, PROY - ADJ);
const PERU26 = sum(ZONAS.map(z => BASE.zonas[z].v[2026]));
/** Clientes consolidados por razón social (historia desde 2014): { k, n, ag, y:{año:$MM}, desde, sec, d, yrs } */
const HIST = BASE.clientes.map(c => ({ ...c, yrs: Object.keys(c.y).map(Number).sort((a, b) => a - b) }));
const HN = {}; HIST.forEach(c => HN[c.k] = c);
const NUEVOS = new Set(HIST.filter(c => c.desde === 2026).map(c => c.k));
/** Proyectos 2026 agrupados por código PR: { c, k, z, dep, d, v, m, rf, sec, t, vend, mes, tipo } */
const PROYS = BASE.proyectos;
/* venta sin frío (vista 06) = consolidado No Frío validado (NOFRIO, fuente única con las vistas 07 y 12) en todos los años:
   OO.CC · EE.MM · VSR · campamentos y otros proyectos sin frío, sin duplicidades. 2026: OO.CC y EE.MM oficiales del Objetivo 3.
   El detalle por proyecto de años anteriores (pestaña de DATA_PRODUCT) solo se conserva si cuadra con el consolidado. */
NOFRIO.anual.forEach(a => { const f = BASE.frio[a.y], mm6 = v => v / 1e6; if (!f) return;
  const cuadra = f.proy && Math.abs(sum(f.proy.map(p => p[2] + p[3])) - mm6(a.oocc + a.eemm)) <= Math.max(.001, mm6(a.oocc + a.eemm) * .005);
  Object.assign(f, { oocc: mm6(a.oocc), eemm: mm6(a.eemm), serv: mm6(a.serv), camp: mm6(a.camp), sin: mm6(a.nf), con: mm6(a.frio),
    proy: a.y === 2026 ? NOFRIO.obj3.rows.map(r => [r.c, r.cli, mm6(r.oocc), mm6(r.eemm)]) : cuadra ? f.proy : [] }); });
const C26 = cumul(MENSUAL[2026]);
const mesMeta = C26.findIndex(v => v >= DATA.meta2026);
/** Periodo comparable: «ene–nov» */
const CORTE_P = DATA.corteLbl.split(' ')[0];

/* rótulos de sector (la base viene en mayúsculas sin tildes) */
const SECL_FIX = { ARANDANOS:'Arándanos', ESPARRAGOS:'Espárragos', CITRICOS:'Cítricos', LACTEOS:'Lácteos', AVICOLA:'Avícola', MINERIA:'Minería', LIMON:'Limón', CARNICOS:'Cárnicos', 'NO AGRO':'No agro', OTROS:'Otros' };
const secL = s => !s ? '—' : SECL_FIX[s] || title(s);

/* fecha ISO → «27 may 2026» */
const fechaL = f => f ? `${+f.slice(8, 10)} ${MES[+f.slice(5, 7) - 1].toLowerCase()} ${f.slice(0, 4)}` : '';
/* relación del cliente en 2026 con su antigüedad:
   nuevo → fecha de su primera compra · fidelizado → cliente desde y compras continuas desde · reactivado → cliente desde y última compra previa */
const relCliente = k => {
  const c = HN[k];
  if (!c || c.desde === 2026) { const f = PROYS.filter(p => p.k === k && p.f).map(p => p.f).sort()[0]; return { rel:'Nuevo', txt: f ? `Primera compra: ${fechaL(f)}` : 'Primera compra en 2026' }; }
  if (c.y[2025]) { let s = 2025; while (c.y[s - 1]) s--; return { rel:'Fidelizado', txt: s > c.desde ? `Cliente desde ${c.desde} · compras continuas desde ${s}` : `Cliente desde ${c.desde}` }; }
  const prev = Math.max(...Object.keys(c.y).map(Number).filter(y => y < 2026));
  return { rel:'Reactivado', txt: prev === c.desde ? `Compró en ${c.desde} · regresó en 2026` : `Cliente desde ${c.desde} · última compra previa ${prev}` };
};
/* seguimiento transversal vigente en el mes del proyecto (quien se incorporó después no figura) */
const transversalDe = mes => DATA.transversal.filter(t => !t.desde || !mes || mes >= t.desde);

/* ---------- esfuerzo comercial y técnico (DATA.esfuerzo · ficha de detalle de las vistas 07 y 08) ----------
   esfuerzoDe(códigos, ...nombres): cruce por código PRY / VSR; sin código, por nombre del cliente.
   Un mismo caso (p. ej. San Juan con dos códigos) devuelve un único registro: el esfuerzo no se duplica. */
const _ek = s => String(s || '').normalize('NFD').replace(/[̀-ͯ]/g, '').toUpperCase().replace(/[^A-Z0-9]+/g, ' ').trim();
const esfuerzoDe = (cods, ...names) => { const cs = [].concat(cods || []).filter(Boolean);
  return DATA.esfuerzo.find(e => e.cod && e.cod.some(c => cs.includes(c)))
    || DATA.esfuerzo.find(e => !e.cod && names.some(n => n && _ek(n).startsWith(_ek(e.n)))) || null; };
/* ---------- ficha de proyecto · detalle común de los slides 03 (proyectos cerrados) y 04 (proyectos del año) ----------
   Tres franjas horizontales:
     1 · fotografía panorámica (rotación con crossfade si hay varias) con cliente, datos comerciales e importe superpuestos
     2 · franja de información: código, descripción o selector de proyectos y datos clave (margen, fecha, sistema…)
     3 · equipo: 01 Comercial → 02 Arquitectura → 03 Presupuestos → 04 Seguimiento, con semanas y versiones
   Sin matriz de esfuerzo, el equipo se reduce a Comercial y Seguimiento. Tiempos y versiones solo viven en esta ficha.
   o: { c color, ey encabezado, act acción (botón), n cliente, sub zona y relación, cod código, pj proyecto (texto o selector),
        amL rótulo del importe, am importe, kv [[rótulo, valor]], fotos [src], ef esfuerzoDe(), vend comercial,
        trv transversal, still (sin animación de entrada: cambio de proyecto) } */
const efNum = v => typeof v === 'string' ? v : trimN(v, 1);
function fichaProyecto(o) {
  const e = o.ef, pend = '<span class="pendv">Por completar</span>';
  const PLANO = 'Plano proporcionado por el cliente';
  const per = (n, sub, f, s = 60) => `<div class="pdp">${avatar(f || fotoDe(n), s)}<div><b>${n}</b>${sub ? `<small>${sub}</small>` : ''}</div></div>`;
  const com = e ? e.com : o.vend ? [o.vend] : [];
  // fotografías: imagen completa sobre un fondo difuminado de la misma foto (sin recortes ni deformación)
  const ph = (o.fotos || []).filter(Boolean);
  const gal = ph.length
    ? `<div class="pdph" ${ph.length > 1 ? `data-n="${ph.length}" data-i="0"` : ''}>${ph.map((s, i) => `<div class="pdimg ${i ? '' : 'on'}"><div class="pdbl" style="background-image:url('${s}')"></div><img src="${s}" alt="" decoding="async"></div>`).join('')}</div>`
    : `<div class="pdph em">${slot('Fotografía del proyecto', 'camera', '')}</div>`;
  const dots = ph.length > 1 ? `<div class="pddots">${ph.map((_, i) => `<button class="pddot ${i ? '' : 'on'}" data-pd="${i}" title="Fotografía ${i + 1}"></button>`).join('')}</div>` : '';
  // módulos del equipo
  const head = (k, t) => `<div class="pdmh"><span>${k}</span>${t}</div>`;
  const kpi = (v, one, many) => `<div><b>${efNum(v)}</b><span>${v === 1 ? one : many}</span></div>`;
  const area = (k, t, sub, d, ac) => `<div class="pdm dk" style="--ac:${ac}">${head(k, t)}
      ${d === 'na' ? `<div class="pdna"><i>${ic('plano')}</i><b>${PLANO}</b></div>`
        : `<div class="pdps">${d.resp.map(n => per(n, sub, '', 56)).join('')}</div><div class="pdk">${kpi(d.sem, 'semana', 'semanas')}${kpi(d.ver, 'versión', 'versiones')}</div>`}</div>`;
  const mods = [`<div class="pdm">${head('01', 'Comercial')}<div class="pdps">${com.length ? com.map(n => per(n, 'Ejecutivo comercial', '', 80)).join('') : pend}</div></div>`];
  if (e) mods.push(area('02', 'Arquitectura', 'Elaboración de layout', e.arq, '#5EEAD4'), area('03', 'Presupuestos', 'Ingeniería y presupuestos', e.pres, '#7DD3FC'));
  mods.push(`<div class="pdm">${head(e ? '04' : '02', 'Seguimiento')}<div class="pdps">${(o.trv || []).length ? o.trv.map(t => per(t.nombre || 'Por asignar', t.rol, t.foto, 52)).join('') : pend}</div></div>`);
  return `<div class="pd ${e ? '' : 'noef'} ${o.still ? 'still' : ''}" style="--fc:${o.c}">
    <div class="pdhero">${gal}<div class="pdsh"></div>
      <div class="pdtop"><div class="pdey">${o.ey}</div>${o.act || ''}</div>
      <div class="pdbot"><div class="pdn"><h3>${o.n}</h3>${o.sub ? `<div class="pdsub">${o.sub}</div>` : ''}${dots}</div>
        <div class="pdam"><span>${o.amL}</span><strong>${o.am}</strong></div></div>
    </div>
    <div class="pdstrip"><div class="pdpj">${o.cod ? `<span class="pdcod">${o.cod}</span>` : ''}${o.pj ? `<div class="pdpt">${o.pj}</div>` : ''}</div>
      ${o.kv.length ? `<div class="pdkv">${o.kv.map(([k, v]) => `<div><span>${k}</span><b>${v}</b></div>`).join('')}</div>` : ''}</div>
    <div class="pdteam">${mods.join('')}</div>
  </div>`;
}
/* rotación de fotografías de la ficha: crossfade cada 5.5 s; solo mientras la ficha está visible (se detiene al salir).
   Los indicadores permiten elegir una fotografía; el resto de la ficha no se vuelve a animar. */
const pdGo = (el, i) => { const n = +el.dataset.n, k = ((i % n) + n) % n, pd = el.closest('.pd');
  $$('.pdimg', el).forEach((x, j) => x.classList.toggle('on', j === k)); if (pd) $$('.pddot', pd).forEach((x, j) => x.classList.toggle('on', j === k));
  el.dataset.i = k; el._t = Date.now(); };
setInterval(() => document.querySelectorAll('.pdph[data-n]').forEach(el => {
  if (!el.offsetParent) { el._t = 0; return; }
  if (!el._t) { el._t = Date.now(); return; }
  if (Date.now() - el._t >= 5500) pdGo(el, +el.dataset.i + 1);
}), 400);
document.addEventListener('click', ev => { const d = ev.target.closest('.pddot'); if (!d) return; ev.stopPropagation();
  const el = $('.pdph[data-n]', d.closest('.pd')); if (el) pdGo(el, +d.dataset.pd); }, true);

/* fotografía de un integrante del equipo por nombre (coincidencia por nombre y primer apellido) */
const _pl = s => String(s || '').normalize('NFD').replace(/[̀-ͯ]/g, '').toUpperCase().split(/\s+/);
const fotoDe = n => { const t = _pl(n); const e = DATA.equipo.find(q => { const k = _pl(q.n); return k[0] === t[0] && t.includes(k[1]); }); return e ? foto(e.f) : ''; };

/* margen comercial 2026 para mostrar en la presentación: redondeado a entero (15.99 % → 16%); el dato exacto sigue en MARGEN[2026] */
const MG26L = `${Math.round(MARGEN[2026])}%`;

/* pipeline vigente sin las oportunidades ya cerradas (DATA.pipelineRetiradas: cliente + importe) */
const pipeRetirada = o => (DATA.pipelineRetiradas || []).some(r => String(o.n).toUpperCase().includes(r.n) && Math.abs((o.m || 0) - r.m) < .005);
