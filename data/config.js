/* =========================================================================
   DATA — configuración y contenido editable de la maqueta
   ========================================================================= */
const DATA = {
  // vistas que se mantienen en el proyecto pero no se muestran ni navegan (data-view de cada sección)
  vistasOcultas: ['metas', 'cartera', 'casos'],
  // Cierre (vista 13): fotografías «Cierre» de la carpeta Fotos Comercial, en orden de carrusel
  galeriaCierre: ['assets/img/cierre/cierre-01.jpeg', 'assets/img/cierre/cierre-02.jpg', 'assets/img/cierre/cierre-03.jpeg', 'assets/img/cierre/cierre-04.jpeg', 'assets/img/cierre/cierre-05.jpeg', 'assets/img/cierre/cierre-06.jpeg', 'assets/img/cierre/cierre-07.jpg', 'assets/img/cierre/cierre-08.jpeg', 'assets/img/cierre/cierre-09.jpg', 'assets/img/cierre/cierre-10-v.jpeg', 'assets/img/cierre/cierre-11.jpeg', 'assets/img/cierre/cierre-12.jpg', 'assets/img/cierre/cierre-13.jpg', 'assets/img/cierre/cierre-14.jpg', 'assets/img/cierre/cierre-15.jpg', 'assets/img/cierre/cierre-16.jpg', 'assets/img/cierre/cierre-17.jpg', 'assets/img/cierre/cierre-18.jpg', 'assets/img/cierre/cierre-19.jpg'],
  // corte del histórico de ventas (data/base.js, generado desde DATA_PRODUCT.xlsx)
  corte: BASE.fuente.corte, corteLbl: BASE.fuente.corteLbl, corteDia: BASE.fuente.corteDia,
  meta2026: 30.0,
  // meta de margen comercial 2026 (%) · slide 02
  metaMargen2026: 18,
  // Proyección de cierre 2026 (ene–dic) · $ 43.5 MM confirmado por Comercial (solo slide 02; antes $ 39 MM del «Cuadro comparativo — Comercial»).
  // margenProyUsd2026 = proyección × margen proyectado (15.60 %), pendiente de confirmar
  proyeccion2026: 41, margenProy2026: 15.60, margenProyUsd2026: 6.79,
  meta2027: 25.0,
  anios: [2021, 2022, 2023, 2024, 2025, 2026],
  zonas: {
    NORTE:  { lbl:'Norte',  c:'#14B8A6', focus:['TUMBES','PIURA','LAMBAYEQUE','LA LIBERTAD','CAJAMARCA','ANCASH'] },
    CENTRO: { lbl:'Centro', c:'#8B5CF6', focus:['LIMA','CALLAO','JUNIN','PASCO','HUANUCO','HUANCAVELICA'] },
    SUR:    { lbl:'Sur',    c:'#0EA5E9', focus:['ICA','AREQUIPA','MOQUEGUA','TACNA','AYACUCHO'] }
  },
  depZona: {
    TUMBES:'NORTE', PIURA:'NORTE', LAMBAYEQUE:'NORTE', 'LA LIBERTAD':'NORTE', CAJAMARCA:'NORTE', ANCASH:'NORTE', AMAZONAS:'NORTE', 'SAN MARTIN':'NORTE', LORETO:'NORTE',
    LIMA:'CENTRO', CALLAO:'CENTRO', JUNIN:'CENTRO', PASCO:'CENTRO', HUANUCO:'CENTRO', UCAYALI:'CENTRO', HUANCAVELICA:'CENTRO',
    ICA:'SUR', AREQUIPA:'SUR', MOQUEGUA:'SUR', TACNA:'SUR', PUNO:'SUR', CUSCO:'SUR', APURIMAC:'SUR', AYACUCHO:'SUR', 'MADRE DE DIOS':'SUR'
  },
  ejecutivos: [
    { id:'victor-ramirez', nombre:'Víctor Ramírez', zona:'NORTE' },
    { id:'hugo-escobar',   nombre:'Hugo Escobar',   zona:'CENTRO' },
    { id:'jhon-rojas',     nombre:'Jhon Rojas',     zona:'SUR' }
  ],
  // Equipo comercial · fotografías oficiales (Fotos Comercial → assets/team/, 400×500)
  equipo: [
    { n:'Víctor Ramírez', f:'victor-ramirez' }, { n:'Hugo Escobar', f:'hugo-escobar' }, { n:'Jhon Rojas', f:'jhon-rojas' },
    { n:'Misael Estrada', f:'misael-estrada' }, { n:'Ricardo Flores', f:'ricardo-flores' }, { n:'Jesús Chávez', f:'jesus-chavez' },
    { n:'Diego Morales', f:'diego-morales' }, { n:'Lizeth Arévalo', f:'lizeth-arevalo' }, { n:'Piero Añanca', f:'piero-ananca' },
    { n:'Tiffany Ollero', f:'tiffany-ollero' }, { n:'Valeria Rodríguez', f:'valeria-rodriguez' },
    { n:'José Pérez', f:'jose-perez' }, { n:'Paolo Villa', f:'paolo-villa' },
    { n:'Manuel Henríquez', f:'manuel-henriquez' }, { n:'Sebastián Flores', f:'sebastian-flores' }
  ],
  // Pipeline · estados vigentes (en orden de avance) y su rótulo corto
  // Pipeline 2027 · solo oportunidades activas con probabilidad igual o superior a este umbral (%)
  pipelineProbMin: 40,
  // Pipeline 2027 · además, solo proyectos con importe igual o superior a este monto ($ MM)
  pipelineMontoMin: 0.42,
  // oportunidades ya cerradas que el Excel aún muestra abiertas: se retiran del pipeline vigente (cliente + importe en $ MM)
  pipelineRetiradas: [{ n:'DELICE', m:1.04 }],
  // cierres comerciales 2026 pendientes de registro en el sistema · suman a la venta individual del slide 10 (no al histórico)
  cierresComerciales: ['Fruglobe', 'Emergent Cold Perú'],   // Delice: pipeline (proyecto por cerrar), no venta
  // mapa de calor (vista 03): el detalle por departamento lista solo proyectos desde este importe ($ MM)
  mapaCalorMinProy: 0.42,
  etapas: { 'Prospecto':'Prospecto', 'En proceso de cotización':'Cotización', 'En análisis del cliente':'Análisis', 'Negociación':'Negociación', 'Postpuesto':'Postpuesto' },
  // Rutas de logos reales: { 'Agroberries Peru S.A.C.': 'assets/logos/agroberries.png' }
  logos: {},
  // Fotografías de casos: { 'Agroberries Peru S.A.C.': { render:'', plano:'', esquema:'', foto:'' } }
  // evidencias por cliente (nombre del histórico) · vista 08: destacados, línea de tiempo y ficha del caso
  // Agroberries, In Vitro Lab y San Juan reutilizan imágenes ya cargadas en assets/img/diversificacion/
  evidenciasCaso: {
    'AGROBERRIES PERU S.A.C.':                    { foto:'assets/img/diversificacion/agroberries-obra-1.jpg' },
    'INVERSIONES SAN JUAN DE LA LUZ S.A.C.':      { foto:'assets/img/proyectos/san-juan-luz-3.jpg' },   // FOTOS PROYECTOS
    'IN VITRO LAB PERU S.A.C':                    { foto:'assets/img/diversificacion/hijuelas-render-laboratorio.jpg' },
    'PROCESOS AGROINDUSTRIALES SOCIEDAD ANONIMA': { foto:'assets/img/proyectos/procesos-agroindustriales.jpg', plano:'assets/img/proyectos/procesos-agroindustriales-plano.jpg' },
    'TAL S.A.':                                   { foto:'assets/img/proyectos/tal.jpg' },
    'BOMAREA S.R.L.':                             { foto:'assets/img/proyectos/bomarea.jpg' },
    'BLUEBERRIES PERU S.A.C.':                    { foto:'assets/img/proyectos/blueberries-peru.jpg' }
  },
  // Seguimiento transversal en cada caso de éxito · «desde»: mes de 2026 en que se incorporó
  // (la Planner Comercial entró en abril: no figura en proyectos de enero a marzo)
  transversal: [ { rol:'Gerencia Comercial', nombre:'Misael Estrada', foto:'assets/team/misael-estrada.jpg' }, { rol:'Planner Comercial', nombre:'Valeria Rodríguez', foto:'assets/team/valeria-rodriguez.jpg', desde:4 } ],
  categorias: [
    { id:'plat', n:'Platinum', min:0.5, max:Infinity, txt:'> $ 500k', c:'#A5B4FC' },
    { id:'gold', n:'Gold',     min:0.1, max:0.5,      txt:'$ 100k – 500k', c:'#F5B841' },
    { id:'clas', n:'Classic',  min:0,   max:0.1,      txt:'< $ 100k', c:'#38BDF8' }
  ],
  fidelizadoMinAnios: 3, fidelizadoActivoDesde: 2025, potencialUltimaCompra: [2022, 2023, 2024],

  // Portada · jerarquía institucional (logos oficiales en assets/img/institucional/)
  logosInstitucionales: { empresa:'assets/img/institucional/logo-friopacking-white.png', equipo:'assets/img/institucional/logo-comercial-white.png', grupo:'assets/img/institucional/logo-grupo-friopacking-white.png' },

  // Territorio · imagen representativa por zona (reemplazables por fotografías reales en assets/img/zonas/)
  imgZona: {
    NORTE:  { src:'assets/img/zonas/norte.svg',  txt:'Arándanos y palta' },
    SUR:    { src:'assets/img/zonas/sur.svg',    txt:'Uva verde y arándanos' },
    CENTRO: { src:'assets/img/zonas/centro.svg', txt:'Frutas diversas y no agro' }
  },
  // Mapa de calor con los colores del territorio comercial como escala de volumen (venta 2026, $ MM)
  semaforo: [
    { min:5,   c:'#8B5CF6', n:'Alto',  txt:'≥ $ 5 MM' },
    { min:1,   c:'#0EA5E9', n:'Medio', txt:'$ 1 MM – 5 MM' },
    { min:0.001, c:'#14B8A6', n:'Bajo', txt:'< $ 1 MM' }
  ],
  semaforoSinVenta: '#E2E8F0',

  // Hitos de gestión set–nov · logros (códigos PR del histórico), próximos cierres y cierres por registrar (pipeline)
  hitos: {
    logros: ['PRY 2026-0000058', 'PRY 2026-0000062', 'PRY 2026-0000059', 'PRY 2026-0000063', 'PRY 2026-0000054'],
    proximos: ['Emergent Cold', 'Delice'],
    // confirmado por el cliente pero aún no registrado en el sistema: no suma a las ventas oficiales
    pendientes: ['Fruglobe']
  },
  // Fotografías por proyecto (código PR o nombre del cliente): { 'PRY 2026-0000058': ['assets/img/hitos/sanjuan-1.jpg', …] }
  // fotografías por cliente (carpeta FOTOS PROYECTOS; *-plano = lámina técnica, se muestra completa sin recortes)
  fotosHitos: {
    'INVERSIONES SAN JUAN DE LA LUZ SAC': ['assets/img/proyectos/san-juan-luz-portada-plano.png', 'assets/img/proyectos/san-juan-luz-3.jpg', 'assets/img/proyectos/san-juan-luz-1-plano.png', 'assets/img/proyectos/san-juan-luz-2-plano.png'],
    'PROSEMBRA SAC': ['assets/img/proyectos/prosembra-metrado-plano.jpg', 'assets/img/proyectos/prosembra-techos-plano.png', 'assets/img/proyectos/prosembra-tunel-plano.png'],
    'PROCESADORA LARAN SAC': ['assets/img/proyectos/prolan-plano.png'],
    'LECHE GLORIA SA - GLORIA SA': ['assets/img/proyectos/gloria-plano.png']
  },
  // Seguimiento transversal propio de un proyecto (vistas 07 y 08), por código PR o cliente: { 'PRY 2026-0000058': { transversal:[…] } }
  gestionHitos: {},

  /* Matriz validada de esfuerzo comercial y técnico · fuente única de responsables, tiempos y versiones
     (hitos de gestión, destacados, línea de tiempo y ficha del caso). Cruce por código PRY / VSR; sin código,
     por nombre del cliente. Un caso con dos códigos (San Juan) registra el esfuerzo una sola vez.
     · sem: tiempo invertido (semanas) · ver: número de versiones ('+40' se conserva tal cual).
       Solo se muestran en la ficha de detalle (vistas 07 y 08), nunca en las vistas generales.
     · arq:'na' = plano proporcionado por el cliente (Arquitectura no interviene; no equivale a cero). */
  esfuerzo: [
    { n:'Inversiones San Juan de la Luz', cod:['PRY 2026-0000058', 'PRY 2026-0000059'], com:['Jesús Chávez'],
      arq:{ resp:['Diego Morales'], sem:8, ver:6 }, pres:{ resp:['José Pérez'], sem:2, ver:4 } },
    { n:'Prosembra', cod:['PRY 2026-0000062'], com:['Jhon Rojas'],
      arq:{ resp:['Lizeth Arévalo'], sem:3, ver:3 }, pres:{ resp:['José Pérez'], sem:3.5, ver:8 } },
    { n:'Procesadora Laran', cod:['PRY 2026-0000063'], com:['Jhon Rojas'],
      arq:{ resp:['Jesús Chávez', 'Lizeth Arévalo'], sem:1, ver:6 }, pres:{ resp:['José Pérez'], sem:2.5, ver:6 } },
    { n:'Leche Gloria', cod:['PRY 2026-0000054'], com:['Hugo Escobar'],
      arq:{ resp:['Diego Morales'], sem:2, ver:4 }, pres:{ resp:['José Pérez'], sem:1.5, ver:1 } },
    { n:'Agroberries Perú S.A.C.', cod:['PRY 2026-0000030'], com:['Jesús Chávez'],
      arq:{ resp:['Piero Añanca'], sem:2.5, ver:'+40' }, pres:{ resp:['Paolo Villa'], sem:2.5, ver:31 } },
    { n:'Procesos Agroindustriales S.A.', cod:['PRY 2026-0000036'], com:['Jhon Rojas'],
      arq:{ resp:['Tiffany Ollero'], sem:22, ver:19 }, pres:{ resp:['Paolo Villa'], sem:2, ver:31 } },
    { n:'TAL S.A.', cod:['PRY 2026-0000001'], com:['Misael Estrada'],
      arq:{ resp:['Piero Añanca'], sem:3, ver:3 }, pres:{ resp:['Paolo Villa'], sem:2, ver:7 } },
    { n:'TA Export S.A.C.', cod:['PRY 2026-0000007'], com:['Jhon Rojas'],
      arq:'na', pres:{ resp:['Jhon Rojas'], sem:4, ver:3 } },
    { n:'Corporación Agrolatina S.A.C.', cod:['PRY 2026-0000021'], com:['Misael Estrada'],
      arq:'na', pres:{ resp:['José Pérez'], sem:3.5, ver:8 } },
    { n:'Bomarea S.R.L.', cod:['PRY 2026-0000032'], com:['Misael Estrada'],
      arq:{ resp:['Piero Añanca'], sem:4, ver:7 }, pres:{ resp:['Paolo Villa'], sem:2, ver:30 } },
    { n:'In Vitro Lab Perú S.A.C.', cod:['VSR 2026-0000009'], com:['Jesús Chávez'],
      arq:{ resp:['Diego Morales'], sem:2.5, ver:3 }, pres:{ resp:['Jesús Chávez', 'José Pérez'], sem:1.5, ver:2 } },
    { n:'Blueberries Perú S.A.C.', cod:['PRY 2026-0000055'], com:['Jesús Chávez'],
      arq:{ resp:['Tiffany Ollero', 'Lizeth Arévalo'], sem:2.5, ver:4 }, pres:{ resp:['Jesús Chávez'], sem:2, ver:4 } },
    { n:'Emergent Cold', com:['Misael Estrada', 'Hugo Escobar'],
      arq:{ resp:['Jesús Chávez'], sem:1, ver:1 }, pres:{ resp:['Manuel Henríquez'], sem:3, ver:4 } },
    { n:'Delice', com:['Hugo Escobar'],
      arq:{ resp:['Tiffany Ollero'], sem:1, ver:2 }, pres:{ resp:['Sebastian Flores'], sem:15, ver:6 } },
    { n:'Fruglobe', com:['Misael Estrada', 'Jhon Rojas'],
      arq:{ resp:['Jesús Chávez', 'Piero Añanca'], sem:2, ver:3 }, pres:{ resp:['José Pérez'], sem:3, ver:5 } },
    { n:'Rinti S.A.', cod:['PRY 2026-0000017'], com:['Hugo Escobar'],
      arq:'na', pres:{ resp:['José Pérez'], sem:1, ver:2 } }
  ],

  // Vista 08 · selección de casos: clientes retirados, proyectos incorporados e importes consolidados ($ MM)
  casosExcluir: ['SMART PACKING SAC', 'IMBAREX SA', 'VIVEROS EL TAMBO SAC', 'SUN FRUITS EXPORTS SA', 'AGRICOLA SAFCO PERU SA', 'SOCIEDAD AGRICOLA DROKASA SA'],
  casosIncluir: [{ c:'PRY 2026-0000017', n:'RINTI S.A.' }],
  // retirados solo de la línea de tiempo (su mes queda sin reemplazo); siguen en el histórico, rankings y demás análisis
  lineaTiempoExcluir: ['AGROINDUSTRIAS AIB SA', 'DELICE'],
  casosAjuste: { 'INVERSIONES SAN JUAN DE LA LUZ SAC': { v:3.14, d:'Laboratorio · estructuras y obras civiles (2 proyectos)' } },

  // Próximos cierres estratégicos (vista 08 · diciembre). No son ventas registradas: se muestran aparte y no suman.
  proximosCierres: [
    // estado:'cerrado' = cierre confirmado, pendiente de registro en el sistema · sin estado = por cerrar
    { n:'Emergent Cold Perú', d:'Logro: cierre de dos proyectos en Colombia y Perú por $ 4 MM en conjunto', v:2.35, mes:12, z:'CENTRO', pais:'Perú', rf:'Amoniaco / glicol', vend:'Hugo Escobar', estado:'cerrado',
      fotos:['assets/img/proyectos/emergent-1-plano.png', 'assets/img/proyectos/emergent-2-plano.png', 'assets/img/proyectos/emergent-3-plano.png'] },
    { n:'Delice', d:'Planta procesadora de lácteos y derivados (sistema de frío)', v:1.04, mes:12, z:'CENTRO', pais:'Perú', rf:'Freón', vend:'Hugo Escobar' }
  ],

  // Cierre estratégico (vista 12) · galería por pilar (reproducción automática). Reemplazables por fotografías propias de cada pilar.
  galeriaCompromiso: {
    'Diversificación':    ['assets/img/compromiso/diversificacion-1.jpg', 'assets/img/compromiso/diversificacion-2-1.png', 'assets/img/compromiso/diversificacion-2-2.jpg'],
    'Sinergia del grupo': ['assets/img/compromiso/sinergias.jpg']
  },

  /* Cumplimiento de metas comerciales 2026 (vista 04) · desempeño INDIVIDUAL de cada ejecutivo.
     · desde: mes (1–12) en que inicia su periodo de gestión; solo cuentan sus ventas desde ese mes.
     · meta: meta asignada en $ MM para su periodo (null = pendiente; no se prorratea ni se estima).
     · proyeccion: proyección de cierre 2026 en $ MM de su venta individual (null = pendiente).
     · El resultado territorial (venta total de la zona) se muestra aparte y no se atribuye al ejecutivo. */
  metasComerciales: {
    anio: 2026,
    ejecutivos: [
      { id:'hugo-escobar',   nombre:'Hugo Escobar',   zona:'CENTRO', desde:1, meta:5.5, proyeccion:null },
      { id:'jhon-rojas',     nombre:'Jhon Rojas',     zona:'SUR',    desde:1, meta:10, proyeccion:null },
      { id:'victor-ramirez', nombre:'Víctor Ramírez', zona:'NORTE',  desde:8, meta:null, proyeccion:null,
        notaPrevia:'Entre enero y julio la zona fue atendida por diversos responsables.' }
    ]
  },

  /* Ventas confirmadas aún sin datos completos (vistas 07 y 08). No suman a ningún indicador consolidado
     mientras «registrada» sea false. Campos null / vacíos se muestran como «Por completar».
     Zona, ejecutivo y sistema: referencia del pipeline (PIPELINE 2026-2027-VF.xlsx); confirmar. */
  ventasPorConfirmar: [
    { k:'FRUGLOBE', n:'Fruglobe', mes:11, provisional:true, registrada:false,
      importe:1.80531, fotos:['assets/img/proyectos/fruglobe-plano.jpg'],   // $ 1,805,310 (en $ MM)
      z:'SUR', vend:'Jhon Rojas', rf:'Amoniaco', codigo:'' }
  ],

  /* Agenda de desarrollo comercial 2027 (vista 10). Campos vacíos = «Por completar» / «Por definir».
     fotos: rutas de imágenes · logo: ruta del logo de la feria · fecha: texto libre (p. ej. «marzo 2027»).
     Workshops: grupos = participantes colectivos · personas = participantes nominales. */
  agenda2027: {
    talleres: [
      { id:'ws01', code:'WS01', n:'Alineamiento Comercial', lema:'Cómo gestionamos nuestro trabajo como vendedores.', fecha:'10 de diciembre de 2026',
        grupos:['Ejecutivos comerciales'], personas:['Ana Lucía Adrianzén'],
        temasLbl:'Temas desarrollados', temas:['Universidad del Frío · Fundamentos básicos.', 'Revisión y debate del flujograma del proceso comercial.', 'Estrategias y técnicas de ventas.'],
        expositor:'Misael Estrada', moderadora:'Valeria Rodríguez', fotos:['assets/img/workshops/ws01-misael.jpg', 'assets/img/workshops/ws01-1.jpg', 'assets/img/workshops/ws01-2.jpg', 'assets/img/workshops/ws01-3.jpg', 'assets/img/workshops/ws01-4.jpg'] },
      { id:'ws02', code:'WS02', n:'Integración Interáreas', oculto:true,   // oculto: no se muestra en la agenda lema:'Cómo nos coordinamos con Arquitectura y Presupuestos.', fecha:'Enero de 2027',
        grupos:['Ejecutivos comerciales', 'Arquitectos', 'Presupuestadores'], personas:['Ana Lucía Adrianzén', 'Paula Flores', 'Thalía Borja', 'Pablo Yvala'],
        expositor:'Misael Estrada', moderadora:'Valeria Rodríguez', fotos:['assets/img/workshops/ws02.jpg'] },
      { id:'ws03', code:'WS02', n:'Sinergia del Grupo', lema:'Cómo nos conectamos y colaboramos entre empresas.', fecha:'Enero de 2027',
        grupos:['Equipos de ventas de todas las empresas del grupo'], personas:['Álvaro Chávez', 'Daniel Fuentes', 'Claudio Valdivia', 'Ricardo Flores', 'Ana Lucía Adrianzén', 'Paula Flores'],
        expositor:'Misael Estrada', moderadora:'Valeria Rodríguez', fotos:['assets/img/workshops/ws03.jpg'] },
      { id:'ws04', code:'WS03', n:'Capacitación técnica y comercial', fecha:'Febrero 2027',
        grupos:['Equipo comercial de Friopacking'], personas:[],
        temas:['Capacitación técnica y conocimiento de los procesos de nuestros clientes.', 'Fundamentos técnicos de las soluciones de las empresas del Grupo Friopacking.', 'Técnicas de prospección y captación de clientes.', 'Manejo de objeciones comerciales.', 'Defensa de la propuesta económica.'],
        expositor:'Externo', moderadora:null, fotos:['assets/img/workshops/ws03-capacitacion.jpg'] }   // sin rol de moderadora
    ],
    ferias: [
      { id:'blueberries-lima',     n:'Seminario Internacional Blueberries', ciudad:'Lima', lugar:'Centro de Convenciones', fecha:'10–11 de marzo',
        objetivo:'Abrir la temporada comercial frente a productores y exportadores de arándano, el cliente núcleo de Friopacking.', participacion:'', logo:'assets/img/ferias/blueberries-logo.jpg', fotos:['assets/img/ferias/blueberries-foto.webp'] },
      { id:'redagricola-ica',      n:'Redagrícola Ica + Congreso de Poscosecha', ciudad:'Ica', lugar:'Hotel Las Dunas', fecha:'9–10 de junio',
        objetivo:'Posicionarnos como especialistas en poscosecha, que es lo que pasa con la fruta después de cosechada: enfriado, almacenaje y despacho.', participacion:'', logo:'assets/img/ferias/redagricola-logo.png', fotos:['assets/img/ferias/redagricola-foto.jpg'] },
      { id:'blueberries-trujillo', n:'Seminario Blueberries', ciudad:'Trujillo', lugar:'Hotel Costa del Sol', fecha:'7–8 de julio',
        objetivo:'Tener presencia en el norte agroexportador, donde se concentran los grandes campos de arándano y palta.', participacion:'', logo:'assets/img/ferias/blueberries-logo.jpg', fotos:['assets/img/ferias/blueberries-foto.webp'] },
      { id:'expoalimentaria-lima', n:'Expoalimentaria (ancla 1)', ciudad:'Lima', lugar:'Jockey', fecha:'22–24 de setiembre',
        objetivo:'Mostrar el ecosistema completo del Grupo frente a todos los sectores que necesitan frío (agro, pesca, cárnicos, retail).', participacion:'', logo:'assets/img/ferias/expoalimentaria-logo.jpg', fotos:['assets/img/ferias/expoalimentaria-foto.jpg'] },
      { id:'ibo-lima',             n:'IBO Summit (ancla 2)', ciudad:'Lima', lugar:'Centro de Convenciones', fecha:'10–11 de noviembre',
        objetivo:'Posicionar al Grupo ante la industria mundial del arándano y llegar a compradores y productores extranjeros.', participacion:'', logo:'assets/img/ferias/ibo-logo.webp', fotos:['assets/img/ferias/ibo-foto.jpg'] }
    ]
  },

  /* Objetivos estratégicos 02–05 (slide 12) · fuente: Friopacking_Objetivos.xlsx
     Importes en USD. El objetivo 01 (venta comercial) se calcula desde las ventas (BASE). */
  objetivos: {
    // Objetivo 2 · actualizado desde Friopacking_Objetivos.xlsx «Objetivo 2» (11 dic 2026); Greenfield ECLA confirmado como CO₂
    co2: { meta:2,
      vendidos: [
        { cli:'Emergent Cold', req:'Greenfield ECLA CO₂ (sistema de frío)', imp:2350000, mg:20.67, zona:'Centro' }
      ],
      pipeline: [
        { cli:'Pronex S.A.', req:'Almacenamiento de huito', imp:1052741, est:'En análisis del cliente', zona:'Centro', prob:20 },
        { cli:'Axion Log', req:'CD Trujillo', imp:1004484, est:'Prospecto', zona:'Norte', prob:20 },
        { cli:'NGR', req:'Implementación de cámaras de frío para planta de producción', imp:1000000, est:'Prospecto', zona:'Centro', prob:20 },
        { cli:'JRM · Yamboli', req:'Cámaras de congelado de helado (sistema de frío): CO₂ y freón', imp:789467.95, est:'Prospecto', zona:'Centro', prob:20 },
        { cli:'Emergent Cold', req:'Túnel de congelado', imp:771249.7, est:'En análisis del cliente', zona:'Centro', prob:40 }
      ] },
    /* Objetivo 03 · OO.CC y EE.MM 2026: fuente única compartida con la vista No Frío (NOFRIO.obj3, generado
       por tools/build-nofrio.js desde Friopacking_Objetivos.xlsx «Objetivo 3»; filas con su código) */
    sinFrio: { meta:NOFRIO.obj3.meta, proyectos:NOFRIO.obj3.rows },
    noAgro: { meta:4,
      vendidos: [
        { cli:'Inversiones San Juan de la Luz', req:'Laboratorio — estructuras', imp:2028678.5, mg:15, zona:'Sur' },
        { cli:'Inversiones San Juan de la Luz', req:'Laboratorio — obras civiles', imp:1107902.49, mg:18, zona:'Sur' },
        { cli:'Gloria S.A.', req:'Cámara y antecámara de yogurt', imp:357354.69, mg:14.43, zona:'Centro' },
        { cli:'Arca Continental Lindley', req:'Suministro e instalación de serpentín', imp:203678.39, mg:21.3, zona:'Centro' },
        { cli:'Delice S.A.C.', req:'Suministro e instalación de racks', imp:25500, mg:23, zona:'Centro' },
        { cli:'Delice S.A.C.', req:'Rampas, encuentros y bomba de condensado', imp:17083.21, mg:13, zona:'Centro' },
        { cli:'Emergent Cold', req:'Greenfield ECLA CO₂ (sistema de frío)', imp:2350000, mg:20.67, zona:'Centro' }
      ],
      // Objetivo 4 · actualizado desde Friopacking_Objetivos.xlsx «Objetivo4» (11 dic 2026)
      pipeline: [
        { cli:'Delice S.A.C.', req:'Planta procesadora de lácteos y derivados (sistema de frío)', imp:1090000, est:'Negociación', zona:'Centro', prob:80 },
        { cli:'Delice S.A.C.', req:'Estructuras metálicas · Proyecto Chilca', imp:396584.87, est:'Negociación', zona:'Centro', prob:80 },
        { cli:'Hijuelas', req:'Adicionales de laboratorio de crecimiento de arándanos (LD 24)', imp:1500000, est:'En análisis del cliente', zona:'Sur', prob:60 },
        { cli:'Perupez', req:'Ampliación de planta pesquera', imp:1000000, est:'En análisis del cliente', zona:'Norte', prob:40 },
        { cli:'Emergent Cold', req:'Túnel de congelado', imp:771249.7, est:'En análisis del cliente', zona:'Centro', prob:40 },
        { cli:'Axion Log', req:'Cámaras para congelado', imp:296442.73, est:'En análisis del cliente', zona:'Sur', prob:40 },
        { cli:'JRM · Pesquera Diamante', req:'Ampliación de una cámara de congelado', imp:250000, est:'Prospecto', zona:'Centro', prob:40 },
        { cli:'Ransa', req:'Planta de congelado · Callao o Paita', imp:1950000, est:'Prospecto', zona:'Centro', prob:20 },
        { cli:'Amazon Foods', req:'Planta de hielo de 15 t', imp:1308606.25, est:'En análisis del cliente', zona:'Centro', prob:20 },
        { cli:'Pronex S.A.', req:'Almacenamiento de huito', imp:1052741, est:'En análisis del cliente', zona:'Centro', prob:20 },
        { cli:'Axion Log', req:'CD Trujillo', imp:1004484, est:'Prospecto', zona:'Norte', prob:20 },
        { cli:'NGR', req:'Implementación de cámaras de frío para planta de producción', imp:1000000, est:'Prospecto', zona:'Centro', prob:20 },
        { cli:'JRM · Yamboli', req:'Cámaras de congelado de helado (sistema de frío): CO₂ y freón', imp:789467.95, est:'Prospecto', zona:'Centro', prob:20 }
      ] },
    frioteam: { meta:250000,
      vendidos: [
        { cli:'Arca Continental Lindley', req:'Suministro e instalación de serpentín', imp:203678.39, mg:21.3, mes:'Marzo', sector:'Industrial' },
        { cli:'Emergent Cold Perú', req:'Modificación de control de túneles de congelado', imp:87009.29, mg:22, mes:'Junio', sector:'Industrial' },
        { cli:'Oregon Foods S.A.C.', req:'Mantenimiento de rack de compresores y UC', imp:24240, mg:25, mes:'Junio', sector:'Cárnico' },
        { cli:'Zedina Alimentos S.A.C.', req:'Mantenimiento anual de equipos de frío', imp:15156, mg:27, mes:'Junio', sector:'Cárnico' }
      ],
      pipeline: [
        { cli:'Emergent Cold Perú', req:'Suministro e instalación de compresor', imp:184619 },
        { cli:'Delice S.A.C.', req:'Servicio de mantenimiento anual', imp:22000 }
      ] }
  },

  /* Proyectos por cerrar · cierre proyectado diciembre 2026 (no suman a la venta real, corte noviembre 2026).
     Datos comunes a todos: Perú · Negociación · Freón · 80% · diciembre 2026.
     fotos: rutas de fotografías reales del proyecto (vacío → ilustración de la zona). */
  porCerrar: {
    comun: { pais:'Perú', etapa:'Negociación', sistema:'Freón', prob:80, cierre:'Diciembre 2026' },
    clientes: [
      { z:'NORTE',  n:'Agrícola Blue Gold', req:'Ampliación de nave de proceso de arándanos', vend:'Ricardo Flores', agro:true, img:'assets/img/zonas/arandanos-norte.svg', fotos:['assets/img/proyectos/blue-gold-plano.png'],
        pr:[{ t:'Ampliación de nave de proceso de arándanos', imp:1598895, dur:'6 meses' }] },
      { z:'CENTRO', n:'Delice', req:'Planta procesadora de lácteos y derivados — Sistema de frío', vend:'Hugo Escobar', agro:false, img:'assets/img/zonas/lacteos.svg', fotos:['assets/img/proyectos/delice.png'],
        pr:[{ t:'Planta procesadora de lácteos y derivados — Sistema de frío', imp:1040000, dur:'6 meses' }] },
      { z:'SUR',    n:'Diamond Bridge', sub:'Ica y Pisco', req:'Acopio de arándanos y ampliación de túneles', vend:'Jhon Rojas', agro:true, img:'assets/img/zonas/arandanos-sur.svg', fotos:['assets/img/proyectos/diamond-bridge-plano.png'],
        pr:[{ t:'Primera etapa de acopio de arándanos', sede:'Pisco', imp:425126, dur:'6 meses' }, { t:'Ampliación de túneles', sede:'Ica', imp:223711, dur:'4 meses' }] },
      { z:'SUR',    n:'Sur Export', req:'Packing para acopio y acondicionamiento de arándanos', vend:'Jhon Rojas', agro:true, img:'assets/img/zonas/arandanos-sur.svg', fotos:['assets/img/proyectos/sur-export.png'],
        pr:[{ t:'Packing para acopio y acondicionamiento de arándanos', imp:348765.74, dur:'4 meses' }] },
      { z:'EXTERIOR', n:'Montecristi', pais:'República Dominicana', req:'Proyecto exterior', vend:'', agro:false, img:'assets/img/cover.jpg', fotos:['assets/img/proyectos/montecristi-plano.png'],
        pr:[{ t:'Proyecto exterior', imp:411000, dur:'' }] }
    ],
    /* cierres confirmados, pendientes de registro en el sistema: datos desde DATA.ventasPorConfirmar,
       DATA.proximosCierres y DATA.objetivos (sin duplicar). No suman a la venta adjudicada al corte de noviembre. */
    confirmados: ['Emergent Cold Perú', 'Fruglobe']
  },

  // Colores de probabilidad de cierre (gráficos, chips, filtros, tabla y leyendas)
  probColor: { 80:'#22B573', 60:'#F5A524', 40:'#38BDF8', 20:'#94A3B8', 0:'#CBD5E1' },

  // Estados compartidos por hitos de gestión y cumplimiento
  estados: { ok:'Realizado', wip:'En implementación', plan:'Programado' }
};
const STL = DATA.estados;

