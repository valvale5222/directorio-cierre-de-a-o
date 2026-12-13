/* =========================================================================
   VISTA · Agenda de desarrollo comercial 2027
   Dos bloques diferenciados:
     · Fortalecimiento interno (workshops WS01–WS03): escalera vertical, fondo
       navy y acento violeta, con la fotografía de cada workshop como panel de
       fondo. Al expandir: fotografía grande + fecha, expositor y moderadora a la
       izquierda; nombre, propósito y participantes a la derecha.
     · Presencia en el mercado (ferias): ruta horizontal de cinco paradas
       (tres arriba, dos abajo) con logo, nombre, ciudad y fecha. Al expandir:
       fotografía + objetivo a la izquierda; logo, nombre y datos a la derecha.
   Al seleccionar un elemento, su bloque se expande al 70 % y el otro se repliega
   al 30 % como lista compacta, sin modales. Cada capa (vista general, lista
   compacta y ficha) tiene el ancho fijo de su estado final: el bloque solo la
   recorta mientras cambia de tamaño, así el contenido no se reacomoda ni salta.
   La información vive en DATA.agenda2027; lo vacío se muestra «Por completar».
   ========================================================================= */
DC.mount(`
<section data-view="agenda" class="slide sag" data-act="4" data-title="Nuestra agenda comercial 2027">
  <div class="headrow">
    <div>
      <div class="eyebrow a" style="--i:0"><b>00</b>Nuestra agenda comercial 2027</div>
      <h2 class="h a" style="--i:1">Dos frentes para 2027: <em>fortalecer el equipo y ganar presencia en el mercado</em>.</h2>
    </div>
    <div class="right a" style="--i:2"><button class="back" id="agBack" data-ic="grid">Vista general</button></div>
  </div>
  <div class="body a" style="--i:3"><div class="agw" id="agw"></div></div>
</section>
`);

(() => {
  const AG = DATA.agenda2027, pend = '<span class="pendv">Por completar</span>', DUR = 4200;
  const B = [
    // fortalecimiento interno: sin subtítulo ni avatares del equipo en el encabezado (más espacio para los workshops)
    { k:'in', n:'Fortalecimiento interno', sub:'', i:'cap', c:'#A78BFA', kind:'Workshop', items: AG.talleres.filter(t => !t.oculto) },
    { k:'mk', n:'Presencia en el mercado', sub:'Ferias y eventos del sector', i:'megaphone', c:'#2EC4A6', kind:'Feria', items: AG.ferias,
      f: t => [['Ciudad', t.ciudad], ['Lugar', t.lugar], ['Fecha', t.fecha]] }
  ];
  const cities = [...new Set(AG.ferias.map(f => f.ciudad))];
  let sel = null, item = 0, gi = 0, timer = null;
  const ini = s => s.replace(/\(.*?\)/g, '').trim().split(/\s+/).map(w => w[0]).join('').slice(0, 2).toUpperCase();
  const logo = (t, cls = '') => t.logo ? `<span class="aglg ${cls}"><img src="${t.logo}" alt="${t.n}"></span>` : `<span class="aglg ph ${cls}" title="Logo por cargar">${ini(t.n)}</span>`;
  const chip = (icn, v, ph) => `<span class="agch ${v ? '' : 'nd'}">${ic(icn)}${v || ph}</span>`;
  const num = (t, j) => t.code ? t.code.replace(/^WS/, '') : String(j + 1).padStart(2, '0');
  // persona con su fotografía del equipo (si existe) o sus iniciales
  const pic = (n, s) => { const f = fotoDe(n.replace(/\s*\(.*\)$/, '')); return f ? `<img class="agav" src="${f}" alt="" style="width:${s}px;height:${s}px">` : `<span class="agav ph" style="width:${s}px;height:${s}px">${ini(n)}</span>`; };

  /* ---------- vista general de cada bloque ---------- */
  const ovIn = b => `<div class="agst">${b.items.map((t, j) => `<button class="agw1" data-j="${j}" style="--d:${j}">
      <span class="agn">${num(t, j)}</span>
      ${t.fotos[0] ? `<span class="agph" style="background-image:url('${t.fotos[0]}')"></span>` : ''}
      <div class="agt"><span class="agc">${t.code || b.kind}</span><b>${t.n}</b>${t.lema ? `<small>${t.lema}</small>` : ''}${chip('clock', t.fecha, 'Fecha por definir')}</div>
      <i class="aggo">${ic('arrow')}</i></button>`).join('')}</div>`;
  const ovMk = b => `<div class="agrt"><svg class="agpath" viewBox="0 0 1000 120" preserveAspectRatio="none"><path d="M0,60 L1000,60" fill="none" stroke="url(#agGr)" stroke-width="4" stroke-dasharray="10 10" stroke-linecap="round"/>
      <defs><linearGradient id="agGr" x1="0" x2="1"><stop offset="0" stop-color="#2EC4A6"/><stop offset="1" stop-color="#38BDF8"/></linearGradient></defs></svg>
      ${b.items.map((t, j) => `<button class="agf ${j % 2 ? 'dn' : 'up'}" data-j="${j}" style="--d:${j};--j:${j};--n:${b.items.length - 1}">
        <i class="agdot"></i>
        <div class="agfc ${anc(t)}"><div class="agfi">${t.logo ? `<img src="${t.logo}" alt="${t.n}">` : logo(t)}</div>
          <b>${t.n}</b><span class="agfm">${chip('pin', t.ciudad, '')}${chip('clock', t.fecha, 'Fecha por definir')}</span></div></button>`).join('')}</div>`;
  const anc = t => /\(ancla/i.test(t.n) ? 'anc' : '';   // ferias ancla: destello sutil y periódico en el borde
  const cpList = b => `<div class="agcp">${b.items.map((t, j) => `<button data-j="${j}" class="${b.k === 'mk' ? anc(t) : ''}">${b.k === 'mk' ? logo(t, 'sm') : `<span class="agn sm">${num(t, j)}</span>`}<span><b>${t.n}</b><small>${b.k === 'mk' ? `${t.ciudad} · ${t.fecha || 'Fecha por definir'}` : t.fecha || 'Fecha por definir'}</small></span></button>`).join('')}</div>`;

  $('#agw').innerHTML = B.map((b, bi) => `<div class="agb ${b.k}" data-b="${bi}" style="--c:${b.c}">
      <div class="agh"><span class="agi">${ic(b.i)}</span><div><span class="label">${b.k === 'in' ? 'Workshops' : 'Ferias'} · ${N(b.items.length)}</span><h3>${b.n}</h3>${b.sub ? `<p>${b.sub}${b.k === 'mk' ? ` · ${cities.join(' · ')}` : ''}</p>` : ''}</div></div>
      <div class="agly"><div class="agov">${b.k === 'in' ? ovIn(b) : ovMk(b)}</div>
      ${cpList(b)}
      <div class="agdx"></div></div>
    </div>`).join('');

  /* ---------- ficha expandida (70 %) ---------- */
  const gallery = (b, t) => { const ph = t.fotos || [];
    return `<div class="agg">${ph.length ? ph.map((s, k) => `<div class="ags ${k ? '' : 'on'}"><div class="agbl" style="background-image:url('${s}')"></div><img src="${s}" alt="" decoding="async"></div>`).join('')
        : `<div class="ags on">${slot(b.k === 'mk' ? 'Fotografías de la feria' : 'Fotografías del workshop', 'camera', 'Por completar')}</div>`}
      ${ph.length > 1 ? `<div class="agdots">${ph.map((_, k) => `<button data-k="${k}" class="${k ? '' : 'on'}"></button>`).join('')}</div>` : ''}</div>`; };
  const selector = b => `<div class="agsel">${b.items.map((x, j) => `<button class="${j === item ? 'on' : ''}" data-j="${j}">${b.k === 'mk' ? logo(x, 'sm') : `<span class="agn sm">${num(x, j)}</span>`}<small>${b.k === 'mk' ? x.ciudad : x.code || x.n}</small></button>`).join('')}</div>`;
  const head = (b, t) => `<div class="agk"><span>${b.k === 'in' ? t.code || b.kind : b.kind} · ${String(item + 1).padStart(2, '0')} / ${String(b.items.length).padStart(2, '0')}</span><button class="ib" data-x title="Vista general (Esc)">${ic('shrink')}</button></div>`;
  /* workshop: fotografía protagonista con fecha, expositor y moderadora debajo · a la derecha nombre, propósito y participantes */
  function wsInfo(b, t) {
    const role = (lbl, n) => `<div class="agrl">${n ? pic(n, 54) : '<span class="agav ph" style="width:54px;height:54px">—</span>'}<div><span>${lbl}</span><b>${n || pend}</b></div></div>`;
    return `<div class="agL">${gallery(b, t)}
        <div class="agfe ${t.fecha ? '' : 'nd'}">${ic('clock')}<div><span>Fecha</span><b>${t.fecha || 'Por definir'}</b></div></div>
        <div class="agrs ${t.moderadora === null ? 'one' : ''}">${role('Expositor', t.expositor)}${t.moderadora === null ? '' : role('Moderadora', t.moderadora)}</div></div>
      <div class="agi2">${head(b, t)}
        <div class="agwt"><h3>${t.n}</h3>${t.lema ? `<p>${t.lema}</p>` : ''}</div>
        <div class="agpp"><span class="agsl">Participantes</span><div class="agpl">
          ${(t.grupos || []).map(g => `<span class="agpg">${ic('users')}${g}</span>`).join('')}
          ${(t.personas || []).map(p => `<span class="agpn">${pic(p, 26)}${p}</span>`).join('')}
          ${!(t.grupos || []).length && !(t.personas || []).length ? pend : ''}</div></div>
        ${(t.temas || []).length ? `<div class="agtx"><span class="agsl">${t.temasLbl || 'Temas propuestos'}</span><ul>${t.temas.map(x => `<li>${x}</li>`).join('')}</ul></div>` : ''}
        ${selector(b)}</div>`;
  }
  /* feria: fotografía + objetivo a la izquierda · logo, nombre y datos a la derecha (sin selector inferior) */
  function mkInfo(b, t) {
    return `<div class="agL">${gallery(b, t)}
        <div class="agob"><span class="agsl">Objetivo</span><p>${t.objetivo || pend}</p></div></div>
      <div class="agi2">${head(b, t)}
        <div class="agmh">${logo(t, 'lg')}<h3>${t.n}</h3></div>
        <dl>${b.f(t).map(([k, v]) => `<div><dt>${k}</dt><dd>${v || pend}</dd></div>`).join('')}</dl></div>`;
  }
  const detail = bi => { const b = B[bi], t = b.items[item]; return b.k === 'in' ? wsInfo(b, t) : mkInfo(b, t); };

  function slideTo(k) {
    const box = $(`#agw .agb[data-b="${sel}"] .agg`); if (!box) return;
    const ss = $$('.ags', box); if (ss.length < 2) return;
    gi = (k + ss.length) % ss.length;
    ss.forEach((s, j) => s.classList.toggle('on', j === gi)); $$('.agdots button', box).forEach((b, j) => b.classList.toggle('on', j === gi));
  }
  const stop = () => { clearInterval(timer); timer = null; };
  const play = () => { stop(); if (sel != null && (B[sel].items[item].fotos || []).length > 1) timer = setInterval(() => slideTo(gi + 1), DUR); };
  // anim: entrada tras la expansión del bloque · sin anim: fundido rápido al cambiar de elemento
  const fill = (dx, bi, anim) => { dx.innerHTML = detail(bi); dx.classList.remove('in', 'q', 'sw'); void dx.offsetWidth; dx.classList.add('in'); if (!anim) dx.classList.add('q'); };

  function render() {
    const w = $('#agw'); w.classList.toggle('sel', sel != null);
    $('#agBack').style.visibility = sel != null ? 'visible' : 'hidden';
    $$('#agw .agb').forEach((el, bi) => {
      const on = sel === bi, dx = $('.agdx', el);
      el.classList.toggle('on', on); el.classList.toggle('cp', sel != null && !on);
      if (on) fill(dx, bi, true);
      else { dx.classList.remove('in', 'q', 'sw'); if (dx.innerHTML) later(() => { if (sel !== bi) dx.innerHTML = ''; }, 800); }
    });
    gi = 0; play();
  }
  // cambiar de elemento dentro del bloque abierto: solo se renueva la ficha (fundido breve), sin mover los bloques
  function open(bi, j) {
    if (sel === bi && item === j) return;
    if (sel === bi) { item = j; const dx = $(`#agw .agb[data-b="${bi}"] .agdx`); dx.classList.add('sw'); later(() => fill(dx, bi, false), 160); gi = 0; play(); return; }
    sel = bi; item = j; render();
  }
  $$('#agw .agb').forEach(el => el.onclick = e => {
    const bi = +el.dataset.b;
    if (B[bi].k === 'mk') return;   // ferias: solo vista (no se expanden)
    if (e.target.closest('[data-x]')) { sel = null; return render(); }
    const d = e.target.closest('.agdots button'); if (d) { slideTo(+d.dataset.k); return play(); }
    const j = e.target.closest('[data-j]'); if (j) return open(bi, +j.dataset.j);
    if (sel !== bi) open(bi, 0);
  });
  $('#agBack').onclick = () => { sel = null; render(); };
  addEventListener('keydown', e => { if (e.key === 'Escape' && sel != null && $('.sag').classList.contains('active')) { sel = null; render(); } });
  DC.enter['agenda'] = () => { sel = 0; item = 0; render(); };   // inicia con el WS01 desplegado
  DC.leave['agenda'] = () => stop();
})();
