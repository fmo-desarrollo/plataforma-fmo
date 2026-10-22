/* Agenda operativa real de un día o una semana — base del Dashboard general.
   Fuentes, en este orden de autoridad:
     1. Calendario del profesional (data.horarios[persona][lunes]) cuando lo
        tiene cargado para esa semana: manda sobre todo lo demás para esa
        persona.
     2. Texto de horario de la asignación operativa ("Martes y Jueves de 3 a
        4:30", "Lun y Miércoles de 1:00 a 3:00 pm"…), solo para asignaciones
        "En implementación" cuyo proyecto no haya terminado.
   Lo que no se puede leer ("Ver horario general", "A definir") no se inventa:
   se cuenta aparte como asignación activa sin horario legible.
   Estudiantes: última asistencia reportada de los renglones vinculados a la
   asignación (vinculo_asis.js), sin repetir renglón aunque tenga varias
   sesiones; si aún no hay asistencia, los cupos de la asignación. TeachLabs
   aporta docentes e indirectos, nunca cobertura directa. */
(function () {
  const nk = s => String(s || '').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '');
  const DIAS = [/\blun(es)?\b/, /\bmar(tes)?\b/, /\bmi(e|é)?(rcoles)?\b|\bmie\b/, /\bjue(ves)?\b/, /\bvie(rnes)?\b/, /\bsab(ado)?\b/];
  function horaNum(txt, mer) {
    const m = /(\d{1,2})(?::(\d{2}))?/.exec(txt); if (!m) return null;
    let h = +m[1] + (m[2] ? +m[2] / 60 : 0);
    if (mer === 'pm' && h < 12) h += 12;
    if (!mer && h < 7) h += 12;
    return h;
  }
  /* Devuelve [{ day, start, end, estimado }] a partir del texto libre. */
  window.leerHorarioTexto = function (txt) {
    const s = nk(txt).replace(/miercoles/g, 'mie').replace(/sabado/g, 'sab');
    if (!s.trim() || /ver horario|definir|pendiente|convenir/.test(s)) return [];
    const out = [];
    s.split(/[,;\/]|\by luego\b/).forEach(seg => {
      const dias = DIAS.map((re, i) => re.test(seg) ? i : -1).filter(i => i >= 0);
      if (!dias.length) return;
      let rangos = [];
      const r = /(\d{1,2}(?::\d{2})?)\s*(am|pm|a\.?m\.?|p\.?m\.?)?\s*(?:a|-|–|hasta)\s*(\d{1,2}(?::\d{2})?)\s*(am|pm|a\.?m\.?|p\.?m\.?)?/.exec(seg);
      if (r) {
        const mer = x => x ? (x[0] === 'p' ? 'pm' : 'am') : null;
        const m2 = mer(r[4]), m1 = mer(r[2]) || (m2 === 'pm' && +r[1].split(':')[0] <= +r[3].split(':')[0] ? 'pm' : null);
        let a = horaNum(r[1], m1), b = horaNum(r[3], m2);
        if (a != null && b != null && b <= a) b = a + 2;
        if (a != null && b != null) rangos.push([a, b, false]);
      }
      if (!rangos.length && /manana/.test(seg)) rangos.push([8, 12, true]);
      if (/tarde/.test(seg) && !r) rangos.push([14, 17, true]);
      if (!rangos.length) rangos.push([null, null, true]);
      dias.forEach(d => rangos.forEach(([a, b, est]) => out.push({ day: d, start: a, end: b, estimado: est })));
    });
    return out;
  };

  /* ¿La asignación opera en esa fecha? No si está Cerrada ni fuera de las
     fechas de inicio/fin de su proyecto formal. */
  window.asignacionVigente = function (p, fecha, formales) {
    if (!p || p.estado === 'Cerrado') return false;
    const F = formales || (window.__FMO_OPDATA && window.__FMO_OPDATA.formalProjects) || window.PROYECTOS_2026 || [];
    const n = nk(window.asisFormalDeAsignacion ? window.asisFormalDeAsignacion(p) : p.proyecto);
    const fi = F.find(x => nk(x.name) === n);
    if (!fi) return true;
    const d = new Date(fecha || new Date());
    const iso = d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');
    return (!fi.inicio || fi.inicio <= iso) && (!fi.fin || fi.fin >= iso);
  };
  const personas = s => window.personasDeAsignacion({ persona: s }); // regla única (data.jsx)
  const hoyISO = d => d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');

  /* alcance: 'dia' (solo `fecha`) o 'semana' (lunes a sábado de esa semana). */
  /* Carga semanal REAL por profesional: horas de formación de la semana
     (calendario o horario legible de sus asignaciones en implementación) +
     una estimación por formato para las asignaciones activas cuyo horario
     no se puede leer (Clubes 2 h, Bootcamps 4 h, resto 2 h). Solo cuentan
     asignaciones vigentes: no cerradas y dentro de las fechas del proyecto. */
  window.cargaProfesionales = function (data, fecha) {
    const ag = window.agendaOperativa(data, fecha || new Date(), 'semana');
    const out = {};
    const get = n => out[n] || (out[n] = { programadas: 0, estimadas: 0, sinHorario: 0, asigIds: new Set() });
    Object.entries(ag.horasPorPersona).forEach(([n, h]) => { get(n).programadas += h; });
    ag.sesiones.forEach(s => { if (s.asig) s.personas.forEach(n => get(n).asigIds.add(s.asig.id)); });
    ag.sinHorarioLista.forEach(p => {
      const ps = personas(p.persona); if (!ps.length) return;
      const f = nk(p.formato || p.modalidad), fr = nk(p.frecuencia);
      // Bootcamp = intensivo, no semanal: 4 h solo si dice semanal; si no, 1 h/sem.
      const h = /bootcamp/.test(f) ? (/seman/.test(fr) ? 4 : 1) : 2;
      ps.forEach(n => { const o = get(n); o.estimadas += h / ps.length; o.sinHorario++; o.asigIds.add(p.id); });
    });
    Object.values(out).forEach(o => {
      o.programadas = Math.round(o.programadas * 10) / 10;
      o.estimadas = Math.round(o.estimadas * 10) / 10;
      o.horas = Math.round((o.programadas + o.estimadas) * 10) / 10;
      o.asignaciones = o.asigIds.size;
      // Mayoritariamente estimada: la cifra no sirve para alertas.
      o.estimada = o.estimadas > o.programadas;
    });
    return out;
  };

  window.agendaOperativa = function (data, fecha, alcance) {
    const f = new Date(fecha); f.setHours(12, 0, 0, 0);
    const lunes = window.mondayOf(f);
    const wk = window.weekKey(f);
    const diaIdx = (f.getDay() + 6) % 7;
    const diasEnAlcance = alcance === 'semana' ? [0, 1, 2, 3, 4, 5] : [diaIdx];
    const fechaDe = d => { const x = new Date(lunes); x.setDate(lunes.getDate() + d); return hoyISO(x); };
    const projects = data.projects || [];
    const formales = data.formalProjects || window.PROYECTOS_2026 || [];
    const fichaDe = p => { const n = nk(window.asisFormalDeAsignacion ? window.asisFormalDeAsignacion(p) : p.proyecto); return formales.find(x => nk(x.name) === n); };
    const vigente = (p, d) => { const fi = fichaDe(p); const iso = fechaDe(d); return !fi || ((!fi.inicio || fi.inicio <= iso) && (!fi.fin || fi.fin >= iso)); };
    const H = data.horarios || {};
    const conCalendario = new Set(Object.keys(H).filter(n => H[n] && H[n][wk]));
    const sesiones = [];
    let sinHorario = 0; const sinHorarioLista = [];
    // 1. Calendarios cargados.
    conCalendario.forEach(nombre => {
      (H[nombre][wk] || []).forEach(sl => {
        if (!diasEnAlcance.includes(sl.day)) return;
        if (sl.cat && sl.cat !== 'formacion') return;
        const inst = String(sl.label || '').split(' · ')[0];
        const lugar = p => window.asisMismoLugar ? window.asisMismoLugar(p.institucion, inst) : nk(p.institucion) === nk(inst);
        const mismoProg = p => nk(p.programa) === nk(sl.programa);
        const mismoMuni = p => !sl.municipio || !p.municipio || nk(p.municipio) === nk(sl.municipio);
        // 0) la del bloque (vinculada o por nombre del grupo, misma regla que el
        // calendario); 1) su propia asignación; 2) misma institución y programa
        // aunque la asignación aún no tenga profesional; 3) último recurso: mismo
        // programa y municipio, solo en implementación y primero la suya
        // (22-10-2026: antes tomaba la primera de la lista y un vacacional de
        // TCREA sin fechas se quedaba con las horas de los viernes de Llano).
        const suya = p => personas(p.persona).some(x => nk(x) === nk(nombre));
        const asig = (window.fmoAsignacionDeBloque ? window.fmoAsignacionDeBloque(sl, { nombre }, projects) : null)
          || projects.find(p => p.persona && suya(p) && mismoProg(p) && lugar(p))
          || projects.find(p => mismoProg(p) && lugar(p) && mismoMuni(p) && p.estado !== 'Cerrado')
          || (sl.municipio ? projects.filter(p => mismoProg(p) && p.municipio && nk(p.municipio) === nk(sl.municipio) && p.estado === 'En implementación')
            .sort((a, b) => (suya(b) ? 1 : 0) - (suya(a) ? 1 : 0))[0] || null : null);
        sesiones.push({ day: sl.day, start: sl.start, end: sl.end, horas: Math.max(0, (sl.end || 0) - (sl.start || 0)), estimado: false,
          programa: sl.programa, institucion: asig ? asig.institucion : inst, municipio: sl.municipio || (asig && asig.municipio) || '',
          personas: [nombre], asig, fuente: 'calendario' });
      });
    });
    // 2. Horario de las asignaciones en implementación.
    projects.forEach(p => {
      if (p.estado !== 'En implementación' || !p.institucion) return;
      const ps = personas(p.persona);
      if (ps.length && ps.every(x => conCalendario.has(x))) return;
      const franjas = window.leerHorarioTexto(p.horario);
      if (!franjas.length) { if (diasEnAlcance.some(d => vigente(p, d))) { sinHorario++; sinHorarioLista.push(p); } return; }
      franjas.forEach(fr => {
        if (!diasEnAlcance.includes(fr.day) || !vigente(p, fr.day)) return;
        const horas = fr.start != null ? fr.end - fr.start : 2;
        sesiones.push({ day: fr.day, start: fr.start, end: fr.end, horas, estimado: fr.estimado,
          programa: p.programa, institucion: p.institucion, municipio: p.municipio || '', personas: ps, asig: p, fuente: 'asignacion' });
      });
    });
    sesiones.sort((a, b) => a.day - b.day || (a.start ?? 99) - (b.start ?? 99));

    // Beneficiarios: última asistencia reportada de los renglones vinculados.
    const D = window.asistenciaEfectiva ? window.asistenciaEfectiva() : (window.ASISTENCIA_DATA || { records: [] });
    const iC = D.semanaCerrada != null ? D.semanaCerrada : (D.weekLabels || []).length - 1;
    const V = window.asisVinculos ? window.asisVinculos(projects, D.records) : null;
    const idx = new Map((V ? V.ids : []).map((id, i) => [id, i]));
    const ultimo = (arr) => { for (let i = iC; i >= Math.max(0, iC - 3); i--) { const v = (arr || [])[i] || 0; if (v > 0) return v; } return 0; };
    const vistos = new Set(), asigSinDato = new Set();
    let directos = 0, indirectos = 0, docentes = 0;
    const porProgEst = {};
    sesiones.forEach(s => {
      if (!s.asig) return;
      const ids = V ? (V.deAsignacion.get(s.asig.id) || []) : [];
      let aporte = 0;
      ids.forEach(id => {
        if (vistos.has(id)) return; vistos.add(id);
        const r = D.records[idx.get(id)]; if (!r) return;
        if (/teachlabs/i.test(r.programa)) { docentes += ultimo(r.docentes); indirectos += ultimo(r.indirectos); }
        else { const v = ultimo(r.series); directos += v; aporte += v; }
      });
      if (!ids.length && !/teachlabs/i.test(s.asig.programa) && !asigSinDato.has(s.asig.id)) {
        asigSinDato.add(s.asig.id); const v = +s.asig.estudiantes || 0; directos += v; aporte += v;
      }
      if (aporte) porProgEst[s.programa] = (porProgEst[s.programa] || 0) + aporte;
    });
    const uniq = arr => [...new Set(arr.filter(Boolean))];
    const horasPorProg = {}, horasPorPersona = {}, matriz = {};
    sesiones.forEach(s => {
      horasPorProg[s.programa] = (horasPorProg[s.programa] || 0) + s.horas;
      s.personas.forEach(n => { horasPorPersona[n] = (horasPorPersona[n] || 0) + s.horas / Math.max(1, s.personas.length); });
      (matriz[s.programa] = matriz[s.programa] || [0, 0, 0, 0, 0, 0])[s.day] += s.horas;
    });
    return {
      fecha: f, lunes, diaIdx, alcance, sesiones, sinHorario, sinHorarioLista,
      directos, indirectos, docentes, impactados: directos + indirectos,
      profesionales: uniq(sesiones.flatMap(s => s.personas)),
      programas: uniq(sesiones.map(s => s.programa)),
      proyectos: uniq(sesiones.map(s => s.asig && (window.asisFormalDeAsignacion ? window.asisFormalDeAsignacion(s.asig) : s.asig.proyecto))),
      instituciones: uniq(sesiones.map(s => nk(s.municipio) + '::' + nk(s.institucion))),
      municipios: uniq(sesiones.map(s => s.municipio)),
      horas: Math.round(sesiones.reduce((a, s) => a + s.horas, 0) * 10) / 10,
      horasEstimadas: sesiones.some(s => s.estimado),
      horasPorProg, horasPorPersona, matriz, porProgEst,
    };
  };
})();
