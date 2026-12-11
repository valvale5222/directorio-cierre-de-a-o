# Directorio Comercial · Resultados 2026 · Perspectiva 2027 (maqueta)

Presentación interactiva 1920×1080 sin recargas entre vistas. Abrir `index.html` (o servir la carpeta con `node .claude/serve.mjs . 5173`).

| Carpeta | Contenido |
|---|---|
| `index.html` | Escenario, barra superior/inferior, capas comunes (modal, enfoque, tooltip) y orden de carga |
| `views/` | Una vista por slide (`01-portada.js` … `13-cierre.js`, 13 vistas): monta su sección y registra `DC.enter['id']` |
| `components/` | Reutilizables: filtros, modal, tooltip, modo enfoque, medios, tabla, mapa del Perú, gráfico apilado, mosaico, carrera hacia la meta (`race-chart.js`) y rueda de navegación 3D (`nav-wheel.js`) |
| `styles/` | `global.css`, `components.css`, `nav-wheel.css`, `race-chart.css` y `views/NN-*.css` por slide |
| `data/` | `base.js` (generado), `config.js` (metas, proyección, textos, rutas, umbrales, equipo), `derivados.js`, `mapa-geo.js` |
| `tools/` | `build-data.js`: genera `data/base.js` desde los Excel de la raíz |
| `js/` | Formato numérico, núcleo, animaciones, navegación y arranque |
| `assets/` | Logos, fotos del equipo (`team/`, desde *Fotos Comercial*), imágenes por zona, evidencias (`smart/`) |

## Datos

```
node tools/build-data.js          # regenera data/base.js
node tools/build-data.js --diag   # además imprime cruces, clasificaciones y totales
```

| Fuente (raíz) | Hoja | Alimenta |
|---|---|---|
| `DATA_PRODUCT.xlsx` | Data Cruda | Ventas, márgenes, zonas, departamentos, clientes, proyectos 2026, agro/no agro, sistemas de refrigeración |
| `PIPELINE2027.xlsx` | PIPELINE CONSOLIDADO | Pipeline vigente y perdidos del win rate (probabilidad en fracción → %; «Análisis de cliente» = «En análisis del cliente») |
| Cuadro comparativo Comercial (análisis de mano de obra) | — | `DATA.proyeccion2026` = $ 44.00 MM (confirmado por Comercial) y margen proyectado 15.60 % (en `config.js`) |

Vistas con datos reales (etiqueta verde en la barra superior): Resultado comercial, Territorio, Cumplimiento de metas (venta individual), Cartera, Evolución del negocio y Pipeline 2027. El resto conserva valores de maqueta hasta recibir su información.

**Reglas aplicadas por el generador**

- **Clientes:** consolidados por razón social normalizada (mayúsculas, sin tildes ni puntos; «Sociedad Anónima Cerrada» = SAC). Además, `GRUPOS` en `build-data.js` une al mismo cliente con distintas razones sociales en el tiempo (Gloria, Safco, Agrícola Huarmey, Virú, JRM). El nombre vigente es su última razón social, y en los listados de años anteriores conserva el nombre que tenía entonces.
- **Con frío vs. sin frío (vistas 06 y 07):** fuente única = último consolidado No Frío validado (`No_Frio_Actualizado_Anual_y_2026.xlsx` → `node tools/build-nofrio.js` → `data/no-frio.js`). Sin frío = OO.CC + EE.MM + VSR + campamentos y otros proyectos sin frío, descontando el solapamiento (OO.CC del campamento ya incluida en el Objetivo 3). 2026: OO.CC y EE.MM oficiales del Objetivo 3. El resto es venta con frío; `data/derivados.js` lleva estos importes a `BASE.frio` en todos los años.
- **Comparativo territorial (vista 03):** `BASE.comp` compara 2025 y 2026 en periodos equivalentes (1 de enero → mismo día y mes del corte; p. ej. 1 ene – 24 nov). Registros sin fecha: solo si su mes es anterior al mes de corte. Variación % por zona y evolución de la participación (pp).
- **Ventas por ejecutivo (vista 04):** `BASE.vendMes[vendedor][zona][mes]` (registro a registro, campo «Vendedor») y `BASE.zonaMes[zona][mes]` (resultado territorial).
- **Clientes del mapa (vista 03):** el total cuenta clientes únicos; un cliente con compras en dos zonas figura en ambas zonas, pero una sola vez en el total.
- **Margen:** `MARGEN COMERCIAL2 / Importe` sobre los registros con margen. En 2022 el margen solo está registrado para el 87.41 % del importe.
- **Agro vs. no agro:** según el sector. Los registros «Otros» o vacíos toman el tipo histórico del cliente. Sin historial, se clasifican como agro solo si la razón social es agrícola; si no, como no agro.
- **Freón vs. otros sistemas:** los otros sistemas son amoniaco, amoniaco-glicol y CO₂. Se excluye lo registrado como «Otros» (obras civiles, estructuras y servicios).
- **Departamentos:** las ciudades registradas como departamento se llevan a su departamento (Huaral → Lima, Pisco → Ica, Chimbote → Áncash…).
- **Cruce histórico ↔ pipeline:** el pipeline no trae código PR. Cada oportunidad se asocia al PR del histórico 2026 con el mismo importe (±0.2 %) y nombre de cliente compatible. Las oportunidades cruzadas se consideran adjudicadas y no se cuentan dos veces.
- **Win rate 2026:**
  - Ganado: solo el histórico (`DATA_PRODUCT.xlsx`). Importe = venta adjudicada 2026 completa; cantidad = todos los códigos 2026 del histórico (PRY, PRD y VSR). Los «Vendido» del pipeline no suman.
  - Perdidos: oportunidades «Perdido» del pipeline.
  - Los «Cancelado» no se cuentan.
- **Pipeline vigente:** estados Prospecto, En proceso de cotización, En análisis del cliente, Negociación y Postpuesto, sin PR adjudicado.
- **Pipeline 2027 (slide 14, `12-pipeline`):** solo oportunidades vigentes con probabilidad ≥ `DATA.pipelineProbMin` (40 %) e importe ≥ `DATA.pipelineMontoMin` ($ 0.42 MM = $ 420 k). El filtro se aplica en la vista; `data/base.js` conserva todo el pipeline.
- **Fecha de proyecto:** `BASE.proyectos[].f` = primera fecha registrada del código PR (detalle del mapa de calor).

## Pendientes

`assets/img/zonas/*.svg` (ilustraciones provisionales), `DATA.logos`, `DATA.evidenciasCaso`, `DATA.transversal` metas y proyecciones de la vista 04, datos de FRUGLOBE, agenda 2027 (vista 10) y las vistas 07–09. `data/muestra.js` ya no se carga y puede eliminarse.

Los scripts son clásicos (no módulos) para que funcione también abriendo el archivo directamente. Los nombres globales no deben repetirse entre archivos, y cada vista encapsula su lógica en una función autoejecutable.

## Orden de vistas

| # | Vista | Archivo | Bloque |
|---|---|---|---|
| 01 | Portada | `01-portada` | — |
| 02 | Resultado comercial | `02-resultado` | I |
| 03 | Territorio (con comparativo 2025 vs. 2026) | `03-territorio` | I |
| 04 | Cumplimiento de metas comerciales | `04-metas` | I |
| 05 | Cartera comercial | `05-cartera` | I |
| 06 | Evolución del negocio | `06-negocio` | I |
| 07 | Hitos de gestión | `07-hitos-gestion` | II |
| 08 | Casos de éxito | `08-casos` | II |
| 09 | Diversificación de la oferta comercial | `09-diversificacion` | II |
| 10 | Cumplimiento estratégico | `10-cumplimiento` | II |
| 11 | Agenda de desarrollo comercial 2027 | `11-agenda` | III |
| 12 | Pipeline 2027 | `12-pipeline` | III |
| 13 | Cierre estratégico | `13-cierre` | III |

Las clases CSS de cada sección conservan su nombre original (`.s4` = cartera, `.s11` = cierre, etc.); la vista nueva usa `.smt` y la agenda `.sag`.

## Rueda de navegación 3D

`components/nav-wheel.js` + `styles/nav-wheel.css`. Scroll y arrastre con inercia y ajuste suave; clic para ir directo. Explorar no activa vistas: solo entra la vista donde la rueda se detiene o la que se pulsa. Se sincroniza con flechas, teclado, gestos y portada (`WHEEL.set(n)` en `navigation.js`).

## Cumplimiento de metas (vista 04)

- `DATA.metasComerciales.ejecutivos[]`: `desde` (mes de inicio de gestión), `meta` y `proyeccion` en $ MM (null = «Por completar»; no se estiman ni prorratean).
- Desempeño individual = ventas del ejecutivo desde su mes de inicio (todas las zonas; la ficha indica lo vendido fuera de su zona y lo registrado antes de su periodo). El resultado territorial se muestra aparte y no se le atribuye.
- Norte: gestión anterior (ene–jul, diversos responsables) diferenciada de lo atribuible a Víctor Ramírez desde agosto.
- Escala: % de meta cuando todas las metas están cargadas (admite > 100 %); mientras falte alguna, escala en $.

## Ventas por confirmar (vistas 07 y 08)

`DATA.ventasPorConfirmar`: FRUGLOBE (noviembre, provisional). Importe, alcance, análisis estratégico y fotografías por completar. Mientras `registrada` sea false no suma a titulares, destacados ni totales.

## Cumplimiento estratégico (vista 09)

- Objetivo 01 (venta comercial) se calcula desde las ventas (`BASE`).
- Objetivos 02–05 desde `DATA.objetivos` en `config.js`, transcritos de `Friopacking_Objetivos.xlsx` (objetivo 3 vía `tools/build-nofrio.js`) (importes en USD): `co2` (pipeline CO₂), `sinFrio` (OOCC + EEMM por proyecto), `noAgro` (vendidos y pipeline; se cuentan clientes únicos) y `frioteam` (servicios vendidos y pipeline). Totales, cumplimiento y margen ponderado se calculan en la vista.
- La ficha de cada objetivo es simple: cabecera compacta, cuatro datos resaltantes y una tabla con total.

## Agenda 2027 (vista 10)

`DATA.agenda2027`: `talleres` (Workshop 1–3) y `ferias` (Blueberries Lima, Blueberries Trujillo, Redagrícola Ica, Expoalimentaria Lima, IBO Lima) con fecha, objetivo, participación, logo y fotos por completar.

## Hitos de gestión (vista 07)

- `DATA.hitos` (en `config.js`): códigos PR logrados, próximos cierres y cierres confirmados pendientes de registro. La vista 07 muestra los logrados y las ventas confirmadas por registrar (`DATA.ventasPorConfirmar`); los próximos cierres se presentan en diciembre de la línea de tiempo (vista 08).
- `DATA.fotosHitos`: fotografías por código PR o por nombre de cliente, por ejemplo `{ 'PRY 2026-0000058': ['assets/img/hitos/sanjuan-1.jpg'] }`. Sin fotos, la ficha muestra el espacio reservado.

## Cartera (vista 05)

Relación 2026 mutuamente excluyente sobre clientes únicos: nuevo (primera compra en 2026), reactivado (compró antes, no en 2025) y fidelizado (compró en 2025 y 2026). Las tres suman los clientes con venta 2026.

## Indicador de bloque narrativo

El isotipo (`assets/img/isotipo-hd.png`, versión HD del isotipo de la raíz) se compone por bloque: I engranaje · II + copo superior · III completo. Aparece en la barra superior, en las tarjetas de la portada y en la transición de bloque, que solo se ejecuta al cambiar de bloque. Las vistas inactivas no se pintan (`visibility`) y cada vista puede registrar `DC.leave['id']` para detener temporizadores al salir.

## Datos editables nuevos (`config.js`)

- `DATA.gestionHitos`: grupo de trabajo, rondas por área (`arq` y `pres`: `{ rondas, tiempo }`, tiempo aproximado por ronda) y seguimiento transversal por código PR o cliente (vistas 07 y 08). Sin dato se muestra «Por completar».
- `DATA.transversal[].desde`: mes de 2026 en que se incorporó cada integrante; no figura en proyectos anteriores (la Planner Comercial, desde abril).
- Relación del cliente (`relCliente` en `derivados.js`): fidelizado y reactivado muestran desde cuándo es cliente (el histórico empieza en 2014); nuevo muestra la fecha de su primera compra.
- `DATA.proximosCierres`: próximos cierres de diciembre en la línea de tiempo (vista 08). Se muestran aparte y no suman a las ventas.
- `DATA.galeriaCompromiso`: fotografías de cada pilar de la vista 12 (Diversificación · Sinergia del grupo; `assets/img/compromiso/`, copiadas de *DIRECTORIO CO/assets/img/proyectos*).
