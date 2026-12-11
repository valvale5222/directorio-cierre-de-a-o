/* =========================================================================
   TABLA · ranking compacto para modales (Top 10, listas de clientes)
   ========================================================================= */
/** Puntos de años con compra (2021–2026) */
const yrDots = yrs => `<span class="yrd">${[2021,2022,2023,2024,2025,2026].map(y => `<i class="${yrs.includes(y) ? 'on' : ''}">${String(y).slice(2)}</i>`).join('')}</span>`;

/**
 * Tabla numerada.
 * @param rows  filas de datos
 * @param cols  [{ h:'Encabezado', f:fila => html, r:alinear derecha, cls:clase }]
 * @param c     color de acento (barras)
 */
function table(rows, cols, c = '#2EC4A6') {
  return `<table class="mt" style="--c:${c}"><tr><th>#</th>${cols.map(x => `<th class="${x.r ? 'r' : ''}">${x.h}</th>`).join('')}</tr>${rows.map((r, i) => `<tr><td><span class="rk">${i + 1}</span></td>${cols.map(x => `<td class="${x.cls || ''} ${x.r ? 'r' : ''}">${x.f(r)}</td>`).join('')}</tr>`).join('')}</table>`;
}
