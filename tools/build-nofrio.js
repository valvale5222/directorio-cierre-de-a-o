#!/usr/bin/env node
/* =========================================================================
   GENERADOR · consolidado No Frío → data/no-frio.js (constante NOFRIO)
   node tools/build-nofrio.js
   Fuente: No_Frio_Actualizado_Anual_y_2026.xlsx (último consolidado validado) · hojas «Anual» y «Detalle 2026».
   Categorías: OO.CC. · EE.MM. · VSR · campamentos y otros proyectos sin frío. El solapamiento
   (OO.CC. del campamento, ya incluida en el Objetivo 3) se descuenta para no duplicar.
   Los totales del Excel son fórmulas sin valor guardado: se calculan aquí.
   importes en US$ (sin convertir). Lector xlsx copiado de tools/build-data.js.
   ========================================================================= */
const fs = require('fs'), path = require('path'), zlib = require('zlib');
const ROOT = path.resolve(__dirname, '..'), SRC = 'No_Frio_Actualizado_Anual_y_2026.xlsx';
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
// entidades numéricas (p. ej. &#241; → ñ) después de &amp;: el consolidado las trae doblemente codificadas
const dec = s => s.replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&quot;/g, '"').replace(/&apos;/g, "'").replace(/&amp;/g, '&').replace(/&#(\d+);/g, (_, n) => String.fromCodePoint(+n)).replace(/_x000D_/g, '');
const colIx = r => { let n = 0; for (const ch of r.replace(/\d+/g, '')) n = n * 26 + ch.charCodeAt(0) - 64; return n - 1; };
function readSheet(file, sheetName) {
  const z = unzip(path.join(ROOT, file));
  const ss = [...(z['xl/sharedStrings.xml'] || '').matchAll(/<si>([\s\S]*?)<\/si>/g)].map(m => dec([...m[1].matchAll(/<t[^>]*>([\s\S]*?)<\/t>/g)].map(t => t[1]).join('')));
  const rid = new RegExp(`<sheet [^>]*name="${sheetName}"[^>]*r:id="(\\w+)"`).exec(z['xl/workbook.xml'])[1];
  const rel = [...z['xl/_rels/workbook.xml.rels'].matchAll(/<Relationship [^>]*>/g)].map(m => m[0]).find(t => t.includes(`Id="${rid}"`));
  const target = /Target="([^"]+)"/.exec(rel)[1].replace(/^\/?xl\//, '');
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

const txt = s => String(s == null ? '' : s).replace(/\s+/g, ' ').trim();
const r2 = v => Math.round((+v || 0) * 100) / 100;
const xlDate = n => new Date(Date.UTC(1899, 11, 30) + n * 864e5).toISOString().slice(0, 10);

/* ---------- consolidado validado ----------
   Anual: OO.CC · EE.MM · Otros proyectos No Frío (campamentos y otros) · VSR / servicios · Solapamiento.
   No Frío = OO.CC + EE.MM + otros + VSR − solapamiento · Frío = venta total − No Frío.
   «camp» guarda los otros proyectos sin frío netos del solapamiento: los cuatro componentes suman el No Frío. */
const AN = readSheet(SRC, 'Anual'), AH = AN[0].map(txt), ac = n => AH.findIndex(h => h.startsWith(n));
const cA = r => ({ oocc: r2(r[ac('OO.CC')]), eemm: r2(r[ac('EE.MM')]), otros: r2(r[ac('Otros proyectos')]), serv: r2(r[ac('VSR')]), solap: r2(r[ac('Solapamiento')]) });
const anual = AN.slice(1).filter(r => typeof r[0] === 'number').map(r => { const c = cA(r);
  return { y: r[0], total: r2(r[ac('Venta total')]), oocc: c.oocc, eemm: c.eemm, camp: r2(c.otros - c.solap), serv: c.serv, nf: 0, frio: 0, alcance: txt(r[ac('Alcance')]) }; });
const notas = AN.slice(1).filter(r => typeof r[0] === 'string' && r.filter(v => v != null).length === 1).map(r => txt(r[0]));

const DT = readSheet(SRC, 'Detalle 2026'), DH = DT[0].map(txt), dc = n => DH.findIndex(h => h.startsWith(n));
const det = DT.slice(1).filter(r => typeof r[dc('Fecha')] === 'number').map(r => ({ f: xlDate(r[dc('Fecha')]), c: txt(r[dc('Código')]), cli: txt(r[dc('Cliente')]),
  p: txt(r[dc('Proyecto')]), vend: txt(r[dc('Vendedor')]), oocc: r2(r[dc('OO.CC')]), eemm: r2(r[dc('EE.MM')]),
  camp: r2((+r[dc('Otros proyectos')] || 0) - (+r[dc('Solapamiento')] || 0)), serv: r2(r[dc('VSR')]),
  crit: txt(r[dc('Criterio')]), fuente: txt(r[dc('Fuente')]) }));
const s = k => r2(det.reduce((t, d) => t + d[k], 0)), a26 = anual.find(a => a.y === 2026);
Object.assign(a26, { oocc: s('oocc'), eemm: s('eemm'), camp: s('camp'), serv: s('serv') });
anual.forEach(a => { a.nf = r2(a.oocc + a.eemm + a.camp + a.serv); a.frio = r2(a.total - a.nf); });

/* ---------- Objetivo 3 (fuente oficial 2026 de OO.CC y EE.MM) ----------
   Friopacking_Objetivos.xlsx · pestaña «Objetivo 3». Sus partidas reemplazan las de 2026;
   cada fila se cruza con su código del consolidado (cliente + importe). Si el consolidado había
   clasificado esa misma venta como servicio o campamento, ese saldo se descuenta: el total No Frío no se duplica. */
const OBJ_SRC = 'Friopacking_Objetivos.xlsx', O3 = readSheet(OBJ_SRC, 'Objetivo 3');
const plain = s => txt(s).normalize('NFD').replace(/[̀-ͯ]/g, '').toUpperCase();
const o3tot = O3.find(r => plain(r[0]) === 'TOTAL'), o3oc = O3.find(r => /^OBRAS CIVILES/.test(plain(r[0])) && typeof r[1] === 'number'), o3em = O3.find(r => /^ESTRUCTURAS/.test(plain(r[0])) && typeof r[1] === 'number');
const hdr = O3.findIndex(r => plain(r[0]) === 'CLIENTE'), OH = O3[hdr].map(plain), oh = n => OH.indexOf(plain(n));
const o3rows = O3.slice(hdr + 1).filter(r => txt(r[0]) && typeof r[oh('Importe ($)')] === 'number').map(r => ({ cli: txt(r[0]), req: txt(r[oh('Requerimiento')]), imp: r2(r[oh('Importe ($)')]),
  oocc: r2(r[oh('No Frío OOCC ($)')]), eemm: r2(r[oh('No Frío EEMM ($)')]), mg: Math.round((+r[oh('Margen')] || 0) * 1e4) / 100 }));
// código de cada fila del Objetivo 3: mismo cliente y mismas partidas en el consolidado
const key = s => plain(s).replace(/^(LECHE|INVERSIONES|PROCESADORA|CORPORACION)\s+/, '').split(/\s+/)[0];
const used = new Set(), eq = (a, b) => Math.abs(a - b) < .01;
o3rows.forEach(o => {
  const d = det.find(d => !used.has(d) && key(d.cli) === key(o.cli) && eq(d.oocc, o.oocc) && eq(d.eemm, o.eemm));
  if (!d) throw new Error(`Objetivo 3 sin código en el consolidado: ${o.cli} · ${o.req}`);
  used.add(d); o.c = d.c;
});
det.filter(d => !used.has(d) && (d.oocc || d.eemm)).forEach(d => console.warn('  ! OO.CC / EE.MM fuera del Objetivo 3:', d.c, d.cli));
const obj3 = { meta: o3tot[2], oocc: r2(o3oc[1]), eemm: r2(o3em[1]), total: r2(o3tot[1]), rows: o3rows };
if (!eq(obj3.oocc, a26.oocc) || !eq(obj3.eemm, a26.eemm) || !eq(obj3.oocc + obj3.eemm, obj3.total)) throw new Error('El consolidado 2026 no cuadra con el Objetivo 3');

const out = `/* =========================================================================
   NOFRIO — generado por tools/build-nofrio.js (no editar a mano)
   Fuentes: ${SRC} (histórico, servicios y campamentos) · ${OBJ_SRC} «Objetivo 3» (OO.CC y EE.MM 2026, oficial)
   importes en US$ · generado: ${new Date().toISOString().slice(0, 10)}
   ========================================================================= */
const NOFRIO = ${JSON.stringify({ anual, det2026: det, obj3, notas })};
`;
fs.writeFileSync(path.join(ROOT, 'data/no-frio.js'), out);
console.log('no-frio.js', anual.length, 'años ·', det.length, 'registros 2026');
console.log('Objetivo 3:', o3rows.map(o => `${o.c} ${o.cli.slice(0, 26)} ${o.oocc}/${o.eemm}`).join('\n  '));
console.log('2026 →', JSON.stringify(a26), '· cumplimiento', (obj3.total / obj3.meta * 100).toFixed(2) + '%');
