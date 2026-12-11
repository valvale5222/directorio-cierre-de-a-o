/* =========================================================================
   VISTA · Evolución del negocio 2021–2026
   Gráfico 1: Agro vs. No agro · Gráfico 2: Freón vs. Otros sistemas · Gráfico 3: Con frío vs. Sin frío.
   Primera vista de cada gráfico: participación.
   Categorías rotuladas directamente sobre cada gráfico (sin leyendas ni textos de apoyo).
   ========================================================================= */
DC.mount(`
<section data-view="negocio" class="slide s5" data-base data-act="2" data-title="Evolución de nuestras ventas">
  <div class="headrow">
    <div>
      <div class="eyebrow a" style="--i:0"><b>00</b>Evolución de nuestras ventas</div>
      <h2 class="h a" style="--i:1">Más diversificados y <em>con mayor peso de sistemas industriales</em>.</h2>
    </div>
  </div>
  <div class="body">
    <div class="panel nb a" style="--i:2;--c:#0F9C82" data-focus>
      <div class="phd"><div class="ttl"><small>Diversificación comercial · $ MM</small>Agro vs. No agro</div><div class="tools"><div class="seg sm" id="segAgroU"><span class="pill"></span><button data-v="imp">Importe</button><button class="on" data-v="pct">Participación</button></div><button class="xp" data-ic="expand" title="Ampliar gráfico"></button></div></div>
      <svg id="agro" viewBox="0 0 600 700"></svg>
    </div>
    <div class="panel nb a" style="--i:3;--c:#3B82F6" data-focus>
      <div class="phd"><div class="ttl"><small>Evolución tecnológica · $ MM</small>Freón vs. Otros sistemas</div><div class="tools"><div class="seg sm" id="segTecU"><span class="pill"></span><button data-v="imp">Importe</button><button class="on" data-v="pct">Participación</button></div><button class="xp" data-ic="expand" title="Ampliar gráfico"></button></div></div>
      <svg id="tec" viewBox="0 0 600 700"></svg>
    </div>
    <div class="panel nb a" style="--i:4;--c:#0369A1" data-focus>
      <div class="phd"><div class="ttl"><small>Composición de la venta · $ MM</small>Con frío vs. Sin frío</div><div class="tools"><div class="seg sm" id="segFrioU"><span class="pill"></span><button data-v="imp">Importe</button><button class="on" data-v="pct">Participación</button></div><button class="xp" data-ic="expand" title="Ampliar gráfico"></button></div></div>
      <svg id="frio" viewBox="0 0 600 700"></svg>
    </div>
  </div>
</section>`);

(() => {
  // la primera vista de cada gráfico es la participación
  let agroU = 'pct', tecU = 'pct', frioU = 'pct';
  const by = f => Object.fromEntries(YRS.map(y => [y, f(y)]));
  const exT = y => sum(Object.values(TEC[y].excl));

  function naModal(y) {
    const A = AGRO[y], rows = A.naCli.filter(r => r[1] > 0).map(([n, v]) => ({ n, v })), mx = Math.max(...rows.map(r => r.v), 1);
    modal({ c:'#8B5CF6', ey:`Diversificación comercial · no agro ${y}${y === 2026 ? ' · ' + DATA.corteLbl : ''}`, t:`Clientes no agro ${y}`, sub:`${N(rows.length)} clientes · ${M(A.noAgro)} · ${P(A.noAgro / (A.agro + A.noAgro) * 100)} de la venta del año`,
      body: `<div style="max-height:560px;overflow:auto">${table(rows, [{ h:'Cliente', cls:'nm', f:r => title(r.n) }, { h:'Venta ' + y, r:1, cls:'big', f:r => `${M(r.v)}<span class="bar" style="width:${r.v / mx * 120}px"></span>` }], '#8B5CF6')}</div>
        <div class="note2">Tipo según el sector registrado en el histórico; los registros «Otros» toman el tipo histórico del cliente.</div>` });
  }
  function drawAgro() {
    stackChart($('#agro'), [
      { k:'na', n:'No agro', c:'#8B5CF6', v: by(y => AGRO[y].noAgro) },
      { k:'ag', n:'Agro', c:'#2EC4A6', v: by(y => AGRO[y].agro) }
    ], agroU, { onSeg: (s, y) => s.k === 'na' && naModal(y) });
  }
  function drawTec() {
    stackChart($('#tec'), [
      { k:'f', n:'Freón', c:'#F0506E', v: by(y => TEC[y].freon) },
      { k:'o', n:'Otros sistemas', c:'#3B82F6', v: by(y => TEC[y].otros) }
    ], tecU);
  }

  /* con frío vs. sin frío · sin frío = consolidado No Frío validado (misma fuente que la vista 07):
     OO.CC + EE.MM + VSR + campamentos y otros proyectos sin frío, sin duplicidades */
  const FR = BASE.frio;
  const sinRows = y => [['Obras civiles (OO.CC.)', FR[y].oocc], ['Estructuras metálicas (EE.MM.)', FR[y].eemm], ['VSR', FR[y].serv], ['Campamentos y otros proyectos sin frío', FR[y].camp]].filter(r => r[1] > 0);
  function sinModal(y) {
    const rows = FR[y].proy.map(([c, n, oo, ee]) => ({ c, n, oo, ee }));
    modal({ c:'#D97706', ey:`Composición de la venta · sin frío ${y}${y === 2026 ? ' · ' + DATA.corteLbl : ''}`, t:`Venta sin frío ${y}`, sub:`${M(FR[y].sin)} · ${P(FR[y].sin / (FR[y].sin + FR[y].con) * 100)} de la venta del año`,
      body:`<div class="mkv">${sinRows(y).map(([k, v]) => `<div><span class="label">${k}</span><b>${M(v)}</b></div>`).join('')}</div>
        ${rows.length ? `<div class="label">Proyectos con OO.CC y EE.MM desagregadas</div>${table(rows, [{ h:'Código', f:r => r.c }, { h:'Cliente', cls:'nm', f:r => title(r.n) }, { h:'OO.CC', r:1, f:r => M(r.oo) }, { h:'EE.MM', r:1, cls:'big', f:r => M(r.ee) }], '#D97706')}` : ''}
        <div class="note2">Consolidado No Frío validado. De cada proyecto desagregado solo se separa la venta de sus partidas de OO.CC. y EE.MM.; el resto del proyecto se considera venta con frío.</div>` });
  }
  function drawFrio() {
    stackChart($('#frio'), [
      { k:'sin', n:'Sin frío', c:'#F5A524', v: by(y => FR[y].sin) },
      { k:'con', n:'Con frío', c:'#0369A1', v: by(y => FR[y].con) }
    ], frioU, { onSeg: (s, y) => s.k === 'sin' && sinModal(y),
      tip: (s, y) => s.k === 'sin' ? sinRows(y).map(([k, v]) => `<div class="tr"><span>${k}</span><b>${M(v)}</b></div>`).join('') : '' });
  }

  $$('.s5 .nb')[0]._redraw = drawAgro; $$('.s5 .nb')[1]._redraw = drawTec; $$('.s5 .nb')[2]._redraw = drawFrio;
  seg($('#segAgroU'), v => { agroU = v; drawAgro(); });
  seg($('#segTecU'), v => { tecU = v; drawTec(); });
  seg($('#segFrioU'), v => { frioU = v; drawFrio(); });
  DC.enter['negocio'] = () => { ['#segAgroU', '#segTecU', '#segFrioU'].forEach(s => $(s)._place()); drawAgro(); drawTec(); drawFrio(); };
})();
