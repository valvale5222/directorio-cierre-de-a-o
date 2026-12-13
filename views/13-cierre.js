/* =========================================================================
   VISTA · Cierre
   Galería fotográfica a pantalla completa (fotografías «Cierre», assets/img/cierre/)
   en carrusel infinito de derecha a izquierda, lento y constante. Cada foto se
   muestra a la altura completa con su proporción natural (sin recortes de rostros).
   Encima, fijos: sombreado translúcido con el azul de la portada (#060D22) y, al
   centro, «Equipo Comercial» con el logo de Friopacking en blanco.
   Secuencia de entrada: fotografías → sombreado progresivo → texto → logo.
   ========================================================================= */
DC.mount(`
<section data-view="cierre" class="slide scr" data-dark data-title="Cierre">
  <div class="crtk" id="crTk"></div>
  <div class="crsh"></div>
  <div class="crc">
    <span class="crt">Equipo Comercial</span>
    <img class="crl" src="${DATA.logosInstitucionales.empresa}" alt="Friopacking">
  </div>
</section>
`);

(() => {
  /* collage 3 × 3 en desplazamiento continuo: columnas de 3 fotografías (640 × 360 c/u) que avanzan de derecha a izquierda.
     Se completa la última columna repitiendo desde el inicio; dos series idénticas garantizan un bucle sin saltos. */
  const FOT = DATA.galeriaCierre || [], COLW = 640, VEL = 24;   // ancho de columna (3 columnas visibles) · velocidad px/s
  const ncol = Math.ceil(FOT.length / 3), celdas = Array.from({ length: ncol * 3 }, (_, k) => FOT[k % FOT.length]);
  // fotografías verticales (*-v): completas y centradas sobre un fondo difuminado de la misma imagen (sin recortes)
  // fotografías verticales (*-v): mismo tamaño que las demás, encuadradas sobre las personas (rostros y cuerpo visibles)
  const cel = s => `<img src="${s}" alt="" loading="eager" decoding="async"${/-v\.[a-z]+$/i.test(s) ? ' style="object-position:50% 74%"' : ''}>`;
  const col = c => `<div class="crcol">${celdas.slice(c * 3, c * 3 + 3).map(cel).join('')}</div>`;
  const serie = Array.from({ length: ncol }, (_, c) => col(c)).join('');
  const tk = $('#crTk'), w = ncol * COLW;
  tk.innerHTML = serie + serie;
  tk.style.setProperty('--w', w + 'px'); tk.style.setProperty('--d', (w / VEL) + 's'); tk.classList.add('run');
  DC.enter['cierre'] = () => { const s = $('.scr'); s.classList.remove('go'); void s.offsetWidth; s.classList.add('go'); };
})();
