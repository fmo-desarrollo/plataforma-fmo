/* Campos de las asignaciones operativas — catálogo y normalización.
   Definido con la dirección el 23-09-2026:
   - ESTADO (4): En negociación de fechas · En implementación · En proceso de
     cierre · Cerrado. Reemplaza la lista anterior (Sin asignar, Sin programar,
     Fechas acordadas, En ejecución…). Que falte profesional o horario ya no es
     un estado: se ve en la columna Profesional y en el calendario.
   - FORMATO: lo que antes se llamaba "Modalidad" (Clubes, Bootcamps…).
   - MODALIDAD: Curricular · Extracurricular · Mixta. Es el mismo campo que
     trae la parrilla de asistencia, por eso se escribe "Mixta" como allá.
   normalizarAsignacion() es idempotente: se aplica al cargar tanto el archivo
   horneado como el estado guardado en el navegador. */
window.ESTADOS_ASIGNACION = ['En negociación de fechas', 'En implementación', 'En proceso de cierre', 'Cerrado'];
window.FORMATOS_ASIGNACION = ['Clubes', 'Bootcamps', 'Asesorías', 'Clase curricular', 'Vacacional', 'Campamento', 'Laboratorio', 'Formaciones - acompañamiento', 'Seguimiento'];
window.MODALIDADES_ASIGNACION = ['Curricular', 'Extracurricular', 'Mixta'];

(function () {
  const nk = s => String(s || '').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '');
  const fuerte = v => nk(v).replace(/[.\-–·]/g, ' ')
    .replace(/\b(i\s*e\s*r?|ie|ier|cer|ce|sede|institucion|educativa|colegio)\b/g, ' ')
    .replace(/\s+/g, ' ').trim();
  const clave = (i, p) => fuerte(i) + '||' + fuerte(p);

  function estadoNuevo(e) {
    if (window.ESTADOS_ASIGNACION.includes(e)) return e;
    const s = nk(e);
    if (/cerrad/.test(s)) return 'Cerrado';
    if (/cierre/.test(s)) return 'En proceso de cierre';
    if (/ejecuci|implementa|fechas acordadas/.test(s)) return 'En implementación';
    return 'En negociación de fechas';
  }
  function formatoNuevo(f) {
    const s = nk(f);
    if (!s) return 'Clubes';
    if (s === 'curricular') return 'Clase curricular';
    if (/^club/.test(s)) return 'Clubes';
    if (/^bootcamp/.test(s)) return 'Bootcamps';
    return f;
  }
  let idx = null;
  function modalidadesAsistencia() {
    if (idx) return idx;
    idx = {};
    ((window.ASISTENCIA_DATA || {}).records || []).forEach(r => {
      if (!r.modalidad || r.modalidad === 'Sin clasificar') return;
      const k = clave(r.institucion, r.programa);
      (idx[k] = idx[k] || []).push({ mod: r.modalidad, act: nk(r.actividad) });
    });
    return idx;
  }
  function modalidadDerivada(p, formato) {
    if (nk(formato) === 'clase curricular') return 'Curricular';
    const c = modalidadesAsistencia()[clave(p.institucion, p.programa)] || [];
    const mods = [...new Set(c.map(x => x.mod))];
    if (mods.length === 1) return mods[0];
    if (mods.length > 1) {
      const raiz = nk(formato).replace(/e?s$/, '');
      const m = c.filter(x => raiz && x.act.includes(raiz)).map(x => x.mod);
      if (m.length) return m[0];
    }
    return 'Extracurricular';
  }

  window.normalizarAsignacion = function (p) {
    if (!p) return p;
    const yaMigrada = p.formato !== undefined && window.MODALIDADES_ASIGNACION.includes(p.modalidad);
    const formato = yaMigrada ? p.formato : formatoNuevo(p.modalidad);
    const modalidad = yaMigrada ? p.modalidad : modalidadDerivada(p, formato);
    const estado = estadoNuevo(p.estado);
    if (yaMigrada && estado === p.estado) return p;
    return { ...p, formato, modalidad, estado };
  };

  window.ESTADO_ASIG_BADGE = function (e) {
    return e === 'En implementación' ? 'ok' : e === 'En negociación de fechas' ? 'warn' : e === 'En proceso de cierre' ? 'info' : '';
  };
})();
