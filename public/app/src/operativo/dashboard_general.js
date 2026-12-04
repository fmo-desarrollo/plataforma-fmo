// Dashboard general — vista GENERAL (acumulado del año). Es la vista que
// existía antes de la foto diaria/semanal; se conserva tal cual.
function MODashboardGeneral({
  data,
  onSelectMuni,
  role,
  selector
}) {
  const {
    PROGRAM_META
  } = window;
  const stats = data.stats;
  const hoursByProgram = data.hoursByProgram;
  const donutData = Object.entries(hoursByProgram).map(([name, v]) => ({
    label: name,
    value: v,
    color: (PROGRAM_META[name] || {}).color || '#888'
  })).sort((a, b) => b.value - a.value);
  const intensity = window.programIntensity(data.projects);
  const asis = window.asisTotales ? window.asisTotales() : window.ASISTENCIA_TOTALS || {};
  // Cobertura directa por programa: máximo semanal de cada actividad, sumado;
  // TeachLabs no cuenta. Cada programa cuenta a TODOS sus estudiantes (03-12-2026):
  // los que también están en otro programa (ASIS_CONTENIDOS) se descuentan solo
  // del total, así que las barras pueden sumar más que el total.
  const estProg = (() => {
    const D = window.asistenciaEfectiva ? window.asistenciaEfectiva() : window.ASISTENCIA_DATA || {
      records: []
    };
    const por = {};
    D.records.forEach(r => {
      // TeachLabs no suma estudiantes (lo descarta coberturaPorActividad).
      (por[r.programa] = por[r.programa] || []).push(r);
    });
    const rows = Object.entries(por).map(([label, recs]) => ({
      label,
      color: (PROGRAM_META[label] || {}).color || '#888',
      value: window.coberturaPorActividad(recs, 'series').total
    })).filter(x => x.value > 0).sort((a, b) => b.value - a.value);
    const tot = rows.reduce((a, x) => a + x.value, 0) || 1;
    return rows.map(x => ({
      ...x,
      pct: (x.value / tot * 100).toLocaleString('es-CO', {
        maximumFractionDigits: 1
      })
    }));
  })();
  const estTotal = asis.directos || estProg.reduce((a, x) => a + x.value, 0);
  const estMax = Math.max(1, ...estProg.map(x => x.value));
  // Estudiantes contados en dos programas (ver ASIS_CONTENIDOS): suman en cada barra, una vez en el total.
  const estCompartidos = Math.max(0, estProg.reduce((a, x) => a + x.value, 0) - estTotal);
  const JORNADA = window.JORNADA_SEMANAL || 42;
  const profHours = data.profesionales.map(p => {
    const base = Object.values(window.defaultHoursFor(p.rol)).reduce((s, v) => s + v, 0);
    const extra = (p.proyectos || []).length * 0.4;
    const demanda = base + extra;
    return {
      name: p.nombre,
      rol: p.rol,
      programas: p.programas || [],
      hours: Math.min(JORNADA, demanda),
      demanda: Math.round(demanda * 10) / 10,
      exceso: Math.max(0, Math.round((demanda - JORNADA) * 10) / 10)
    };
  }).sort((a, b) => b.demanda - a.demanda).slice(0, 8);
  return /*#__PURE__*/React.createElement(React.Fragment, null, /*#__PURE__*/React.createElement("div", {
    className: "page-header"
  }, /*#__PURE__*/React.createElement("div", null, /*#__PURE__*/React.createElement("h1", {
    className: "page-title"
  }, "Dashboard general"), /*#__PURE__*/React.createElement("p", {
    className: "page-subtitle"
  }, "Resumen operativo \xB7 Vista general 2026")), /*#__PURE__*/React.createElement("div", {
    className: "page-actions"
  }, selector)), /*#__PURE__*/React.createElement("div", {
    className: "kpi-grid"
  }, /*#__PURE__*/React.createElement(StatBlock, {
    label: "Cobertura directa",
    value: asis.directos,
    color: "#013a52",
    sub: "Estudiantes directos"
  }), /*#__PURE__*/React.createElement(StatBlock, {
    label: "Estudiantes indirectos",
    value: asis.indirectos,
    color: "#2CACD0",
    sub: "V\xEDa docentes formados"
  }), /*#__PURE__*/React.createElement(StatBlock, {
    label: "Estudiantes impactados",
    value: asis.impactados,
    color: "#abd037",
    sub: "Directos + indirectos"
  }), /*#__PURE__*/React.createElement(StatBlock, {
    label: "Docentes impactados",
    value: asis.docentes,
    color: "#7b2cbf",
    sub: "Formaci\xF3n docente"
  }), /*#__PURE__*/React.createElement(StatBlock, {
    label: "Profesionales",
    value: stats.totalProfesionales,
    color: "#6d6e71",
    sub: "Equipo vinculado"
  }), /*#__PURE__*/React.createElement(StatBlock, {
    label: "Programas",
    value: stats.totalProgramas,
    color: "#E0321C",
    sub: "\xC1reas de acci\xF3n"
  }), /*#__PURE__*/React.createElement(StatBlock, {
    label: "Proyectos",
    value: (data.formalProjects || window.PROYECTOS_2026 || []).length,
    color: "#0A3C63",
    sub: "Formalizados 2026"
  }), /*#__PURE__*/React.createElement(StatBlock, {
    label: "Instituciones",
    value: window.totalEspaciosFormacion(data.formalProjects),
    color: "#F4C400",
    sub: "Espacios de formaci\xF3n de los proyectos"
  }), /*#__PURE__*/React.createElement(StatBlock, {
    label: "Municipios",
    value: stats.totalMunicipios,
    color: "#5F7D0C",
    sub: "Antioquia + Choc\xF3"
  }), /*#__PURE__*/React.createElement(StatBlock, {
    label: "Horas semana",
    value: data.totalWeekly,
    unit: "h",
    color: "#8A6D00",
    sub: JORNADA + 'h × profesional (Ley 2101)'
  })), /*#__PURE__*/React.createElement("div", {
    className: "grid g-side",
    style: {
      marginBottom: 16
    }
  }, /*#__PURE__*/React.createElement("div", {
    className: "card"
  }, /*#__PURE__*/React.createElement("div", {
    className: "card-title"
  }, "Presencia territorial ", /*#__PURE__*/React.createElement("span", {
    className: "muted",
    style: {
      textTransform: 'none',
      fontSize: 11,
      letterSpacing: 0
    }
  }, stats.totalMunicipios, " municipios")), /*#__PURE__*/React.createElement(ColombiaMap, {
    munis: stats.munis,
    height: 360,
    onSelect: onSelectMuni
  })), /*#__PURE__*/React.createElement("div", {
    className: "card"
  }, /*#__PURE__*/React.createElement("div", {
    className: "card-title"
  }, "Distribuci\xF3n de horas por programa"), /*#__PURE__*/React.createElement("div", {
    style: {
      display: 'flex',
      gap: 18,
      alignItems: 'center'
    }
  }, /*#__PURE__*/React.createElement(Donut, {
    data: donutData,
    size: 180
  }), /*#__PURE__*/React.createElement("div", {
    className: "legend",
    style: {
      flex: 1
    }
  }, donutData.map(d => /*#__PURE__*/React.createElement("div", {
    key: d.label,
    className: "legend-row"
  }, /*#__PURE__*/React.createElement("span", {
    className: "legend-swatch",
    style: {
      background: d.color
    }
  }), /*#__PURE__*/React.createElement("span", null, d.label), /*#__PURE__*/React.createElement("span", {
    className: "num"
  }, d.value, "h \xB7 ", Math.round(d.value / donutData.reduce((s, x) => s + x.value, 0) * 100), "%"))))))), /*#__PURE__*/React.createElement("div", {
    style: {
      marginBottom: 16
    }
  }, /*#__PURE__*/React.createElement("div", {
    className: "card"
  }, /*#__PURE__*/React.createElement("div", {
    className: "card-title"
  }, "Intensidad operativa \xB7 Programa \xD7 D\xEDa ", /*#__PURE__*/React.createElement("span", {
    className: "muted",
    style: {
      textTransform: 'none',
      fontSize: 11,
      letterSpacing: 0
    }
  }, "horas promedio por d\xEDa")), /*#__PURE__*/React.createElement(Heatmap, {
    rows: intensity.progs,
    cols: intensity.days,
    matrix: intensity.matrix,
    colors: Object.fromEntries(intensity.progs.map(p => [p, (PROGRAM_META[p] || {}).color]))
  }), /*#__PURE__*/React.createElement("div", {
    className: "small muted",
    style: {
      marginTop: 10
    }
  }, "Horas promedio por d\xEDa de una semana t\xEDpica, estimadas a partir del formato y la frecuencia de las asignaciones."))), /*#__PURE__*/React.createElement("div", {
    className: "card"
  }, /*#__PURE__*/React.createElement("div", {
    className: "card-title"
  }, "Distribuci\xF3n de estudiantes por programa ", /*#__PURE__*/React.createElement("span", {
    className: "muted",
    style: {
      textTransform: 'none',
      fontSize: 11,
      letterSpacing: 0
    }
  }, "cobertura directa \xB7 ", estTotal.toLocaleString('es-CO'), " estudiantes")), /*#__PURE__*/React.createElement("div", {
    className: "dg-bars"
  }, estProg.map(x => /*#__PURE__*/React.createElement("div", {
    key: x.label,
    className: "dg-bar",
    title: `${x.label}: ${x.value.toLocaleString('es-CO')} estudiantes (${x.pct} %)`
  }, /*#__PURE__*/React.createElement("div", {
    className: "dg-bar-val"
  }, /*#__PURE__*/React.createElement("b", null, x.value.toLocaleString('es-CO')), /*#__PURE__*/React.createElement("span", null, x.pct, " %")), /*#__PURE__*/React.createElement("div", {
    className: "dg-bar-track"
  }, /*#__PURE__*/React.createElement("div", {
    className: "dg-bar-fill",
    style: {
      height: x.value / estMax * 100 + '%',
      background: x.color
    }
  })), /*#__PURE__*/React.createElement("div", {
    className: "dg-bar-lbl"
  }, /*#__PURE__*/React.createElement(ProgramIcon, {
    programa: x.label,
    size: 16
  }), x.label)))), /*#__PURE__*/React.createElement("div", {
    className: "small muted",
    style: {
      marginTop: 10
    }
  }, "M\xE1ximo semanal de cada actividad (club, bootcamp, clase), sumado, seg\xFAn la parrilla de asistencia. TeachLabs no suma: forma docentes. ", estCompartidos > 0 ? `Cada programa cuenta a todos sus estudiantes; ${estCompartidos.toLocaleString('es-CO')} participan en dos programas y en el total se cuentan una sola vez.` : 'Las barras suman exactamente el total.')));
}
Object.assign(window, {
  MODashboardGeneral
});