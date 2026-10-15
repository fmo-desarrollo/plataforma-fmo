/* ===== Puente reporte de profesionales → parrilla de asistencia =====
   El reporte que llena cada profesional guarda marcas por estudiante y fecha
   (data.asistencias[grupoId] = {roster, fechas, marks}) o, en modo de cargue
   grueso, solo el total de asistentes por sesión (g.totales[fecha]). La parrilla general
   vive en otra forma: institución × tipo de actividad × semana, con primaria
   y secundaria separadas.

   Este módulo traduce lo primero en lo segundo para que el reporte semanal
   alimente la parrilla sin recaptura manual.

   Qué NO se puede automatizar, y por qué se dice explícitamente en la UI:
   - Asignaciones cuya institución+programa no existe en la parrilla.
   - Casos donde una asignación calza con VARIAS filas de la parrilla (p. ej.
     dos clubes del mismo programa en la misma institución): la herramienta no
     puede saber a cuál grupo corresponde el reporte, así que lo deja al
     coordinador.
   - Indirectos y docentes: no salen del conteo de estudiantes. */

const norm_ = s => (s || '').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/\s+/g, ' ').trim();

/* Semana de la parrilla (etiqueta "DD-MM") que contiene una fecha ISO.
   Las etiquetas son el lunes de cada semana reportada. */
function semanaDeFecha(fechaISO, weekLabels) {
  const d = new Date(fechaISO + 'T12:00:00');
  if (isNaN(d)) return null;
  const year = d.getFullYear();
  // Lunes de la semana de esa fecha
  const lunes = new Date(d);
  lunes.setDate(d.getDate() - ((d.getDay() + 6) % 7));
  const dd = String(lunes.getDate()).padStart(2, '0');
  const mm = String(lunes.getMonth() + 1).padStart(2, '0');
  const etiqueta = dd + '-' + mm;
  return weekLabels.includes(etiqueta) ? etiqueta : null;
}

/* Nivel (primaria/secundaria) inferido del tipo de actividad de la parrilla. */
/* Nivel a partir de la propia asignación: si solo tiene cupos en un nivel,
   ese es el nivel. TeachLabs reporta docentes, no estudiantes. */
function nivelDeAsignacion(p) {
  if (/teachlabs/i.test((p && p.programa) || '')) return 'docentes';
  const pri = Number(p && p.primaria) || 0, sec = Number(p && p.secundaria) || 0;
  if (pri > 0 && !sec) return 'primaria';
  if (sec > 0 && !pri) return 'secundaria';
  return null;
}
function nivelDeActividad(actividad) {
  const a = norm_(actividad);
  if (a.includes('secundaria') || a.includes('bachillerato') || a.includes('media')) return 'secundaria';
  if (a.includes('primaria')) return 'primaria';
  return null;
}

/* Mapeo fijado por el coordinador: grupoId -> { registroId, nivel }.
   Resuelve de una vez los casos ambiguos (varias filas para la misma
   institución+programa, o tipo de actividad que no indica el nivel); a partir
   de entonces ese grupo se vuelca automáticamente. */
const MAPEO_KEY = 'fmo-asistencia-mapeo-v1';
window.cargarMapeoAsistencia = function () {
  try { return JSON.parse(localStorage.getItem(MAPEO_KEY)) || {}; } catch (e) { return {}; }
};
window.fijarMapeoAsistencia = function (grupoId, registroId, nivel) {
  const m = window.cargarMapeoAsistencia();
  if (registroId) m[grupoId] = { registroId, nivel }; else delete m[grupoId];
  try { localStorage.setItem(MAPEO_KEY, JSON.stringify(m)); } catch (e) {}
};

/* Empareja una asignación operativa con filas de la parrilla.
   La modalidad de la asignación ("Clubes", "Curricular", "Bootcamps"…) se usa
   para descartar filas de otra modalidad antes de declarar ambigüedad. */
function filasParrillaPara(asignacion, records) {
  // Misma clave tolerante que el editor de la parrilla (IE / I.E. / sede…):
  // la comparación exacta dejaba sin fila a "I.E. Cristo Rey" frente a
  // "IE Educativa Cristo Rey" y el envío fallaba.
  const clave = window.asisClaveRenglon || ((i, p) => norm_(i) + '||' + norm_(p));
  const k = clave(asignacion.institucion, asignacion.programa);
  const base = records
    .map((r, i) => ({ r, i }))
    .filter(x => clave(x.r.institucion, x.r.programa) === k);
  const fmt = asignacion.formato || asignacion.modalidad;
  if (base.length <= 1 || !fmt) return base;
  // "Clubes" debe calzar con "Club de primaria"; se compara por raíz.
  const raiz = norm_(fmt).replace(/e?s$/, '');
  const porModalidad = base.filter(x => norm_(x.r.actividad).includes(raiz));
  return porModalidad.length ? porModalidad : base;
}

/* Analiza TODO el estado de reportes y devuelve qué se puede volcar a la
   parrilla y qué requiere decisión humana.

   Devuelve también `celdas`: el resultado AGREGADO por celda de la parrilla
   (registroId + semana + nivel). Es la unidad correcta de volcado, porque
   varias asignaciones operativas pueden alimentar una misma fila de la
   parrilla (p. ej. 8 clubes de IE Llano de Córdoba caen en la misma celda):
   entre fechas de una semana se toma el máximo (son las mismas personas),
   pero entre GRUPOS distintos se SUMA. */
/* Presentes en una fecha. El total grueso es una entrada EXPLÍCITA del
   profesional (tiene su propio botón de revertir en el reporte), así que
   manda sobre las marcas: su caso de uso natural es corregir hacia arriba
   cuando asisten personas que no están en el listado. Las marcas se usan
   cuando no hay total para esa fecha.
   Esta precedencia debe ser IDÉNTICA a la de `totalDe` en reporte.jsx: si
   difieren, la pantalla muestra una cifra y se envía otra. */
function presentesEnFecha(g, f) {
  const t = g.totales && g.totales[f];
  if (typeof t === 'number') return t;
  const activos = (g.roster || []).filter(s => s.estado === 'activo');
  return activos.filter(s => g.marks && g.marks[s.id] && g.marks[s.id][f]).length;
}

window.analizarReportesAsistencia = function (data) {
  // Fuente EFECTIVA: incluye overlay, renglones agregados y arrays extendidos.
  const D = window.asistenciaEfectiva ? window.asistenciaEfectiva() : (window.ASISTENCIA_DATA || { weekLabels: [], records: [] });
  // Semanas válidas = reportadas + proyectadas hasta diciembre.
  const labels = window.ASISTENCIA_SEMANAS_TODAS || D.weekLabels;
  // Lectura segura del valor actual: las semanas proyectadas están más allá
  // del largo de los arrays efectivos hasta que alguien registra datos.
  const valorActual = (fila, nivel, semana) => {
    const i = labels.indexOf(semana);
    const arr = fila[nivel] || [];
    return (i >= 0 ? arr[i] : 0) || 0;
  };
  const asis = (data && data.asistencias) || {};
  const proyectos = (data && data.projects) || [];
  const listos = [];   // { grupoId, semana, registroId, campo, valor, ... }
  const manuales = []; // { grupoId, motivo, ... }

  Object.entries(asis).forEach(([grupoId, g]) => {
    if (!g || !g.fechas || !g.fechas.length) return;
    const asignacion = proyectos.find(p => p.id === grupoId);
    if (!asignacion) { manuales.push({ grupoId, motivo: 'La asignación ya no existe en la parrilla operativa' }); return; }

    // Mapeo explícito del coordinador: tiene prioridad sobre la heurística.
    const mapeo = window.cargarMapeoAsistencia()[grupoId];
    if (mapeo) {
      const iFila = D.records.findIndex((r, i) => window.asisRecordId(r, i) === mapeo.registroId);
      const fila = iFila >= 0 ? D.records[iFila] : null;
      if (fila) {
        const porSemanaM = {};
        g.fechas.forEach(f => {
          const semana = semanaDeFecha(f, labels);
          if (!semana) return;
          porSemanaM[semana] = Math.max(porSemanaM[semana] || 0, presentesEnFecha(g, f));
        });
        Object.keys(porSemanaM).forEach(semana => {
          const actual = valorActual(fila, mapeo.nivel, semana);
          listos.push({
            grupoId, semana, nivel: mapeo.nivel, viaMapeo: true,
            registroId: mapeo.registroId,
            institucion: fila.institucion, actividad: fila.actividad, programa: fila.programa,
            valorReportado: porSemanaM[semana], valorEnParrilla: actual,
            cambia: porSemanaM[semana] !== actual,
          });
        });
        if (Object.keys(porSemanaM).length) return;
      }
    }

    let candidatas = [];
    if (window.asisVinculos) {
      const ids = window.asisVinculos(proyectos, D.records).deAsignacion.get(grupoId) || [];
      candidatas = D.records.map((r, i) => ({ r, i })).filter(x => ids.includes(window.asisRecordId(x.r, x.i)));
    }
    if (!candidatas.length) candidatas = filasParrillaPara(asignacion, D.records);
    // Sin renglón: se crea desde la asignación (misma regla que al guardar
    // una asignación nueva) en vez de bloquear al profesional.
    if (!candidatas.length && window.asisCrearRenglonDesdeAsignacion && window.asisCrearRenglonDesdeAsignacion(asignacion)) {
      const D2 = window.asistenciaEfectiva ? window.asistenciaEfectiva() : D;
      D.records = D2.records;
      candidatas = filasParrillaPara(asignacion, D.records);
    }
    if (!candidatas.length) {
      manuales.push({ grupoId, institucion: asignacion.institucion, programa: asignacion.programa,
        motivo: 'No hay una fila en la parrilla de asistencia para esa institución y programa' });
      return;
    }

    // Presentes por semana (máximo de la semana: es la métrica que usa la
    // parrilla, no la suma de sesiones, porque son las mismas personas).
    const porSemana = {};
    g.fechas.forEach(f => {
      const semana = semanaDeFecha(f, labels);
      if (!semana) return;
      porSemana[semana] = Math.max(porSemana[semana] || 0, presentesEnFecha(g, f));
    });
    const semanas = Object.keys(porSemana);
    if (!semanas.length) {
      manuales.push({ grupoId, institucion: asignacion.institucion,
        motivo: 'Las fechas registradas no caen en ninguna semana de la parrilla' });
      return;
    }

    // Si la asignación es de un solo nivel, se descartan las filas del otro.
    const nivelAsig = nivelDeAsignacion(asignacion);
    if (candidatas.length > 1 && nivelAsig && nivelAsig !== 'docentes') {
      const delNivel = candidatas.filter(c => nivelDeActividad(c.r.actividad) === nivelAsig);
      if (delNivel.length) candidatas = delNivel;
    }
    if (candidatas.length > 1) {
      manuales.push({ grupoId, institucion: asignacion.institucion, programa: asignacion.programa,
        motivo: `La parrilla tiene ${candidatas.length} filas para esa institución y programa: elige a cuál corresponde este grupo y se recordará.`,
        opciones: candidatas.map(c => ({ registroId: window.asisRecordId(c.r, c.i), actividad: c.r.actividad,
          nivel: nivelDeActividad(c.r.actividad) })),
        semanas: porSemana });
      return;
    }

    const fila = candidatas[0].r;
    const iFilaUnica = candidatas[0].i;
    const nivel = nivelAsig === 'docentes' ? 'docentes' : (nivelDeActividad(fila.actividad) || nivelAsig);
    if (!nivel) {
      manuales.push({ grupoId, institucion: asignacion.institucion,
        motivo: `El tipo de actividad "${fila.actividad}" no dice si es primaria o secundaria: indícalo y se recordará.`,
        opciones: [
          { registroId: window.asisRecordId(fila, iFilaUnica), actividad: fila.actividad + ' · primaria', nivel: 'primaria' },
          { registroId: window.asisRecordId(fila, iFilaUnica), actividad: fila.actividad + ' · secundaria', nivel: 'secundaria' },
        ],
        semanas: porSemana });
      return;
    }
    semanas.forEach(semana => {
      const actual = valorActual(fila, nivel, semana);
      listos.push({
        grupoId, semana, nivel,
        registroId: window.asisRecordId(fila, iFilaUnica),
        institucion: fila.institucion, actividad: fila.actividad, programa: fila.programa,
        valorReportado: porSemana[semana], valorEnParrilla: actual,
        cambia: porSemana[semana] !== actual,
      });
    });
  });

  return { listos, manuales, totalGrupos: Object.keys(asis).length, celdas: agregarCeldas(listos, proyectos, D) };
};

/* Agrupa las entradas de `listos` por celda de parrilla y suma entre grupos.
   Además calcula cuántas asignaciones alimentan esa celda y cuántas han
   reportado la semana, para no escribir cifras parciales en silencio. */
function agregarCeldas(listos, proyectos, D) {
  // Cuántas asignaciones operativas alimentan cada fila de la parrilla.
  const alimentan = {};
  // Cuántas asignaciones alimentan cada fila. Cuando el Excel repite la misma
  // fila varias veces (un club por fila), las asignaciones se reparten entre
  // ellas: exigir que TODAS reporten en cada copia sería imposible de cumplir.
  const copiasDe = {};
  D.records.forEach((r, i) => {
    const clave = [r.programa, r.institucion].join('||');
    copiasDe[clave] = (copiasDe[clave] || 0) + 1;
  });
  D.records.forEach((r, i) => {
    const id = window.asisRecordId(r, i);
    const clave = [r.programa, r.institucion].join('||');
    const nAsig = proyectos.filter(p => p.institucion && norm_(p.institucion) === norm_(r.institucion)
      && norm_(p.programa) === norm_(r.programa)).length;
    alimentan[id] = Math.max(1, Math.round(nAsig / (copiasDe[clave] || 1)));
  });

  const mapa = {};
  listos.forEach(x => {
    const clave = x.registroId + '@@' + x.semana + '@@' + x.nivel;
    if (!mapa[clave]) {
      mapa[clave] = {
        registroId: x.registroId, semana: x.semana, nivel: x.nivel,
        institucion: x.institucion, actividad: x.actividad, programa: x.programa,
        valorEnParrilla: x.valorEnParrilla,
        // SUMA entre grupos distintos, no reemplazo.
        valorReportado: 0,
        grupos: [],
        gruposQueAlimentan: alimentan[x.registroId] || 1,
      };
    }
    mapa[clave].valorReportado += x.valorReportado;
    mapa[clave].grupos.push(x.grupoId);
  });

  return Object.values(mapa).map(c => {
    // ¿Reportaron todas las asignaciones que alimentan esta fila?
    const completo = c.grupos.length >= c.gruposQueAlimentan;
    // Escribir una suma parcial por debajo de lo que ya hay destruye la cifra
    // de cohorte: se marca como "requiere confirmación" en vez de aplicarse.
    const bajaElValor = c.valorReportado < c.valorEnParrilla;
    return { ...c,
      completo,
      cambia: c.valorReportado !== c.valorEnParrilla,
      requiereConfirmacion: !completo || bajaElValor,
      motivoConfirmacion: !completo
        ? `Solo ${c.grupos.length} de ${c.gruposQueAlimentan} grupos que alimentan «${c.institucion} · ${c.actividad}» han reportado la semana ${c.semana}: la cifra quedaría incompleta.`
        : (bajaElValor ? `El valor reportado (${c.valorReportado}) es menor que el que ya tiene la parrilla (${c.valorEnParrilla}) en «${c.institucion} · ${c.actividad}», semana ${c.semana}.` : null),
    };
  });
}

/* Aplica al overlay de la parrilla los conteos agregados por celda.
   `forzar: true` incluye también las celdas marcadas como "requiere
   confirmación" (reporte incompleto o que baja el valor existente). */
window.volcarReportesAParrilla = function (data, opciones) {
  const forzar = !!(opciones && opciones.forzar);
  const soloGrupo = opciones && opciones.grupoId;
  const { celdas } = window.analizarReportesAsistencia(data);
  let candidatas = celdas.filter(c => c.cambia);
  if (soloGrupo) candidatas = candidatas.filter(c => c.grupos.includes(soloGrupo));
  const pendientes = candidatas.filter(c => c.requiereConfirmacion);
  const aplicar = forzar ? candidatas : candidatas.filter(c => !c.requiereConfirmacion);
  if (!aplicar.length) return { aplicados: 0, pendientes, detalle: [] };

  let raw = null;
  try { raw = JSON.parse(localStorage.getItem('fmo-asistencia-edits-v1')); } catch (e) {}
  // Normaliza a v2 aceptando el formato antiguo (objeto plano de celdas).
  const edits = !raw ? { v: 2, celdas: {}, meta: {}, nuevos: [] }
    : (raw.v ? { v: 2, celdas: raw.celdas || {}, meta: raw.meta || {}, nuevos: raw.nuevos || [] }
             : { v: 2, celdas: raw, meta: {}, nuevos: [] });
  aplicar.forEach(c => {
    const reg = { ...(edits.celdas[c.registroId] || {}) };
    const wk = { ...(reg[c.semana] || {}) };
    wk[c.nivel === 'primaria' ? 'p' : c.nivel === 'docentes' ? 'd' : 's'] = c.valorReportado;
    reg[c.semana] = wk;
    edits.celdas[c.registroId] = reg;
  });
  try { localStorage.setItem('fmo-asistencia-edits-v1', JSON.stringify(edits)); } catch (e) {}
  window.dispatchEvent(new CustomEvent('fmo-asistencia-changed'));
  return {
    aplicados: aplicar.length,
    pendientes: forzar ? [] : pendientes,
    detalle: aplicar.map(c => `${c.semana} ${c.nivel}: ${c.valorEnParrilla} → ${c.valorReportado}` +
      (c.grupos.length > 1 ? ` (suma de ${c.grupos.length} grupos)` : '')),
  };
};
