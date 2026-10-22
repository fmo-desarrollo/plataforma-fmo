/* Bot Asistente — capa de consulta determinista sobre los datos ya cargados
   en la plataforma (window.INITIATIVES, window.ASISTENCIA_DATA, etc.).
   Cada función agrega/filtra datos reales y devuelve un string JSON.
   Ninguna cifra es generada por el modelo: si un dato no existe, se dice
   explícitamente en vez de aproximarlo en silencio. */

function _botNorm(s) {
  return (s || '').toString().toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '');
}
// Bidireccional a propósito: el modelo a veces pasa un nombre más largo/formal
// que el valor corto guardado en el dato (o al revés). El guard de longitud
// mínima evita que un valor corto coincida por casualidad dentro de cualquier
// texto largo no relacionado.
function _botIncludes(hay, needle) {
  if (!needle) return true;
  const h = _botNorm(hay), n = _botNorm(needle);
  if (!h || !n) return false;
  if (h.includes(n)) return true;
  if (h.length >= 4 && n.includes(h)) return true;
  return false;
}

// Resuelve alias de PROYECTO usando window.PARRILLA_TO_FORMAL (mapa nombre-en-
// planilla-de-asistencia -> nombre-formal-del-proyecto en PROYECTOS_2026/
// ALIADOS_2026). Ej.: "Alcaldía de Medellín" (como aparece en asistencia) y
// "Clubes de Robótica de la Alcaldía de Medellín" (nombre formal del proyecto)
// deben tratarse como EL MISMO proyecto sin importar cuál de las dos formas
// use la pregunta. Generaliza a todos los proyectos del mapa, no solo a uno.
function _botProyectoAliases(query) {
  const MAP = window.PARRILLA_TO_FORMAL || {};
  const qn = _botNorm(query);
  const aliases = new Set([query]);
  Object.keys(MAP).forEach(k => {
    const kn = _botNorm(k);
    const matchesKey = kn === qn || (kn.length >= 4 && kn.includes(qn)) || (qn.length >= 4 && qn.includes(kn));
    if (matchesKey) {
      aliases.add(k);
      if (MAP[k]) aliases.add(MAP[k]);
    }
    const formal = MAP[k];
    if (formal) {
      const fn = _botNorm(formal);
      const matchesFormal = fn === qn || (fn.length >= 4 && fn.includes(qn)) || (qn.length >= 4 && qn.includes(fn));
      if (matchesFormal) { aliases.add(formal); aliases.add(k); }
    }
  });
  return Array.from(aliases);
}

// Tabla nombre-corto -> nombre-formal para exponer como glosario en la
// descripción de la herramienta (así el modelo ve de entrada que son
// equivalentes, en vez de depender solo del reintento silencioso).
/* Envoltura de listas paginadas. Declarar el truncamiento es obligatorio:
   un payload que entrega 10 de 11 sin decirlo hace que el modelo rellene el
   resto por su cuenta (se observó inventando municipios y tomando nombres de
   aliados del propio payload). */
function _botPaginar(arr, limite, etiqueta) {
  const mostrados = arr.slice(0, limite);
  const out = { total: arr.length, mostrados: mostrados.length, resultados: mostrados };
  if (arr.length > mostrados.length) {
    out.lista_truncada = true;
    out.aviso_truncamiento = 'Se muestran ' + mostrados.length + ' de ' + arr.length + ' ' + (etiqueta || 'resultados') +
      '. La lista está INCOMPLETA: si necesitas todos, vuelve a llamar esta herramienta con un "limite" mayor. ' +
      'NO completes la lista por tu cuenta ni menciones nombres que no aparezcan en "resultados".';
  }
  return out;
}

function botListaAliasesProyectos() {
  const MAP = window.PARRILLA_TO_FORMAL || {};
  return Object.keys(MAP).filter(k => MAP[k] && MAP[k] !== k).map(k => ({ corto: k, formal: MAP[k] }));
}

/* ---------- 1. Iniciativas estratégicas ---------- */
function botConsultarIniciativas(input) {
  input = input || {};
  const all = window.INITIATIVES || [];
  const ESTADO_MAP = { atrasada: 'risk', alerta: 'warn', completada: 'completed', en_curso: 'progress', no_iniciada: 'idle' };

  let arr = all.map(i => ({
    ini: i,
    avance: Math.round(window.initiativeProgress(i) * 10) / 10,
    estado: window.initiativeStatus(i),
  }));

  if (input.estado && ESTADO_MAP[input.estado]) arr = arr.filter(x => x.estado === ESTADO_MAP[input.estado]);
  if (input.ola) arr = arr.filter(x => x.ini.horizon === input.ola);
  if (input.objetivo) {
    arr = arr.filter(x => {
      const obj = window.objectiveById(x.ini.objective);
      return _botIncludes(obj && obj.short, input.objetivo) ||
             _botIncludes(obj && obj.name, input.objetivo) ||
             _botIncludes(x.ini.objective, input.objetivo);
    });
  }
  if (input.persona) {
    arr = arr.filter(x => _botIncludes(x.ini.leader, input.persona) ||
      (x.ini.team || []).some(t => _botIncludes(t, input.persona)));
  }

  const orden = input.orden || 'avance_asc';
  arr.sort((a, b) => orden === 'avance_desc' ? b.avance - a.avance : a.avance - b.avance);
  const limite = Math.min(input.limite || 8, 40);

  const resumenPorEstado = {};
  all.forEach(i => {
    const s = window.STATUS_LABEL[window.initiativeStatus(i)];
    resumenPorEstado[s] = (resumenPorEstado[s] || 0) + 1;
  });

  return JSON.stringify({
    total_iniciativas: all.length,
    resumen_por_estado: resumenPorEstado,
    ..._botPaginar(arr, limite, 'iniciativas'),
    resultados: arr.slice(0, limite).map(x => ({
      codigo: x.ini.code,
      nombre: x.ini.name,
      lider: x.ini.leader,
      equipo: x.ini.team,
      ola: x.ini.horizon,
      objetivo_estrategico: (window.objectiveById(x.ini.objective) || {}).short,
      avance_pct: x.avance,
      estado: window.STATUS_LABEL[x.estado],
      actividades_completadas: x.ini.activities.filter(a => a.progress >= 100).length,
      actividades_totales: x.ini.activities.length,
    })),
  });
}

/* ---------- 2. Asistencia semanal (programas / clubes / instituciones) ----------
   AUDITORÍA 22-09-2026: la versión anterior devolvía por_semana de TODOS los
   renglones (176 × 28 semanas × 5 campos ≈ 430 KB) y la API rechazaba la
   petición ("request too large", máx 256 KB): el bot se caía con preguntas
   amplias. Ahora:
   - Los totales que la plataforma muestra (cobertura directa = máx. semanal
     por institución, indirectos, docentes, desglose por modalidad y nivel,
     semana cerrada/en carga) vienen YA calculados, igual que en pantalla.
   - Los renglones se resumen y se paginan; el detalle por semana solo va
     cuando se piden semanas concretas o cuando el resultado es pequeño.
   - El filtro de proyecto usa el vínculo real renglón → ficha formal
     (proyectoFormal / PARRILLA_TO_FORMAL), no coincidencias parciales de texto
     que mezclaban proyectos del mismo municipio.
   - Cada renglón trae modalidad y formador (de la asignación operativa). */
function _botFormalDe(r) {
  const MAP = window.PARRILLA_TO_FORMAL || {};
  return r.proyectoFormal !== undefined ? r.proyectoFormal : (MAP[r.proyecto] !== undefined ? MAP[r.proyecto] : r.proyecto);
}
function _botFormadorDe(r) {
  if (window.asisVinculos && window.asisRecordId) {
    const D = window.asistenciaEfectiva ? window.asistenciaEfectiva() : window.ASISTENCIA_DATA;
    const i = D.records.indexOf(r);
    const id = i >= 0 ? window.asisRecordId(r, i) : window.asisRecordId(r);
    const ps = window.asisVinculos(null, D.records).deRegistro.get(id);
    if (ps) { const n = [...new Set(ps.map(p => p.persona).filter(Boolean))]; return n.length ? n.join(', ') : null; }
  }
  const OP = window.__FMO_OPDATA || {};
  const clave = window.asisClaveRenglon || ((i, p) => _botNorm(i) + '||' + _botNorm(p));
  const k = clave(r.institucion, r.programa);
  const cands = (OP.projects || window.PROJECTS_RAW || []).filter(p => p.persona && p.institucion && clave(p.institucion, p.programa) === k);
  if (!cands.length) return null;
  if (cands.length === 1) return cands[0].persona;
  const toks = s => new Set(_botNorm(s).replace(/[^a-z0-9ñ ]/g, ' ').split(/\s+/).filter(w => w.length > 3));
  const act = toks(r.actividad);
  const punt = cands.map(p => { const tt = toks((p.formato || '') + ' ' + (p.nombre || '')); let n = 0; act.forEach(w => { if (tt.has(w)) n++; }); return { p, n }; });
  const top = Math.max(...punt.map(o => o.n));
  const ganadores = top > 0 ? punt.filter(o => o.n === top) : punt;
  return [...new Set(ganadores.map(o => o.p.persona))].join(', ');
}
/* Municipio de un renglón: asignación operativa (institución+programa, luego
   institución), y si no, el municipio más frecuente de su proyecto. Misma
   lógica que la vista Operación por programa. */
let _botMuniCache = null;
function _botMunicipioDe(r) {
  const OP = window.__FMO_OPDATA || {};
  const projs = OP.projects || window.PROJECTS_RAW || [];
  // La caché se invalida con CUALQUIER cambio de asignaciones: Platform
  // reemplaza el arreglo (nueva referencia) en cada alta, edición o baja.
  if (!_botMuniCache || _botMuniCache.ref !== projs) {
    const clave = window.asisClaveRenglon || ((i, p) => _botNorm(i) + '||' + _botNorm(p));
    const limpia = s => _botNorm(s).replace(/\b(lunes|martes|miercoles|jueves|viernes|sabado|domingo)\b.*$/, '').replace(/\b\d{1,2}(:\d{2})?\s*(am|pm)\b.*$/, '').trim();
    const pc = {}, pi = {}, pp = {};
    const suma = (k, m) => { if (!k || !m) return; (pp[k] = pp[k] || {})[m] = (pp[k][m] || 0) + 1; };
    projs.forEach(p => { if (!p.municipio) return;
      if (p.institucion) { pc[clave(limpia(p.institucion), p.programa)] = p.municipio; const k = clave(limpia(p.institucion), ''); if (!pi[k]) pi[k] = p.municipio; }
      [p.proyecto, p.aliado, p.proyectoFormal].forEach(k => suma(_botNorm(k), p.municipio)); });
    (window.PROYECTOS_2026 || []).forEach(f => { const m = f.municipio || (f.municipios || [])[0]; if (m) suma(_botNorm(f.name), m); });
    _botMuniCache = { ref: projs, clave, limpia, pc, pi, pp };
  }
  const C = _botMuniCache, ie = C.limpia(r.institucion);
  const top = o => o ? Object.entries(o).sort((a, b) => b[1] - a[1])[0][0] : null;
  return C.pc[C.clave(ie, r.programa)] || C.pi[C.clave(ie, '')] || top(C.pp[_botNorm(_botFormalDe(r))]) || top(C.pp[_botNorm(r.proyecto)]) || 'Sin municipio';
}
/* Coincidencia por palabras (ignora artículos y "de"): "Club de primaria"
   encuentra "Club primaria". Se usa como segunda oportunidad de los filtros de
   texto libre. */
function _botTokensIncluidos(hay, needle) {
  const STOP = new Set(['de', 'del', 'la', 'el', 'los', 'las', 'y', 'en']);
  const tk = s => _botNorm(s).replace(/[^a-z0-9ñ ]/g, ' ').split(/\s+/).filter(w => w && !STOP.has(w));
  const h = new Set(tk(hay)), n = tk(needle);
  return n.length > 0 && n.every(w => h.has(w) || [...h].some(x => x.startsWith(w) || w.startsWith(x) && x.length > 3));
}
function _botCoberturaIE(recs, L, campo) {
  const m = {};
  recs.forEach(r => { const a = m[r.institucion] || (m[r.institucion] = Array(L).fill(0)); (r[campo] || []).forEach((v, i) => { a[i] += v || 0; }); });
  return Object.values(m).reduce((s, a) => s + Math.max(0, ...a), 0);
}
function botConsultarAsistencia(input) {
  input = input || {};
  const D = (window.asistenciaEfectiva ? window.asistenciaEfectiva() : window.ASISTENCIA_DATA) || { weekLabels: [], records: [] };
  const labels = D.weekLabels || [];
  const L = labels.length;
  const formales = (window.PROYECTOS_2026 || []).map(p => p.name);

  function applyFilters(recs, opts) {
    let out = recs;
    if (opts.institucion) { const a = out.filter(r => _botIncludes(r.institucion, opts.institucion)); out = a.length ? a : out.filter(r => _botTokensIncluidos(r.institucion, opts.institucion)); }
    if (opts.programa) out = out.filter(r => _botIncludes(r.programa, opts.programa));
    // Igualdad exacta: "Curricular" está contenido en "Extracurricular".
    if (opts.modalidad) out = out.filter(r => _botNorm(r.modalidad || 'Sin clasificar') === _botNorm(opts.modalidad));
    if (opts.municipio) out = out.filter(r => _botIncludes(_botMunicipioDe(r), opts.municipio));
    if (opts.proyecto) {
      // 1) nombre formal exacto o contenido → vínculo real del renglón.
      // Orden: nombre formal exacto → nombre corto de planilla exacto →
      // formal parcial → coincidencia de texto.
      const q = _botNorm(opts.proyecto);
      const MAP = window.PARRILLA_TO_FORMAL || {};
      const fExact = formales.filter(f => _botNorm(f) === q);
      const cortoExacto = Object.keys(MAP).filter(k => _botNorm(k) === q);
      const fParcial = fExact.length || cortoExacto.length ? [] : formales.filter(f => _botNorm(f).includes(q) || (q.length > 12 && q.includes(_botNorm(f))));
      if (fExact.length) out = out.filter(r => fExact.includes(_botFormalDe(r)));
      else if (cortoExacto.length) out = out.filter(r => cortoExacto.some(k => _botNorm(r.proyecto) === _botNorm(k)));
      else if (fParcial.length) out = out.filter(r => fParcial.includes(_botFormalDe(r)));
      else {
        // 2) nombre corto de planilla (aliado).
        const aliases = _botProyectoAliases(opts.proyecto);
        out = out.filter(r => aliases.some(a => _botIncludes(r.proyecto, a)) || _botIncludes(_botFormalDe(r), opts.proyecto));
      }
    }
    if (opts.actividad) { const a = out.filter(r => _botIncludes(r.actividad, opts.actividad)); out = a.length ? a : out.filter(r => _botTokensIncluidos(r.actividad, opts.actividad)); }
    if (opts.formador) out = out.filter(r => _botIncludes(_botFormadorDe(r) || '', opts.formador));
    return out;
  }

  let recs = applyFilters(D.records || [], input);
  const filtros = ['institucion', 'programa', 'proyecto', 'actividad', 'modalidad', 'formador', 'municipio']
    .filter(k => input[k]).map(k => k + '~"' + input[k] + '"');

  let avisoInterpretacion = null;
  if (recs.length === 0 && input.institucion && !input.proyecto) {
    const retry = applyFilters(D.records || [], Object.assign({}, input, { institucion: undefined, proyecto: input.institucion }));
    if (retry.length) { recs = retry; avisoInterpretacion = '"' + input.institucion + '" se interpretó como proyecto/alianza, no como institución.'; }
  }
  if (recs.length === 0 && input.proyecto && !input.institucion) {
    const retry = applyFilters(D.records || [], Object.assign({}, input, { proyecto: undefined, institucion: input.proyecto }));
    if (retry.length) { recs = retry; avisoInterpretacion = '"' + input.proyecto + '" se interpretó como institución, no como proyecto.'; }
  }
  // "TeachLabs", "Robótica"… pasados como proyecto son en realidad programas.
  if (recs.length === 0 && input.proyecto && !input.programa) {
    const retry = applyFilters(D.records || [], Object.assign({}, input, { proyecto: undefined, programa: input.proyecto }));
    if (retry.length) { recs = retry; avisoInterpretacion = '"' + input.proyecto + '" se interpretó como programa.'; }
  }
  if (recs.length === 0) {
    return JSON.stringify({ encontrado: false, filtros_aplicados: filtros,
      mensaje: 'No hay renglones de asistencia con esos filtros. Sugiere revisar el nombre, o consulta sin ese filtro para ver opciones.' });
  }

  const serie = labels.map((lbl, i) => ({ semana: lbl, total: recs.reduce((s, r) => s + (r.series[i] || 0), 0) }));
  let pico = serie[0] || { semana: null, total: 0 };
  serie.forEach(w => { if (w.total > pico.total) pico = w; });
  const act = serie.filter(w => w.total > 0);
  const valle = act.length ? act.reduce((m, w) => w.total < m.total ? w : m, act[0]) : null;

  const iC = D.semanaCerrada != null ? Math.min(D.semanaCerrada, L - 1) : L - 1;
  const enCarga = L - 1 > iC ? (D.avance || [])[L - 1] : null;
  const maxSem = campo => Math.max(0, ...labels.map((_, i) => recs.reduce((s, r) => s + ((r[campo] || [])[i] || 0), 0)));

  const modalidades = {};
  recs.forEach(r => { const m = r.modalidad || 'Sin clasificar'; (modalidades[m] = modalidades[m] || []).push(r); });
  const porModalidad = Object.entries(modalidades).map(([m, rs]) => ({
    modalidad: m, renglones: rs.length, cobertura_directa: _botCoberturaIE(rs, L, 'series'),
    asistencia_ultima_semana_cerrada: rs.reduce((s, r) => s + (r.series[iC] || 0), 0),
  })).sort((a, b) => b.cobertura_directa - a.cobertura_directa);

  const pedidas = (Array.isArray(input.semanas) ? input.semanas : (input.semana ? [input.semana] : []))
    .map(x => String(x).replace(/^semana\s*/i, '').trim())
    .map(x => labels.find(l => l === x) || labels.find(l => l.replace(/^0/, '') === x.replace(/^0/, '')) || x);
  const noReconocidas = pedidas.filter(x => labels.indexOf(x) < 0);
  const idxPedidos = pedidas.map(x => labels.indexOf(x)).filter(i => i >= 0).slice(0, 6);
  const detalleSemanal = idxPedidos.length > 0 || recs.length <= 8;

  const LIMITE = Math.min(input.limite || 25, 60);
  const registros = recs.map(r => {
    let pk = 0, spk = null; r.series.forEach((v, i) => { if ((v || 0) > pk) { pk = v; spk = labels[i]; } });
    const f = {
      institucion: r.institucion, actividad: r.actividad, programa: r.programa,
      proyecto_formal: _botFormalDe(r), modalidad: r.modalidad || 'Sin clasificar', municipio: _botMunicipioDe(r),
      formador: _botFormadorDe(r) || 'sin asignación operativa',
      estudiantes_max_semana: pk, semana_del_max: spk,
      primaria_max: Math.max(0, ...(r.primaria || [])), secundaria_max: Math.max(0, ...(r.secundaria || [])),
      ultima_semana_cerrada: r.series[iC] || 0,
    };
    if (detalleSemanal) {
      const ps = {};
      (idxPedidos.length ? idxPedidos : labels.map((_, i) => i)).forEach(i => { ps[labels[i]] = r.series[i] || 0; });
      f.por_semana = ps;
    }
    if (idxPedidos.length === 2) {
      const a = r.series[idxPedidos[0]] || 0, b = r.series[idxPedidos[1]] || 0;
      f.comparacion = { de: labels[idxPedidos[0]], a: labels[idxPedidos[1]], valor_de: a, valor_a: b, diferencia: b - a, variacion_pct: a ? Math.round((b - a) / a * 1000) / 10 : null };
    }
    return f;
  }).sort((a, b) => b.estudiantes_max_semana - a.estudiantes_max_semana);

  let comparacionAgregada;
  if (idxPedidos.length >= 2) {
    const pts = idxPedidos.map(i => ({ semana: labels[i], total: serie[i].total }));
    const p0 = pts[0], pN = pts[pts.length - 1];
    comparacionAgregada = { semanas: pts, diferencia: pN.total - p0.total, variacion_pct: p0.total ? Math.round((pN.total - p0.total) / p0.total * 1000) / 10 : null };
  }

  return JSON.stringify({
    encontrado: true, filtros_aplicados: filtros, aviso_interpretacion: avisoInterpretacion || undefined,
    semanas_no_reconocidas: noReconocidas.length ? noReconocidas : undefined,
    DEFINICIONES: 'cobertura_directa = ESTUDIANTES distintos (máx. semanal por institución, primaria+secundaria): es la cifra oficial de "cuántos estudiantes atendemos". asistencia semanal = suma de asistentes en una semana. La suma de semanas NO son estudiantes, son asistencias acumuladas: no la reportes como estudiantes. beneficiarios_indirectos = estudiantes a cargo de los docentes formados (TeachLabs); NO suman a la cobertura directa. docentes = docentes formados. cobertura_primaria y cobertura_secundaria se calculan cada una por separado (máximo semanal de cada nivel), por eso su suma puede diferir de cobertura_directa: no las presentes como una suma exacta. instituciones_o_espacios_en_parrilla cuenta nombres distintos en la planilla (incluye sedes y espacios comunitarios); la cifra oficial de instituciones está en consultar_metas.',
    totales: {
      cobertura_directa: _botCoberturaIE(recs, L, 'series'),
      cobertura_primaria: _botCoberturaIE(recs, L, 'primaria'),
      cobertura_secundaria: _botCoberturaIE(recs, L, 'secundaria'),
      beneficiarios_indirectos_max_semanal: maxSem('indirectos'),
      docentes_max_semanal: maxSem('docentes'),
      instituciones_o_espacios_en_parrilla: new Set(recs.map(r => r.institucion)).size,
      renglones: recs.length,
    },
    por_modalidad: porModalidad,
    ultima_semana_cerrada: { semana: labels[iC], asistencia: serie[iC] ? serie[iC].total : 0 },
    semana_en_carga: enCarga ? { semana: labels[L - 1], renglones_reportados: enCarga.reportados, renglones_esperados: enCarga.esperados } : undefined,
    semana_de_mayor_asistencia: pico,
    semana_de_menor_asistencia_no_cero: valle,
    comparacion_agregada: comparacionAgregada,
    serie_semanal_agregada: serie,
    semanas_disponibles: labels,
    ..._botPaginar(registros, LIMITE, 'renglones de asistencia'),
    nota_registros: detalleSemanal ? undefined : 'Los renglones vienen resumidos (sin detalle semana a semana) para no exceder el tamaño de respuesta. Para ver semanas concretas pasa "semanas" o filtra más (programa, proyecto, institución).',
  });
}

/* ---------- 3. Operación por municipio / programa / profesional ---------- */
// Prefiere el snapshot EN VIVO (window.__FMO_OPDATA, que Platform.jsx mantiene
// sincronizado con el estado real incl. ediciones del usuario — altas, bajas,
// horarios asignados a mano) sobre los arrays estáticos de arranque. Así, por
// ejemplo, un profesional eliminado deja de aparecer en las respuestas del bot
// de inmediato, y un horario editado a mano se refleja en vez del estimado.
function _botLiveOp() {
  const live = window.__FMO_OPDATA;
  return {
    projects: (live && live.projects) || window.PROJECTS_RAW || [],
    profesionales: (live && live.profesionales) || window.PROFESIONALES_RAW || [],
    horarios: (live && live.horarios) || {},
  };
}

function botConsultarOperacion(input) {
  input = input || {};
  const dimension = input.dimension || 'municipio';
  const OP = _botLiveOp();
  const stats = window.computeStats(OP.projects, OP.profesionales);
  // Por defecto cabe la lista completa de municipios (11) y de programas (6):
  // truncar la pregunta más frecuente era lo que disparaba el relleno inventado.
  const limite = Math.min(input.limite || (dimension === 'profesional' ? 25 : 30), 60);

  if (dimension === 'profesional') {
    let arr = OP.profesionales.map(p => ({
      nombre: p.nombre, rol: p.rol, residencia: p.residencia,
      programas: p.programas || [], municipios: p.municipios || [],
    }));
    if (input.nombre) arr = arr.filter(p => _botIncludes(p.nombre, input.nombre) || _botIncludes(p.rol, input.nombre));
    return JSON.stringify({ dimension, ..._botPaginar(arr, limite, 'profesionales') });
  }

  let arr;
  if (dimension === 'programa') {
    arr = stats.programs.map(x => ({
      nombre: x.nombre, proyectos_formalizados: x.proyectos, nombres_de_proyectos: x.proyectosNombres,
      asignaciones: x.asignaciones, estudiantes: x.estudiantes,
      instituciones: x.instituciones.length, municipios: x.municipios.length, aliados: x.aliados.length,
      profesionales: x.profesionales.length,
    }));
  } else {
    arr = stats.munis.map(x => ({
      nombre: x.nombre, proyectos_formalizados: x.proyectos, nombres_de_proyectos: x.proyectosNombres,
      asignaciones: x.asignaciones, estudiantes: x.estudiantes,
      instituciones: x.instituciones.length, programas: x.programas.length,
      profesionales: x.profesionales.length,
    }));
  }
  if (input.nombre) arr = arr.filter(x => _botIncludes(x.nombre, input.nombre));
  const orden = input.orden || 'proyectos_desc';
  arr.sort((a, b) => orden === 'estudiantes_desc' ? b.estudiantes - a.estudiantes : b.instituciones - a.instituciones);

  return JSON.stringify({
    dimension,
    total_proyectos_formalizados_fundacion: (window.PROYECTOS_2026 || []).length,
    aviso_proyectos: 'IMPORTANTE: "proyectos_formalizados" son convenios/proyectos reales (la Fundación tiene ' + ((window.PROYECTOS_2026 || []).length) + ' en total en 2026). "asignaciones" es el número de combinaciones institución×programa dentro de ese municipio/programa — NO son proyectos. Ej.: El Carmen de Viboral tiene 29 asignaciones pero UN solo proyecto formalizado. Para "dónde tenemos más presencia" usa instituciones o asignaciones, y di explícitamente cuál de las dos estás usando.',
    aviso_estudiantes: '"estudiantes" aquí es la cifra PLANEADA en las asignaciones operativas, no la asistencia real. Para "cuántos estudiantes atendemos" usa consultar_asistencia (totales.cobertura_directa), que es la cifra oficial de la plataforma.',
    aviso_horas: 'Los datos actuales de la plataforma NO incluyen un total de "horas dedicadas" por municipio o programa como campo numérico consolidado (el campo de sesiones es texto libre, no estructurado). Si te preguntan por horas, acláralo y usa "proyectos" o "estudiantes" como la mejor aproximación disponible en su lugar.',
    ..._botPaginar(arr, limite, dimension === 'programa' ? 'programas' : 'municipios'),
  });
}

/* ---------- 3b. Horarios / carga operativa por profesional ---------- */
// Replica exactamente la lógica de src/operativo/horario.jsx: si el
// coordinador ya asignó el horario de esa semana a mano, se usa tal cual;
// si no, se usa la MISMA estimación que vería en pantalla (a partir de los
// proyectos que tiene asignados), y se lo decimos explícitamente para no
// hacerlo pasar por un dato confirmado.
function _botSlotsParaSemana(prof, projects, horariosDeEsaPersona, monday) {
  const wk = window.weekKey(monday);
  const stored = horariosDeEsaPersona && horariosDeEsaPersona[wk];
  if (stored && stored.length) return { wk, slots: stored, origen: 'asignado a mano por un coordinador' };
  const seed = window.buildWeekSchedule(prof, projects);
  const out = [];
  seed.forEach((d, di) => d.slots.forEach(s => {
    out.push({ day: di, start: s.start, end: s.end, programa: s.programa, label: s.institucion, municipio: s.municipio });
  }));
  return { wk, slots: out, origen: 'estimado a partir de sus proyectos asignados (nadie ha confirmado el horario de esta semana todavía)' };
}

function botConsultarHorarioProfesional(input) {
  input = input || {};
  const OP = _botLiveOp();
  if (!input.nombre) return JSON.stringify({ error: 'Falta el nombre del profesional/docente/voluntario a consultar.' });

  const matches = OP.profesionales.filter(p => _botIncludes(p.nombre, input.nombre));
  if (matches.length === 0) {
    return JSON.stringify({ encontrado: false, mensaje: `No se encontró ningún profesional vinculado que coincida con "${input.nombre}". Puede que ya no esté vinculado (fue eliminado) o el nombre esté mal escrito.` });
  }
  if (matches.length > 1) {
    return JSON.stringify({
      encontrado: false,
      mensaje: 'Coinciden varias personas con ese nombre — pide al usuario precisar cuál.',
      coincidencias: matches.map(p => ({ nombre: p.nombre, rol: p.rol, residencia: p.residencia })),
    });
  }

  const prof = matches[0];
  const semana = input.semana || 'actual';
  const offsetDias = semana === 'siguiente' ? 7 : semana === 'anterior' ? -7 : 0;
  const monday = window.mondayOf(new Date());
  monday.setDate(monday.getDate() + offsetDias);

  const { slots, origen } = _botSlotsParaSemana(prof, OP.projects, OP.horarios[prof.nombre], monday);
  const DIAS = ['Lunes', 'Martes', 'Miércoles', 'Jueves', 'Viernes', 'Sábado'];
  const cargaPorDia = DIAS.map((nombreDia, i) => {
    const deEseDia = slots.filter(s => s.day === i).sort((a, b) => a.start - b.start);
    const horas = deEseDia.reduce((s, x) => s + Math.max(0, x.end - x.start), 0);
    return {
      dia: nombreDia,
      horas_asignadas: Math.round(horas * 100) / 100,
      bloques: deEseDia.map(x => ({ inicio: x.start, fin: x.end, programa: x.programa || 'Sin definir', detalle: x.label || '', municipio: x.municipio || '' })),
    };
  });
  const cargaSemanalHoras = Math.round(cargaPorDia.reduce((s, d) => s + d.horas_asignadas, 0) * 100) / 100;

  const porProyecto = {};
  slots.forEach(s => {
    const k = (s.programa || 'Sin definir') + (s.label ? ' · ' + s.label : '');
    porProyecto[k] = (porProyecto[k] || 0) + Math.max(0, s.end - s.start);
  });

  // Misma cifra de Profesionales y del Dashboard de proyectos (cargaProfesionales:
  // horas de formación de la semana + estimación de las asignaciones sin horario
  // legible), para que el bot no contradiga la alerta de las 42 h. 22-10-2026.
  const JORNADA = window.JORNADA_SEMANAL || 42;
  let cargaRol = null;
  try { const c = window.cargaProfesionales(OP, monday)[prof.nombre]; cargaRol = c ? c.horas : 0; } catch (e) {}
  return JSON.stringify({
    encontrado: true,
    carga_total_estimada_por_rol_horas: cargaRol != null ? Math.round(cargaRol * 10) / 10 : undefined,
    jornada_legal_semanal_horas: JORNADA,
    exceso_sobre_jornada_legal_horas: cargaRol != null ? Math.max(0, Math.round((cargaRol - JORNADA) * 10) / 10) : undefined,
    nota_carga: 'carga_semanal_horas = solo las horas en bloques del horario (sesiones). carga_total_estimada_por_rol_horas = carga semanal de formación que muestra Profesionales (sesiones del calendario o del horario de sus asignaciones vigentes + estimación por formato de las que no tienen horario legible), la que se compara con el límite legal de 42 h/semana (Ley 2101 de 2021). Para preguntas sobre el límite legal usa la carga total estimada.',
    profesional: { nombre: prof.nombre, rol: prof.rol, residencia: prof.residencia, programas: prof.programas || [], municipios: prof.municipios || [] },
    semana_consultada: semana,
    semana_rango: window.fmtWeekRange(monday),
    origen_del_horario: origen,
    carga_semanal_horas: cargaSemanalHoras,
    carga_por_dia: cargaPorDia,
    proyectos_y_actividades_en_la_semana: Object.entries(porProyecto)
      .map(([nombre, horas]) => ({ nombre, horas: Math.round(horas * 100) / 100 }))
      .sort((a, b) => b.horas - a.horas),
    nota: 'carga_por_dia trae el detalle hora a hora (formato decimal, ej. 14.5 = 2:30pm) de cada día de Lunes a Sábado. Si origen_del_horario dice "estimado", acláraselo al usuario: es una proyección a partir de sus proyectos asignados, no una asignación horaria confirmada por un coordinador.',
  });
}

/* ---------- 4. Aliados (dinero materializado este año + ficha de la base) ---------- */
function botConsultarAliados(input) {
  input = input || {};
  const materializados = window.ALIADOS_2026 || []; // dinero vinculado a proyectos ejecutados este año
  const matriz = (window.ALIADOS_MATRIZ && window.ALIADOS_MATRIZ.aliados) || [];
  const matrizByName = {};
  matriz.forEach(a => { matrizByName[_botNorm(a.nombre)] = a; });

  let arr = materializados.map(a => {
    const m = matrizByName[_botNorm(a.name)];
    return {
      nombre: a.name,
      aporte_materializado_2026: a.monto || 0,
      proyectos_asociados: a.projects || [],
      municipios: a.municipios || [],
      estado: m ? m.estado : undefined,
      clase: m ? m.clase : undefined,
      sector: m ? m.sector : undefined,
      valor_potencial_estimado_bd: m ? m.valor : undefined,
    };
  });

  if (input.incluir_no_materializados) {
    const yaIncluidos = new Set(arr.map(a => _botNorm(a.nombre)));
    matriz.forEach(m => {
      if (!yaIncluidos.has(_botNorm(m.nombre))) {
        arr.push({
          nombre: m.nombre, aporte_materializado_2026: 0, proyectos_asociados: [], municipios: [],
          estado: m.estado, clase: m.clase, sector: m.sector, valor_potencial_estimado_bd: m.valor,
        });
      }
    });
  }

  if (input.nombre) arr = arr.filter(a => _botIncludes(a.nombre, input.nombre));
  if (input.estado) arr = arr.filter(a => _botIncludes(a.estado, input.estado));
  if (input.clase) arr = arr.filter(a => _botIncludes(a.clase, input.clase));

  const orden = input.orden || 'monto_2026_desc';
  arr.sort((a, b) => orden === 'valor_potencial_desc'
    ? (b.valor_potencial_estimado_bd || 0) - (a.valor_potencial_estimado_bd || 0)
    : (b.aporte_materializado_2026 || 0) - (a.aporte_materializado_2026 || 0));

  // El tope debe cubrir el universo real (48: 43 de la matriz más los de
  // ALIADOS_2026 que no están en ella). Con un cap de 25 el aviso de
  // truncamiento pedía ampliar la lista por una vía que no existía, dejando
  // al modelo con una lista declarada incompleta e imposible de completar.
  const limite = Math.min(input.limite || 25, 80);
  return JSON.stringify({
    nota: 'aporte_materializado_2026 = dinero efectivamente vinculado a proyectos ejecutados este año (fuente correcta para "cuánto ha dado este año"). valor_potencial_estimado_bd = valor anual estimado/potencial registrado en la base de aliados, no necesariamente desembolsado.',
    ..._botPaginar(arr, limite, 'aliados'),
  });
}

/* ---------- 5. Metas institucionales 2026 ---------- */
function _botDocentesTL() {
  const A = window.asistenciaEfectiva ? window.asistenciaEfectiva() : window.ASISTENCIA_DATA; if (!A) return 0;
  const tl = A.records.filter(r => /teachlabs/i.test(r.programa));
  // `docentes`, no `series`: series es cobertura directa de estudiantes.
  return tl.reduce((sum, r) => sum + (r.docentes && r.docentes.length ? Math.max.apply(null, r.docentes) : 0), 0);
}
function _botInstitucionesCount() {
  if (window.INSTITUCIONES_TOTAL) return window.INSTITUCIONES_TOTAL;
  const ops = (window.__FMO_OPDATA && window.__FMO_OPDATA.projects) || window.PROJECTS_RAW || [];
  const set = new Set(ops.map(p => p.municipio + '::' + p.institucion));
  return set.size;
}
function _botProyectosCount() { return (window.PROYECTOS_2026 || []).length; }
function _botCoberturaMax() {
  const A = window.asistenciaEfectiva ? window.asistenciaEfectiva() : window.ASISTENCIA_DATA; if (!A) return 0;
  let mx = 0;
  (A.weekLabels || []).forEach((_, i) => {
    const s = A.records.reduce((a, r) => a + (r.series[i] || 0), 0);
    if (s > mx) mx = s;
  });
  return mx;
}
function _botCurrentFor(m) {
  // Fuente efectiva vía window.asisTotales() (archivo + ediciones).
  const T = window.asisTotales ? window.asisTotales() : (window.ASISTENCIA_TOTALS || {});
  if (m.fuente === 'total-directos') return T.directos || m.valorActual || 0;
  if (m.fuente === 'total-indirectos') return T.indirectos || m.valorActual || 0;
  if (m.fuente === 'total-docentes') return T.docentes || m.valorActual || 0;
  if (m.fuente === 'auto-docentes') return _botDocentesTL();
  if (m.fuente === 'auto-instituciones') return _botInstitucionesCount();
  if (m.fuente === 'auto-proyectos') return _botProyectosCount();
  if (m.fuente === 'auto-cobertura') return _botCoberturaMax();
  // El registro de eventos alimenta estas dos metas; sin esto el bot leía el
  // valorActual congelado del archivo en vez del conteo real.
  if (m.fuente === 'auto-eventos-externos') return window.eventosCount ? window.eventosCount('externo') : (m.valorActual || 0);
  if (m.fuente === 'auto-eventos-propios') return window.eventosCount ? window.eventosCount('propio') : (m.valorActual || 0);
  // Meta de ingresos: estimado al cierre de la hoja Ingresos 2026.
  if (m.fuente === 'auto-ingresos') { const I = window.ingresosParaMeta && window.ingresosParaMeta(); return I ? I.cierre : (m.valorActual || 0); }
  return m.valorActual || 0;
}

function botConsultarMetas(input) {
  input = input || {};
  let arr = (window.metasEfectivas ? window.metasEfectivas() : (window.METAS_2026 || [])).map(m => {
    const actual = _botCurrentFor(m);
    const pct = m.meta ? Math.round((actual / m.meta) * 1000) / 10 : null;
    return {
      indicador: m.indicador,
      meta: m.metaLabel || m.meta,
      valor_actual: actual,
      pct_cumplimiento: pct,
      responsable: m.responsable,
      detalle: m.detalle,
    };
  });
  if (input.nombre) arr = arr.filter(m => _botIncludes(m.indicador, input.nombre) || _botIncludes(m.detalle, input.nombre));
  arr.sort((a, b) => (a.pct_cumplimiento ?? 999) - (b.pct_cumplimiento ?? 999));
  const limite = Math.min(input.limite || 20, 40);
  return JSON.stringify(_botPaginar(arr, limite, 'metas'));
}

/* Guardia de tamaño: ninguna respuesta de herramienta puede superar ~60 KB.
   La API rechaza peticiones > 256 KB y el historial + herramientas también
   cuentan. Si una salida se pasa, se recorta la lista de resultados. */
function botGuardiaTamano(json) {
  const MAX = 60000;
  if (typeof json !== 'string' || json.length <= MAX) return json;
  try {
    const o = JSON.parse(json);
    const k = ['resultados'].find(x => Array.isArray(o[x]));
    if (k) {
      while (JSON.stringify(o).length > MAX && o[k].length > 5) o[k] = o[k].slice(0, Math.floor(o[k].length * 0.7));
      o.lista_truncada = true; o.mostrados = o[k].length;
      o.aviso_tamano = 'Respuesta recortada por tamaño. Pide al usuario acotar la consulta (por programa, proyecto, institución o semanas).';
      const s = JSON.stringify(o); if (s.length <= MAX) return s;
    }
  } catch (e) {}
  return JSON.stringify({ error_tamano: true, mensaje: 'La consulta devuelve demasiados datos. Pide al usuario acotarla por programa, proyecto, institución o semanas.' });
}

Object.assign(window, {
  botGuardiaTamano, botConsultarIniciativas, botConsultarAsistencia, botConsultarOperacion,
  botConsultarAliados, botConsultarMetas, botListaAliasesProyectos,
  botConsultarHorarioProfesional,
});
