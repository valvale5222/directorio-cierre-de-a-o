/* =========================================================================
   VISTA · Portada · Resultados 2026 · Perspectiva 2027
   Jerarquía: el logo del equipo Comercial encabeza la portada; Friopacking y
   Grupo Friopacking firman el pie de forma discreta.
   ========================================================================= */
DC.mount(`
<section data-view="portada" class="slide s-cover dk" data-dark data-act="0" data-title="Directorio Comercial 2026">
  <div class="ph"></div><div class="sh"></div>
  <div class="cv">
    <div class="lgs a" style="--i:0"><img class="lg-c" src="${DATA.logosInstitucionales.equipo}" alt="Equipo Comercial"></div>
    <div class="kick a" style="--i:1"><i></i>Directorio Comercial · Noviembre 2026</div>
    <h1 class="a" style="--i:2">Resultados 2026<i class="sep"> ·</i><span class="y">Perspectiva 2027</span></h1>
  </div>
  <div class="acts3">
    <button class="a3 a" style="--i:4;--c:#5EEAD4" data-go="1"><div><div class="t">Resultados y perspectiva</div><div class="d">Nuestro cierre anual y las oportunidades del 2027.</div></div></button>
    <button class="a3 a" style="--i:5;--c:#7DD3FC" data-go="6"><div><div class="t">Evolución del negocio</div><div class="d">Diversificación y nuevas capacidades.</div></div></button>
    <button class="a3 a" style="--i:6;--c:#A5B4FC" data-go="10"><div><div class="t">Gestión comercial</div><div class="d">Desempeño territorial y desarrollo de clientes.</div></div></button>
    <button class="a3 a" style="--i:7;--c:#C4B5FD" data-go="14"><div><div class="t">Consolidación comercial</div><div class="d">Fortalecimiento del área y preparación para el 2027.</div></div></button>
  </div>
  <div class="cvfoot a" style="--i:8"><img class="fe" src="${DATA.logosInstitucionales.empresa}" alt="Friopacking"><span>Una empresa perteneciente a</span><img class="fg" src="${DATA.logosInstitucionales.grupo}" alt="Grupo Friopacking"></div>
</section>`);
