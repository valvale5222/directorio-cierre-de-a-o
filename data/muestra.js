
/* =========================================================================
   MUESTRA — valores de maqueta. Se reemplazan en la etapa de vaciado de datos.
   2022–2023 y los campos marcados «muestra» no provienen de la base comercial.
   ========================================================================= */
const MUESTRA = {
  ventas:  { 2022: 12.84, 2023: 14.27 },
  mensual: { 2022: [0.4,0.9,1.6,1.2,1.9,1.1,0.8,1.0,0.9,1.3,0.94,0.8], 2023: [0.6,1.2,2.1,0.9,1.5,1.8,0.7,1.4,1.1,1.2,0.97,0.8] },
  margen:  { 2022: 14.62, 2023: 14.95 },
  agro: {
    2022: { agro: 11.2,  noAgro: 1.64, crop: { 'Arándano': 5.1, 'Uva': 3.9, 'Palta': 1.2, 'Otras frutas y cultivos': 1.0 } },
    2023: { agro: 12.31, noAgro: 1.96, crop: { 'Arándano': 6.2, 'Uva': 3.8, 'Palta': 1.3, 'Otras frutas y cultivos': 1.01 } }
  },
  // [Freón, Amoniaco, Amoniaco-glicol, CO₂, Otros sistemas de frío] · excluye OOCC, EEMM y servicios sin refrigeración
  tec: { 2022: [5.9,4.1,0.6,0,0.08], 2023: [6.3,5.2,0.9,0,0.1], 2024: [6.48,7.45,1.27,0,0.12], 2025: [6.47,21.03,4.23,0,0.38], 2026: [5.78,22.49,0.97,0,0.42] },
  // Win rate 2026 (muestra): propuestas cerradas ganadas vs. perdidas, por cantidad y por importe ($ MM)
  winRate: { ganados: 24, perdidos: 39, importeGanado: 34.19, importePerdido: 46.8 },
  pipeEtapa: { 'Vitafoods|4.5': 'Propuesta', 'Broom Frio|2.85': 'Propuesta', 'Smartpacking|0.63': 'Negociación', 'Agroberries|0.1': 'Negociación' },
  pipeExtra: [
    { n:'Emergent Cold', m:2.4, p:80, mes:2, d:'Greenfield ECLA · sistema de frío amoniaco/glicol', et:'Negociación' },
    { n:'Camposol S.A.', m:1.35, p:60, mes:5, d:'Ampliación de cámaras de conservación', et:'Propuesta' },
    { n:'Qali Fruits S.A.C.', m:0.48, p:80, mes:3, d:'Túnel de congelado IQF', et:'Negociación' }
  ]
};

