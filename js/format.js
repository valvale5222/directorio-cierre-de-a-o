/* ============================ FORMATO NUMÉRICO GLOBAL ============================ */
const trimN = (v, d) => (+(+v).toFixed(d)).toLocaleString('en-US', { minimumFractionDigits: 0, maximumFractionDigits: d });
/** Importe en millones de dólares → "$ 4.5 MM" · "$ 245k" · "$ 3.4k" (espacios no separables: la cifra nunca se parte) */
const M = (v, o = {}) => {
  if (v == null || isNaN(v)) return '—';
  const sg = v < 0 ? '−' : (o.sign && v > 0 ? '+' : ''), a = Math.abs(v);
  if (a >= 1) return `${sg}$ ${trimN(a, 2)} MM`;
  if (a === 0) return '$ 0';
  const k = a * 1000; return `${sg}$ ${k >= 10 ? trimN(k, 0) : trimN(k, 1)}k`;
};
const P = (v, o = {}) => (o.sign && v > 0 ? '+' : v < 0 ? '−' : '') + Math.abs(+v).toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 }) + '%';
const PP = v => (v >= 0 ? '+' : '−') + Math.abs(v).toFixed(2) + ' pp';
const D2 = v => (+v).toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
const N = v => Math.round(v).toLocaleString('en-US');


