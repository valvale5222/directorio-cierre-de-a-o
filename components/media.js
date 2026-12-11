/* =========================================================================
   MEDIOS · espacios de evidencia, avatares y logos de cliente
   ========================================================================= */
const slot = (lbl, icn = 'image', sub = 'Espacio para evidencia', src = '') => src
  ? `<div class="slot img" style="background-image:url('${src}')"></div>`
  : `<div class="slot">${ic(icn)}<span>${lbl}</span><small>${sub}</small></div>`;
const avatar = (src, size = 56, c = '') => src
  ? `<img class="avt" src="${src}" style="width:${size}px;height:${size}px;${c ? `box-shadow:0 0 0 3px ${c}` : ''}" alt="">`
  : `<div class="avt ph" style="width:${size}px;height:${size}px">${ic('user')}</div>`;
const logoBox = (n, size = 64, c = '#0F172A') => DATA.logos[n]
  ? `<div class="logo" style="width:${size}px;height:${size}px;--c:${c}"><img src="${DATA.logos[n]}" alt=""></div>`
  : `<div class="logo" style="width:${size}px;height:${size}px;--c:${c};font-size:${Math.round(size * .34)}px" title="Logo por cargar">${initials(n)}</div>`;

