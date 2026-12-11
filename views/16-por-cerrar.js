/* =========================================================================
   VISTA · Proyectos por cerrar · cierre proyectado diciembre 2026
   Indicadores, distribución territorial y fichas por cliente agrupadas por
   zona (DATA.porCerrar). Los datos comunes (país, etapa, sistema, probabilidad
   y cierre) se muestran una sola vez. Orden: venta · zonas · distribución territorial.
   No suma a la venta real (corte noviembre 2026).
   ========================================================================= */
DC.mount(`
<section data-view="porcerrar" class="slide spc mist" data-act="1" data-title="Proyectos por cerrar">
  <div class="headrow">
    <div>
      <div class="eyebrow a" style="--i:0"><b>00</b>Proyectos por cerrar</div>
      <p class="pcsub a" style="--i:1">Cierre proyectado · Diciembre 2026</p>
    </div>
  </div>
  <div class="body pcb">
    <div class="pck a" style="--i:2" id="pcK"></div>
    <div class="pcz a" style="--i:3" id="pcZ"></div>
    <div class="pcd a" style="--i:4" id="pcD"></div>
  </div>
</section>
`);

(() => {
  const D = DATA.porCerrar, C = D.comun, ZO = ['NORTE', 'CENTRO', 'SUR'];
  const mm = v => v / 1e6;
    const CL = D.clientes.map(c => ({ ...c, imp: sum(c.pr.map(p => p.imp)) }));
  const TOT = sum(CL.map(c => c.imp)), NP = sum(CL.map(c => c.pr.length));
  const ZN = ZO.map(z => { const l = CL.filter(c => c.z === z); return { z, l, imp: sum(l.map(c => c.imp)), np: sum(l.map(c => c.pr.length)) }; });
  const dur = c => { const ds = [...new Set(c.pr.map(p => p.dur))]; if (ds.length < 2) return ds[0]; const n = ds.map(d => parseInt(d)).sort((a, b) => a - b); return `${n[0]}–${n[n.length - 1]} meses`; };
  const img = c => c.fotos && c.fotos.length ? c.fotos[0] : c.img || (DATA.imgZona && DATA.imgZona[c.z] ? DATA.imgZona[c.z].src : `assets/img/zonas/${c.z.toLowerCase()}.svg`);
  const tag = c => `<span class="pcag ${c.agro ? 'ag' : 'na'}">${c.agro ? 'Agro' : 'No agro'}</span>`;

  /* ---------- indicadores y datos comunes ---------- */
  // venta actual (histórico, corte noviembre) + venta potencial de diciembre (destacada, no suma a la venta real)
  const VA = BASE.ventas[BASE.fuente.anio || 2026] || BASE.ventas[2026];
  $('#pcK').innerHTML = `<div class="pckk sm"><span class="label">Cierre estimado 2026</span><b>${M(VA + mm(TOT))}</b>
      <small class="pcdt"><span>${M(VA)} venta actual</span><span><i>+</i> <em>${M(mm(TOT))} potencial</em></span></small></div>`
    + [['Proyectos', NP], ['Clientes', CL.length], ['Probabilidad de éxito', `${C.prob}%`]].map(([l, v], i) => `<div class="pckk ${i === 2 ? 'p' : ''}"><span class="label">${l}</span><b>${v}</b></div>`).join('');

  /* ---------- distribución territorial ---------- */
  $('#pcD').innerHTML = `<div class="pcdh"><span class="label">Distribución territorial</span><b>${M(mm(TOT))}</b></div>
    <div class="pcbar">${ZN.map((z, i) => `<i style="--w:${z.imp / TOT * 100}%;--c:${ZC(z.z)};--d:${i * .18}s"></i>`).join('')}</div>
    <div class="pclg">${ZN.map(z => `<div style="--w:${z.imp / TOT * 100}%;--c:${ZC(z.z)}"><span><i></i>${ZL(z.z)}</span><b>${M(mm(z.imp))}</b><em>${P(z.imp / TOT * 100)} · ${z.np} ${z.np === 1 ? 'proyecto' : 'proyectos'}</em></div>`).join('')}</div>`;

  /* ---------- bloques territoriales con fichas de cliente ---------- */
  const card = c => `<div class="pcc" style="--c:${ZC(c.z)}">
      <div class="pcph" style="background-image:url('${img(c)}')"><div class="pcsh"></div>${tag(c)}
        ${c.pr.length > 1 ? `<span class="pcnp">${c.pr.length} proyectos</span>` : ''}
        <div class="pcnm"><h3>${c.n}</h3>${c.sub ? `<small>${c.sub}</small>` : ''}</div></div>
      <div class="pcin">
        <p>${c.req}</p>
        <div class="pcam"><strong>${M(mm(c.imp))}</strong>
          <div class="pcsd">${c.pr.length > 1 ? c.pr.map(p => `<span><em>${p.sede}</em>${M(mm(p.imp))} · ${p.dur}</span>`).join('') : `<span><em>Plazo</em>${dur(c)}</span>`}</div></div>
        <div class="pcft">${avatar(fotoDe(c.vend), 44)}<span>${c.vend}</span></div>
      </div></div>`;
  $('#pcZ').innerHTML = ZN.map(z => `<div class="pczn ${z.z.toLowerCase()}" style="--c:${ZC(z.z)};--n:${z.l.length}">
      <div class="pczh"><span><i></i>Zona ${ZL(z.z)}</span><b>${M(mm(z.imp))}</b></div>
      <div class="pczl">${z.l.map(card).join('')}</div></div>`).join('');

  DC.enter['porcerrar'] = () => { const s = $('.spc'); s.classList.remove('go'); void s.offsetWidth; later(() => s.classList.add('go'), 350); };
})();
