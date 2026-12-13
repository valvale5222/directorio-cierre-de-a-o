/* =========================================================================
   VISTA · Diversificación de la oferta comercial
   Dos fichas (Servicios de Arquitectura · Campamentos modulares). Al elegir
   una, se expande en la misma vista (sin modales) y la otra se comprime a una
   etiqueta vertical. Los importes de obra derivada NO se suman a la venta de
   servicios. Fuente: Servicios de Arquitectura 2026 y Obras civiles y
   estructuras metálicas 2026 (Directorio, nov 2026) · US$ sin IGV.
   ========================================================================= */
DC.mount(`
<section data-view="divers" class="slide sDv mist" data-act="2" data-title="Servicios de arquitectura">
  <div class="headrow">
    <div>
      <div class="eyebrow a" style="--i:0"><b>00</b>Servicios de arquitectura</div>
      <h2 class="h a" style="--i:1">De servicios especializados a <span class="dvgp">grandes proyectos</span>.</h2>
      <p class="dvsub a" style="--i:1">De servicios especializados a proyectos</p>
    </div>
  </div>
  <div class="body"><div class="dvrow a" style="--i:3" id="dvrow"></div></div>
</section>`);

(() => {
  const IMG = 'assets/img/diversificacion/';
  const DV = {
    arq: { venta: 178076, servicios: 8, clientes: 6, m2: 44571,
      tipos: [ { n:'Servicio de arquitectura', v:132061, c:'#13245A' },
               { n:'Anteproyecto',             v:43315,  c:'#1E9BD7' },
               { n:'Levantamiento as-built',   v:2700,   c:'#2EC4A6' } ],
      obrasDerivadas: 0 },
    clientes: [ // orden de la lista (mayor a menor)
      { k:'hij', n:'Inversiones La Luz', pry:['PRY 2026-0000058','PRY 2026-0000059'], tipo:'Ingeniería en 5 especialidades · Pisco, Ica', v:57857,
        desc:'Laboratorio de propagación con salas de crecimiento: arquitectura, estructuras, eléctricas, sanitarias y seguridad.',
        kpis:[['Laboratorio','11,884 m² de losa']],
        obra:{ v:3.14e6, d:'Nave metálica 3 × 30 m · 560 TN de acero · techo de panel PIR', x:'×54', foto:'san-juan-luz-render.jpg', sub:'Laboratorio · nave metálica con ingeniería integral · Pisco', acero:'11,884 m² de losa · 560 TN de acero' },
        imgs:['san-juan-luz-render.jpg',['san-juan-luz-seguridad.png','contain'],['san-juan-luz-estructuras.png','contain'],'hijuelas-render-salas.jpg','hijuelas-render-laboratorio.jpg','hijuelas-render-pasillo.jpg',['hijuelas-planta.jpg','contain'],['hijuelas-cortes.jpg','contain']] },
      { k:'vit', n:'Vitafoods', tipo:'Servicio de arquitectura · Mórrope, Lambayeque', v:43470,
        desc:'Planta de congelado multipropósito para arándano, mango y palta. Servicio de $ 35.0k + adicional de $ 8.5k.',
        kpis:[['Diseñados','9,250 m²'],['Capacidad anual','15,000 t']],
        imgs:['vitafoods-vista-aerea.jpg','vitafoods-vista-3d.jpg','vitafoods-interior.jpg',['vitafoods-camaras.jpg','contain'],['vitafoods-plano.jpg','contain'],['vitafoods-elevacion.jpg','contain']] },
      { k:'agro', n:'Agroberries', pry:['PRY 2026-0000030'], tipo:'Anteproyecto · Virú, La Libertad', v:38315,
        desc:'Packing de arándano: master plan por etapas, cámaras y túneles de prefrío.',
        kpis:[['Planta','16,208 m²'],['Pallets en cámaras','730']],
        obra:{ v:4.17e6, d:'Nave de estructura metálica · 717 TN de acero · 13,500 m² de losa', x:'×109', foto:'agroberries-obra-1.jpg', sub:'Nave de estructura metálica · Virú', acero:'13,500 m² de losa · 717 TN de acero' },
        imgs:['agroberries-render-3d.jpg','agroberries-render-aereo.jpg','agroberries-obra-1.jpg','agroberries-obra-2.jpg',['agroberries-isometria.jpg','contain'],'agroberries-tuneles.jpg'] },
      { k:'pro', n:'Prolan', tipo:'Servicio de arquitectura · Procesadora Laran', v:18734,
        desc:'Planta de proceso de arándano: dos salas de proceso, túneles de prefrío, cámaras de producto terminado y despacho, con estructura metálica de tijerales.',
        kpis:[['Pallets en túneles','7 × 20'],['Pallets en cámaras PT','3 × 567']],
        imgs:[['prolan-isometria.png','contain'],['prolan-planta.jpg','contain'],['prolan-salas.jpg','contain'],['prolan-tuneles.jpg','contain'],['prolan-tijeral.jpg','contain'],['prolan-techo.jpg','contain']] },
      { k:'pam', n:'Pampa Baja', tipo:'Ampliación de packing + as-built', v:14700,
        desc:'Master plan de la ampliación: recepción, proceso, túneles de prefrío y cámaras de producto terminado. Servicio de $ 12.0k + as-built de $ 2.7k.',
        kpis:[['Ampliación','3,956 m²'],['Túneles de prefrío','12']],
        imgs:[['pampabaja-master-plan.jpg','contain'],['pampabaja-tuneles.jpg','contain'],['pampabaja-camaras.jpg','contain'],['pampabaja-oficinas.jpg','contain'],['pampabaja-producto-terminado.jpg','contain']] },
      { k:'dan', n:'Danper', tipo:'Anteproyecto · Planta Dominus, Tambo Grande', v:5000,
        desc:'Planta de congelado de mango: sala de proceso, pasillo, despacho y dos cámaras de congelado.',
        kpis:[['Planta','3,274 m²'],['Pallets a −25 °C','2 × 582']],
        imgs:[['danper-planta.jpg','contain'],['danper-ampliacion.jpg','contain'],['danper-cortes.jpg','contain']] }
    ],
    camp: { cliente:'Blueberries Perú', proyecto:'Campamento Mission', codigo:'PRY 2026-0000055', lugar:'Olmos, Lambayeque', v:195844, habitaciones:8,
      kpis:[['Habitaciones','8 · baño propio'],['Módulos','6.00 × 2.44 m'],['Plazo','3.5 a 4 meses']],
      desc:'Ocho habitaciones con baño propio en módulos contenedor desmontables, sobre dados de concreto y con techo a dos aguas.',
      specs:[['Estructura','Acero S350GD / S280GD'],['Muros','Panel lana de roca 50 mm'],['Techo','Tijerales de tubo · 2 aguas'],['Garantía','2 años']],
      imgs:['mission-campamento.jpg',['mission-planta.jpg','contain'],['mission-corte.jpg','contain']] }
  };

  /* ---------- formato: servicios en miles (1 decimal) · obras en millones (2 decimales) ---------- */
  const NB = ' ';
  const K1 = v => `$${NB}${(v / 1e3).toFixed(1)}k`;
  const MM = v => `$${NB}${(v / 1e6).toFixed(2)}${NB}MM`;
  const NUM = v => Math.round(v).toLocaleString('en-US');
  const pic = x => Array.isArray(x) ? { f: x[0], ct: x[1] === 'contain' } : { f: x, ct: false };
  const ph = (x, cls = '', attr = '') => { const p = pic(x); return `<div class="dvph ${p.ct ? 'ct' : ''} ${cls}" ${attr} style="background-image:url('${IMG}${p.f}')"></div>`; };

  /* importes del sistema (BASE): proyectos grandes derivados de cada servicio y campamento PRY 2026-0000055 */
  const PR = (typeof BASE !== 'undefined' && BASE.proyectos) || [];
  DV.clientes.forEach(c => { if (!c.pry) return; const v = PR.filter(p => c.pry.includes(p.c)).reduce((t, p) => t + p.v, 0); if (v) c.obra.v = Math.round(v * 1e6); });
  const pCamp = PR.find(p => p.c === DV.camp.codigo); if (pCamp) DV.camp.v = Math.round(pCamp.v * 1e6);
  // total derivado y multiplicador (obra / servicio) a partir de los importes vigentes
  DV.arq.obrasDerivadas = DV.clientes.filter(c => c.obra).reduce((s, c) => s + c.obra.v, 0);
  DV.clientes.forEach(c => { if (c.obra) c.obra.x = '×' + Math.round(c.obra.v / c.v); });

  const A = DV.arq, C = DV.clientes, CP = DV.camp, vmax = Math.max(...C.map(c => c.v));
  const HL = ['hij', 'agro'];

  /* ---------- geometría del embudo servicio → obra (área 540 px) ---------- */
  const AH = 640, ROW0 = 52, RH = 92, NODE_X = 446, RW = 200, RX = NODE_X + 7;
  // alturas de las fotos de obra proporcionales al importe (446 px entre ambas, mínimo legible de 180 px)
  const vH = C.find(c => c.k === 'hij').obra.v, vA = C.find(c => c.k === 'agro').obra.v;
  const PH_TOP = 96, PH_GAP = 16, PH_T = AH - 96 - 16, hH = Math.max(250, Math.round(PH_T * vH / (vH + vA))), PH_H = { hij: hH, agro: PH_T - hH };
  const rowY = k => ROW0 + RH * C.findIndex(c => c.k === k) + RH / 2;
  const photoBox = { hij: [PH_TOP, PH_TOP + PH_H.hij] };
  photoBox.agro = [photoBox.hij[1] + PH_GAP, photoBox.hij[1] + PH_GAP + PH_H.agro];
  const ribbon = k => {
    const y = rowY(k), [t, b] = photoBox[k], m = RW / 2;
    return { area: `M0,${y - 4} C${m},${y - 4} ${m},${t} ${RW},${t} L${RW},${b} C${m},${b} ${m},${y + 4} 0,${y + 4} Z`,
      line: `M0,${y} C${m},${y} ${m},${(t + b) / 2} ${RW},${(t + b) / 2}`,
      by: (y + (t + b) / 2) / 2 };
  };
  const OB = C.filter(c => c.obra);

  const funnel = `<div class="dvf">
      <span class="label dvfl">Venta por cliente</span>
      ${C.map((c, i) => `<button class="dvr ${HL.includes(c.k) ? 'hl' : ''}" data-cl="${c.k}" style="top:${ROW0 + RH * i}px;--k:${i};--w:${(c.v / vmax * 100).toFixed(2)}%">
          <b>${c.n}</b><span class="dvbar"><i></i></span><em>${K1(c.v)}</em></button>`).join('')}
      ${OB.map(c => `<span class="dvnode" style="left:${NODE_X}px;top:${rowY(c.k)}px"></span>`).join('')}
      <div class="dvrib" style="left:${RX}px"><svg width="${RW}" height="${AH}" viewBox="0 0 ${RW} ${AH}">
        <defs><linearGradient id="dvGr" gradientUnits="userSpaceOnUse" x1="0" y1="0" x2="${RW}" y2="0">
          <stop offset="0" stop-color="#2EC4A6"/><stop offset=".5" stop-color="#1E9BD7"/><stop offset="1" stop-color="#13245A"/></linearGradient></defs>
        ${OB.map(c => { const r = ribbon(c.k); return `<path class="dvra" d="${r.area}" fill="url(#dvGr)"/><path class="dvrl" d="${r.line}"/>`; }).join('')}
      </svg></div>
      ${OB.map(c => `<span class="dvbdg" style="left:${RX + RW / 2}px;top:${ribbon(c.k).by}px">${c.obra.x}</span>`).join('')}
      <div class="dvo" style="left:${RX + RW}px">
        <div class="dvoh"><div class="dvoh0"><small>${OB.length} servicios de Arquitectura</small><b>${K1(OB.reduce((t, c) => t + c.v, 0))}</b></div>
          <i class="dvoha"></i><div class="dvoh1"><small>en obras derivadas</small><strong>${MM(A.obrasDerivadas)}</strong></div></div>
        ${OB.map(c => `<button class="dvop" data-cl="${c.k}" style="top:${photoBox[c.k][0]}px;height:${PH_H[c.k]}px;background-image:url('${IMG}${c.obra.foto}')">
            <div><b>${c.n}</b><small>${c.obra.sub}</small><strong>${MM(c.obra.v)}</strong><em>${c.obra.acero}</em></div></button>`).join('')}
      </div>
    </div>`;

  const card1 = `<div class="dvc c1" data-c="1">
      <div class="dvg">
        <div class="dvtop">
          <div><span class="dvst az">01 · Servicios de Arquitectura</span>
            <div class="dvkp"><strong>${K1(A.venta)}</strong><span><b>${A.servicios}</b> servicios</span><span><b>${A.clientes}</b> clientes</span><span class="tl"><b>${NUM(A.m2)} m²</b> diseñados</span></div></div>
        </div>
        ${funnel}
      </div>
      <div class="dvcol"><span class="dvst az">01 · Arquitectura</span><strong>${K1(A.venta)}</strong></div>
      <div class="dvx"></div>
    </div>`;

  const card2 = `<div class="dvc c2" data-c="2">
      <div class="dvg">
        ${ph(CP.imgs[0], 'dvg2')}
        <span class="dvst tl fl">02 · Edificación modular</span>
        <div class="dvcb"><small>${CP.proyecto} · ${CP.lugar.split(',')[0]}</small><b>${CP.cliente}</b>
          <strong>${K1(CP.v)}</strong><em>${CP.habitaciones} habitaciones modulares con baño propio</em></div>
      </div>
      <div class="dvcol"><span class="dvst tl">02 · Edificación modular</span><strong>${K1(CP.v)}</strong></div>
      <div class="dvx"></div>
    </div>`;

  $('#dvrow').innerHTML = card1 + card2;

  /* ---------- fichas expandidas ---------- */
  let sel = null, cli = 'hij', img = 0;
  const gallery = imgs => `<div class="dvxg ${imgs.length > 1 ? '' : 'one'}">
      ${ph(imgs[img] || imgs[0], 'dvmain')}
      ${imgs.length > 1 ? `<div class="dvth">${imgs.map((x, i) => ph(x, i === img ? 'on' : '', `data-im="${i}"`)).join('')}</div>` : ''}
    </div>`;
  const kv = list => `<div class="dvxk">${list.map(([k, v]) => `<div><span>${k}</span><b>${v}</b></div>`).join('')}</div>`;
  const back = `<button class="back" data-x>${ic('shrink')}Vista general</button>`;

  function detail1() {
    const c = C.find(x => x.k === cli);
    return `${gallery(c.imgs)}
      <div class="dvxd">
        <div class="dvxh"><div class="dvxtop"><span class="dvst az">01 · Servicios de Arquitectura</span>${back}</div>
          <h3>${c.n}</h3><small>${c.tipo}</small></div>
        <div class="dvsel">${C.map(x => `<button class="${x.k === cli ? 'on' : ''}" data-cl="${x.k}"><b>${x.n}</b><em>${K1(x.v)}</em></button>`).join('')}</div>
        <div class="dvxs"><strong>${K1(c.v)}</strong>${kv(c.kpis)}</div>
        <p class="dvxp">${c.desc}</p>
        ${c.obra ? `<div class="dvob"><div><span>Obra derivada</span><strong>${MM(c.obra.v)}</strong></div><p>${c.obra.d}</p><em>${c.obra.x}</em></div>`
                 : `<div class="dvnob">Sin obra derivada registrada en 2026.</div>`}
      </div>`;
  }
  function detail2() {
    return `${gallery(CP.imgs)}
      <div class="dvxd">
        <div class="dvxh"><div class="dvxtop"><span class="dvst tl">02 · Edificación modular</span>${back}</div>
          <h3>${CP.cliente}</h3><small>${CP.proyecto} · ${CP.lugar}</small></div>
        <div class="dvxs"><strong>${K1(CP.v)}</strong>${kv(CP.kpis)}</div>
        <p class="dvxp">${CP.desc}</p>
        <div class="dvsp">${CP.specs.map(([k, v]) => `<div><span>${k}</span><b>${v}</b></div>`).join('')}</div>
      </div>`;
  }

  const row = $('#dvrow');
  function render() {
    row.classList.toggle('o1', sel === 1);
    row.classList.toggle('o2', sel === 2);
    $$('.dvc', row).forEach(el => {
      const n = +el.dataset.c, on = sel === n, x = $('.dvx', el);
      el.classList.toggle('on', on);
      if (on) { x.innerHTML = n === 1 ? detail1() : detail2(); x.classList.remove('in'); void x.offsetWidth; x.classList.add('in'); }
      else if (x.innerHTML) later(() => { if (sel !== n) x.innerHTML = ''; }, 500);
    });
  }
  // cambio de cliente o de imagen dentro de la ficha abierta: sin repetir la entrada
  const refresh = () => { const el = $(`.dvc.c${sel} .dvx`, row); if (el) el.innerHTML = sel === 1 ? detail1() : detail2(); };
  const replay = () => { const f = $('.dvf', row); f.classList.remove('go'); void f.offsetWidth; f.classList.add('go'); };

  row.onclick = e => {
    const card = e.target.closest('.dvc'); if (!card) return;
    const n = +card.dataset.c;
    if (e.target.closest('[data-x]')) { sel = null; img = 0; render(); return replay(); }
    const im = e.target.closest('[data-im]'); if (im && sel === n) { img = +im.dataset.im; return refresh(); }
    const cl = e.target.closest('[data-cl]');
    if (cl) { const was = sel; cli = cl.dataset.cl; img = 0; sel = 1; return was === 1 ? refresh() : render(); }
    if (sel !== n) { if (n === 1) cli = 'hij'; sel = n; img = 0; render(); }
  };
  // Esc vuelve a la vista general (solo con esta vista activa)
  addEventListener('keydown', e => { if (e.key === 'Escape' && sel != null && $('.sDv').classList.contains('active')) { sel = null; img = 0; render(); replay(); } });
  DC.enter['divers'] = () => { sel = null; cli = 'hij'; img = 0; render(); replay(); };
})();
