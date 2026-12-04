/* ===== Editor de la parrilla de asistencia =====
   Permite editar la parrilla completa con la MISMA estructura del Excel:
   los datos del renglón (programa · aliado/proyecto · institución · tipo de
   actividad) y los números por semana (primaria, secundaria, indirectos,
   docentes). También permite AGREGAR renglones nuevos y registrar semanas
   proyectadas hasta diciembre.

   Todo se guarda en localStorage como OVERLAY sobre el archivo horneado
   (`window.ASISTENCIA_DATA`), no lo reemplaza: así un recargue del Excel no
   borra lo editado y cada cambio queda trazable y reversible.

   Estructura del overlay (v2):
   { v:2,
     celdas: { "<idRegistro>": { "<semana>": {p,s,i,d} } },   // números
     meta:   { "<idRegistro>": {programa,proyecto,institucion,actividad} },
     nuevos: [ {id,programa,proyecto,institucion,actividad} ] }             */

const ASIS_EDIT_KEY = 'fmo-asistencia-edits-v1';

/* ---------- Semanas proyectadas ----------
   El archivo llega hasta la última semana reportada; estas son los lunes
   siguientes hasta fin de año, para poder registrar asistencia de semanas que
   aún no vienen en el Excel. Solo aparecen en las vistas cuando tienen datos
   (ver `asistenciaEfectiva`), para no ensuciar gráficas con columnas vacías. */
function generarSemanasHastaDiciembre(ultimaEtiqueta, anio) {
  if (!ultimaEtiqueta) return [];
  const [dd, mm] = ultimaEtiqueta.split('-').map(Number);
  const cur = new Date(anio, mm - 1, dd, 12, 0, 0);
  const out = [];
  const fin = new Date(anio, 11, 31, 12, 0, 0);
  cur.setDate(cur.getDate() + 7);
  while (cur <= fin) {
    out.push(String(cur.getDate()).padStart(2, '0') + '-' + String(cur.getMonth() + 1).padStart(2, '0'));
    cur.setDate(cur.getDate() + 7);
  }
  return out;
}
const _baseLabels = (window.ASISTENCIA_DATA || {
  weekLabels: []
}).weekLabels || [];
window.ASISTENCIA_SEMANAS_PROYECTADAS = generarSemanasHastaDiciembre(_baseLabels[_baseLabels.length - 1], 2026);
/* Todas las semanas editables: reportadas + proyectadas. */
window.ASISTENCIA_SEMANAS_TODAS = [..._baseLabels, ...window.ASISTENCIA_SEMANAS_PROYECTADAS];

/* ---------- Identidad de renglón ----------
   programa+proyecto+institución+actividad NO es única: el Excel trae 4 filas
   idénticas de "IE LLano de Cordoba · Robótica · Clubes semanales Primaria"
   (una por club). El id incluye el número de ocurrencia; sin él, editar una
   celda afectaría a las cuatro. Se calcula sobre el archivo horneado y NO
   cambia aunque se editen los campos de texto (si dependiera del texto, un
   renombre perdería los números ya registrados). */
function construirIdsAsis(records) {
  const vistos = {};
  return records.map(r => {
    const base = [r.programa, r.proyecto, r.institucion, r.actividad].join('||');
    vistos[base] = (vistos[base] || 0) + 1;
    return vistos[base] > 1 ? base + '||#' + vistos[base] : base;
  });
}
window.ASISTENCIA_IDS = construirIdsAsis((window.ASISTENCIA_DATA || {
  records: []
}).records);
function asisRecordId(r, idx) {
  if (r && r._id) return r._id; // renglón agregado desde la app
  const records = (window.ASISTENCIA_DATA || {
    records: []
  }).records;
  const i = typeof idx === 'number' ? idx : records.indexOf(r);
  if (i >= 0 && window.ASISTENCIA_IDS[i]) return window.ASISTENCIA_IDS[i];
  return [r.programa, r.proyecto, r.institucion, r.actividad].join('||');
}
function loadAsisEdits() {
  let raw = null;
  try {
    raw = JSON.parse(localStorage.getItem(ASIS_EDIT_KEY));
  } catch (e) {}
  if (!raw) return {
    v: 2,
    celdas: {},
    meta: {},
    nuevos: []
  };
  // Migración del formato v1 (objeto plano de celdas).
  if (!raw.v) return {
    v: 2,
    celdas: raw,
    meta: {},
    nuevos: []
  };
  return {
    v: 2,
    celdas: raw.celdas || {},
    meta: raw.meta || {},
    nuevos: raw.nuevos || []
  };
}
function saveAsisEdits(o) {
  try {
    localStorage.setItem(ASIS_EDIT_KEY, JSON.stringify(o));
  } catch (e) {}
}

/* Avance de carga por semana: una semana está CERRADA cuando reportó al
   menos el 80 % de los renglones que venían activos (con datos en alguna de
   las 4 semanas previas). Mientras no se cierre, los KPI de "última semana"
   usan la última cerrada y la semana en curso se muestra como "en carga",
   para que un reporte parcial no se lea como una caída de asistencia. Se
   aplica SIEMPRE, haya o no ediciones locales. */
function asisAvanceCarga(records, n) {
  const UMBRAL_CIERRE = 0.8;
  // Reportó = trae número en esa semana (aunque sea 0) o cualquier valor > 0.
  const tiene = (r, i) => !!((r.reportado || [])[i] || (r.primaria || [])[i] || (r.secundaria || [])[i] || (r.indirectos || [])[i] || (r.docentes || [])[i]);
  const avance = [];
  for (let i = 0; i < n; i++) {
    // Renglón activo = reportó en al menos 3 de las 4 semanas anteriores. Los
    // bootcamps rotativos (una semana sí, otra no) dejan celdas vacías que no
    // son falta de reporte; con "al menos 1 de 4" contaban como pendientes y la
    // semana nunca llegaba al 80 % (Excel 5, oct-2026).
    const esperados = records.filter(r => {
      let c = 0;
      for (let k = Math.max(0, i - 4); k < i; k++) if (tiene(r, k)) c++;
      return c >= Math.min(3, i);
    });
    const reportados = esperados.filter(r => tiene(r, i)).length;
    avance.push({
      esperados: esperados.length,
      reportados,
      pct: esperados.length ? reportados / esperados.length : 1
    });
  }
  let cerrada = n - 1;
  while (cerrada > 0 && avance[cerrada].pct < UMBRAL_CIERRE) cerrada--;
  return {
    avance,
    semanaCerrada: cerrada,
    umbralCierre: UMBRAL_CIERRE
  };
}

/* Fuente efectiva = archivo horneado + overlay. La consumen las vistas, el
   KPI de cobertura y el bot, para que lo editado se vea en todas partes. */
/* Proyectos cerrados (window.ASIS_CIERRES): desde la semana de cierre no
   cuenta asistencia. 22-10-2026: se aplica SIEMPRE (antes, un navegador sin
   ediciones devolvía la parrilla sin revisar los cierres) y reconoce el
   proyecto por su nombre en la parrilla o por su nombre formal (con
   renombres), no solo por el texto exacto. Devuelve el mismo renglón si no le
   aplica ningún cierre. */
function asisAplicarCierres(r, semanas) {
  const C = window.ASIS_CIERRES || [];
  if (!C.length) return r;
  const nk = v => String(v || '').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').trim();
  const formal = nk(window.asisFormalDeRegistro ? window.asisFormalDeRegistro(r) : '');
  let out = r;
  C.forEach(c => {
    if (nk(r.programa) !== nk(c.programa)) return;
    if (nk(r.proyecto) !== nk(c.proyecto) && formal !== nk(window.fmoNombreFormal ? window.fmoNombreFormal(c.proyecto) : c.proyecto) && formal !== nk(c.proyecto)) return;
    const i0 = semanas.indexOf(c.desde);
    if (i0 < 0) return;
    const corta = a => (a || []).map((v, i) => i >= i0 ? 0 : v);
    out = {
      ...out,
      primaria: corta(out.primaria),
      secundaria: corta(out.secundaria),
      indirectos: corta(out.indirectos),
      docentes: corta(out.docentes),
      reportado: corta(out.reportado),
      series: corta(out.series)
    };
  });
  return out;
}
window.asisAplicarCierres = asisAplicarCierres;
window.asistenciaEfectiva = function () {
  const D = window.ASISTENCIA_DATA || {
    weekLabels: [],
    records: []
  };
  const base = D.weekLabels || [];
  const ed = loadAsisEdits();
  const nCeldas = Object.keys(ed.celdas).length,
    nMeta = Object.keys(ed.meta).length;
  if (!nCeldas && !nMeta && !ed.nuevos.length) {
    if (!D.__cierres) {
      D.__cierres = D.records.map(r => asisAplicarCierres(r, base));
      D.__avance = asisAvanceCarga(D.__cierres, base.length);
    }
    return {
      ...D,
      records: D.__cierres,
      ...D.__avance
    };
  }
  const todas = window.ASISTENCIA_SEMANAS_TODAS;
  const pad = arr => {
    const a = [...(arr || [])];
    while (a.length < todas.length) a.push(0);
    return a;
  };
  function aplicar(r, id) {
    const m = ed.meta[id];
    const primaria = pad(r.primaria),
      secundaria = pad(r.secundaria);
    const indirectos = pad(r.indirectos),
      docentes = pad(r.docentes);
    const reportado = pad(r.reportado);
    const e = ed.celdas[id];
    if (e) Object.entries(e).forEach(([semana, v]) => {
      const i = todas.indexOf(semana);
      if (i < 0) return;
      if (v.p != null) primaria[i] = v.p;
      if (v.s != null) secundaria[i] = v.s;
      if (v.i != null) indirectos[i] = v.i;
      if (v.d != null) docentes[i] = v.d;
      if (v.p != null || v.s != null || v.i != null || v.d != null) reportado[i] = 1;
    });
    // Proyectos cerrados: misma regla en los dos caminos (asisAplicarCierres),
    // sobre el renglón ya editado, aunque haya ediciones guardadas en el navegador.
    return asisAplicarCierres({
      ...r,
      programa: m && m.programa != null ? m.programa : r.programa,
      proyecto: m && m.proyecto != null ? m.proyecto : r.proyecto,
      institucion: m && m.institucion != null ? m.institucion : r.institucion,
      actividad: m && m.actividad != null ? m.actividad : r.actividad,
      modalidad: m && m.modalidad != null ? m.modalidad || 'Sin clasificar' : r.modalidad || 'Sin clasificar',
      primaria,
      secundaria,
      indirectos,
      docentes,
      reportado,
      series: primaria.map((x, i) => x + secundaria[i])
    }, todas);
  }
  const records = D.records.map((r, idx) => aplicar(r, asisRecordId(r, idx)));
  // Renglones agregados desde la app
  ed.nuevos.forEach(n => {
    const vacio = todas.map(() => 0);
    records.push(aplicar({
      _id: n.id,
      programa: n.programa,
      proyecto: n.proyecto,
      institucion: n.institucion,
      actividad: n.actividad,
      modalidad: n.modalidad || 'Sin clasificar',
      proyectoFormal: window.fmoNombreFormal ? window.fmoNombreFormal(n.proyectoFormal) : n.proyectoFormal,
      primaria: vacio,
      secundaria: vacio,
      indirectos: vacio,
      docentes: vacio,
      series: vacio,
      _agregado: true
    }, n.id));
  });

  /* Las semanas proyectadas solo se exponen hasta la última con datos: así
     la gráfica y los KPI no arrastran columnas en cero del futuro. */
  let ultima = base.length - 1;
  todas.forEach((_, i) => {
    if (i < base.length) return;
    if (records.some(r => r.primaria[i] || r.secundaria[i] || r.indirectos[i] || r.docentes[i])) ultima = i;
  });
  const corte = ultima + 1;
  const av = asisAvanceCarga(records, corte);
  return {
    ...av,
    weekLabels: todas.slice(0, corte),
    records: records.map(r => ({
      ...r,
      primaria: r.primaria.slice(0, corte),
      secundaria: r.secundaria.slice(0, corte),
      indirectos: r.indirectos.slice(0, corte),
      docentes: r.docentes.slice(0, corte),
      series: r.series.slice(0, corte)
    }))
  };
};
window.asistenciaTieneEdiciones = function () {
  const e = loadAsisEdits();
  const nums = Object.values(e.celdas).reduce((s, w) => s + Object.keys(w).length, 0);
  return nums + Object.keys(e.meta).length + e.nuevos.length;
};

/* Clave de comparación institución+programa, tolerante a las variantes de
   nombre de la parrilla (IE / I.E. / CER / sede...). La comparten el editor y
   la creación automática de renglones. */
window.asisClaveRenglon = function (inst, prog) {
  const fuerte = v => String(v || '').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[.\-–·]/g, ' ').replace(/\b(i\s*e\s*r?|ie|ier|cer|ce|sede|institucion|educativa|colegio)\b/g, ' ').replace(/\s+/g, ' ').trim();
  return fuerte(inst) + '||' + fuerte(prog);
};

/* Crea el renglón de asistencia de una asignación operativa recién guardada,
   para que un proyecto nuevo no tenga que darse de alta dos veces. No duplica:
   si ya existe un renglón de esa institución + programa (en el archivo o en el
   overlay) no hace nada. Devuelve true solo si creó algo. */
window.asisCrearRenglonDesdeAsignacion = function (p, opts) {
  if (!p || !p.institucion || !p.programa) return false;
  const ed = loadAsisEdits();
  // ¿Ya tiene renglón? Se decide con el mismo vínculo que usa toda la app
  // (programa + proyecto formal + lugar), no solo por institución+programa:
  // así dos "La Esperanza" de proyectos distintos no se confunden.
  const V = window.asisVinculos ? window.asisVinculos([p], window.asistenciaEfectiva().records) : null;
  if (V && V.deAsignacion.has(p.id)) return false;
  if (!V) {
    const clave = window.asisClaveRenglon,
      k = clave(p.institucion, p.programa);
    const D0 = window.ASISTENCIA_DATA || {
      records: []
    };
    if (D0.records.some(r => clave(r.institucion, r.programa) === k) || ed.nuevos.some(n => clave(n.institucion, n.programa) === k)) return false;
  }
  const MAP = window.PARRILLA_TO_FORMAL || {};
  const formal = p.proyectoFormal !== undefined ? p.proyectoFormal : MAP[p.proyecto] !== undefined ? MAP[p.proyecto] : p.proyecto;
  const nuevoId = 'nuevo||auto||' + Date.now().toString(36) + '||' + Math.random().toString(36).slice(2, 5);
  ed.nuevos = [{
    id: nuevoId,
    programa: p.programa,
    proyecto: formal || p.proyecto || '',
    institucion: p.institucion,
    actividad: p.nombre || p.formato || 'Sin definir',
    modalidad: (window.MODALIDADES_ASIGNACION || []).includes(p.modalidad) ? p.modalidad : 'Sin clasificar'
  }, ...ed.nuevos];
  saveAsisEdits(ed);
  // Amarrar el renglón a la asignación: el envío desde Reporte de asistencias
  // va directo a esta fila, sin pedir que se elija.
  if (p.id && window.fijarMapeoAsistencia) {
    const pri = +p.primaria || 0,
      sec = +p.secundaria || 0;
    const nivel = /teachlabs/i.test(p.programa) ? 'docentes' : sec > 0 && !pri ? 'secundaria' : 'primaria';
    window.fijarMapeoAsistencia(p.id, nuevoId, nivel);
  }
  if (!(opts && opts.silencioso)) window.dispatchEvent(new CustomEvent('fmo-asistencia-changed'));
  return nuevoId;
};

/* REGLA ÚNICA DE BENEFICIARIOS (22-10-2026, decisión de Dirección): cada
   actividad (renglón de la parrilla: club, bootcamp, clase curricular…) aporta
   su máximo semanal, y se suman las actividades. Puede haber varias por
   institución y por programa. Así el total, las barras por programa, los
   municipios, los proyectos y las metas suman siempre lo mismo.
   (Antes: máximo de la suma semanal por institución, que dependía de qué
   semana coincidían las actividades y no cuadraba con las barras.) */
/* ¿Los estudiantes de este nivel del renglón ya se cuentan en otra actividad
   presente en `universo`? (window.ASIS_CONTENIDOS, data_asistencia.js) */
function asisNivelContenido(r, universo) {
  const nk = v => String(v || '').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/\s+/g, ' ').trim();
  const regla = (window.ASIS_CONTENIDOS || []).find(c => nk(c.institucion) === nk(r.institucion) && nk(c.actividad) === nk(r.actividad) && (c.programas || []).some(p => nk(p) === nk(r.programa)));
  if (!regla) return null;
  const hay = (universo || []).some(o => nk(o.institucion) === nk(regla.institucion) && nk(o.programa) === nk(regla.dentroDe.programa) && nk(o.actividad) === nk(regla.dentroDe.actividad));
  return hay ? regla.nivel : null;
}
window.asisNivelContenido = asisNivelContenido;
/* ¿Renglón con grupos distintos de primaria y secundaria? (window.ASIS_SUMA_NIVELES) */
function asisSumaNiveles(r) {
  const nk = v => String(v || '').toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/\s+/g, ' ').trim();
  return (window.ASIS_SUMA_NIVELES || []).some(c => nk(c.institucion) === nk(r.institucion) && nk(c.actividad) === nk(r.actividad) && nk(c.programa) === nk(r.programa));
}
window.asisSumaNiveles = asisSumaNiveles;

/* `universo` (opcional): dónde buscar la actividad que contiene a otra; por
   defecto, los mismos renglones. Las barras por programa pasan todos los
   renglones para que sumen exactamente el total. */
window.coberturaPorActividad = function (records, campo, universo) {
  const k = campo || 'series';
  const inst = new Set();
  let total = 0;
  const U = universo || records || [];
  // TeachLabs forma docentes: NUNCA suma estudiantes (series/primaria/secundaria),
  // aunque su renglón los traiga copiados (bootcamps de Progresa en las sedes La
  // Linda y La Capilla, cargados una vez por programa con los mismos estudiantes).
  const deEstudiantes = k === 'series' || k === 'primaria' || k === 'secundaria';
  (records || []).forEach(r => {
    if (deEstudiantes && /teachlabs/i.test(r.programa || '')) return;
    // Nivel contenido en otra actividad: ese nivel no suma (sí el otro).
    const cont = deEstudiantes ? asisNivelContenido(r, U) : null;
    let serie = r[k] || [];
    if (cont && k === cont) serie = [];else if (cont && k === 'series') serie = serie.map((v, i) => (v || 0) - ((r[cont] || [])[i] || 0));
    const maxDe = s => Math.max(0, ...(s || []).map(v => v || 0));
    // Grupos distintos por nivel: máx. de primaria + máx. de secundaria.
    const m = k === 'series' && !cont && asisSumaNiveles(r) ? maxDe(r.primaria) + maxDe(r.secundaria) : maxDe(serie);
    total += m;
    if (m > 0) inst.add(r.institucion);
  });
  return {
    total,
    nInst: inst.size,
    nAct: (records || []).length
  };
};
/* Cobertura directa por nivel sobre la fuente efectiva. La usan el KPI de
   Asistencia, Inicio, los dashboards y las Metas 2026. */
window.coberturaEfectiva = function (campo) {
  return window.coberturaPorActividad(window.asistenciaEfectiva().records, campo || 'series');
};
/* Docentes formados e indirectos: misma regla (máximo de cada actividad). */
window.maxSemanalEfectivo = function (campo) {
  return window.coberturaPorActividad(window.asistenciaEfectiva().records, campo).total;
};

/* Totales de asistencia para las vistas. Únicos lectores autorizados: leen la
   fuente EFECTIVA (archivo horneado + ediciones del editor de parrilla) y
   dejan `ASISTENCIA_TOTALS` solo como respaldo si el editor no cargó.
   Existe para que ninguna vista vuelva a leer la constante directamente: el
   patrón `ASISTENCIA_TOTALS.directos || fallback` nunca evaluaba el fallback
   (la constante es truthy), así que Dashboard e Inicio quedaban congelados
   mientras Asistencia y Metas sí reaccionaban. */
window.asisTotales = function () {
  const T = window.ASISTENCIA_TOTALS || {};
  const directos = (window.coberturaEfectiva ? window.coberturaEfectiva('series').total : 0) || T.directos || 0;
  const indirectos = (window.maxSemanalEfectivo ? window.maxSemanalEfectivo('indirectos') : 0) || T.indirectos || 0;
  const docentes = (window.maxSemanalEfectivo ? window.maxSemanalEfectivo('docentes') : 0) || T.docentes || 0;
  return {
    directos,
    indirectos,
    docentes,
    impactados: directos + indirectos
  };
};
function AsistenciaEditor({
  onClose,
  onSaved
}) {
  const D = window.ASISTENCIA_DATA || {
    weekLabels: [],
    records: []
  };
  const base = D.weekLabels;
  const todas = window.ASISTENCIA_SEMANAS_TODAS;
  const proyectadas = window.ASISTENCIA_SEMANAS_PROYECTADAS;
  const PROGRAMAS = Object.keys(window.PROGRAM_META || {});
  const [ed, setEd] = React.useState(() => loadAsisEdits());
  const [semana, setSemana] = React.useState(base[base.length - 1] || '');
  const [filtro, setFiltro] = React.useState('');
  const [soloEditados, setSoloEditados] = React.useState(false);
  const [editandoMeta, setEditandoMeta] = React.useState(null);
  const wi = todas.indexOf(semana);
  const esProyectada = proyectadas.includes(semana);
  const norm = s => (s || '').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '');
  const metaDe = (x, campo) => {
    const m = ed.meta[x.id];
    return m && m[campo] != null ? m[campo] : x.r[campo];
  };
  const metaEditada = (x, campo) => {
    const m = ed.meta[x.id];
    return !!(m && m[campo] != null);
  };

  // Renglones = los del archivo + los agregados
  const renglones = React.useMemo(() => {
    const delArchivo = D.records.map((r, idx) => ({
      r,
      id: asisRecordId(r, idx),
      nuevo: false
    }));
    const agregados = ed.nuevos.map(n => ({
      r: {
        programa: n.programa,
        proyecto: n.proyecto,
        institucion: n.institucion,
        actividad: n.actividad,
        modalidad: n.modalidad || '',
        primaria: [],
        secundaria: [],
        indirectos: [],
        docentes: []
      },
      id: n.id,
      nuevo: true
    }));
    return [...agregados, ...delArchivo];
  }, [D.records, ed.nuevos]);

  /* Las asignaciones operativas ya no se ofrecen aquí como sugerencia: el
     renglón se crea solo al guardar la asignación en la ficha del proyecto
     (ver asisCrearRenglonDesdeAsignacion). */

  /* Formador(es) de cada renglón: se leen de las asignaciones operativas
     (institución + programa), no se teclean aquí. Así la parrilla y el módulo
     operativo no se contradicen: cambiar el responsable en la asignación lo
     cambia también aquí. */
  const formadoresPorClave = React.useMemo(() => {
    const OP = window.__FMO_OPDATA || {};
    const clave = window.asisClaveRenglon;
    const m = new Map();
    (OP.projects || []).forEach(p => {
      if (!p.institucion || !p.programa || !p.persona) return;
      const k = clave(p.institucion, p.programa);
      if (!m.has(k)) m.set(k, []);
      m.get(k).push(p);
    });
    return m;
  }, [D.records]);
  /* Una institución puede tener varias asignaciones del mismo programa (club de
     primaria y club de secundaria, p. ej.). Cuando pasa, se desempata por
     coincidencia de palabras entre el tipo de actividad del renglón y la
     modalidad/nombre de la asignación; si ninguna gana, se listan todas. */
  const formadoresDe = x => {
    if (window.asisVinculos) {
      const ps = window.asisVinculos().deRegistro.get(x.id);
      if (ps) return [...new Set(ps.map(p => p.persona).filter(Boolean))];
    }
    const cands = formadoresPorClave.get(window.asisClaveRenglon(metaDe(x, 'institucion'), metaDe(x, 'programa'))) || [];
    if (cands.length < 2) return cands.map(p => p.persona);
    const toks = s => new Set(norm(s).replace(/[^a-z0-9ñ ]/g, ' ').split(/\s+/).filter(w => w.length > 3));
    const act = toks(metaDe(x, 'actividad'));
    if (act.size) {
      const punt = cands.map(p => {
        const t = toks((p.formato || '') + ' ' + (p.nombre || ''));
        let n = 0;
        act.forEach(w => {
          if (t.has(w)) n++;
        });
        return {
          p,
          n
        };
      });
      const top = Math.max(...punt.map(o => o.n));
      if (top > 0) return punt.filter(o => o.n === top).map(o => o.p.persona);
    }
    return [...new Set(cands.map(p => p.persona))];
  };
  const MODALIDADES_ASIS = ['Curricular', 'Extracurricular', 'Mixta'];
  const filas = React.useMemo(() => {
    let out = renglones;
    if (filtro.trim()) {
      const q = norm(filtro);
      out = out.filter(x => ['institucion', 'programa', 'proyecto', 'actividad', 'modalidad'].some(c => norm(metaDe(x, c)).includes(q)) || norm(formadoresDe(x).join(' ')).includes(q));
    }
    if (soloEditados) out = out.filter(x => x.nuevo || ed.meta[x.id] || ed.celdas[x.id] && ed.celdas[x.id][semana]);
    return out;
  }, [renglones, filtro, soloEditados, ed, semana]);
  function valorDe(x, campo) {
    const e = ed.celdas[x.id] && ed.celdas[x.id][semana];
    const k = {
      p: 'primaria',
      s: 'secundaria',
      i: 'indirectos',
      d: 'docentes'
    }[campo];
    if (e && e[campo] != null) return e[campo];
    return (x.r[k] || [])[wi] || 0;
  }
  const esEditado = (x, campo) => {
    const e = ed.celdas[x.id] && ed.celdas[x.id][semana];
    return !!(e && e[campo] != null);
  };
  function setValor(x, campo, raw) {
    const n = raw === '' ? 0 : Math.max(0, parseInt(raw, 10) || 0);
    const k = {
      p: 'primaria',
      s: 'secundaria',
      i: 'indirectos',
      d: 'docentes'
    }[campo];
    const original = (x.r[k] || [])[wi] || 0;
    setEd(prev => {
      const celdas = {
        ...prev.celdas
      };
      const forReg = {
        ...(celdas[x.id] || {})
      };
      const forWk = {
        ...(forReg[semana] || {})
      };
      // Si vuelve al valor del archivo se retira del overlay: solo quedan
      // registradas las diferencias reales. En renglones nuevos el original
      // es 0, así que un 0 tampoco ocupa espacio.
      if (n === original) delete forWk[campo];else forWk[campo] = n;
      if (Object.keys(forWk).length) forReg[semana] = forWk;else delete forReg[semana];
      if (Object.keys(forReg).length) celdas[x.id] = forReg;else delete celdas[x.id];
      return {
        ...prev,
        celdas
      };
    });
  }
  function setMeta(x, campo, valor) {
    setEd(prev => {
      const meta = {
        ...prev.meta
      };
      // Renglón agregado: el cambio va en su propia definición.
      if (x.nuevo) {
        const nuevos = prev.nuevos.map(n => n.id === x.id ? {
          ...n,
          [campo]: valor
        } : n);
        return {
          ...prev,
          nuevos
        };
      }
      const m = {
        ...(meta[x.id] || {})
      };
      if (valor === x.r[campo]) delete m[campo];else m[campo] = valor;
      if (Object.keys(m).length) meta[x.id] = m;else delete meta[x.id];
      return {
        ...prev,
        meta
      };
    });
  }
  function agregarRenglon() {
    const id = 'nuevo||' + Date.now().toString(36);
    const n = {
      id,
      programa: PROGRAMAS[0] || '',
      proyecto: '',
      institucion: '',
      actividad: ''
    };
    setEd(prev => ({
      ...prev,
      nuevos: [n, ...prev.nuevos]
    }));
    setEditandoMeta(id);
    setSoloEditados(false);
    setFiltro('');
  }
  function quitarRenglon(x) {
    if (!x.nuevo) return;
    const nom = metaDe(x, 'institucion') || 'este renglón';
    if (!confirm(`¿Quitar "${nom}"? Se perderán los números registrados en él.`)) return;
    setEd(prev => {
      const celdas = {
        ...prev.celdas
      };
      delete celdas[x.id];
      return {
        ...prev,
        celdas,
        nuevos: prev.nuevos.filter(n => n.id !== x.id)
      };
    });
    if (editandoMeta === x.id) setEditandoMeta(null);
  }
  function revertirMeta(x) {
    setEd(prev => {
      const meta = {
        ...prev.meta
      };
      delete meta[x.id];
      return {
        ...prev,
        meta
      };
    });
  }
  function guardar() {
    // No persistir renglones sin institución: son borradores a medio crear.
    const limpio = {
      ...ed,
      nuevos: ed.nuevos.filter(n => (n.institucion || '').trim())
    };
    const descartados = ed.nuevos.length - limpio.nuevos.length;
    if (descartados > 0 && !confirm(`${descartados} renglón(es) nuevo(s) no tiene institución y no se guardará(n). ¿Continuar?`)) return;
    saveAsisEdits(limpio);
    window.dispatchEvent(new CustomEvent('fmo-asistencia-changed'));
    if (onSaved) onSaved();
    onClose();
  }
  function descartarTodo() {
    if (!confirm('¿Descartar TODOS los cambios de asistencia (números, textos y renglones nuevos) y volver al archivo cargado?')) return;
    setEd({
      v: 2,
      celdas: {},
      meta: {},
      nuevos: []
    });
  }
  const nNums = Object.values(ed.celdas).reduce((s, w) => s + Object.keys(w).length, 0);
  const nMeta = Object.keys(ed.meta).length;
  const totSem = filas.reduce((s, x) => s + valorDe(x, 'p') + valorDe(x, 's'), 0);
  return /*#__PURE__*/React.createElement(Modal, {
    open: true,
    onClose: onClose,
    title: "Editar parrilla de asistencia",
    size: "xl"
  }, /*#__PURE__*/React.createElement("div", {
    className: "ae-bar"
  }, /*#__PURE__*/React.createElement("div", {
    className: "np-f"
  }, /*#__PURE__*/React.createElement("label", null, "Semana"), /*#__PURE__*/React.createElement("select", {
    className: "select",
    value: semana,
    onChange: e => setSemana(e.target.value)
  }, /*#__PURE__*/React.createElement("optgroup", {
    label: `Reportadas en el archivo (${base.length})`
  }, base.map(l => /*#__PURE__*/React.createElement("option", {
    key: l,
    value: l
  }, l))), proyectadas.length > 0 && /*#__PURE__*/React.createElement("optgroup", {
    label: `Proyectadas hasta diciembre (${proyectadas.length})`
  }, proyectadas.map(l => /*#__PURE__*/React.createElement("option", {
    key: l,
    value: l
  }, l))))), /*#__PURE__*/React.createElement("div", {
    className: "np-f",
    style: {
      flex: 1,
      minWidth: 160
    }
  }, /*#__PURE__*/React.createElement("label", null, "Buscar"), /*#__PURE__*/React.createElement("input", {
    className: "input",
    placeholder: "Instituci\xF3n, programa, aliado, actividad, modalidad, formador\u2026",
    value: filtro,
    onChange: e => setFiltro(e.target.value)
  })), /*#__PURE__*/React.createElement("label", {
    className: "ae-chk"
  }, /*#__PURE__*/React.createElement("input", {
    type: "checkbox",
    checked: soloEditados,
    onChange: e => setSoloEditados(e.target.checked)
  }), "Solo editados"), /*#__PURE__*/React.createElement("button", {
    className: "btn sm",
    onClick: agregarRenglon
  }, /*#__PURE__*/React.createElement(MOIcon.plus, null), " Agregar instituci\xF3n / actividad")), /*#__PURE__*/React.createElement("div", {
    className: "ae-note"
  }, "Los cambios se guardan ", /*#__PURE__*/React.createElement("b", null, "sobre"), " el archivo cargado, no lo reemplazan: si vuelves a subir el Excel, lo editado aqu\xED se conserva. Lo resaltado difiere del original. Puedes editar tanto los n\xFAmeros como los datos del rengl\xF3n (usa ", /*#__PURE__*/React.createElement("b", null, "Editar datos"), " en cada fila), en cualquiera de las ", base.length, " semanas reportadas y en las ", proyectadas.length, " proyectadas hasta fin de a\xF1o. El ", /*#__PURE__*/React.createElement("b", null, "formador"), " no se edita aqu\xED: se lee de la asignaci\xF3n operativa del proyecto, que es la fuente \xFAnica.", esProyectada && /*#__PURE__*/React.createElement(React.Fragment, null, " ", /*#__PURE__*/React.createElement("b", {
    className: "ae-proy-txt"
  }, "La semana ", semana, " es proyectada: aparecer\xE1 en las gr\xE1ficas y los KPI en cuanto registres datos."))), /*#__PURE__*/React.createElement("div", {
    className: "ae-scroll"
  }, /*#__PURE__*/React.createElement("table", {
    className: "ae-table"
  }, /*#__PURE__*/React.createElement("thead", null, /*#__PURE__*/React.createElement("tr", null, /*#__PURE__*/React.createElement("th", {
    className: "ae-c-ie"
  }, "Instituci\xF3n / actividad"), /*#__PURE__*/React.createElement("th", {
    className: "ae-c-prog"
  }, "Programa"), /*#__PURE__*/React.createElement("th", {
    className: "ae-c-ali"
  }, "Aliado / proyecto"), /*#__PURE__*/React.createElement("th", {
    className: "ae-c-mod"
  }, "Modalidad"), /*#__PURE__*/React.createElement("th", {
    className: "ae-c-form"
  }, "Formador"), /*#__PURE__*/React.createElement("th", {
    className: "num"
  }, "Primaria"), /*#__PURE__*/React.createElement("th", {
    className: "num"
  }, "Secundaria"), /*#__PURE__*/React.createElement("th", {
    className: "num"
  }, "Indirectos"), /*#__PURE__*/React.createElement("th", {
    className: "num"
  }, "Docentes"), /*#__PURE__*/React.createElement("th", {
    className: "ae-c-act"
  }))), /*#__PURE__*/React.createElement("tbody", null, filas.map(x => editandoMeta === x.id ? /*#__PURE__*/React.createElement("tr", {
    key: x.id,
    className: "ae-editing"
  }, /*#__PURE__*/React.createElement("td", null, /*#__PURE__*/React.createElement("div", {
    className: "ae-meta-f"
  }, /*#__PURE__*/React.createElement("input", {
    className: "ae-tin",
    value: metaDe(x, 'institucion') || '',
    placeholder: "Instituci\xF3n o espacio",
    autoFocus: true,
    onChange: e => setMeta(x, 'institucion', e.target.value)
  }), /*#__PURE__*/React.createElement("input", {
    className: "ae-tin",
    value: metaDe(x, 'actividad') || '',
    placeholder: "Tipo de actividad",
    onChange: e => setMeta(x, 'actividad', e.target.value)
  }))), /*#__PURE__*/React.createElement("td", null, /*#__PURE__*/React.createElement("select", {
    className: "ae-tin",
    value: metaDe(x, 'programa') || '',
    onChange: e => setMeta(x, 'programa', e.target.value)
  }, /*#__PURE__*/React.createElement("option", {
    value: ""
  }, "\u2014"), PROGRAMAS.map(p => /*#__PURE__*/React.createElement("option", {
    key: p,
    value: p
  }, p)))), /*#__PURE__*/React.createElement("td", null, /*#__PURE__*/React.createElement("input", {
    className: "ae-tin",
    value: metaDe(x, 'proyecto') || '',
    placeholder: "Aliado o proyecto",
    onChange: e => setMeta(x, 'proyecto', e.target.value)
  })), /*#__PURE__*/React.createElement("td", null, /*#__PURE__*/React.createElement("select", {
    className: "ae-tin",
    value: metaDe(x, 'modalidad') || '',
    onChange: e => setMeta(x, 'modalidad', e.target.value)
  }, /*#__PURE__*/React.createElement("option", {
    value: ""
  }, "Sin clasificar"), MODALIDADES_ASIS.map(m => /*#__PURE__*/React.createElement("option", {
    key: m,
    value: m
  }, m)))), /*#__PURE__*/React.createElement("td", {
    className: "ae-form"
  }, formadoresDe(x).length ? /*#__PURE__*/React.createElement("span", {
    title: "Se edita en la asignaci\xF3n operativa del proyecto"
  }, formadoresDe(x).join(', ')) : /*#__PURE__*/React.createElement("span", {
    className: "subtle"
  }, "sin asignar")), ['p', 's', 'i', 'd'].map(c => /*#__PURE__*/React.createElement("td", {
    key: c,
    className: "num"
  }, /*#__PURE__*/React.createElement("input", {
    type: "number",
    min: "0",
    className: `ae-in ${esEditado(x, c) ? 'edited' : ''}`,
    value: valorDe(x, c),
    onChange: e => setValor(x, c, e.target.value)
  }))), /*#__PURE__*/React.createElement("td", {
    className: "ae-acts"
  }, /*#__PURE__*/React.createElement("button", {
    className: "ae-b ok",
    title: "Listo",
    onClick: () => setEditandoMeta(null)
  }, /*#__PURE__*/React.createElement(MOIcon.check, null)), x.nuevo && window.fmoPuedeEliminar && window.fmoPuedeEliminar() ? /*#__PURE__*/React.createElement("button", {
    className: "ae-b del",
    title: "Quitar rengl\xF3n",
    onClick: () => quitarRenglon(x)
  }, /*#__PURE__*/React.createElement(MOIcon.trash, null)) : ed.meta[x.id] && /*#__PURE__*/React.createElement("button", {
    className: "ae-b",
    title: "Volver a los datos del archivo",
    onClick: () => revertirMeta(x)
  }, "\u21BA"))) : /*#__PURE__*/React.createElement("tr", {
    key: x.id,
    className: x.nuevo ? 'ae-nuevo' : ''
  }, /*#__PURE__*/React.createElement("td", null, /*#__PURE__*/React.createElement("div", {
    className: `ae-ie ${metaEditada(x, 'institucion') ? 'edited-txt' : ''}`
  }, metaDe(x, 'institucion') || /*#__PURE__*/React.createElement("span", {
    className: "subtle"
  }, "(sin instituci\xF3n)"), x.nuevo && /*#__PURE__*/React.createElement("span", {
    className: "ae-tag-nuevo"
  }, "nuevo")), /*#__PURE__*/React.createElement("div", {
    className: `ae-act ${metaEditada(x, 'actividad') ? 'edited-txt' : ''}`
  }, metaDe(x, 'actividad') || '—')), /*#__PURE__*/React.createElement("td", null, metaDe(x, 'programa') ? /*#__PURE__*/React.createElement(ProgramTag, {
    programa: metaDe(x, 'programa')
  }) : /*#__PURE__*/React.createElement("span", {
    className: "subtle"
  }, "\u2014")), /*#__PURE__*/React.createElement("td", {
    className: `ae-ali ${metaEditada(x, 'proyecto') ? 'edited-txt' : ''}`
  }, metaDe(x, 'proyecto') || /*#__PURE__*/React.createElement("span", {
    className: "subtle"
  }, "\u2014")), /*#__PURE__*/React.createElement("td", {
    className: metaEditada(x, 'modalidad') ? 'edited-txt' : ''
  }, metaDe(x, 'modalidad') ? /*#__PURE__*/React.createElement("span", {
    className: `ae-mod m-${norm(metaDe(x, 'modalidad')).slice(0, 5)}`
  }, metaDe(x, 'modalidad')) : /*#__PURE__*/React.createElement("span", {
    className: "subtle"
  }, "sin clasificar")), /*#__PURE__*/React.createElement("td", {
    className: "ae-form",
    title: formadoresDe(x).length ? formadoresDe(x).join(', ') + ' — se edita en la asignación operativa del proyecto' : 'Esta institución y programa no tiene asignación operativa con responsable'
  }, formadoresDe(x).length ? formadoresDe(x).join(', ') : /*#__PURE__*/React.createElement("span", {
    className: "subtle"
  }, "sin asignar")), ['p', 's', 'i', 'd'].map(c => /*#__PURE__*/React.createElement("td", {
    key: c,
    className: "num"
  }, /*#__PURE__*/React.createElement("input", {
    type: "number",
    min: "0",
    className: `ae-in ${esEditado(x, c) ? 'edited' : ''}`,
    value: valorDe(x, c),
    onChange: e => setValor(x, c, e.target.value)
  }))), /*#__PURE__*/React.createElement("td", {
    className: "ae-acts"
  }, /*#__PURE__*/React.createElement("button", {
    className: "ae-b",
    title: "Editar datos del rengl\xF3n",
    onClick: () => setEditandoMeta(x.id)
  }, /*#__PURE__*/React.createElement(MOIcon.pencil, null)), x.nuevo && window.fmoPuedeEliminar && window.fmoPuedeEliminar() && /*#__PURE__*/React.createElement("button", {
    className: "ae-b del",
    title: "Quitar rengl\xF3n",
    onClick: () => quitarRenglon(x)
  }, /*#__PURE__*/React.createElement(MOIcon.trash, null))))), filas.length === 0 && /*#__PURE__*/React.createElement("tr", null, /*#__PURE__*/React.createElement("td", {
    colSpan: 10,
    className: "ae-none"
  }, "Ning\xFAn rengl\xF3n coincide con la b\xFAsqueda."))))), /*#__PURE__*/React.createElement("div", {
    className: "ae-foot"
  }, /*#__PURE__*/React.createElement("span", {
    className: "subtle"
  }, filas.length, " de ", renglones.length, " renglones \xB7 directos en ", semana, ": ", /*#__PURE__*/React.createElement("b", null, totSem.toLocaleString('es-CO')), nNums > 0 && /*#__PURE__*/React.createElement(React.Fragment, null, " \xB7 ", /*#__PURE__*/React.createElement("b", null, nNums), " celda", nNums !== 1 ? 's' : ''), nMeta > 0 && /*#__PURE__*/React.createElement(React.Fragment, null, " \xB7 ", /*#__PURE__*/React.createElement("b", null, nMeta), " rengl\xF3n", nMeta !== 1 ? 'es' : '', " con datos corregidos"), ed.nuevos.length > 0 && /*#__PURE__*/React.createElement(React.Fragment, null, " \xB7 ", /*#__PURE__*/React.createElement("b", null, ed.nuevos.length), " rengl\xF3n", ed.nuevos.length !== 1 ? 'es' : '', " nuevo", ed.nuevos.length !== 1 ? 's' : '')), /*#__PURE__*/React.createElement("div", {
    style: {
      display: 'flex',
      gap: 8
    }
  }, nNums + nMeta + ed.nuevos.length > 0 && /*#__PURE__*/React.createElement("button", {
    className: "btn sm",
    onClick: descartarTodo
  }, "Descartar cambios"), /*#__PURE__*/React.createElement("button", {
    className: "btn",
    onClick: onClose
  }, "Cancelar"), /*#__PURE__*/React.createElement("button", {
    className: "btn primary",
    onClick: guardar
  }, /*#__PURE__*/React.createElement(MOIcon.check, null), " Guardar"))));
}
const ASIS_EDITOR_STYLE = `
.ae-bar{display:flex;gap:10px;align-items:flex-end;flex-wrap:wrap;margin-bottom:10px}
.ae-chk{display:flex;align-items:center;gap:6px;font-size:12px;color:var(--ink-2);height:30px}
.ae-note{font-size:11.5px;color:var(--ink-2);background:var(--bg-soft);border:1px solid var(--line);border-radius:8px;padding:8px 11px;line-height:1.55;margin-bottom:10px}
.ae-note b{color:var(--ink)}
.ae-proy-txt{color:var(--warn-deep)!important}
.ae-sug{border:1px solid var(--purple);border-radius:9px;padding:11px 12px;margin-bottom:10px;background:var(--purple-soft)}
.ae-sug-hd{display:flex;justify-content:space-between;align-items:center;gap:10px;flex-wrap:wrap;margin-bottom:5px;font-size:12.5px}
.ae-sug-note{font-size:11px;color:var(--ink-2);line-height:1.5;margin-bottom:8px}
.ae-sug-list{display:flex;flex-direction:column;gap:5px;max-height:150px;overflow-y:auto}
.ae-sug-i{display:flex;align-items:center;gap:8px;text-align:left;padding:6px 9px;border:1px solid var(--line);border-radius:7px;background:var(--bg-elev);color:var(--ink);font:inherit;font-size:11.5px;cursor:pointer}
.ae-sug-i:hover{border-color:var(--purple)}
.ae-sug-i svg{width:13px;height:13px;flex-shrink:0;color:var(--purple)}
.ae-sug-m{margin-left:auto;color:var(--ink-3);font-size:10.5px;white-space:nowrap}
.ae-scroll{overflow:auto;max-height:50vh;border:1px solid var(--line);border-radius:9px}
.ae-table{width:100%;border-collapse:collapse;font-size:11.5px;min-width:980px}
.ae-table th{position:sticky;top:0;z-index:1;text-align:left;font-size:9.5px;font-weight:600;letter-spacing:.07em;text-transform:uppercase;color:var(--ink-3);padding:8px 9px;background:var(--bg-soft);border-bottom:1px solid var(--line);white-space:nowrap}
.ae-table th.num{text-align:right}
.ae-table td{padding:5px 9px;border-bottom:1px solid var(--line-2);vertical-align:middle}
.ae-table tbody tr:hover{background:var(--bg-soft)}
.ae-table tr.ae-editing{background:var(--purple-soft)!important}
.ae-table tr.ae-nuevo{background:color-mix(in srgb, var(--ok) 5%, transparent)}
.ae-c-ie{min-width:210px}.ae-c-prog{width:132px}.ae-c-ali{min-width:150px}.ae-c-act{width:62px}
.ae-c-mod{width:118px}.ae-c-form{min-width:130px}
.ae-form{color:var(--ink-2);font-size:11.5px}
.ae-mod{display:inline-block;padding:1px 8px;border-radius:20px;font-size:10.5px;font-weight:600;background:var(--bg-soft);color:var(--ink-2)}
.ae-mod.m-curri{background:rgba(10,60,99,.12);color:#0A3C63}
.ae-mod.m-extra{background:rgba(171,208,55,.22);color:#4d6106}
.ae-mod.m-mixta{background:rgba(224,133,44,.18);color:#8a4d09}
.ae-ie{font-weight:500;color:var(--ink);display:flex;align-items:center;gap:6px;flex-wrap:wrap}
.ae-act{font-size:10.5px;color:var(--ink-3);margin-top:1px}
.ae-ali{color:var(--ink-2)}
.edited-txt{color:var(--warn-deep)!important;font-weight:600}
.ae-tag-nuevo{padding:1px 6px;border-radius:20px;background:var(--ok-soft);color:var(--ok-deep);font-size:9px;font-weight:600;letter-spacing:.04em;text-transform:uppercase}
.ae-meta-f{display:flex;flex-direction:column;gap:4px}
.ae-tin{width:100%;min-width:0;box-sizing:border-box;height:27px;padding:0 7px;border:1px solid var(--line);border-radius:6px;background:var(--bg);color:var(--ink);font:inherit;font-size:11.5px;outline:none}
.ae-tin:focus{border-color:var(--purple)}
.ae-in{width:78px;height:27px;padding:0 7px;text-align:right;border:1px solid var(--line);border-radius:6px;background:var(--bg);color:var(--ink);font:inherit;font-size:11.5px;font-variant-numeric:tabular-nums;outline:none}
.ae-in:focus{border-color:var(--purple)}
.ae-in.edited{background:var(--warn-soft);border-color:var(--warn);font-weight:600}
.ae-acts{white-space:nowrap;display:flex;gap:3px;align-items:center}
.ae-b{width:24px;height:24px;border-radius:6px;border:1px solid var(--line);background:var(--bg-elev);color:var(--ink-3);display:inline-flex;align-items:center;justify-content:center;cursor:pointer;font-size:11px;padding:0;flex-shrink:0}
.ae-b:hover{border-color:var(--purple);color:var(--purple)}
.ae-b.ok{border-color:var(--ok);color:var(--ok-deep)}
.ae-b.del:hover{border-color:var(--risk);color:var(--risk)}
.ae-none{text-align:center;color:var(--ink-3);padding:24px}
.ae-foot{display:flex;justify-content:space-between;align-items:center;gap:10px;flex-wrap:wrap;margin-top:12px}
`;
Object.assign(window, {
  AsistenciaEditor,
  ASIS_EDITOR_STYLE,
  asisRecordId
});