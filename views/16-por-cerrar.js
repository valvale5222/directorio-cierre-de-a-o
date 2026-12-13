/* =========================================================================
   VISTA · Proyectos por cerrar · diciembre 2026
   Dos bloques visibles a la vez:
   · Cierres confirmados (pendientes de registro en el sistema): DATA.porCerrar.confirmados,
     con datos de DATA.ventasPorConfirmar / DATA.proximosCierres / DATA.objetivos.
   · Proyectos en negociación (80 %): DATA.porCerrar.clientes.
   Franja inferior: totales de ambos bloques y potencial de diciembre (sin ponderar).
   No suma a la venta adjudicada al corte de noviembre.
   ========================================================================= */
DC.mount(`
<section data-view="porcerrar" class="slide spc mist" data-act="1" data-title="Proyectos por cerrar">
  <div class="headrow">
    <div>
      <div class="eyebrow a" style="--i:0"><b>00</b>Proyectos por cerrar</div>
    </div>
  </div>
  <div class="body pcb">
    <div class="pcg">
      <div class="pcbk ok a" style="--i:1">
        <div class="pcbh"><div><h3>Cierres confirmados</h3><span>Pendientes de registro en sistema</span></div><b id="pcTa"></b></div>
        <div class="pcl2" id="pcA"></div>
      </div>
      <div class="pcbk ng a" style="--i:2">
        <div class="pcbh"><div><h3>Proyectos en negociación</h3><span>Probabilidad de cierre del 80%</span></div><b id="pcTb"></b></div>
        <div class="pcl5" id="pcB"></div>
      </div>
    </div>
    <div class="pck a" style="--i:3" id="pcK"></div>
  </div>
</section>
`);

(() => {
  const D = DATA.porCerrar, C = D.comun, mm = v => v / 1e6;
  const ZX = { EXTERIOR: { lbl: 'Exterior', c: '#64748B' } };
  const zc = z => ZX[z] ? ZX[z].c : ZC(z), zl = z => ZX[z] ? ZX[z].lbl : 'Zona ' + ZL(z);
  const fotoZ = z => DATA.imgZona && DATA.imgZona[z] ? DATA.imgZona[z].src : 'assets/img/cover.jpg';

  /* ---------- cierres confirmados (registros existentes, sin duplicar) ---------- */
  const OBJ = Object.values(DATA.objetivos || {}).flatMap(o => o.vendidos || []);
  const OK = (D.confirmados || []).map(n => {
    const a = (DATA.ventasPorConfirmar || []).find(x => x.n === n) || {}, b = (DATA.proximosCierres || []).find(x => x.n === n) || {};
    const k = n.split(' ')[0].toLowerCase(), o = OBJ.find(x => x.cli && x.cli.toLowerCase().startsWith(k));
    const z = a.z || b.z;
    return { n, z, vend: a.vend || b.vend, imp: a.importe || b.v || 0,
      req: o ? o.req : (a.rf || b.rf ? `Sistema de frío · ${a.rf || b.rf}` : ''),
      img: (a.fotos && a.fotos[0]) || (b.fotos && b.fotos[0]) || fotoZ(z) };
  });

  /* ---------- en negociación ---------- */
  const NG = D.clientes.map(c => ({ ...c, imp: mm(sum(c.pr.map(p => p.imp))), img: c.fotos && c.fotos.length ? c.fotos[0] : c.img || fotoZ(c.z) })).sort((a, b) => b.imp - a.imp);
  const TA = sum(OK.map(c => c.imp)), TB = sum(NG.map(c => c.imp));

  $('#pcTa').textContent = M(TA);
  $('#pcTb').textContent = M(TB);
  $('#pcA').innerHTML = OK.map(c => `<div class="pcc pcf" style="--c:${zc(c.z)}">
      <div class="pcph" style="background-image:url('${c.img}')"><div class="pcsh"></div>
        <span class="pcok"><i></i>Cierre confirmado</span></div>
      <div class="pcin">
        <h3>${c.n}</h3><p>${c.req}</p>
        <div class="pcmeta"><span class="pcz"><i></i>${zl(c.z)}</span><span class="pcvd">${avatar(fotoDe(c.vend), 40)}${c.vend}</span></div>
        <strong>${M(c.imp)}</strong>
      </div></div>`).join('');

  $('#pcB').innerHTML = NG.map((c, i) => `<div class="pcc pcn ${i < 2 ? 'pcmx' : ''}" style="--c:${zc(c.z)}">
      <div class="pcph" style="background-image:url('${c.img}')"><div class="pcsh"></div>
        <span class="pcpr" style="--pc:${PC(C.prob)}">${C.prob}%</span>
        <div class="pcnm"><h3>${c.n}</h3></div></div>
      <div class="pcin">
        <p>${c.req}</p>
        <div class="pcrow"><span class="pcz"><i></i>${c.pais && c.z === 'EXTERIOR' ? c.pais : zl(c.z)}</span><strong>${M(c.imp)}</strong></div>
      </div></div>`).join('');

  /* ---------- franja de consolidación ---------- */
  // proyección de cierre 2026 = venta adjudicada a noviembre (ADJ) + cierres confirmados + en negociación (sin ponderar)
  $('#pcK').innerHTML = `<div class="pckk ok"><span class="label">Cierres confirmados</span><b>${M(TA)}</b></div>
    <div class="pckk ng"><span class="label">En negociación</span><b>${M(TB)}</b></div>
    <div class="pckk tt"><span class="label">Proyección de cierre 2026</span><b id="pcPr">${M(ADJ + TA + TB)}</b></div>`;

  DC.enter['porcerrar'] = () => { const s = $('.spc'); s.classList.remove('go'); void s.offsetWidth; later(() => s.classList.add('go'), 300); later(() => countUp($('#pcPr'), ADJ + TA + TB, v => M(v), 1100), 1250); };
})();
