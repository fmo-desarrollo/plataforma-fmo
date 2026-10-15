/* Renombres de proyectos hechos en la app — propagación en cadena.
   El nombre del proyecto formal es la llave que une Proyectos con
   asignaciones, parrilla de asistencia, aliados y bot. Cuando se renombra en
   "Editar proyecto" se registra { viejo: nuevo } en opData.renombres (se
   persiste con el resto del estado) y fmoAplicarRenombres() reescribe, en
   memoria, todas las fuentes horneadas que traen el nombre como texto:
     - PARRILLA_TO_FORMAL (valores)          → asistencia sin proyectoFormal
     - ASISTENCIA_DATA.records.proyectoFormal
     - PROYECTOS_2026 (semilla del Excel)    → evita que reaparezca el viejo
     - ALIADOS_2026.projects, PROYECTOS_SIN_ASISTENCIA
   Es idempotente y sigue cadenas (A→B→C). */
window.FMO_RENOMBRES_APP = window.FMO_RENOMBRES_APP || {};

window.fmoNombreFormal = function (n) {
  const R = window.FMO_RENOMBRES_APP || {};
  let x = n, g = 0;
  while (x && R[x] && R[x] !== x && g++ < 20) x = R[x];
  return x;
};

window.fmoAplicarRenombres = function (renombres) {
  if (renombres) Object.assign(window.FMO_RENOMBRES_APP, renombres);
  const R = window.FMO_RENOMBRES_APP;
  if (!Object.keys(R).length) return;
  const f = window.fmoNombreFormal;
  const MAP = window.PARRILLA_TO_FORMAL || {};
  Object.keys(MAP).forEach(k => { if (MAP[k]) MAP[k] = f(MAP[k]); });
  ((window.ASISTENCIA_DATA || {}).records || []).forEach(r => {
    if (r.proyectoFormal) r.proyectoFormal = f(r.proyectoFormal);
  });
  const seed = window.PROYECTOS_2026 || [];
  const nombres = new Set(seed.map(p => p.name));
  seed.forEach(p => { const n = f(p.name); if (n !== p.name && !nombres.has(n)) { nombres.delete(p.name); p.name = n; nombres.add(n); } });
  (window.ALIADOS_2026 || []).forEach(a => { if (Array.isArray(a.projects)) a.projects = [...new Set(a.projects.map(f))]; });
  if (Array.isArray(window.PROYECTOS_SIN_ASISTENCIA)) window.PROYECTOS_SIN_ASISTENCIA = window.PROYECTOS_SIN_ASISTENCIA.map(f);
};

/* Registra un renombre nuevo: reapunta renombres previos que terminaban en
   el nombre viejo y evita ciclos si se vuelve a un nombre anterior. */
window.fmoRegistrarRenombre = function (renombres, viejo, nuevo) {
  const R = { ...(renombres || {}) };
  if (!viejo || !nuevo || viejo === nuevo) return R;
  delete R[nuevo];
  Object.keys(R).forEach(k => { if (R[k] === viejo) R[k] = nuevo; });
  R[viejo] = nuevo;
  window.FMO_RENOMBRES_APP = {};
  window.fmoAplicarRenombres(R);
  return R;
};
