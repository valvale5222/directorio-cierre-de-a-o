#!/usr/bin/env node
/* =========================================================================
   GENERADOR DE DATOS · node tools/build-data.js
   Lee las fuentes de la carpeta raíz y escribe data/base.js (constante BASE):
     · DATA_PRODUCT.xlsx            → hoja «Data Cruda» (histórico de ventas 2014–2026)
     · PIPELINE2027.xlsx → hoja «PIPELINE CONSOLIDADO» (oportunidades)
   Sin dependencias: incluye un lector ZIP/XML mínimo para .xlsx.
   Cruce histórico ↔ pipeline: el pipeline no trae código de proyecto, por lo que
   cada oportunidad se asocia al PR del histórico 2026 con el mismo importe
   (±0.2 %); así una oportunidad adjudicada no se cuenta dos veces.
   ========================================================================= */
const fs = require('fs'), path = require('path'), zlib = require('zlib');
const ROOT = path.resolve(__dirname, '..');
const SRC = { hist: 'DATA_PRODUCT.xlsx', histSheet: 'Data Cruda', pipe: 'PIPELINE2027.xlsx', pipeSheet: 'PIPELINE CONSOLIDADO' };
const YRS = [2021, 2022, 2023, 2024, 2025, 2026], CUR = 2026;
const VERBOSE = process.argv.includes('--diag');

/* ---------- lector xlsx ---------- */
function unzip(file) {
  const b = fs.readFileSync(file), out = {};
  let e = b.length - 22; while (e >= 0 && b.readUInt32LE(e) !== 0x06054b50) e--;
  let p = b.readUInt32LE(e + 16); const n = b.readUInt16LE(e + 10);
  for (let i = 0; i < n; i++) {
    const meth = b.readUInt16LE(p + 10), cs = b.readUInt32LE(p + 20), fl = b.readUInt16LE(p + 28), xl = b.readUInt16LE(p + 30), cl = b.readUInt16LE(p + 32), lo = b.readUInt32LE(p + 42);
    const name = b.toString('utf8', p + 46, p + 46 + fl); p += 46 + fl + xl + cl;
    const s = lo + 30 + b.readUInt16LE(lo + 26) + b.readUInt16LE(lo + 28), raw = b.subarray(s, s + cs);
    out[name] = (meth === 8 ? zlib.inflateRawSync(raw) : raw).toString('utf8');
  }
  return out;
}
const dec = s => s.replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&quot;/g, '"').replace(/&apos;/g, "'").replace(/&amp;/g, '&').replace(/_x000D_/g, '');
const colIx = r => { let n = 0; for (const ch of r.replace(/\d+/g, '')) n = n * 26 + ch.charCodeAt(0) - 64; return n - 1; };
function readSheet(file, sheetName) {
  const z = unzip(path.join(ROOT, file));
  const ss = [...(z['xl/sharedStrings.xml'] || '').matchAll(/<si>([\s\S]*?)<\/si>/g)].map(m => dec([...m[1].matchAll(/<t[^>]*>([\s\S]*?)<\/t>/g)].map(t => t[1]).join('')));
  const rid = new RegExp(`<sheet [^>]*name="${sheetName}"[^>]*r:id="(\\w+)"`).exec(z['xl/workbook.xml'])[1];
  const target = new RegExp(`<Relationship [^>]*Id="${rid}"[^>]*Target="([^"]+)"`).exec(z['xl/_rels/workbook.xml.rels'])[1].replace(/^\/?xl\//, '');
  const x = z['xl/' + target], rows = [];
  for (const rm of x.matchAll(/<row [^>]*?r="(\d+)"[^>]*?(?:\/>|>([\s\S]*?)<\/row>)/g)) {
    const r = [];
    if (rm[2]) for (const c of rm[2].matchAll(/<c ([^>]*?)(?:\/>|>([\s\S]*?)<\/c>)/g)) {
      const a = c[1], t = (/t="(\w+)"/.exec(a) || [])[1], body = c[2] || '';
      let v = (/<v>([\s\S]*?)<\/v>/.exec(body) || [])[1];
      if (t === 's') v = ss[+v]; else if (t === 'inlineStr') v = dec([...body.matchAll(/<t[^>]*>([\s\S]*?)<\/t>/g)].map(q => q[1]).join(''));
      else if (t === 'str' || t === 'e') v = v == null ? v : dec(v); else if (v != null && t !== 'b') v = +v;
      r[colIx(/r="([A-Z]+\d+)"/.exec(a)[1])] = v;
    }
    rows[+rm[1] - 1] = r;
  }
  return rows.filter(Boolean);
}

/* ---------- normalización ---------- */
const txt = s => String(s == null ? '' : s).replace(/[\r\n]+/g, ' ').replace(/\s+/g, ' ').trim();
const plain = s => txt(s).normalize('NFD').replace(/[̀-ͯ]/g, '').toUpperCase();
const cliKey = s => plain(s).replace(/SOCIEDAD ANONIMA CERRADA/g, 'SAC').replace(/SOCIEDAD ANONIMA/g, 'SA').replace(/[.,]/g, '').replace(/\s+/g, ' ').trim();
const r5 = v => Math.round(v * 1e5) / 1e5, r2 = v => Math.round(v * 100) / 100, MM = v => r5(v / 1e6);
const MESES = ['ENERO', 'FEBRERO', 'MARZO', 'ABRIL', 'MAYO', 'JUNIO', 'JULIO', 'AGOSTO', 'SETIEMBRE', 'OCTUBRE', 'NOVIEMBRE', 'DICIEMBRE'];
const mesIx = s => { const p = plain(s); const i = MESES.indexOf(p === 'SEPTIEMBRE' ? 'SETIEMBRE' : p); return i; };
const xlDate = n => new Date(Date.UTC(1899, 11, 30) + n * 864e5);
const DEPFIX = { HUARAL: 'LIMA', HUACHO: 'LIMA', CHIMBOTE: 'ANCASH', TARAPOTO: 'SAN MARTIN', CHICHAYO: 'LAMBAYEQUE', PISCO: 'ICA', TRUJILLO: 'LA LIBERTAD' };
const depN = s => { const d = plain(s); return DEPFIX[d] || d; };
// Sector → tipo de negocio (agro / no agro). «OTROS» y vacíos se resuelven por cliente (ver más abajo).
const SEC_AGRO = new Set(['ARANDANOS', 'UVA', 'PALTA', 'FRUTAS VARIAS', 'FRUTA VARIAS', 'FRUTA', 'FRUTAS', 'FRUTA CONGELADA', 'ESPARRAGOS', 'MANGO', 'CITRICOS', 'LIMON', 'GRANADA', 'PECANA', 'CEBOLLA', 'PAPAS', 'FLORES', 'INVERNADERO']);
const SEC_NOAGRO = new Set(['NO AGRO', 'YOGURT', 'INDUSTRIAS', 'LACTEOS', 'COMEDOR', 'AVICOLA', 'QUESO', 'CONSERVAS', 'BEBIDAS', 'PESCA', 'LABORATORIO', 'MINERIA', 'CARNICOS', 'PANIFICADORA', 'CONGELADO', 'INTERCOMPANY']);
const secTipo = s => SEC_AGRO.has(s) ? 'ag' : SEC_NOAGRO.has(s) ? 'na' : null;
// Refrigerante → sistema
const rfN = s => { const p = plain(s); if (/FREON/.test(p)) return 'Freón'; if (/GLICOL|GRICOL/.test(p)) return 'Amoniaco-glicol'; if (/NH3|AMONIACO/.test(p)) return 'Amoniaco'; if (/CO2/.test(p)) return 'CO₂';
  if (/VENTA DIRECTA/.test(p)) return 'Venta directa'; if (/VENTA E INSTAL/.test(p)) return 'Venta e instalación'; if (/INFRAESTRUCTURA/.test(p)) return 'Infraestructura'; if (/ARQUITECTURA|INGENIERIA/.test(p)) return 'Servicio de ingeniería'; if (/OTROS/.test(p)) return 'Otros'; return ''; };
const SISTEMAS = ['Freón', 'Amoniaco', 'Amoniaco-glicol', 'CO₂'];

/* ---------- vendedores / comerciales ---------- */
const people = {};   // clave (nombre + primer apellido, sin tildes) → variantes
const persKey = s => plain(s).split(' ').slice(0, 2).join(' ');
const ALIAS1 = {};   // nombre de pila → clave, para registros con solo el nombre («Hugo»)
function person(s) {
  const t = txt(s); if (!t || t === 'undefined') return '';
  let k = persKey(t); if (!k.includes(' ') && ALIAS1[k]) k = ALIAS1[k];
  (people[k] = people[k] || {})[t] = (people[k][t] || 0) + 1; return k;
}
// nombre visible: variante con tildes si existe, en formato «Nombre Apellido» (siglas cortas en mayúsculas: «Oficina FP»)
const personName = k => { if (!k) return ''; const v = Object.keys(people[k] || { [k]: 1 }); const best = v.sort((a, b) => (/[^\x00-\x7F]/.test(b) - /[^\x00-\x7F]/.test(a)) || b.split(' ').length - a.split(' ').length)[0];
  return best.split(' ').slice(0, 2).map(w => w.length <= 2 && w === w.toUpperCase() ? w : w[0].toUpperCase() + w.slice(1).toLowerCase()).join(' '); };

/* =========================================================================
   1 · HISTÓRICO
   ========================================================================= */
const HR = readSheet(SRC.hist, SRC.histSheet), HH = HR[0].map(txt);
const ci = n => { const i = HH.findIndex(h => plain(h) === plain(n)); if (i < 0) throw new Error('Columna no encontrada: ' + n); return i; };
const C = { y: ci('Año'), f: ci('Fecha'), mes: ci('Mes'), cli: ci('Cliente'), desc: ci('Descripción'), zona: ci('ZONA'), dep: ci('DEPARTAMENTO'), sec: ci('Sector'), rf: ci('Refrigerante'), imp: ci('Importe total'), tipo: ci('TIPO DE PROYECTO'), cod: ci('CODIGO PROYECTO'), vend: ci('Vendedor'), mgp: ci('Margen Comercial'), mg: ci('MARGEN COMERCIAL2'), desc2: ci('Descripción2') };
const rows = HR.slice(1).filter(r => r[C.y] && r[C.imp] != null).map(r => {
  const desc2 = txt(r[C.desc2]), codRaw = txt(r[C.cod]);
  return {
    y: +r[C.y], f: r[C.f] ? xlDate(r[C.f]) : null, mes: mesIx(r[C.mes]), raw: txt(r[C.cli]), k: cliKey(r[C.cli]), zona: plain(r[C.zona]), dep: depN(r[C.dep]),
    sec: plain(r[C.sec]), rf: rfN(r[C.rf]), v: +r[C.imp] || 0, tipo: plain(r[C.tipo]) === 'UNDEFINED' ? '' : plain(r[C.tipo]),
    // en años antiguos el código de proyecto viene en «Descripción2»
    cod: /^(PR|VS|AD)/.test(codRaw) ? codRaw : /^PR[YD] \d{4}/.test(desc2) ? desc2 : '',
    d: /^PR[YD] \d{4}/.test(desc2) ? txt(r[C.desc]).replace(/^-\s*/, '') : desc2 || txt(r[C.desc]).replace(/^-\s*/, ''),
    vend: person(r[C.vend]), mg: +r[C.mg] || 0
  };
});
// los comerciales con nombre completo habilitan alias por nombre de pila (pipeline: «Hugo», «Jhon»…)
Object.keys(people).forEach(k => { const f = k.split(' ')[0]; if (k.includes(' ')) ALIAS1[f] = ALIAS1[f] === undefined ? k : ALIAS1[f] === k ? k : null; });
// el pipeline se lee aquí para registrar todas las variantes de nombre de los comerciales antes de usarlas
const PR = readSheet(SRC.pipe, SRC.pipeSheet), PH = PR[0].map(txt);
const pc = n => { const i = PH.findIndex(h => plain(h).startsWith(plain(n))); if (i < 0) throw new Error('Columna de pipeline no encontrada: ' + n); return i; };
const Q = { n: pc('CLIENTE'), d: pc('REQUERIMIENTO'), v: pc('VENTA'), st: pc('STATUS'), z: pc('ZONA'), pais: pc('PAIS'), rf: pc('REFRIGERANTE'), com: pc('COMERCIAL'), p: pc('% PROBABILIDAD'), mes: pc('MES ESTIMADO'), dur: pc('DURACION'), y: pc('AÑO') };
const PROWS = PR.slice(1).filter(r => txt(r[Q.n])).map(r => ({ r, com: person(r[Q.com]) }));
const fmax = new Date(Math.max(...rows.filter(r => r.f).map(r => +r.f)));

/* mismo cliente con distinta razón social en el tiempo (confirmado por Comercial): se consolida en una sola historia.
   El nombre vigente es su última razón social; en los listados de años anteriores conserva el nombre de ese entonces. */
const GRUPOS = [
  ['GLORIA S A', 'LECHE GLORIA SA - GLORIA SA'],
  ['AGRO-EMPAQUES SAFCO SAC', 'AGRICOLA SAFCO PERU SA'],
  ['AGRICOLA HUARMEY SA', 'AGRICOLA HUARMEY SAC'],
  ['VIRU SA', 'VIRU FROZEN SA'],
  ['CONSORCIO CARSOL - JRM SAC', 'ESTANTERIAS METALICAS JRM SAC']
];
const GRUPO = {}, AGRUPADOS = new Set();
GRUPOS.forEach(g => {
  const last = k => Math.max(...rows.filter(r => r.k === k).map(r => r.f ? +r.f : r.y * 1e9));
  const canon = [...g].sort((a, b) => last(b) - last(a))[0];
  g.forEach(k => { GRUPO[k] = canon; }); AGRUPADOS.add(canon);
});
rows.forEach(r => { if (GRUPO[r.k]) r.k = GRUPO[r.k]; });

// nombre visible por cliente: variante más frecuente (consolidados: razón social de su compra más reciente)
const cliNames = {}; rows.forEach(r => { const m = cliNames[r.k] = cliNames[r.k] || {}; m[r.raw] = (m[r.raw] || 0) + r.v; });
const lastRaw = k => rows.filter(r => r.k === k).sort((a, b) => (+b.f || b.y * 1e9) - (+a.f || a.y * 1e9))[0].raw;
const cliName = k => AGRUPADOS.has(k) ? lastRaw(k) : Object.entries(cliNames[k]).sort((a, b) => b[1] - a[1])[0][0];
// nombre del cliente en un año dado (consolidados: el nombre que tenía ese año)
const cliNameY = (k, y) => { if (!AGRUPADOS.has(k)) return cliName(k); const m = {}; rows.filter(r => r.k === k && r.y === y).forEach(r => m[r.raw] = (m[r.raw] || 0) + r.v); return (Object.entries(m).sort((a, b) => b[1] - a[1])[0] || [cliName(k)])[0]; };

// tipo de negocio por cliente: sector conocido de mayor importe en toda su historia
const cliTipo = {}; rows.forEach(r => { const t = secTipo(r.sec); if (!t) return; const m = cliTipo[r.k] = cliTipo[r.k] || { ag: 0, na: 0 }; m[t] += r.v; });
// Regla: sector conocido → su tipo; «OTROS»/vacío → tipo histórico del cliente; sin historial → agro solo si la
// razón social es claramente agrícola; en otro caso no agro (mismo criterio de la versión aprobada).
const KW_AG = /AGRI|AGRO|FRUIT|FRUT|BERR|PACKING|EXPORT|FARM|VINED|PALTA|AVOCADO|BLUE|CAMPO|FUNDO|HUERTO|FLOR|CULTIV/;
const rowTipo = r => secTipo(r.sec) || (cliTipo[r.k] ? (cliTipo[r.k].ag >= cliTipo[r.k].na ? 'ag' : 'na') : KW_AG.test(r.k) ? 'ag' : 'na');
rows.forEach(r => r.t = rowTipo(r));
const sum = a => a.reduce((x, y) => x + y, 0);
const R = y => rows.filter(r => r.y === y);

/* ---------- ventas, mensual, margen ---------- */
const ventas = {}, mensual = {}, margen = {}, margenUsd = {}, margenCob = {};
YRS.forEach(y => {
  const ry = R(y), v = sum(ry.map(r => r.v)), wm = ry.filter(r => r.mg), vm = sum(wm.map(r => r.v)), mg = sum(wm.map(r => r.mg));
  ventas[y] = MM(v); margen[y] = r2(mg / vm * 100); margenUsd[y] = MM(mg); margenCob[y] = r2(vm / v * 100);
  const n = y === CUR ? fmax.getUTCMonth() + 1 : 12; mensual[y] = Array.from({ length: n }, (_, i) => MM(sum(ry.filter(r => r.mes === i).map(r => r.v))));
});

/* ---------- zonas y departamentos ---------- */
const ZN = ['NORTE', 'CENTRO', 'SUR'], zonas = {}, dep = {}, depZ = {};
ZN.forEach(z => { zonas[z] = { v: {}, m: {}, mu: {}, cli: {}, deps: {} }; depZ[z] = {}; });
YRS.forEach(y => {
  dep[y] = {}; R(y).forEach(r => { dep[y][r.dep] = (dep[y][r.dep] || 0) + r.v; });
  Object.keys(dep[y]).forEach(d => dep[y][d] = MM(dep[y][d]));
  ZN.forEach(z => { const rz = R(y).filter(r => r.zona === z), wm = rz.filter(r => r.mg);
    zonas[z].v[y] = MM(sum(rz.map(r => r.v))); zonas[z].mu[y] = MM(sum(wm.map(r => r.mg))); zonas[z].m[y] = wm.length ? r2(sum(wm.map(r => r.mg)) / sum(wm.map(r => r.v)) * 100) : 0;
    zonas[z].cli[y] = new Set(rz.map(r => r.k)).size; zonas[z].deps[y] = new Set(rz.map(r => r.dep)).size; });
});
R(CUR).forEach(r => { if (depZ[r.zona]) depZ[r.zona][r.dep] = (depZ[r.zona][r.dep] || 0) + r.v; });
ZN.forEach(z => Object.keys(depZ[z]).forEach(d => depZ[z][d] = MM(depZ[z][d])));

/* ---------- comparativo territorial 2025 vs. 2026 · periodos comparables (vista 03) ----------
   Ambos años desde el 1 de enero hasta el mismo día y mes del corte del histórico (p. ej. 1 ene – 24 nov).
   Registros sin fecha: se incluyen solo si su mes es anterior al mes de corte (criterio conservador). */
const cutM = fmax.getUTCMonth(), cutD = fmax.getUTCDate();
const enPeriodo = (r, y) => r.f ? +r.f < Date.UTC(y, cutM, cutD + 1) : r.mes >= 0 && r.mes < cutM;
const comp = { desde: 'ene', hasta: `${cutD} ${['ene', 'feb', 'mar', 'abr', 'may', 'jun', 'jul', 'ago', 'set', 'oct', 'nov', 'dic'][cutM]}`, anios: [CUR - 1, CUR], total: {}, zonas: {}, sinFecha: {} };
[CUR - 1, CUR].forEach(y => {
  const ry = R(y).filter(r => enPeriodo(r, y));
  comp.total[y] = MM(sum(ry.filter(r => ZN.includes(r.zona)).map(r => r.v)));
  comp.sinFecha[y] = MM(sum(R(y).filter(r => !r.f && enPeriodo(r, y)).map(r => r.v)));
  ZN.forEach(z => {
    const rz = ry.filter(r => r.zona === z), o = comp.zonas[z] = comp.zonas[z] || { v: {}, cli: {}, mes: {} };
    o.v[y] = MM(sum(rz.map(r => r.v))); o.cli[y] = new Set(rz.map(r => r.k)).size;
    o.mes[y] = Array.from({ length: cutM + 1 }, (_, i) => MM(sum(rz.filter(r => r.mes === i).map(r => r.v))));
  });
});

/* ---------- ventas 2026 por ejecutivo, zona y mes (vista 04 · cumplimiento de metas) ----------
   Registro a registro (mes de la venta), según el campo «Vendedor» del histórico. Sin vendedor → «Sin asignar». */
const vendMes = {}, zonaMes = {};
R(CUR).forEach(r => {
  if (r.mes < 0) return;
  const n = personName(r.vend) || 'Sin asignar', z = ZN.includes(r.zona) ? r.zona : 'OTRA', o = vendMes[n] = vendMes[n] || {};
  (o[z] = o[z] || Array(cutM + 1).fill(0))[r.mes] += r.v;
});
Object.values(vendMes).forEach(o => Object.keys(o).forEach(z => o[z] = o[z].map(MM)));
ZN.forEach(z => zonaMes[z] = Array.from({ length: cutM + 1 }, (_, i) => MM(sum(R(CUR).filter(r => r.zona === z && r.mes === i).map(r => r.v)))));

/* ---------- proyectos 2026 (agrupados por código PR) ---------- */
const dom = (list, f, w = r => r.v) => { const m = {}; list.forEach(r => { const k = f(r); if (k) m[k] = (m[k] || 0) + w(r); }); return (Object.entries(m).sort((a, b) => b[1] - a[1])[0] || [''])[0]; };
const projMap = {};
R(CUR).forEach((r, i) => { const id = r.cod && r.cod !== 'SIN PRY' ? r.cod + '|' + r.k : 'sn' + i; (projMap[id] = projMap[id] || []).push(r); });
const proyectos = Object.values(projMap).map(g => {
  const v = sum(g.map(r => r.v)), wm = g.filter(r => r.mg);
  return { c: g[0].cod && g[0].cod !== 'SIN PRY' ? g[0].cod : '', k: g[0].k, z: g[0].zona, dep: dom(g, r => r.dep), d: dom(g, r => r.d) || '', v: MM(v), m: wm.length ? r2(sum(wm.map(r => r.mg)) / sum(wm.map(r => r.v)) * 100) : null,
    rf: dom(g, r => r.rf), sec: dom(g, r => r.sec), t: dom(g, r => r.t), vend: personName(dom(g, r => r.vend)), mes: Math.min(...g.map(r => r.mes)) + 1, f: (fs => fs.length ? new Date(Math.min(...fs)).toISOString().slice(0, 10) : null)(g.filter(r => r.f).map(r => +r.f)), tipo: g[0].tipo };
}).sort((a, b) => b.v - a.v);

/* ---------- clientes (historia completa desde 2014) ---------- */
const allY = [...new Set(rows.map(r => r.y))].sort();
const clientes = {}; rows.forEach(r => { const c = clientes[r.k] = clientes[r.k] || { k: r.k, y: {} }; c.y[r.y] = (c.y[r.y] || 0) + r.v; });
const CLI = Object.values(clientes).map(c => {
  const cr = rows.filter(r => r.k === c.k), yrs = Object.keys(c.y).map(Number).sort();
  const r26 = cr.filter(r => r.y === CUR), p26 = proyectos.filter(p => p.k === c.k);
  Object.keys(c.y).forEach(y => c.y[y] = MM(c.y[y]));
  return { k: c.k, n: cliName(c.k), ag: dom(cr, r => r.t) === 'na' ? 0 : dom(cr, r => r.t) === 'sc' ? null : 1, y: c.y, desde: yrs[0],
    sec: dom(cr, r => secTipo(r.sec) ? r.sec : ''), d: p26[0] ? p26[0].d : null, ...(r26.length ? { z26: dom(r26, r => r.zona) } : {}) };
}).sort((a, b) => (b.y[CUR] || 0) - (a.y[CUR] || 0) || b.desde - a.desde);

/* ---------- Top 10 por zona 2026 ---------- */
const top = {};
ZN.forEach(z => {
  const rz = R(CUR).filter(r => r.zona === z), byC = {};
  rz.forEach(r => (byC[r.k] = byC[r.k] || []).push(r));
  top[z] = Object.entries(byC).map(([k, g]) => {
    const v = sum(g.map(r => r.v)), wm = g.filter(r => r.mg), locs = {};
    g.forEach(r => locs[r.dep] = (locs[r.dep] || 0) + r.v);
    return { k, vz: MM(v), m: wm.length ? r2(sum(wm.map(r => r.mg)) / sum(wm.map(r => r.v)) * 100) : null, mu: MM(sum(wm.map(r => r.mg))),
      sec: dom(g, r => r.sec), rf: dom(g, r => r.rf), vend: personName(dom(g, r => r.vend)), nProy: new Set(g.map(r => r.cod || Math.random())).size,
      loc: Object.entries(locs).sort((a, b) => b[1] - a[1]).map(([d, vv]) => ({ dep: d, v: MM(vv) })) };
  }).sort((a, b) => b.vz - a.vz).slice(0, 10);
});

/* ---------- agro vs. no agro ---------- */
const agro = {};
YRS.forEach(y => {
  const ry = R(y), na = {};
  ry.filter(r => r.t === 'na').forEach(r => na[r.k] = (na[r.k] || 0) + r.v);
  agro[y] = { agro: MM(sum(ry.filter(r => r.t === 'ag').map(r => r.v))), noAgro: MM(sum(ry.filter(r => r.t === 'na').map(r => r.v))), sc: MM(sum(ry.filter(r => r.t === 'sc').map(r => r.v))),
    nAg: new Set(ry.filter(r => r.t === 'ag').map(r => r.k)).size, nNa: Object.keys(na).length,
    naCli: Object.entries(na).sort((a, b) => b[1] - a[1]).map(([k, v]) => [cliNameY(k, y), MM(v)]) };
});

/* ---------- Freón vs. otros sistemas de refrigeración ---------- */
const tec = {};
YRS.forEach(y => {
  const ry = R(y), s = f => MM(sum(ry.filter(f).map(r => r.v))), det = {};
  SISTEMAS.forEach(k => det[k] = s(r => r.rf === k));
  const ex = {}; ry.filter(r => !SISTEMAS.includes(r.rf)).forEach(r => { const k = r.rf || 'Sin dato'; ex[k] = (ex[k] || 0) + r.v; }); Object.keys(ex).forEach(k => ex[k] = MM(ex[k]));
  tec[y] = { freon: det['Freón'], otros: r5(det['Amoniaco'] + det['Amoniaco-glicol'] + det['CO₂']), det, excl: ex };
});


/* ---------- venta con frío vs. sin frío ----------
   Sin frío = venta de OO.CC y EE.MM de los proyectos desagregados en la pestaña «OO.CC Y EEMM» (solo la venta de esas partidas)
            + venta de servicios (tipo VS / VSI) + campamento PRY 2026-0000055 (proyecto completo). Con frío = resto de la venta. */
const CAMP = ['PRY 2026-0000055'];
const OC = readSheet(SRC.hist, 'OO.CC Y EEMM'), OH = OC[0].map(txt), oc = n => OH.findIndex(h => plain(h) === plain(n));
const O = { cod: oc('CODIGO PROYECTO'), f: oc('Fecha'), cli: oc('Cliente'), oo: oc('VENTA DE OO.CC'), ee: oc('VENTA DE EE.MM') };
const ocRows = OC.slice(1).filter(r => txt(r[O.cod])).map(r => { const cod = txt(r[O.cod]), h = rows.find(x => x.cod === cod);
  return { cod, y: h ? h.y : xlDate(r[O.f]).getUTCFullYear(), cli: txt(r[O.cli]), oo: +r[O.oo] || 0, ee: +r[O.ee] || 0 }; });
const frio = {};
YRS.forEach(y => {
  const ry = R(y), oy = ocRows.filter(o => o.y === y);
  const oo = sum(oy.map(o => o.oo)), ee = sum(oy.map(o => o.ee)), serv = sum(ry.filter(r => r.tipo === 'VS' || r.tipo === 'VSI').map(r => r.v)), camp = sum(ry.filter(r => CAMP.includes(r.cod)).map(r => r.v));
  const sin = oo + ee + serv + camp;
  frio[y] = { con: MM(sum(ry.map(r => r.v)) - sin), sin: MM(sin), oocc: MM(oo), eemm: MM(ee), serv: MM(serv), camp: MM(camp),
    proy: oy.map(o => [o.cod, o.cli, MM(o.oo), MM(o.ee)]) };
});
/* =========================================================================
   2 · PIPELINE + cruce con el histórico
   ========================================================================= */
const num = v => typeof v === 'number' ? v : v == null ? null : +String(v).replace(/[^\d.]/g, '') || 0;
const ZP = { NORTE: 'NORTE', CENTRO: 'CENTRO', SUR: 'SUR', EXTERIOR: 'EXTERIOR' };
const proyPorCod = proyectos.filter(p => p.c);
// coincidencia de nombre: comparte una palabra significativa o sus letras aparecen en orden en la razón social («PROLAN» → «PROcesadora LarAN»)
const STOP = new Set(['SAC', 'SA', 'SRL', 'SAA', 'EIRL', 'PERU', 'DEL', 'LOS', 'LAS', 'SOCIEDAD', 'AGRICOLA', 'EMPRESA', 'GRUPO', 'PLANTA', 'ICA', 'NORTE', 'SUR']);
const toks = s => cliKey(s).split(/[^A-Z0-9]+/).filter(w => w.length >= 3 && !STOP.has(w));
const subseq = (a, b) => { let i = 0; for (const ch of b) if (ch === a[i]) i++; return i === a.length; };
const sameCli = (pn, hk) => { const pt = toks(pn), ht = toks(hk); return pt.some(w => ht.some(h => h.startsWith(w) || w.startsWith(h))) || subseq(cliKey(pn).replace(/[^A-Z]/g, '').split(' ')[0], hk.replace(/[^A-Z]/g, '')); };
// estados: el consolidado usa «Análisis de cliente» para «En análisis del cliente»
const stN = s => plain(s) === 'ANALISIS DE CLIENTE' ? 'En análisis del cliente' : txt(s);
// probabilidad: el consolidado la trae en fracción (0.4) → se guarda en % (40)
const pipeline = PROWS.map(({ r, com }) => {
  const m = num(r[Q.v]), pr0 = num(r[Q.p]), o = { n: txt(r[Q.n]), d: txt(r[Q.d]), m: m == null ? null : MM(m), st: stN(r[Q.st]), z: ZP[plain(r[Q.z])] || '', pais: txt(r[Q.pais]) === 'undefined' ? '' : txt(r[Q.pais]),
    rf: rfN(r[Q.rf]), com: personName(com), p: pr0 != null && pr0 <= 1 ? r2(pr0 * 100) : pr0, mes: num(r[Q.mes]), y: num(r[Q.y]), dur: num(r[Q.dur]) };
  if (m) { const hit = proyPorCod.find(p => Math.abs(p.v * 1e6 - m) / m <= .002 && sameCli(o.n, p.k)); if (hit) { o.pr = hit.c; o.prCli = cliName(hit.k); } }
  return o;
});
const VIG = ['Prospecto', 'En proceso de cotización', 'En análisis del cliente', 'Negociación', 'Postpuesto'];

/* ---------- win rate 2026 ---------- */
// Ganado: solo el histórico (DATA_PRODUCT.xlsx). Importe = venta adjudicada 2026 completa; cantidad = todos sus códigos
// 2026 (PRY, adicionales PRD y servicios VSR). Las oportunidades «Vendido» del pipeline no suman hasta figurar en el histórico.
// Perdidos: oportunidades «Perdido» del pipeline sin PR en el histórico. «Cancelado» no se considera perdido.
const gan = proyectos;
const per = pipeline.filter(o => plain(o.st) === 'PERDIDO' && !o.pr);
const winRate = { ganados: gan.length, perdidos: per.length, importeGanado: ventas[CUR], importePerdido: r5(sum(per.map(o => o.m || 0))),
  cruzados: pipeline.filter(o => o.pr).length, cancelados: pipeline.filter(o => plain(o.st) === 'CANCELADO').length };

/* =========================================================================
   3 · SALIDA
   ========================================================================= */
const MESC = ['ene', 'feb', 'mar', 'abr', 'may', 'jun', 'jul', 'ago', 'set', 'oct', 'nov', 'dic'];
const BASE = {
  fuente: { historico: SRC.hist, pipeline: SRC.pipe, corte: fmax.toISOString().slice(0, 10), corteMes: fmax.getUTCMonth() + 1,
    corteLbl: `ene–${MESC[fmax.getUTCMonth()]} ${CUR}`, corteDia: `${fmax.getUTCDate()} ${MESC[fmax.getUTCMonth()]} ${CUR}`, generado: new Date().toISOString().slice(0, 10) },
  ventas, mensual, margen, margenUsd, margenCob, zonas, dep, depZ, comp, vendMes, zonaMes, top, proyectos, clientes: CLI, agro, tec, frio, pipeline, vigentes: VIG, winRate,
  equipo: Object.keys(people).filter(k => k.includes(' ')).map(personName).sort()
};
const out = `/* =========================================================================
   BASE — generado por tools/build-data.js (no editar a mano)
   Fuentes: ${SRC.hist} (${SRC.histSheet}) · ${SRC.pipe} (${SRC.pipeSheet})
   Corte del histórico: ${BASE.fuente.corte} · generado: ${BASE.fuente.generado}
   ========================================================================= */
const BASE = ${JSON.stringify(BASE)};
`;
fs.writeFileSync(path.join(ROOT, 'data', 'base.js'), out);
console.log(`data/base.js · ${(out.length / 1024).toFixed(1)} KB · ${rows.length} registros · ${CLI.length} clientes · ${proyectos.length} proyectos ${CUR} · ${pipeline.length} oportunidades`);

if (VERBOSE) {
  console.log('corte', BASE.fuente);
  console.log('ventas', ventas, '\nmargen', margen, '\ncobertura margen', margenCob);
  YRS.forEach(y => console.log('agro', y, JSON.stringify({ ...agro[y], naCli: agro[y].naCli.slice(0, 5) })));
  YRS.forEach(y => console.log('tec', y, JSON.stringify(tec[y])));
  YRS.forEach(y => console.log('frio', y, JSON.stringify(frio[y])));
  YRS.forEach(y => console.log('sin clasificar', y, rows.filter(r => r.y === y && r.t === 'sc').map(r => `${r.k} ${(r.v / 1e3).toFixed(0)}k [${r.sec}]`).join(' | ')));
  console.log('comparativo', JSON.stringify(comp));
  console.log('ventas por ejecutivo', JSON.stringify(vendMes));
  console.log('winRate', winRate);
  console.log('cruces', pipeline.filter(o => o.pr).map(o => `${o.n} (${o.st}) ⇄ ${o.pr} ${o.prCli}`));
  console.log('vigentes', pipeline.filter(o => VIG.includes(o.st) && !o.pr).length, 'importe', r2(sum(pipeline.filter(o => VIG.includes(o.st) && !o.pr).map(o => o.m || 0))));
  console.log('vigentes por año/mes', JSON.stringify(pipeline.filter(o => VIG.includes(o.st) && !o.pr).map(o => `${o.y}-${o.mes}`).sort()));
  console.log('estados no reconocidos', [...new Set(pipeline.map(o => o.st))].filter(s => !VIG.includes(s) && !['Perdido', 'Vendido', 'Cancelado'].includes(s)));
  console.log('comerciales', JSON.stringify(people));
  console.log('pipeline com', [...new Set(pipeline.map(o => o.com))]);
  ZN.forEach(z => console.log('top', z, top[z].map(t => `${cliName(t.k)} ${t.vz} [${t.vend}]`).join(' | ')));
  console.log('ganados', gan.length, 'PRY con tipo PR; PRY totales 2026', proyectos.filter(p => /^PRY/.test(p.c)).length, ' tipos', JSON.stringify(proyectos.reduce((m, p) => (m[p.tipo + ':' + p.c.slice(0, 3)] = (m[p.tipo + ':' + p.c.slice(0, 3)] || 0) + 1, m), {})));
}
