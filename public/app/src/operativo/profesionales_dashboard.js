function _extends() { return _extends = Object.assign ? Object.assign.bind() : function (n) { for (var e = 1; e < arguments.length; e++) { var t = arguments[e]; for (var r in t) ({}).hasOwnProperty.call(t, r) && (n[r] = t[r]); } return n; }, _extends.apply(null, arguments); }
/* Dashboard de profesionales — pestaña de Profesionales.
   Carga: la misma estimación que usaba el Dashboard general (horas base del
   rol + 0,4 h por asignación, tope legal de 42 h). Nivel de asistencia:
   promedio de estudiantes por grupo en las 3 últimas semanas cerradas (sin
   contar semanas en 0), sobre los renglones de asistencia vinculados a sus
   asignaciones; mismas franjas que la columna "Nivel de asistencia". */
// Misma tabla de niveles que Asistencia (vinculo_asis.js → FMO_NIVELES_ASIS).
const pdNivel = avg => window.asisNivelDe(avg);
function ProfesionalesDashboard({
  data,
  equipo,
  programa,
  onVerCalendario,
  onVerAsistencia
}) {
  const JORNADA = window.JORNADA_SEMANAL || 42;
  const nk = s => String(s || '').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').trim();
  const personas = s => String(s || '').split(/\s+y\s+|\s+-\s+|,|\//i).map(x => x.trim()).filter(Boolean);
  const m = React.useMemo(() => {
    const projects = data.projects || [];
    const D = window.asistenciaEfectiva ? window.asistenciaEfectiva() : window.ASISTENCIA_DATA || {
      records: []
    };
    const iC = D.semanaCerrada != null ? D.semanaCerrada : (D.weekLabels || []).length - 1;
    const V = window.asisVinculos ? window.asisVinculos(projects, D.records) : null;
    const idx = new Map((V ? V.ids : []).map((id, i) => [id, i]));
    const hoy = new Date();
    const CARGA = window.cargaProfesionales ? window.cargaProfesionales(data, hoy) : {};
    const F = data.formalProjects || window.PROYECTOS_2026 || [];
    return equipo.map(p => {
      const asigs = projects.filter(a => personas(a.persona).some(x => nk(x) === nk(p.nombre)));
      const vigentes = asigs.filter(a => window.asignacionVigente(a, hoy, F));
      const activas = vigentes.filter(a => a.estado === 'En implementación');
      const c = CARGA[p.nombre] || {
        horas: 0,
        programadas: 0,
        estimadas: 0,
        sinHorario: 0,
        asignaciones: 0,
        estimada: false
      };
      const demanda = c.horas;
      const vistos = new Set();
      const proms = [];
      let est = 0;
      vigentes.forEach(a => (V ? V.deAsignacion.get(a.id) || [] : []).forEach(id => {
        if (vistos.has(id)) return;
        vistos.add(id);
        const r = D.records[idx.get(id)];
        if (!r) return;
        // Mismo alcance que la columna "Nivel de asistencia": solo clubes y
        // bootcamps de Robótica, Nuevas Tecnologías y HSE.
        if (!/^(rob[oó]tica|nuevas tecnolog[ií]as|hse)$/i.test((r.programa || '').trim()) || !/club|bootcamp/i.test(r.actividad || '')) return;
        const vals = [iC, iC - 1, iC - 2].filter(i => i >= 0).map(i => (r.series || [])[i] || 0).filter(v => v > 0);
        if (vals.length) {
          const av = vals.reduce((x, y) => x + y, 0) / vals.length;
          proms.push(av);
          est += vals[0];
        }
      }));
      const nivelAvg = proms.length ? proms.reduce((x, y) => x + y, 0) / proms.length : null;
      const programas = [...new Set([...(p.programas || []), ...vigentes.map(a => a.programa)].filter(Boolean))];
      return {
        p,
        asigs: vigentes.length,
        cerradas: asigs.length - vigentes.length,
        carga_: c,
        activas: Math.max(activas.length, c.asignaciones || 0),
        demanda,
        carga: Math.min(JORNADA, demanda),
        exceso: Math.max(0, Math.round((c.programadas - JORNADA) * 10) / 10),
        posibleExceso: c.programadas <= JORNADA && demanda > JORNADA,
        grupos: proms.length,
        nivelAvg,
        est,
        programas,
        municipios: [...new Set(asigs.map(a => a.municipio).filter(Boolean))]
      };
    });
  }, [data.projects, data.horarios, equipo]);
  const conOperacion = m.filter(x => x.activas > 0);
  const porConfirmar = m.filter(x => x.carga_.estimada);
  const sobreTope = m.filter(x => x.exceso > 0);
  const sinAsig = m.filter(x => x.asigs === 0);
  const conNivel = m.filter(x => x.nivelAvg != null).sort((a, b) => b.nivelAvg - a.nivelAvg);
  const nivelGlobal = conNivel.length ? conNivel.reduce((s, x) => s + x.nivelAvg * x.grupos, 0) / conNivel.reduce((s, x) => s + x.grupos, 0) : null;
  const porCarga = [...m].sort((a, b) => b.demanda - a.demanda);
  const cargaProm = m.length ? m.reduce((s, x) => s + x.carga, 0) / m.length : 0;
  // Disponibilidad = jornada legal menos carga efectiva de formación.
  const dispTotal = m.reduce((s, x) => s + Math.max(0, JORNADA - x.demanda), 0);
  const dispProm = m.length ? dispTotal / m.length : 0;
  const alcance = programa ? ` en ${programa}` : '';
  const bandas = [{
    label: 'Sin formación',
    f: x => x.demanda === 0,
    color: '#9aa3ab'
  }, {
    label: 'Hasta 10 h',
    f: x => x.demanda > 0 && x.demanda <= 10,
    color: '#2CACD0'
  }, {
    label: '10 a 20 h',
    f: x => x.demanda > 10 && x.demanda <= 20,
    color: '#1F8A5B'
  }, {
    label: '20 a 42 h',
    f: x => x.demanda > 20 && x.demanda <= JORNADA,
    color: '#9DBF1E'
  }, {
    label: 'Más de 42 h',
    f: x => x.demanda > JORNADA,
    color: '#E0852C'
  }].map(b => ({
    label: b.label,
    value: m.filter(b.f).length,
    color: b.color
  }));
  const porPrograma = {};
  m.forEach(x => x.programas.forEach(pr => {
    porPrograma[pr] = (porPrograma[pr] || 0) + 1;
  }));
  const dist = Object.entries(porPrograma).sort((a, b) => b[1] - a[1]).map(([label, value]) => ({
    label,
    value,
    color: ((window.PROGRAM_META || {})[label] || {}).color || '#888'
  }));
  const f1 = v => (Math.round(v * 10) / 10).toLocaleString('es-CO');
  if (!m.length) return /*#__PURE__*/React.createElement("div", {
    className: "card"
  }, /*#__PURE__*/React.createElement("div", {
    className: "empty",
    style: {
      padding: '40px 14px'
    }
  }, "No hay profesionales", alcance, "."));
  const cabecera = (t, s) => /*#__PURE__*/React.createElement("div", {
    className: "card-title"
  }, t, s && /*#__PURE__*/React.createElement("span", {
    className: "muted",
    style: {
      textTransform: 'none',
      fontSize: 11,
      letterSpacing: 0
    }
  }, " ", s));
  // abrir: clic en la fila → su calendario (carga) o su asistencia (niveles).
  const fila = (x, der, abrir, titulo) => /*#__PURE__*/React.createElement("div", _extends({
    key: x.p.nombre,
    className: 'pd-row' + (abrir ? ' pd-click' : '')
  }, abrir ? {
    role: 'button',
    tabIndex: 0,
    title: (titulo || 'Ver el calendario de ') + x.p.nombre,
    onClick: () => abrir(x.p.nombre),
    onKeyDown: e => {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        abrir(x.p.nombre);
      }
    }
  } : {}), /*#__PURE__*/React.createElement(MOAvatar, {
    name: x.p.nombre,
    programa: window.fmoProgramaPrincipal(x.p, data.projects),
    size: 28
  }), /*#__PURE__*/React.createElement("div", {
    style: {
      flex: 1,
      minWidth: 0
    }
  }, /*#__PURE__*/React.createElement("div", {
    className: "pd-name"
  }, x.p.nombre), /*#__PURE__*/React.createElement("div", {
    className: "pd-sub"
  }, x.programas.slice(0, 3).map(pr => /*#__PURE__*/React.createElement(ProgramDot, {
    key: pr,
    programa: pr,
    size: 6
  })), /*#__PURE__*/React.createElement("span", null, x.p.rol))), der);
  return /*#__PURE__*/React.createElement(React.Fragment, null, /*#__PURE__*/React.createElement("div", {
    className: "kpi-grid"
  }, /*#__PURE__*/React.createElement(StatBlock, {
    label: programa ? `Profesionales · ${programa}` : 'Profesionales monitoreados',
    value: m.length,
    color: "#013a52",
    sub: `${m.filter(x => window.isCoordinatorRole(x.p.rol)).length} de coordinación`
  }), /*#__PURE__*/React.createElement(StatBlock, {
    label: "Horas disponibles",
    value: f1(dispTotal),
    unit: "h",
    color: "#2CACD0",
    sub: `Por semana${alcance} · ${JORNADA} h − carga`
  }), /*#__PURE__*/React.createElement(StatBlock, {
    label: "Disponibles por formador",
    value: f1(dispProm),
    unit: "h",
    color: "#5F7D0C",
    sub: `Promedio semanal${alcance}`
  }), /*#__PURE__*/React.createElement(StatBlock, {
    label: "Con operaci\xF3n activa",
    value: conOperacion.length,
    color: "#1F8A5B",
    sub: "Asignaciones en implementaci\xF3n"
  }), /*#__PURE__*/React.createElement(StatBlock, {
    label: "Formaci\xF3n promedio",
    value: f1(cargaProm),
    unit: "h",
    color: "#8A6D00",
    sub: `Horas por semana · jornada ${JORNADA} h`
  }), /*#__PURE__*/React.createElement(StatBlock, {
    label: "Sobre el tope legal",
    value: sobreTope.length,
    color: "#E0852C",
    sub: `Más de ${JORNADA} h con horario confirmado`
  }), /*#__PURE__*/React.createElement(StatBlock, {
    label: "Carga por confirmar",
    value: porConfirmar.length,
    color: "#9aa3ab",
    sub: "Mayor\xEDa de horas sin horario legible"
  }), /*#__PURE__*/React.createElement(StatBlock, {
    label: "Nivel de asistencia",
    value: nivelGlobal != null ? f1(nivelGlobal) : '—',
    color: nivelGlobal != null ? pdNivel(nivelGlobal).color : '#9aa3ab',
    sub: nivelGlobal != null ? `${pdNivel(nivelGlobal).label} · estudiantes por grupo` : 'Sin datos'
  }), /*#__PURE__*/React.createElement(StatBlock, {
    label: "Sin asignaciones vigentes",
    value: sinAsig.length,
    color: "#6d6e71",
    sub: sinAsig.slice(0, 2).map(x => x.p.nombre.split(' ')[0]).join(' · ') || 'Todos asignados'
  })), /*#__PURE__*/React.createElement("div", {
    className: "grid g-side",
    style: {
      marginBottom: 16
    }
  }, /*#__PURE__*/React.createElement("div", {
    className: "card"
  }, cabecera('Mejores niveles de asistencia', '· promedio por grupo, 3 últimas semanas cerradas'), conNivel.length ? /*#__PURE__*/React.createElement("div", {
    className: "pd-list"
  }, conNivel.slice(0, 10).map(x => {
    const n = pdNivel(x.nivelAvg);
    return fila(x, /*#__PURE__*/React.createElement("div", {
      className: "pd-right"
    }, /*#__PURE__*/React.createElement("span", {
      className: "att-nivel",
      style: {
        '--nv': n.color
      }
    }, n.label, /*#__PURE__*/React.createElement("b", null, f1(x.nivelAvg))), /*#__PURE__*/React.createElement("div", {
      className: "pd-mini"
    }, x.grupos, " ", x.grupos === 1 ? 'grupo' : 'grupos')), onVerAsistencia, 'Ver la asistencia de los grupos de ');
  })) : /*#__PURE__*/React.createElement("div", {
    className: "empty"
  }, "Sin asistencia vinculada en las \xFAltimas semanas."), conNivel.length > 0 && /*#__PURE__*/React.createElement("div", {
    className: "small muted",
    style: {
      marginTop: 8
    }
  }, window.FMO_NIVELES_TEXTO, ". Solo clubes y bootcamps de Rob\xF3tica, Nuevas Tecnolog\xEDas y HSE.", onVerAsistencia ? ' Clic en un profesional para ver la asistencia de sus grupos.' : '')), /*#__PURE__*/React.createElement("div", {
    className: "card"
  }, cabecera('Profesionales por carga', `· tope ${JORNADA} h (Ley 2101)`), /*#__PURE__*/React.createElement("div", {
    className: "pd-list"
  }, porCarga.slice(0, 10).map(x => fila(x, /*#__PURE__*/React.createElement("div", {
    className: "pd-right mono",
    style: {
      color: x.exceso > 0 ? 'var(--warn-deep)' : 'var(--fg-muted)'
    },
    title: `${f1(x.carga_.programadas)} h con horario · ${f1(x.carga_.estimadas)} h estimadas (${x.carga_.sinHorario} asignaciones sin horario legible)`
  }, x.carga_.estimada ? '~' : '', f1(x.demanda), "h", x.exceso > 0 && /*#__PURE__*/React.createElement("div", {
    className: "pd-mini"
  }, "+", f1(x.exceso), " h sobre tope"), !x.exceso && x.carga_.estimada && /*#__PURE__*/React.createElement("div", {
    className: "pd-mini"
  }, "horario por confirmar"), !x.exceso && !x.carga_.estimada && /*#__PURE__*/React.createElement("div", {
    className: "pd-mini"
  }, x.activas, " ", x.activas === 1 ? 'asignación activa' : 'asignaciones activas')), onVerCalendario))), onVerCalendario && /*#__PURE__*/React.createElement("div", {
    className: "small muted",
    style: {
      marginTop: 6
    }
  }, "Clic en un profesional para ver su calendario."), /*#__PURE__*/React.createElement("div", {
    className: "small muted",
    style: {
      marginTop: 8
    }
  }, "Horas de formaci\xF3n de esta semana: calendario o horario de cada asignaci\xF3n vigente. Si el horario no se puede leer, se estima por formato (club 2 h/sem; bootcamp 1 h/sem, o 4 h si es semanal) y la cifra se marca con ~ \xABhorario por confirmar\xBB. La alerta de tope solo usa horas con horario confirmado. No incluye planeaci\xF3n, desplazamientos ni reportes. Asignaciones cerradas o de proyectos ya terminados no cuentan."))), /*#__PURE__*/React.createElement("div", {
    className: "grid g-side"
  }, /*#__PURE__*/React.createElement("div", {
    className: "card"
  }, cabecera('Distribución de la carga', '· número de profesionales'), /*#__PURE__*/React.createElement(HBar, {
    rows: bandas
  }), sinAsig.length > 0 && /*#__PURE__*/React.createElement("div", {
    className: "small muted",
    style: {
      marginTop: 10
    }
  }, "Sin asignaciones: ", sinAsig.map(x => x.p.nombre).join(', '), ".")), /*#__PURE__*/React.createElement("div", {
    className: "card"
  }, cabecera('Profesionales por programa', '· una persona puede estar en varios'), /*#__PURE__*/React.createElement(HBar, {
    rows: dist
  }))));
}
Object.assign(window, {
  ProfesionalesDashboard
});