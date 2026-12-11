/* =========================================================================
   RUEDA DE NAVEGACIÓN 3D · selector horizontal con profundidad
   · Números de todas las vistas sobre un tambor horizontal: el activo queda
     centrado, más grande e iluminado; los laterales reducen escala y opacidad.
   · Scroll del mouse (horizontal o vertical) y arrastre con velocidad variable,
     inercia y ajuste suave al número más cercano.
   · Explorar NO activa vistas: solo se llama a onPick con la vista en la que la
     rueda se detiene (o la que se pulsa). La navegación externa (flechas,
     teclado, gestos, portada) sincroniza la rueda con set(n).
   · Un solo bucle requestAnimationFrame, activo solo mientras la rueda se mueve.
   ========================================================================= */
function navWheel(el, names, onPick) {
  const n = names.length, R = 168, STEP = .34;       // radio del tambor (px) y separación angular (rad)
  const PX = R * STEP;                               // px por vista cerca del centro (arrastre)
  el.innerHTML = `<div class="wl-name"><span></span></div><i class="wl-glow"></i>
    <div class="wl-track">${names.map((t, i) => `<button class="wl-i" data-i="${i}" aria-label="Vista ${i + 1} · ${t}">${String(i + 1).padStart(2, '0')}</button>`).join('')}</div>`;
  const items = [...el.querySelectorAll('.wl-i')], nameEl = el.querySelector('.wl-name span');
  const clampI = v => Math.max(0, Math.min(n - 1, v));
  let pos = 0, vel = 0, target = null, raf = 0, last = 0, drag = null, exploring = false, committed = 0, hover = null, tHide = 0, tPick = 0;

  function paint() {
    const ci = clampI(Math.round(pos));
    items.forEach((b, i) => {
      const a = (i - pos) * STEP, c = Math.cos(a);
      if (Math.abs(a) > 1.5) { if (b._v !== 0) { b.style.visibility = 'hidden'; b._v = 0; } return; }
      if (b._v !== 1) { b.style.visibility = ''; b._v = 1; }
      const s = .4 + .6 * Math.pow(Math.max(0, c), 1.8);
      b.style.transform = `translate3d(${(Math.sin(a) * R).toFixed(2)}px,0,0) rotateY(${a.toFixed(4)}rad) scale(${s.toFixed(4)})`;
      b.style.opacity = Math.pow(Math.max(0, (c - .1) / .9), 1.5).toFixed(3);
      b.style.zIndex = Math.round(c * 100);
      b.classList.toggle('on', i === ci);
    });
    if (hover == null) nameEl.textContent = names[ci];
  }
  function show() { el.classList.add('exp'); clearTimeout(tHide); }
  function hideLater(ms = 1100) { clearTimeout(tHide); tHide = setTimeout(() => { if (!drag && hover == null) el.classList.remove('exp'); }, ms); }

  /* la rueda se detuvo: si fue el usuario quien la movió, se activa solo esa vista */
  function settle(i) {
    if (exploring && i !== committed) { clearTimeout(tPick); tPick = setTimeout(() => { exploring = false; committed = i; onPick(i); }, 140); }
    else exploring = false;
    hideLater();
  }
  function loop(t) {
    const dt = last ? Math.min(3, (t - last) / 16.67) : 1; last = t;
    if (!drag) {
      if (target == null && Math.abs(vel) > .004) {
        pos += vel * dt; vel *= Math.pow(.9, dt);
        // límites con rebote elástico
        if (pos < 0 || pos > n - 1) { vel *= Math.pow(.55, dt); pos += (clampI(pos) - pos) * Math.min(1, .25 * dt); }
      } else {
        const tg = target != null ? target : clampI(Math.round(pos)), d = tg - pos;
        vel = 0; pos += d * Math.min(1, .17 * dt);
        if (Math.abs(d) < .0015) { pos = tg; target = null; paint(); raf = 0; last = 0; settle(tg); return; }
      }
    }
    paint(); raf = requestAnimationFrame(loop);
  }
  const kick = () => { if (!raf) { last = 0; raf = requestAnimationFrame(loop); } };

  /* scroll: velocidad proporcional a la intensidad del giro (una muesca ≈ una vista) */
  el.addEventListener('wheel', e => {
    e.preventDefault();
    const d = Math.abs(e.deltaX) > Math.abs(e.deltaY) ? e.deltaX : e.deltaY, u = e.deltaMode === 1 ? .033 : e.deltaMode === 2 ? .9 : .001;
    clearTimeout(tPick); exploring = true; target = null; show();
    vel = Math.max(-.7, Math.min(.7, vel + d * u)); kick();
  }, { passive: false });

  /* arrastre horizontal con inercia · clic directo sobre un número */
  el.addEventListener('pointerdown', e => {
    if (e.button !== 0) return;
    const sc = typeof SCALE === 'number' && SCALE > 0 ? SCALE : 1, b = e.target.closest('.wl-i');
    drag = { x0: e.clientX, p0: pos, lx: e.clientX, lt: performance.now(), v: 0, moved: false, sc, i: b ? +b.dataset.i : null };
    clearTimeout(tPick); target = null; vel = 0; show();
    el.setPointerCapture(e.pointerId); el.classList.add('drag'); kick();
  });
  el.addEventListener('pointermove', e => {
    if (!drag) return;
    const dx = (e.clientX - drag.x0) / drag.sc;
    if (Math.abs(dx) > 4) drag.moved = true;
    if (!drag.moved) return;
    let p = drag.p0 - dx / PX;
    if (p < 0) p = p * .35; else if (p > n - 1) p = n - 1 + (p - n + 1) * .35;   // resistencia en los extremos
    const now = performance.now(), dtf = Math.max(1, now - drag.lt) / 16.67;
    drag.v = drag.v * .6 + (-(e.clientX - drag.lx) / drag.sc / PX / dtf) * .4; drag.lx = e.clientX; drag.lt = now;
    exploring = true; pos = p;
  });
  const up = () => {
    if (!drag) return;
    const d = drag; drag = null; el.classList.remove('drag');
    if (!d.moved) { if (d.i != null) { exploring = true; target = d.i; } }   // clic: ir directo a esa vista
    else vel = Math.max(-.8, Math.min(.8, d.v));
    kick();
  };
  el.addEventListener('pointerup', up); el.addEventListener('pointercancel', up);

  /* nombre de cada vista al explorar o al pasar sobre un número */
  items.forEach((b, i) => {
    b.addEventListener('pointerenter', () => { hover = i; nameEl.textContent = names[i]; show(); });
    b.addEventListener('pointerleave', () => { hover = null; nameEl.textContent = names[clampI(Math.round(pos))]; hideLater(600); });
  });
  el.addEventListener('pointerleave', () => { if (!drag) hideLater(500); });

  paint();
  return {
    /** sincroniza la rueda con la vista activa (sin disparar onPick) */
    set(i) { committed = i; if (drag) return; clearTimeout(tPick); exploring = false; target = i; vel = 0; kick(); },
    get value() { return committed; }
  };
}
