/* =========================================================================
   ARRANQUE · iconos, vista inicial (según #hash) y primera entrada
   La vista inicial se monta en silencio y entra UNA sola vez, cuando las fuentes
   están listas (o tras 800 ms como respaldo): evita el doble arranque de animaciones
   y las mediciones con tipografía provisional.
   ========================================================================= */
paintIcons();
go(Math.max(0, Math.min(slides.length - 1, (parseInt(location.hash.slice(1)) || 1) - 1)), true);
(() => {
  let done = false;
  const start = () => { if (done) return; done = true; $$('.seg').forEach(s => s._place && s._place()); requestAnimationFrame(() => { document.body.classList.add('ready'); enterView(cur); }); };
  (document.fonts ? document.fonts.ready : Promise.resolve()).then(start);
  setTimeout(start, 700);
})();
