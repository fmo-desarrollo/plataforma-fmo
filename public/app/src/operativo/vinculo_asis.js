/* Vínculo asignación operativa ⇄ renglón de asistencia — FUENTE ÚNICA.
   Lo usan: la columna "Profesional asignado" de Asistencia, el formador del
   editor de la parrilla, el envío desde Reporte de asistencias, el bot y la
   creación automática de asignaciones/renglones.

   Un renglón pertenece a una asignación cuando coinciden:
     1. el programa,
     2. el PROYECTO FORMAL (así "La Esperanza" de Ratón de Biblioteca no se
        cruza con "CER La Esperanza" de El Carmen), y
     3. el lugar, comparado por palabras y tolerante a abreviaturas, horarios
        y errores de digitación ("I.E. Gonzalo Restrepo" = "IE Gonzalo Restrepo
        Jaramillo"; "IER Yarumito" = "IER Yarumo"; "Centro de formación Pepe
        Botero 9am" = "Centro de formación Pepe Botero").
   Los vínculos explícitos mandan: `p.registrosAsis` (asignaciones creadas
   desde la asistencia) y el mapeo que fija el coordinador o la creación
   automática (fmo-asistencia-mapeo-v1). Si varias asignaciones calzan con un
   renglón, se desempata por nivel (primaria/secundaria) y por formato. */
(function () {
  const nk = s => String(s || '').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '');
  const STOP = new Set(['ie', 'ier', 'cer', 'ce', 'iti', 'i', 'e', 'r', 'sede', 'institucion', 'educativa', 'educativo', 'colegio', 'tecnico', 'industrial', 'rural', 'centro', 'de', 'del', 'la', 'las', 'el', 'los', 'y', 'a', 'en', 'lunes', 'martes', 'miercoles', 'jueves', 'viernes', 'sabado', 'am', 'pm', 'docentes', 'padres', 'familia']);
  const ABREV = { mpal: 'municipal', mcpal: 'municipal', bib: 'biblioteca', ce: '', jac: 'jac' };
  const toks = s => nk(s).replace(/\bmpal\b|\bmcpal\b/g, 'municipal').replace(/\d+(:\d+)?\s*(am|pm)?/g, ' ').replace(/[^a-z0-9ñ ]/g, ' ').split(/\s+/).filter(w => w && w.length > 1 && !STOP.has(w));
  function lev(a, b) {
    if (Math.abs(a.length - b.length) > 2) return 3;
    const d = Array.from({ length: a.length + 1 }, (_, i) => [i]);
    for (let j = 1; j <= b.length; j++) d[0][j] = j;
    for (let i = 1; i <= a.length; i++) for (let j = 1; j <= b.length; j++)
      d[i][j] = Math.min(d[i - 1][j] + 1, d[i][j - 1] + 1, d[i - 1][j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
    return d[a.length][b.length];
  }
  const tokIgual = (a, b) => a === b || (a.length >= 5 && b.length >= 5 && (lev(a, b) <= (Math.min(a.length, b.length) >= 7 ? 2 : 1) || a.slice(0, 5) === b.slice(0, 5)));
  window.asisMismoLugar = function (x, y) {
    const A = toks(x), B = toks(y);
    if (!A.length || !B.length) return nk(x).trim() === nk(y).trim();
    const [menor, mayor] = A.length <= B.length ? [A, B] : [B, A];
    return menor.every(t => mayor.some(u => tokIgual(t, u)));
  };
  const progN = s => nk(s).replace(/\s+/g, '');
  const MAPF = () => window.PARRILLA_TO_FORMAL || {};
  const ren = n => (window.fmoNombreFormal ? window.fmoNombreFormal(n) : n);
  window.asisFormalDeRegistro = r => ren(r.proyectoFormal !== undefined && r.proyectoFormal !== null ? r.proyectoFormal
    : (MAPF()[r.proyecto] !== undefined ? MAPF()[r.proyecto] : r.proyecto));
  /* Proyecto formal de una ASIGNACIÓN para Proyectos, Editar proyecto y Aliados
     (22-10-2026, regla única): proyectoFormal o el mapa de la parrilla, con los
     renombres hechos en la app. Sin vínculo (o «Sin proyecto» elegido a mano,
     proyectoFormal = null) devuelve null: no se cuelga del texto «proyecto». */
  window.fmoProyectoDeAsignacion = p => {
    if (!p || p.proyectoFormal === null) return null;
    const raw = p.proyectoFormal !== undefined ? p.proyectoFormal : MAPF()[p.proyecto];
    return raw ? ren(raw) : null;
  };
  window.asisFormalDeAsignacion = p => ren(p.proyectoFormal !== undefined && p.proyectoFormal !== null ? p.proyectoFormal
    : (MAPF()[p.proyecto] !== undefined ? MAPF()[p.proyecto] : p.proyecto));
  const nivelAct = a => { const s = nk(a); return /secundaria|bachiller/.test(s) ? 'secundaria' : /primaria/.test(s) ? 'primaria' : null; };
  const nivelAsig = p => { const pri = +p.primaria || 0, sec = +p.secundaria || 0; const s = nk((p.nombre || '') + ' ' + (p.nivel || ''));
    if (/secundaria/.test(s) && !/primaria/.test(s)) return 'secundaria'; if (/primaria/.test(s) && !/secundaria/.test(s)) return 'primaria';
    return pri > 0 && !sec ? 'primaria' : sec > 0 && !pri ? 'secundaria' : null; };
  const fmtRaiz = p => nk(p.formato || '').replace(/e?s$/, '').split(' ')[0];

  let cache = null;
  /* Devuelve { deRegistro: Map(recId → [asignaciones]), deAsignacion: Map(asigId → [recId]) } */
  window.asisVinculos = function (projects, records) {
    projects = projects || ((window.__FMO_OPDATA || {}).projects) || window.PROJECTS_RAW || [];
    records = records || (window.asistenciaEfectiva ? window.asistenciaEfectiva().records : ((window.ASISTENCIA_DATA || {}).records || []));
    const mapeo = window.cargarMapeoAsistencia ? window.cargarMapeoAsistencia() : {};
    const firma = projects.length + '|' + records.length + '|' + JSON.stringify(mapeo).length;
    if (cache && cache.projects === projects && cache.firma === firma) return cache.res;
    const rid = (r, i) => window.asisRecordId ? window.asisRecordId(r, i) : String(i);
    const ids = records.map(rid);
    const deRegistro = new Map(ids.map(id => [id, []]));
    const explicito = new Set();
    projects.forEach(p => {
      const ex = [...(p.registrosAsis || []), ...(mapeo[p.id] && mapeo[p.id].registroId ? [mapeo[p.id].registroId] : [])];
      ex.forEach(id => { if (deRegistro.has(id)) { deRegistro.get(id).push(p); explicito.add(id); } });
    });
    const porProg = {};
    projects.forEach(p => { if (p.institucion && p.programa) (porProg[progN(p.programa)] = porProg[progN(p.programa)] || []).push(p); });
    records.forEach((r, i) => {
      const id = ids[i];
      if (explicito.has(id)) return;
      const fr = window.asisFormalDeRegistro(r);
      let c = (porProg[progN(r.programa)] || []).filter(p => {
        if ((p.registrosAsis || []).length) return false;
        const fp = window.asisFormalDeAsignacion(p);
        if (fp && fr && nk(fp) !== nk(fr)) return false;
        return window.asisMismoLugar(p.institucion, r.institucion);
      });
      if (c.length > 1) {
        const nv = nivelAct(r.actividad);
        if (nv) { const m = c.filter(p => { const a = nivelAsig(p); return !a || a === nv; }); if (m.length) c = m; }
      }
      if (c.length > 1) {
        const act = nk(r.actividad);
        const m = c.filter(p => fmtRaiz(p) && act.includes(fmtRaiz(p)));
        if (m.length) c = m;
      }
      deRegistro.set(id, c);
    });
    // Segunda pasada: renglón y asignación que quedaron ambos sin pareja, del
    // mismo programa y lugar, se vinculan aunque el proyecto formal no
    // coincida (p. ej. una asignación registrada bajo la alianza cuando el
    // renglón es del proyecto específico). Nunca roba un vínculo ya hecho.
    const usadas = new Set(); deRegistro.forEach(ps => ps.forEach(p => usadas.add(p.id)));
    records.forEach((r, i) => {
      const id = ids[i];
      if ((deRegistro.get(id) || []).length) return;
      const c = (porProg[progN(r.programa)] || []).filter(p => !usadas.has(p.id) && !(p.registrosAsis || []).length && window.asisMismoLugar(p.institucion, r.institucion));
      if (c.length) deRegistro.set(id, c);
    });
    const deAsignacion = new Map();
    deRegistro.forEach((ps, id) => ps.forEach(p => { if (!deAsignacion.has(p.id)) deAsignacion.set(p.id, []); deAsignacion.get(p.id).push(id); }));
    const res = { deRegistro, deAsignacion, ids };
    cache = { projects, firma, res };
    return res;
  };
  /* Nivel de asistencia (regla de CLAUDE.md): solo clubes y bootcamps de Robótica,
     Nuevas Tecnologías, HSE e Inglés; promedio de estudiantes de las 3 últimas
     semanas CERRADAS sin contar semanas en 0. Lo usan Asistencia, Mis asignaciones
     y el Dashboard de profesionales: es la ÚNICA tabla de niveles.
     Escala (20-10-2026) en % de un grupo de 25 estudiantes (cupo de un club):
     Crítico < 60 % (< 15) · Regular 60–85 % (15–21,25) · Positivo 85–96 %
     (21,25–24) · Excelente ≥ 96 % (≥ 24). Cada franja incluye su límite inferior. */
  window.FMO_CUPO_ASIS = 25;
  window.FMO_NIVELES_ASIS = [
    { max: 0.60 * 25, label: 'Crítico',   color: '#C0392B' },
    { max: 0.85 * 25, label: 'Regular',   color: '#E0852C' },
    { max: 0.96 * 25, label: 'Positivo',  color: '#1F8A5B' },
    { max: Infinity,  label: 'Excelente', color: '#7b2cbf' },
  ];
  window.asisNivelDe = avg => window.FMO_NIVELES_ASIS.find(x => avg < x.max);
  window.FMO_NIVELES_TEXTO = 'Crítico < 15 (60 %) · Regular 15–21,25 (60–85 %) · Positivo 21,25–24 (85–96 %) · Excelente ≥ 24 (96 %), sobre un grupo de 25';
  window.FMO_NIVELES_ALCANCE = 'Solo clubes y bootcamps de Robótica, Inglés, Nuevas Tecnologías y HSE';
  window.asisNivelRenglon = function (r, iCerr, formal) {
    const aplica = /^(rob[oó]tica|nuevas tecnolog[ií]as|hse|ingl[eé]s)$/i.test((r.programa || '').trim())
      && /club|bootcamp/i.test((r.actividad || '') + ' ' + (r.actividad ? '' : (formal || '')));
    if (!aplica) return null;
    const vals = [iCerr, iCerr - 1, iCerr - 2].filter(i => i >= 0).map(i => (r.series || [])[i] || 0).filter(x => x > 0);
    if (!vals.length) return { label: 'Sin datos', color: '#9aa3ab', avg: null };
    const avg = vals.reduce((a, b) => a + b, 0) / vals.length;
    return { ...window.asisNivelDe(avg), avg };
  };
  window.asisProfesionalesDe = function (r, i) {
    const V = window.asisVinculos();
    const id = window.asisRecordId ? window.asisRecordId(r, i) : String(i);
    // Personas reales («A y B» son dos; «A definir» ninguna) de las asignaciones
    // vigentes del renglón; si todas cerraron, las de las cerradas (historial).
    const ps = V.deRegistro.get(id) || [];
    const vig = ps.filter(p => window.asignacionVigenteHoy ? window.asignacionVigenteHoy(p) : p.estado !== 'Cerrado');
    const nombres = p => window.personasDeAsignacion ? window.personasDeAsignacion(p) : [p.persona].filter(Boolean);
    return [...new Set((vig.length ? vig : ps).flatMap(nombres))];
  };

  /* Municipio de un renglón de asistencia (la parrilla no lo trae): el de sus
     asignaciones vinculadas; si no tiene, el del proyecto cuando es uno solo. */
  window.asisMunicipioDe = function (r, i) {
    const V = window.asisVinculos();
    const id = window.asisRecordId ? window.asisRecordId(r, i) : String(i);
    const cuenta = {};
    (V.deRegistro.get(id) || []).forEach(p => { if (p.municipio) cuenta[p.municipio] = (cuenta[p.municipio] || 0) + 1; });
    const m = Object.keys(cuenta).sort((a, b) => cuenta[b] - cuenta[a])[0];
    if (m) return m;
    const fr = nk(window.asisFormalDeRegistro(r));
    const ficha = (((window.__FMO_OPDATA || {}).formalProjects) || window.PROYECTOS_2026 || []).find(p => nk(p.name) === fr);
    const ms = (ficha && ficha.municipios) || [];
    return ms.length === 1 ? ms[0] : '';
  };

  const formatoDeActividad = (a, formal) => {
    const s = nk(a) + ' ' + nk(formal);
    if (/curricular/.test(nk(a))) return 'Clase curricular';
    if (/bootcamp/.test(s)) return 'Bootcamps';
    if (/vacacional/.test(s)) return 'Vacacional';
    if (/lab/.test(nk(a))) return 'Laboratorio';
    if (/formaci|acompa/.test(nk(a))) return 'Formaciones - acompañamiento';
    return 'Clubes';
  };
  /* Asignaciones que faltan para los renglones de asistencia sin vínculo. */
  window.asisAsignacionesFaltantes = function (projects) {
    const D = window.asistenciaEfectiva ? window.asistenciaEfectiva() : window.ASISTENCIA_DATA;
    const V = window.asisVinculos(projects, D.records);
    const formales = (window.__FMO_OPDATA && window.__FMO_OPDATA.formalProjects) || window.PROYECTOS_2026 || [];
    const out = [];
    D.records.forEach((r, i) => {
      const id = V.ids[i];
      if ((V.deRegistro.get(id) || []).length) return;
      const formal = window.asisFormalDeRegistro(r);
      const ficha = formales.find(f => nk(f.name) === nk(formal)) || {};
      const hermanas = projects.filter(p => nk(window.asisFormalDeAsignacion(p)) === nk(formal) && p.municipio);
      const cuenta = {}; hermanas.forEach(p => cuenta[p.municipio] = (cuenta[p.municipio] || 0) + 1);
      const muni = Object.keys(cuenta).sort((a, b) => cuenta[b] - cuenta[a])[0] || (ficha.municipios || [])[0] || ficha.municipio || '';
      const s = (r.series || []).map(v => v || 0);
      const pri = Math.max(0, ...(r.primaria || [0])), sec = Math.max(0, ...(r.secundaria || [0]));
      const tot = s.reduce((a, b) => a + b, 0) + (r.docentes || []).reduce((a, b) => a + (b || 0), 0);
      const formato = formatoDeActividad(r.actividad, formal);
      out.push({
        id: 'PA-' + Math.abs([...id].reduce((h, c) => (h * 31 + c.charCodeAt(0)) | 0, 7)).toString(36),
        programa: /teachlabs/i.test(r.programa) ? 'TeachLabs' : r.programa,
        proyecto: formal, proyectoFormal: formal,
        aliado: (ficha.aliados || [])[0] || '',
        institucion: r.institucion, espacio: '',
        nombre: (r.actividad ? r.actividad + ' · ' : '') + r.institucion,
        formato, modalidad: (window.MODALIDADES_ASIGNACION || []).includes(r.modalidad) ? r.modalidad : (formato === 'Clase curricular' ? 'Curricular' : 'Extracurricular'),
        frecuencia: 'Semanal', sesiones: '', municipio: muni,
        primaria: pri, secundaria: sec, docentes: Math.max(0, ...(r.docentes || [0])), estudiantes: pri + sec,
        horario: '', persona: '', estado: tot > 0 ? 'En implementación' : 'En negociación de fechas',
        registrosAsis: [id], origen: 'asistencia',
      });
    });
    return out;
  };
})();
