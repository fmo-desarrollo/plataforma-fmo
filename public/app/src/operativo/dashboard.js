// Dashboard general — foto operativa REAL del día (o de la semana) elegido.
// Todo sale de window.agendaOperativa (src/operativo/agenda_hoy.js): sesiones
// del calendario de cada profesional o del horario de sus asignaciones en
// implementación, cruzadas con la última asistencia reportada.
function MODashboard({
  view,
  setView,
  data,
  onSelectMuni,
  role
}) {
  const {
    PROGRAM_META
  } = window;
  const stats = data.stats;
  const [fecha, setFecha] = React.useState(() => new Date());
  const [asisTick, setAsisTick] = React.useState(0);
  const [verSinH, setVerSinH] = React.useState(false);
  React.useEffect(() => {
    const h = () => setAsisTick(t => t + 1);
    window.addEventListener('fmo-asistencia-changed', h);
    // Al cambiar de día con la app abierta, "hoy" se mueve solo.
    const iv = setInterval(() => setFecha(f => {
      const n = new Date();
      return f.toDateString() !== n.toDateString() && Math.abs(n - f) < 36e5 * 30 ? n : f;
    }), 6e4);
    return () => {
      window.removeEventListener('fmo-asistencia-changed', h);
      clearInterval(iv);
    };
  }, []);
  const semana = view === 'weekly';
  const general = view === 'general';
  const ag = React.useMemo(() => window.agendaOperativa(data, fecha, semana ? 'semana' : 'dia'), [data.projects, data.horarios, data.formalProjects, fecha, semana, asisTick]);
  const selectorVista = /*#__PURE__*/React.createElement("div", {
    className: "seg",
    style: {
      margin: 0
    }
  }, /*#__PURE__*/React.createElement("button", {
    className: view === 'daily' ? 'active' : '',
    onClick: () => setView('daily')
  }, "Diario"), /*#__PURE__*/React.createElement("button", {
    className: view === 'weekly' ? 'active' : '',
    onClick: () => setView('weekly')
  }, "Semanal"), /*#__PURE__*/React.createElement("button", {
    className: general ? 'active' : '',
    onClick: () => setView('general')
  }, "General"));
  if (general) return /*#__PURE__*/React.createElement(MODashboardGeneral, {
    data: data,
    onSelectMuni: onSelectMuni,
    role: role,
    selector: selectorVista
  });
  const esHoy = fecha.toDateString() === new Date().toDateString();
  const DIAS = ['Lunes', 'Martes', 'Miércoles', 'Jueves', 'Viernes', 'Sábado', 'Domingo'];
  const MESES = ['enero', 'febrero', 'marzo', 'abril', 'mayo', 'junio', 'julio', 'agosto', 'septiembre', 'octubre', 'noviembre', 'diciembre'];
  const fTxt = d => `${d.getDate()} de ${MESES[d.getMonth()]}`;
  const finSem = new Date(ag.lunes);
  finSem.setDate(ag.lunes.getDate() + 5);
  const periodo = semana ? `Semana del ${fTxt(ag.lunes)} al ${fTxt(finSem)}` : `${DIAS[(fecha.getDay() + 6) % 7]} ${fTxt(fecha)}${esHoy ? ' · hoy' : ''}`;
  const MES3 = ['ene', 'feb', 'mar', 'abr', 'may', 'jun', 'jul', 'ago', 'sep', 'oct', 'nov', 'dic'];
  const corta = x => `${x.getDate()} ${MES3[x.getMonth()]}`;
  const hoyD = new Date();
  const semanaActual = window.weekKey(hoyD) === window.weekKey(fecha);
  const etiquetaFecha = semana ? `${semanaActual ? 'Esta semana · ' : ''}${corta(ag.lunes)} – ${corta(finSem)}` : `${esHoy ? 'Hoy · ' : ''}${DIAS[(fecha.getDay() + 6) % 7].slice(0, 3)} ${corta(fecha)}${fecha.getFullYear() !== hoyD.getFullYear() ? ' ' + fecha.getFullYear() : ''}`;
  const mover = n => setFecha(f => {
    const x = new Date(f);
    x.setDate(x.getDate() + n * (semana ? 7 : 1));
    return x;
  });
  const cuando = semana ? 'esta semana' : esHoy ? 'hoy' : 'ese día';
  const color = p => (PROGRAM_META[p] || {}).color || '#888';
  const donutData = Object.entries(ag.horasPorProg).map(([label, v]) => ({
    label,
    value: Math.round(v * 10) / 10,
    color: color(label)
  })).sort((a, b) => b.value - a.value);
  const totalH = donutData.reduce((s, x) => s + x.value, 0);
  const munisActivos = new Set(ag.municipios.map(m => m.toLowerCase()));
  const munisMapa = (stats.munis || []).filter(m => munisActivos.has(String(m.nombre || '').toLowerCase()));
  const topProf = Object.entries(ag.horasPorPersona).map(([name, h]) => ({
    name,
    h: Math.round(h * 10) / 10,
    prof: data.profesionales.find(p => p.nombre === name)
  })).sort((a, b) => b.h - a.h).slice(0, 8);
  const progsHeat = Object.keys(ag.matriz);
  const fmtH = h => h == null ? '' : `${Math.floor(h)}:${String(Math.round(h % 1 * 60)).padStart(2, '0')}`;
  const n = v => (v || 0).toLocaleString('es-CO');
  return /*#__PURE__*/React.createElement(React.Fragment, null, /*#__PURE__*/React.createElement("div", {
    className: "page-header"
  }, /*#__PURE__*/React.createElement("div", null, /*#__PURE__*/React.createElement("h1", {
    className: "page-title"
  }, "Dashboard general"), /*#__PURE__*/React.createElement("p", {
    className: "page-subtitle"
  }, "Operaci\xF3n ", semana ? 'de la semana' : 'del día', " \xB7 ", periodo)), /*#__PURE__*/React.createElement("div", {
    className: "page-actions"
  }, /*#__PURE__*/React.createElement("div", {
    className: "seg",
    style: {
      margin: 0
    }
  }, /*#__PURE__*/React.createElement("button", {
    onClick: () => mover(-1),
    title: semana ? 'Semana anterior' : 'Día anterior'
  }, "\u2039"), /*#__PURE__*/React.createElement("button", {
    className: 'dash-fecha' + (esHoy ? ' active' : ''),
    onClick: () => setFecha(new Date()),
    title: esHoy ? 'Mostrando hoy' : 'Volver a hoy'
  }, etiquetaFecha), /*#__PURE__*/React.createElement("button", {
    onClick: () => mover(1),
    title: semana ? 'Semana siguiente' : 'Día siguiente'
  }, "\u203A")), selectorVista)), /*#__PURE__*/React.createElement("div", {
    className: "kpi-grid"
  }, /*#__PURE__*/React.createElement(StatBlock, {
    label: "Cobertura directa",
    value: ag.directos,
    color: "#013a52",
    sub: `Estudiantes en sesión ${cuando}`
  }), /*#__PURE__*/React.createElement(StatBlock, {
    label: "Estudiantes indirectos",
    value: ag.indirectos,
    color: "#2CACD0",
    sub: "A cargo de docentes en sesi\xF3n"
  }), /*#__PURE__*/React.createElement(StatBlock, {
    label: "Estudiantes impactados",
    value: ag.impactados,
    color: "#abd037",
    sub: "Directos + indirectos"
  }), /*#__PURE__*/React.createElement(StatBlock, {
    label: "Docentes",
    value: ag.docentes,
    color: "#7b2cbf",
    sub: `En formación ${cuando}`
  }), /*#__PURE__*/React.createElement(StatBlock, {
    label: "Profesionales activos",
    value: ag.profesionales.length,
    color: "#6d6e71",
    sub: `Con sesión ${cuando}`
  }), /*#__PURE__*/React.createElement(StatBlock, {
    label: "Programas activos",
    value: ag.programas.length,
    color: "#E0321C",
    sub: ag.programas.length ? ag.programas.slice(0, 3).join(' · ') + (ag.programas.length > 3 ? '…' : '') : 'Sin sesiones'
  }), /*#__PURE__*/React.createElement(StatBlock, {
    label: "Proyectos activos",
    value: ag.proyectos.length,
    color: "#0A3C63",
    sub: `De ${(data.formalProjects || window.PROYECTOS_2026 || []).length} formalizados`
  }), /*#__PURE__*/React.createElement(StatBlock, {
    label: "Instituciones activas",
    value: ag.instituciones.length,
    color: "#F4C400",
    sub: "IE y espacios con sesi\xF3n"
  }), /*#__PURE__*/React.createElement(StatBlock, {
    label: "Municipios activos",
    value: ag.municipios.length,
    color: "#5F7D0C",
    sub: ag.municipios.slice(0, 3).join(' · ') || 'Sin sesiones'
  }), /*#__PURE__*/React.createElement(StatBlock, {
    label: "Horas de formaci\xF3n",
    value: ag.horas,
    unit: "h",
    color: "#8A6D00",
    sub: `${n(ag.sesiones.length)} sesiones${ag.horasEstimadas ? ' · incluye franjas estimadas' : ''}`
  })), /*#__PURE__*/React.createElement("div", {
    className: "dash-fuente small muted"
  }, "Sesiones le\xEDdas del calendario de cada profesional o del horario de sus asignaciones \xABEn implementaci\xF3n\xBB. Estudiantes seg\xFAn la \xFAltima asistencia reportada de cada grupo (sin repetir grupos con varias sesiones).", ag.sinHorario > 0 && /*#__PURE__*/React.createElement(React.Fragment, null, " ", /*#__PURE__*/React.createElement("b", null, ag.sinHorario, " asignaciones en implementaci\xF3n no tienen un horario legible"), " y no se cuentan", role === 'admin' || role === 'direccion' || role === 'coord' ? /*#__PURE__*/React.createElement(React.Fragment, null, ": ", /*#__PURE__*/React.createElement("button", {
    className: "linklike",
    onClick: () => setVerSinH(v => !v)
  }, verSinH ? 'ocultar' : 'ver cuáles')) : '.'), verSinH && ag.sinHorario > 0 && /*#__PURE__*/React.createElement("ul", {
    className: "dash-sinh"
  }, ag.sinHorarioLista.map(p => /*#__PURE__*/React.createElement("li", {
    key: p.id
  }, /*#__PURE__*/React.createElement(ProgramDot, {
    programa: p.programa,
    size: 7
  }), " ", p.institucion, " \xB7 ", p.programa, " \xB7 ", p.persona || 'sin profesional', " ", /*#__PURE__*/React.createElement("span", {
    className: "subtle"
  }, "\u2014 horario: \xAB", p.horario || 'vacío', "\xBB"))))), /*#__PURE__*/React.createElement("div", {
    className: "grid g-side",
    style: {
      marginBottom: 16
    }
  }, /*#__PURE__*/React.createElement("div", {
    className: "card"
  }, /*#__PURE__*/React.createElement("div", {
    className: "card-title"
  }, "Presencia territorial ", cuando, " ", /*#__PURE__*/React.createElement("span", {
    className: "muted",
    style: {
      textTransform: 'none',
      fontSize: 11,
      letterSpacing: 0
    }
  }, ag.municipios.length, " municipios")), /*#__PURE__*/React.createElement(ColombiaMap, {
    munis: munisMapa,
    height: 360,
    onSelect: onSelectMuni
  })), /*#__PURE__*/React.createElement("div", {
    className: "card"
  }, /*#__PURE__*/React.createElement("div", {
    className: "card-title"
  }, "Horas de formaci\xF3n por programa"), donutData.length ? /*#__PURE__*/React.createElement("div", {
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
  }, d.value, "h \xB7 ", Math.round(d.value / totalH * 100), "%"))))) : /*#__PURE__*/React.createElement("div", {
    className: "empty",
    style: {
      padding: '40px 14px'
    }
  }, "Sin sesiones de formaci\xF3n ", cuando, "."))), /*#__PURE__*/React.createElement("div", {
    className: "grid g-side",
    style: {
      marginBottom: 16
    }
  }, /*#__PURE__*/React.createElement("div", {
    className: "card"
  }, /*#__PURE__*/React.createElement("div", {
    className: "card-title"
  }, "Agenda ", cuando, " ", /*#__PURE__*/React.createElement("span", {
    className: "muted",
    style: {
      textTransform: 'none',
      fontSize: 11,
      letterSpacing: 0
    }
  }, ag.sesiones.length, " sesiones")), ag.sesiones.length ? /*#__PURE__*/React.createElement("div", {
    className: "dash-agenda"
  }, /*#__PURE__*/React.createElement("table", {
    className: "table"
  }, /*#__PURE__*/React.createElement("thead", null, /*#__PURE__*/React.createElement("tr", null, semana && /*#__PURE__*/React.createElement("th", null, "D\xEDa"), /*#__PURE__*/React.createElement("th", null, "Hora"), /*#__PURE__*/React.createElement("th", null, "Programa"), /*#__PURE__*/React.createElement("th", null, "Instituci\xF3n"), /*#__PURE__*/React.createElement("th", null, "Municipio"), /*#__PURE__*/React.createElement("th", null, "Profesional"))), /*#__PURE__*/React.createElement("tbody", null, ag.sesiones.map((s, i) => /*#__PURE__*/React.createElement("tr", {
    key: i
  }, semana && /*#__PURE__*/React.createElement("td", {
    className: "small"
  }, DIAS[s.day].slice(0, 3)), /*#__PURE__*/React.createElement("td", {
    className: "small",
    style: {
      whiteSpace: 'nowrap'
    }
  }, s.start != null ? `${fmtH(s.start)}–${fmtH(s.end)}` : 'Por confirmar', s.estimado && s.start != null ? ' *' : ''), /*#__PURE__*/React.createElement("td", null, /*#__PURE__*/React.createElement(ProgramTag, {
    programa: s.programa
  })), /*#__PURE__*/React.createElement("td", {
    className: "small"
  }, s.institucion), /*#__PURE__*/React.createElement("td", {
    className: "small muted"
  }, s.municipio), /*#__PURE__*/React.createElement("td", {
    className: "small"
  }, s.personas.join(', ') || /*#__PURE__*/React.createElement("span", {
    className: "subtle"
  }, "sin asignar"))))))) : /*#__PURE__*/React.createElement("div", {
    className: "empty",
    style: {
      padding: '40px 14px'
    }
  }, "No hay sesiones programadas ", cuando, "."), ag.horasEstimadas && /*#__PURE__*/React.createElement("div", {
    className: "small muted",
    style: {
      marginTop: 8
    }
  }, "* Franja estimada: el horario dice \xABma\xF1ana\xBB, \xABtarde\xBB o no trae hora.")), role !== 'prof' && /*#__PURE__*/React.createElement("div", {
    className: "card"
  }, /*#__PURE__*/React.createElement("div", {
    className: "card-title"
  }, "Profesionales con m\xE1s horas ", cuando), topProf.length ? /*#__PURE__*/React.createElement("div", {
    style: {
      display: 'flex',
      flexDirection: 'column',
      gap: 8
    }
  }, topProf.map(p => /*#__PURE__*/React.createElement("div", {
    key: p.name,
    style: {
      display: 'flex',
      alignItems: 'center',
      gap: 10,
      padding: '6px 0',
      borderBottom: '1px solid var(--border)'
    }
  }, /*#__PURE__*/React.createElement(MOAvatar, {
    name: p.name,
    size: 28
  }), /*#__PURE__*/React.createElement("div", {
    style: {
      flex: 1,
      minWidth: 0
    }
  }, /*#__PURE__*/React.createElement("div", {
    style: {
      fontSize: 12,
      fontWeight: 500,
      whiteSpace: 'nowrap',
      overflow: 'hidden',
      textOverflow: 'ellipsis'
    }
  }, p.name), /*#__PURE__*/React.createElement("div", {
    style: {
      display: 'flex',
      gap: 4,
      marginTop: 2
    }
  }, (p.prof && p.prof.programas || []).slice(0, 3).map(pr => /*#__PURE__*/React.createElement(ProgramDot, {
    key: pr,
    programa: pr,
    size: 6
  })), /*#__PURE__*/React.createElement("span", {
    className: "muted",
    style: {
      fontSize: 10
    }
  }, p.prof ? p.prof.rol : ''))), /*#__PURE__*/React.createElement("div", {
    style: {
      fontFamily: 'var(--mono)',
      fontSize: 11,
      color: 'var(--fg-muted)',
      whiteSpace: 'nowrap'
    }
  }, p.h, "h")))) : /*#__PURE__*/React.createElement("div", {
    className: "empty",
    style: {
      padding: '40px 14px'
    }
  }, "Nadie con sesiones ", cuando, "."))), /*#__PURE__*/React.createElement("div", {
    className: "grid g-side"
  }, /*#__PURE__*/React.createElement("div", {
    className: "card"
  }, /*#__PURE__*/React.createElement("div", {
    className: "card-title"
  }, "Intensidad de la semana \xB7 Programa \xD7 D\xEDa"), (() => {
    const agS = semana ? ag : window.agendaOperativa(data, fecha, 'semana');
    const progs = Object.keys(agS.matriz);
    return progs.length ? /*#__PURE__*/React.createElement(React.Fragment, null, /*#__PURE__*/React.createElement(Heatmap, {
      rows: progs,
      cols: ['Lun', 'Mar', 'Mié', 'Jue', 'Vie', 'Sáb'],
      matrix: agS.matriz,
      colors: Object.fromEntries(progs.map(p => [p, color(p)]))
    }), /*#__PURE__*/React.createElement("div", {
      className: "small muted",
      style: {
        marginTop: 10
      }
    }, "Horas de formaci\xF3n programadas por d\xEDa", !semana ? ` · hoy es ${DIAS[ag.diaIdx]}` : '')) : /*#__PURE__*/React.createElement("div", {
      className: "empty",
      style: {
        padding: '30px 14px'
      }
    }, "Sin sesiones esta semana.");
  })()), /*#__PURE__*/React.createElement("div", {
    className: "card"
  }, /*#__PURE__*/React.createElement("div", {
    className: "card-title"
  }, "Estudiantes en sesi\xF3n por programa"), Object.keys(ag.porProgEst).length ? /*#__PURE__*/React.createElement(HBar, {
    rows: Object.entries(ag.porProgEst).sort((a, b) => b[1] - a[1]).map(([label, value]) => ({
      label,
      value,
      color: color(label)
    }))
  }) : /*#__PURE__*/React.createElement("div", {
    className: "empty",
    style: {
      padding: '30px 14px'
    }
  }, "Sin estudiantes en sesi\xF3n ", cuando, "."))));
}
Object.assign(window, {
  MODashboard
});