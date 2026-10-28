/* ===== Metas 2026 — monitoreo de metas institucionales del año =====
   Cada meta trae indicador, valor meta, responsable, monitoreo, hitos, capacidades.
   Algunas se alimentan en vivo de otros datos (docentes ← TeachLabs, instituciones ← parrilla). */

/* Totales autoritativos de asistencia — regenerados desde el Excel de asistencia
   con corte en la semana 07-09-2026 (28 semanas), validados contra la fila
   "Total intervención en semana" del propio archivo.
   directos   = cobertura directa (Σ del máximo semanal por institución: las
                mismas personas no se acumulan semana a semana en un mismo
                espacio). Se discrimina por nivel en `directosPrimaria` y
                `directosSecundaria`; su suma (6.884) excede el total porque
                el pico de primaria y el de secundaria no caen en la misma
                semana en todas las instituciones.
   indirectos = total reportado en la última semana (también el máximo).
   docentes   = total reportado en la última semana (también el máximo). */
window.ASISTENCIA_TOTALS = { directos: 6424, directosPrimaria: 4425, directosSecundaria: 2459, indirectos: 10768, docentes: 312 };
/* Total autoritativo de instituciones/espacios intervenidos (curado): 62.
   3 TCREA + 24 Clubes Medellín + 12 La Ceja + 11 El Carmen + 2 El Retiro + 2 Barbosa
   + 4 Coopprogresa + 1 Corp. Hogar + 1 Santa Juana + 1 Marina Orth + 1 Ratón de Biblioteca.
   Excluye Corporación Bedoya (marginal), Nicolás Jordán y Benedikta. */
// 23-10-2026: YA NO SE USA. El total sale de window.totalEspaciosFormacion() (data.jsx): suma de
// «espaciosFormacion» de los proyectos (columna F, hoy 78), editable en cada proyecto.
window.INSTITUCIONES_TOTAL = 77;
/* 23-09-2026: 77 = suma de la columna F "Espacios de formación" de la hoja
   "Aliados y Proyectos" (202060621_FMO_Proyectos2026.xlsx). Reemplaza el 62
   anterior. Benedikta, Nicolás Jordán y los vacacionales traen su número en la
   columna G y no suman aquí, igual que en el archivo. */

/* Recursos movilizados = suma del aporte de los aliados en los proyectos
   formalizados (columna E, filas de tipo "Proyecto"; las donaciones directas
   no entran). Lee la ficha viva si se editó en la app. */
window.recursosMovilizados = function () {
  const live = window.__FMO_OPDATA && window.__FMO_OPDATA.formalProjects;
  const P = (live && live.length ? live : window.PROYECTOS_2026) || [];
  return P.reduce((s, p) => s + (Number(p.monto) || 0), 0);
};
/* Meta de ingresos ← hoja Ingresos 2026 (data_ingresos.js). Misma base que el
   presupuesto de la Junta (incluye excedentes 2025):
   cierre   = «Estimado cierre 2026» (MO + operacionales + no operacionales)
   recibido = ejecutado a la fecha + excedentes 2025. */
window.ingresosParaMeta = function () {
  const D = window.INGRESOS_2026; if (!D) return null;
  const C = D.comp, T = D.totales, tot = k => C.mo[k] + C.oper[k] + C.noOper[k];
  // 28-10-2026: si los excedentes 2025 ya vienen dentro del ejecutado, no se suman otra vez.
  return { cierre: tot('estimado'), recibido: T.excedentesIncluidos ? T.ejecutado : T.ejecutado + T.excedentes2025, junta: tot('junta'), corte: D.corte };
};
window.fmtMillones = function (v) {
  const m = (Number(v) || 0) / 1e6;
  return '$' + m.toLocaleString('es-CO', { maximumFractionDigits: m >= 100 ? 0 : 1 }) + ' M';
};

window.METAS_2026 = [
  {
    id: 'beneficiarios',
    indicador: 'Número de beneficiarios directos',
    metaLabel: '5.797 estudiantes directos',
    meta: 5797,
    unidad: 'directos',
    detalle: 'Estudiantes que participan directamente en los espacios de formación',
    valorActual: 6499,
    responsable: 'Dirección Ejecutiva',
    monitoreo: 'Sergio Hernández',
    fuente: 'total-directos',
    capacidades: 'Sistema de asistencia por institución, medición de cobertura directa (máx. semanal por institución).',
    hitos: [
      { label: 'Línea base de cobertura Q1', fecha: '2026-03-31', done: true },
      { label: 'Corte de medición semestral', fecha: '2026-06-30', done: true },
      { label: 'Corte Q3', fecha: '2026-09-30', done: false },
      { label: 'Consolidado anual de cobertura', fecha: '2026-12-15', done: false },
    ],
  },
  {
    id: 'beneficiarios-indirectos',
    indicador: 'Número de beneficiarios indirectos',
    metaLabel: '3.200 beneficiarios indirectos',
    meta: 3200,
    unidad: 'indirectos',
    detalle: 'Estudiantes alcanzados indirectamente a través de los docentes formados',
    valorActual: 10768,
    responsable: 'Dirección Ejecutiva',
    monitoreo: 'Sofía Barrios',
    fuente: 'total-indirectos',
    capacidades: 'Programa TeachLabs, formación docente con efecto multiplicador en aula. Cuando la plataforma esté funcional, este dato se alimentará automáticamente del campo "estudiantes a cargo" de las asistencias docentes.',
    hitos: [
      { label: 'Estimación desde dato del año', fecha: '2026-06-30', done: true },
      { label: 'Captura vía planillas de asistencia docente', fecha: '2026-12-15', done: false },
    ],
  },
  {
    id: 'becarios',
    indicador: 'Número de becarios',
    metaLabel: '22 en educación superior y 5 en inglés',
    meta: 27,
    unidad: 'becarios',
    detalle: '22 educación superior · 5 inglés',
    valorActual: 25,
    responsable: 'Nathalia Otalvaro',
    monitoreo: 'Dolly Montoya',
    fuente: 'manual',
    capacidades: 'Programa de Becas actualizado, red de aliados universitarios, esquema de Planes Padrino para sostenibilidad.',
    hitos: [
      { label: 'Convocatoria educación superior', fecha: '2026-02-15', done: true },
      { label: 'Adjudicación de becas de inglés', fecha: '2026-04-30', done: true },
      { label: 'Seguimiento a permanencia', fecha: '2026-09-30', done: false },
    ],
  },
  {
    id: 'instituciones',
    indicador: 'Número de instituciones educativas a impactar',
    metaLabel: '54 instituciones y espacios de formación',
    meta: 54,
    unidad: 'instituciones',
    detalle: 'Instituciones educativas y espacios de formación',
    fuente: 'auto-instituciones',
    responsable: 'Coordinadores de programa',
    monitoreo: 'Daniel Bustamante',
    capacidades: 'Presencia en 8 municipios, 24 clubes de la Alcaldía de Medellín, convenios con secretarías de educación.',
    hitos: [
      { label: 'Firma de convenios municipales', fecha: '2026-02-28', done: true },
      { label: 'Apertura de clubes Medellín (24 IE)', fecha: '2026-04-15', done: true },
      { label: 'Vinculación de nuevas IE', fecha: '2026-08-31', done: false },
    ],
  },
  {
    id: 'docentes',
    indicador: 'Número de docentes y formadores a impactar',
    metaLabel: '195 docentes',
    meta: 195,
    unidad: 'docentes',
    detalle: 'Docentes formados (principalmente vía TeachLabs)',
    valorActual: 319,
    fuente: 'total-docentes',
    responsable: 'Sofía Barrios',
    monitoreo: 'Manuela Mazo',
    capacidades: 'Programa TeachLabs, mallas de formación docente, bootcamps y acompañamiento en aula.',
    hitos: [
      { label: 'Inicio formación TeachLabs', fecha: '2026-02-09', done: true },
      { label: 'Corte semestral de docentes', fecha: '2026-06-30', done: true },
      { label: 'Cierre de cohortes docentes', fecha: '2026-11-30', done: false },
    ],
  },
  {
    id: 'proyectos',
    indicador: 'Número de proyectos a ejecutar',
    metaLabel: '22 proyectos con impacto social',
    meta: 22,
    unidad: 'proyectos',
    detalle: 'Mediante convenios, donaciones y acuerdos',
    fuente: 'auto-proyectos',
    responsable: 'Daniel Bustamante',
    monitoreo: 'Henry García',
    capacidades: 'Banco de Proyectos y Propuestas, base de aliados, capacidad de formulación y gestión comercial.',
    hitos: [
      { label: 'Pipeline de proyectos definido', fecha: '2026-03-15', done: true },
      { label: 'Corte de proyectos firmados Q2', fecha: '2026-06-30', done: true },
      { label: 'Meta de proyectos ejecutados', fecha: '2026-12-15', done: false },
    ],
  },
  {
    id: 'evento-propio',
    indicador: 'Número de eventos propios',
    metaLabel: 'Un Foro Educativo de ciudad',
    meta: 1,
    unidad: 'evento',
    detalle: 'Foro Educativo de ciudad',
    valorActual: 0,
    responsable: 'Sergio Hernández',
    monitoreo: 'Luisa Vélez',
    fuente: 'auto-eventos-propios',
    capacidades: 'Experiencia en eventos 2025, red de aliados académicos y empresariales, equipo de comunicaciones.',
    hitos: [
      { label: 'Comité organizador conformado', fecha: '2026-05-30', done: true },
      { label: 'Definición de tema y agenda', fecha: '2026-07-31', done: false },
      { label: 'Realización del Foro', fecha: '2026-10-30', done: false },
    ],
  },
  {
    id: 'eventos-externos',
    indicador: 'Número de eventos externos',
    metaLabel: '34 participaciones en eventos',
    meta: 34,
    unidad: 'participaciones',
    detalle: 'Participación en eventos de ciudad, región e internacionales',
    valorActual: 19,
    responsable: 'Luisa Vélez',
    monitoreo: 'Comunicaciones',
    fuente: 'auto-eventos-externos',
    capacidades: 'Posicionamiento institucional, Equipo Élite de Robótica, presencia en ecosistemas de interés.',
    hitos: [
      { label: 'Participaciones Q1', fecha: '2026-03-31', done: true },
      { label: 'Corte semestral', fecha: '2026-06-30', done: true },
      { label: 'Meta anual de participaciones', fecha: '2026-12-15', done: false },
    ],
  },
  /* 15-10-2026: metas agregadas (solo la meta propuesta, sin
     resultados). Avance manual desde el editor de cada meta; responsables por definir. */
  {
    id: 'equipo',
    indicador: 'Profesionales del equipo de trabajo de la Fundación',
    metaLabel: '21 profesionales (más los contratistas de los proyectos)',
    meta: 21, unidad: 'profesionales', valorActual: 0, fuente: 'manual',
    detalle: '',
    responsable: 'Por definir', monitoreo: 'Por definir', capacidades: '', hitos: [],
  },
  {
    id: 'municipios',
    indicador: 'Municipios con impacto',
    metaLabel: 'Impacto en 11 municipios',
    meta: 11, unidad: 'municipios', valorActual: 0, fuente: 'manual',
    detalle: 'La Ceja, El Retiro, El Carmen de Viboral, Medellín, El Bagre, Barbosa, Nuquí, Quibdó, Tarso, Remedios y Segovia.',
    responsable: 'Por definir', monitoreo: 'Por definir', capacidades: '', hitos: [],
  },
  {
    id: 'podios-robotica',
    indicador: 'Podios en competencias de robótica',
    metaLabel: '13 o más podios en competencias de robótica',
    meta: 13, unidad: 'podios', valorActual: 0, fuente: 'manual',
    detalle: '',
    responsable: 'Por definir', monitoreo: 'Por definir', capacidades: '', hitos: [],
  },
  {
    id: 'proyecto-robotica',
    indicador: 'Proyecto de robótica funcional desarrollado',
    metaLabel: '1 proyecto de robótica funcional',
    meta: 1, unidad: 'proyecto', valorActual: 0, fuente: 'manual',
    detalle: '',
    responsable: 'Por definir', monitoreo: 'Por definir', capacidades: '', hitos: [],
  },
  {
    id: 'innovacion',
    indicador: 'Innovación propia en el mercado',
    metaLabel: '1 innovación propia en el mercado',
    meta: 1, unidad: 'innovación', valorActual: 0, fuente: 'manual',
    detalle: '',
    responsable: 'Por definir', monitoreo: 'Por definir', capacidades: '', hitos: [],
  },
  {
    id: 'campanas',
    indicador: 'Campañas de comunicaciones de alto alcance',
    metaLabel: '2 campañas de comunicaciones de alto alcance',
    meta: 2, unidad: 'campañas', valorActual: 0, fuente: 'manual',
    detalle: '',
    responsable: 'Por definir', monitoreo: 'Por definir', capacidades: '', hitos: [],
  },
  {
    id: 'aliados-nuevos',
    indicador: 'Aliados nuevos con convenios firmados',
    metaLabel: '2 aliados nuevos con convenios firmados',
    meta: 2, unidad: 'aliados', valorActual: 0, fuente: 'manual',
    detalle: '',
    responsable: 'Por definir', monitoreo: 'Por definir', capacidades: '', hitos: [],
  },
  {
    id: 'ponencia',
    indicador: 'Ponencia de educación realizada',
    metaLabel: '1 ponencia de educación realizada',
    meta: 1, unidad: 'ponencia', valorActual: 0, fuente: 'manual',
    detalle: '',
    responsable: 'Por definir', monitoreo: 'Por definir', capacidades: '', hitos: [],
  },
  {
    id: 'recursos',
    indicador: 'Recursos totales a invertir',
    metaLabel: '$2.991.308.502 a invertir',
    meta: 2991308502, unidad: 'pesos', valorActual: 0, fuente: 'auto-ingresos', // ← hoja Ingresos 2026
    detalle: '',
    responsable: 'Por definir', monitoreo: 'Por definir', capacidades: '', hitos: [],
  },
];
