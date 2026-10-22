// Municipios module
// 22-10-2026: cobertura separada en estudiantes y docentes, asistencia
// acumulada del municipio (con filtros) y horario de la semana.
function Municipios({
  data,
  focusMuni,
  clearFocus
}) {
  const [selected, setSelected] = React.useState(focusMuni || data.stats.munis[0]?.nombre);
  // When arriving from the dashboard with a focus, select it and clear the one-shot flag
  React.useEffect(() => {
    if (focusMuni) {
      setSelected(focusMuni);
      if (clearFocus) clearFocus();
    }
    // eslint-disable-next-line
  }, [focusMuni]);
  const sel = data.stats.munis.find(m => m.nombre === selected) || data.stats.munis[0];
  const muProjects = data.projects.filter(p => p.municipio === sel?.nombre);
  const byInstitucion = {};
  muProjects.forEach(p => {
    (byInstitucion[p.institucion] = byInstitucion[p.institucion] || []).push(p);
  });
  return /*#__PURE__*/React.createElement(React.Fragment, null, /*#__PURE__*/React.createElement("div", {
    className: "page-header"
  }, /*#__PURE__*/React.createElement("div", null, /*#__PURE__*/React.createElement("h1", {
    className: "page-title"
  }, "Operaci\xF3n por municipio"), /*#__PURE__*/React.createElement("p", {
    className: "page-subtitle"
  }, data.stats.totalMunicipios, " municipios con operaci\xF3n activa"))), /*#__PURE__*/React.createElement("div", {
    className: "grid g-side",
    style: {
      marginBottom: 16
    }
  }, /*#__PURE__*/React.createElement("div", {
    className: "card"
  }, /*#__PURE__*/React.createElement("div", {
    className: "card-title"
  }, "Mapa \xB7 click para seleccionar"), /*#__PURE__*/React.createElement(ColombiaMap, {
    munis: data.stats.munis,
    highlight: selected,
    onSelect: setSelected,
    focusMuni: selected,
    height: 380
  })), /*#__PURE__*/React.createElement("div", {
    className: "card"
  }, /*#__PURE__*/React.createElement("div", {
    className: "card-title"
  }, "Municipios"), /*#__PURE__*/React.createElement("div", {
    style: {
      display: 'flex',
      flexDirection: 'column',
      gap: 4,
      maxHeight: 380,
      overflowY: 'auto'
    }
  }, data.stats.munis.sort((a, b) => b.instituciones.length - a.instituciones.length).map(m => /*#__PURE__*/React.createElement("button", {
    key: m.nombre,
    onClick: () => setSelected(m.nombre),
    style: {
      display: 'flex',
      alignItems: 'center',
      gap: 8,
      padding: '9px 12px',
      borderRadius: 6,
      border: '1px solid ' + (m.nombre === selected ? 'var(--fg)' : 'var(--border)'),
      background: m.nombre === selected ? 'var(--bg-soft)' : 'var(--bg-elev)',
      cursor: 'pointer',
      textAlign: 'left'
    }
  }, /*#__PURE__*/React.createElement("div", {
    style: {
      flex: 1
    }
  }, /*#__PURE__*/React.createElement("div", {
    style: {
      fontSize: 12,
      fontWeight: 500
    }
  }, m.nombre), /*#__PURE__*/React.createElement("div", {
    className: "small muted"
  }, m.instituciones.length, " instituciones \xB7 ", m.programas.length, " programas")), /*#__PURE__*/React.createElement("div", {
    style: {
      display: 'flex',
      gap: 3
    }
  }, m.programas.map(p => /*#__PURE__*/React.createElement(ProgramDot, {
    key: p,
    programa: p,
    size: 7
  }))), /*#__PURE__*/React.createElement("span", {
    className: "badge",
    title: "Instituciones y espacios de formaci\xF3n"
  }, m.instituciones.length)))))), sel && /*#__PURE__*/React.createElement(React.Fragment, null, /*#__PURE__*/React.createElement("div", {
    className: "kpi-grid",
    style: {
      gridTemplateColumns: 'repeat(auto-fit, minmax(120px, 1fr))'
    }
  }, /*#__PURE__*/React.createElement(StatBlock, {
    label: "Instituciones",
    value: sel.instituciones.length,
    color: "#0A3C63"
  }), /*#__PURE__*/React.createElement(StatBlock, {
    label: "Proyectos",
    value: sel.proyectos,
    color: "#E0321C",
    sub: sel.proyectos === 1 ? 'Proyecto formalizado' : 'Proyectos formalizados'
  }), /*#__PURE__*/React.createElement(StatBlock, {
    label: "Programas",
    value: sel.programas.length,
    color: "#7b2cbf"
  }), /*#__PURE__*/React.createElement(StatBlock, {
    label: "Cobertura estudiantes",
    value: sel.soloEstudiantes,
    unit: "est.",
    color: "#abd037",
    sub: "Planeada en las asignaciones"
  }), /*#__PURE__*/React.createElement(StatBlock, {
    label: "Cobertura docentes",
    value: sel.docentes,
    unit: "doc.",
    color: "#2CACD0",
    sub: "Planeada en las asignaciones"
  })), /*#__PURE__*/React.createElement(MuniAsistencia, {
    data: data,
    muni: sel.nombre
  }), /*#__PURE__*/React.createElement(MuniSemana, {
    data: data,
    muni: sel.nombre
  }), /*#__PURE__*/React.createElement("div", {
    className: "card"
  }, /*#__PURE__*/React.createElement("div", {
    className: "card-title"
  }, "Detalle \xB7 ", sel.nombre), Object.entries(byInstitucion).map(([inst, projs]) => /*#__PURE__*/React.createElement("div", {
    key: inst,
    style: {
      padding: '12px 0',
      borderBottom: '1px solid var(--border)'
    }
  }, /*#__PURE__*/React.createElement("div", {
    style: {
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'space-between',
      marginBottom: 8
    }
  }, /*#__PURE__*/React.createElement("div", {
    style: {
      fontWeight: 600,
      fontSize: 13
    }
  }, inst), /*#__PURE__*/React.createElement("div", {
    style: {
      display: 'flex',
      gap: 4
    }
  }, [...new Set(projs.map(p => p.programa))].map(p => /*#__PURE__*/React.createElement(ProgramTag, {
    key: p,
    programa: p
  })))), /*#__PURE__*/React.createElement("table", {
    className: "table",
    style: {
      fontSize: 11.5
    }
  }, /*#__PURE__*/React.createElement("thead", null, /*#__PURE__*/React.createElement("tr", null, /*#__PURE__*/React.createElement("th", null, "Programa"), /*#__PURE__*/React.createElement("th", null, "Modalidad"), /*#__PURE__*/React.createElement("th", null, "Profesional"), /*#__PURE__*/React.createElement("th", {
    className: "num"
  }, "Est."), /*#__PURE__*/React.createElement("th", {
    className: "num"
  }, "Doc."), /*#__PURE__*/React.createElement("th", null, "Estado"))), /*#__PURE__*/React.createElement("tbody", null, projs.map(p => {
    const c = window.coberturaAsignacion(p);
    return /*#__PURE__*/React.createElement("tr", {
      key: p.id
    }, /*#__PURE__*/React.createElement("td", null, /*#__PURE__*/React.createElement(ProgramTag, {
      programa: p.programa
    })), /*#__PURE__*/React.createElement("td", {
      className: "small"
    }, p.formato, " \xB7 ", p.modalidad), /*#__PURE__*/React.createElement("td", {
      className: "small"
    }, p.persona || '—'), /*#__PURE__*/React.createElement("td", {
      className: "num"
    }, c.estudiantes || '—'), /*#__PURE__*/React.createElement("td", {
      className: "num"
    }, c.docentes || '—'), /*#__PURE__*/React.createElement("td", null, /*#__PURE__*/React.createElement(EstadoAsignacion, {
      estado: p.estado
    })));
  }))))))));
}

/* Asistencia acumulada del municipio. Los renglones de la parrilla no traen
   municipio: se toma de sus asignaciones vinculadas (asisMunicipioDe).
   Estudiantes = primaria + secundaria; Docentes = docentes formados (TeachLabs
   y formaciones). Acumulado = suma de asistencias semana a semana. */
function MuniAsistencia({
  data,
  muni
}) {
  const [tick, setTick] = React.useState(0);
  React.useEffect(() => {
    const h = () => setTick(t => t + 1);
    window.addEventListener('fmo-asistencia-changed', h);
    return () => window.removeEventListener('fmo-asistencia-changed', h);
  }, []);
  const D = React.useMemo(() => window.asistenciaEfectiva ? window.asistenciaEfectiva() : window.ASISTENCIA_DATA || {
    weekLabels: [],
    records: []
  }, [tick]);
  const labels = D.weekLabels || [];
  const [programa, setPrograma] = React.useState('');
  const [proyecto, setProyecto] = React.useState('');
  const [institucion, setInstitucion] = React.useState('');
  const [quien, setQuien] = React.useState('estudiantes'); // estudiantes | primaria | secundaria | docentes
  React.useEffect(() => {
    setPrograma('');
    setProyecto('');
    setInstitucion('');
  }, [muni]);
  const formalDe = r => (window.asisFormalDeRegistro ? window.asisFormalDeRegistro(r) : r.proyecto) || '—';
  const delMuni = React.useMemo(() => D.records.map((r, i) => ({
    r,
    i
  })).filter(x => (window.asisMunicipioDe ? window.asisMunicipioDe(x.r, x.i) : '') === muni), [D.records, muni, data.projects]);
  const pasa = (x, sin) => (sin === 'programa' || !programa || x.r.programa === programa) && (sin === 'proyecto' || !proyecto || formalDe(x.r) === proyecto) && (sin === 'institucion' || !institucion || x.r.institucion === institucion);
  const opciones = (campo, valor) => [...new Set(delMuni.filter(x => pasa(x, campo)).map(valor).filter(Boolean))].sort((a, b) => a.localeCompare(b, 'es'));
  const optProg = opciones('programa', x => x.r.programa);
  const optProy = opciones('proyecto', x => formalDe(x.r));
  const optInst = opciones('institucion', x => x.r.institucion);
  const recs = delMuni.filter(x => pasa(x));
  const esTL = r => /teachlabs/i.test(r.programa || '');
  const valores = r => quien === 'docentes' ? r.docentes || [] : esTL(r) ? [] : quien === 'primaria' ? r.primaria || [] : quien === 'secundaria' ? r.secundaria || [] : r.series || [];
  const semanal = labels.map((_, i) => recs.reduce((s, x) => s + (valores(x.r)[i] || 0), 0));
  let corrido = 0;
  const acumulada = semanal.map(v => corrido += v);
  const total = corrido;
  const semanasConAsis = semanal.filter(v => v > 0).length;
  // Cobertura (regla de Asistencia): por institución, el máximo de la suma
  // semanal de sus grupos; luego se suman las instituciones.
  const cobDe = (lista, campo) => {
    const porInst = {};
    lista.forEach(x => {
      const a = porInst[x.r.institucion] = porInst[x.r.institucion] || labels.map(() => 0);
      (x.r[campo] || []).forEach((v, i) => {
        a[i] += v || 0;
      });
    });
    return Object.values(porInst).reduce((s, a) => s + Math.max(0, ...a), 0);
  };
  const cobEst = cobDe(recs.filter(x => !esTL(x.r)), 'series');
  const cobDoc = cobDe(recs, 'docentes');
  const porGrupo = recs.map(x => {
    const v = valores(x.r);
    return {
      x,
      total: v.reduce((a, b) => a + (b || 0), 0),
      ultima: v[labels.length - 1] || 0,
      profs: window.asisProfesionalesDe ? window.asisProfesionalesDe(x.r, x.i) : []
    };
  }).filter(g => g.total > 0).sort((a, b) => b.total - a.total);
  const QUIEN = {
    estudiantes: 'Estudiantes (primaria + secundaria)',
    primaria: 'Primaria',
    secundaria: 'Secundaria',
    docentes: 'Docentes'
  };
  const n = v => (v || 0).toLocaleString('es-CO');
  const hayFiltro = programa || proyecto || institucion;
  return /*#__PURE__*/React.createElement("div", {
    className: "card",
    style: {
      marginBottom: 14
    }
  }, /*#__PURE__*/React.createElement("div", {
    style: {
      display: 'flex',
      alignItems: 'center',
      gap: 8,
      flexWrap: 'wrap',
      marginBottom: 10
    }
  }, /*#__PURE__*/React.createElement("div", {
    className: "card-title",
    style: {
      margin: 0
    }
  }, "Asistencia acumulada \xB7 ", muni), /*#__PURE__*/React.createElement("div", {
    style: {
      flex: 1
    }
  }), /*#__PURE__*/React.createElement("select", {
    className: "select",
    style: {
      width: 'auto'
    },
    value: quien,
    onChange: e => setQuien(e.target.value)
  }, Object.entries(QUIEN).map(([k, v]) => /*#__PURE__*/React.createElement("option", {
    key: k,
    value: k
  }, v))), /*#__PURE__*/React.createElement("select", {
    className: "select",
    style: {
      width: 'auto',
      maxWidth: 190
    },
    value: programa,
    onChange: e => setPrograma(e.target.value)
  }, /*#__PURE__*/React.createElement("option", {
    value: ""
  }, "Todos los programas"), optProg.map(o => /*#__PURE__*/React.createElement("option", {
    key: o
  }, o))), /*#__PURE__*/React.createElement("select", {
    className: "select",
    style: {
      width: 'auto',
      maxWidth: 220
    },
    value: proyecto,
    onChange: e => setProyecto(e.target.value)
  }, /*#__PURE__*/React.createElement("option", {
    value: ""
  }, "Todos los proyectos"), optProy.map(o => /*#__PURE__*/React.createElement("option", {
    key: o
  }, o))), /*#__PURE__*/React.createElement("select", {
    className: "select",
    style: {
      width: 'auto',
      maxWidth: 220
    },
    value: institucion,
    onChange: e => setInstitucion(e.target.value)
  }, /*#__PURE__*/React.createElement("option", {
    value: ""
  }, "Todas las instituciones"), optInst.map(o => /*#__PURE__*/React.createElement("option", {
    key: o
  }, o))), hayFiltro && /*#__PURE__*/React.createElement("button", {
    className: "btn sm ghost",
    onClick: () => {
      setPrograma('');
      setProyecto('');
      setInstitucion('');
    }
  }, "Quitar filtros")), !delMuni.length ? /*#__PURE__*/React.createElement("div", {
    className: "empty",
    style: {
      padding: '18px 10px'
    }
  }, "Este municipio todav\xEDa no tiene asistencia registrada.") : /*#__PURE__*/React.createElement(React.Fragment, null, /*#__PURE__*/React.createElement("div", {
    className: "kpi-grid",
    style: {
      gridTemplateColumns: 'repeat(auto-fit, minmax(130px, 1fr))',
      marginBottom: 10
    }
  }, /*#__PURE__*/React.createElement(StatBlock, {
    label: "Asistencias acumuladas",
    value: total,
    color: "#7b2cbf",
    sub: QUIEN[quien]
  }), /*#__PURE__*/React.createElement(StatBlock, {
    label: "Cobertura estudiantes",
    value: cobEst,
    unit: "est.",
    color: "#abd037",
    sub: "M\xE1ximo semanal por instituci\xF3n"
  }), /*#__PURE__*/React.createElement(StatBlock, {
    label: "Docentes formados",
    value: cobDoc,
    unit: "doc.",
    color: "#2CACD0",
    sub: "M\xE1ximo semanal por instituci\xF3n"
  }), /*#__PURE__*/React.createElement(StatBlock, {
    label: "Semanas con asistencia",
    value: semanasConAsis,
    color: "#0A3C63",
    sub: `de ${labels.length} registradas`
  })), total > 0 ? /*#__PURE__*/React.createElement(LineChart, {
    labels: labels,
    area: true,
    height: 220,
    showLegend: false,
    series: [{
      name: 'Acumulado',
      color: '#7b2cbf',
      values: acumulada
    }]
  }) : /*#__PURE__*/React.createElement("div", {
    className: "empty",
    style: {
      padding: '18px 10px'
    }
  }, "Sin asistencias de ", QUIEN[quien].toLowerCase(), " con estos filtros."), porGrupo.length > 0 && /*#__PURE__*/React.createElement("div", {
    style: {
      overflowX: 'auto',
      marginTop: 10
    }
  }, /*#__PURE__*/React.createElement("table", {
    className: "table",
    style: {
      fontSize: 11.5
    }
  }, /*#__PURE__*/React.createElement("thead", null, /*#__PURE__*/React.createElement("tr", null, /*#__PURE__*/React.createElement("th", null, "Instituci\xF3n"), /*#__PURE__*/React.createElement("th", null, "Grupo"), /*#__PURE__*/React.createElement("th", null, "Programa"), /*#__PURE__*/React.createElement("th", null, "Proyecto"), /*#__PURE__*/React.createElement("th", null, "Profesional"), /*#__PURE__*/React.createElement("th", {
    className: "num"
  }, "Acumulado"), /*#__PURE__*/React.createElement("th", {
    className: "num"
  }, "\xDAltima semana"))), /*#__PURE__*/React.createElement("tbody", null, porGrupo.map((g, k) => /*#__PURE__*/React.createElement("tr", {
    key: k
  }, /*#__PURE__*/React.createElement("td", null, g.x.r.institucion || '—'), /*#__PURE__*/React.createElement("td", {
    className: "small muted"
  }, g.x.r.actividad || '—'), /*#__PURE__*/React.createElement("td", null, /*#__PURE__*/React.createElement(ProgramTag, {
    programa: g.x.r.programa
  })), /*#__PURE__*/React.createElement("td", {
    className: "small"
  }, formalDe(g.x.r)), /*#__PURE__*/React.createElement("td", {
    className: "small"
  }, g.profs.join(', ') || '—'), /*#__PURE__*/React.createElement("td", {
    className: "num"
  }, n(g.total)), /*#__PURE__*/React.createElement("td", {
    className: "num"
  }, n(g.ultima))))))), /*#__PURE__*/React.createElement("div", {
    className: "small muted",
    style: {
      marginTop: 6
    }
  }, "El acumulado suma las asistencias de cada semana (", labels[0], " a ", labels[labels.length - 1], "). Una persona que asiste 10 semanas cuenta 10 veces; la cobertura la cuenta una vez.")));
}

/* Horario de la semana en el municipio: sesiones de la agenda operativa
   (calendarios de los profesionales y horarios de las asignaciones). */
function MuniSemana({
  data,
  muni
}) {
  const [semana, setSemana] = React.useState(() => window.mondayOf(new Date()));
  const ag = React.useMemo(() => window.agendaOperativa ? window.agendaOperativa(data, semana, 'semana') : {
    sesiones: [],
    sinHorarioLista: []
  }, [data, semana]);
  const sesiones = ag.sesiones.filter(s => (s.municipio || s.asig && s.asig.municipio) === muni).sort((a, b) => a.day - b.day || (a.start || 0) - (b.start || 0));
  const sinHorario = (ag.sinHorarioLista || []).filter(a => a.municipio === muni);
  const horas = sesiones.reduce((s, x) => s + (x.horas || 0), 0);
  const DIAS = ['Lunes', 'Martes', 'Miércoles', 'Jueves', 'Viernes', 'Sábado', 'Domingo'];
  const PM = window.PROGRAM_META || {};
  const hora = h => {
    if (h == null) return 'Por confirmar';
    const H = Math.floor(h),
      m = Math.round((h - H) * 60);
    return (H > 12 ? H - 12 : H) + ':' + String(m).padStart(2, '0') + (H >= 12 ? ' pm' : ' am');
  };
  const mover = d => {
    const b = new Date(semana);
    b.setDate(b.getDate() + d);
    setSemana(b);
  };
  return /*#__PURE__*/React.createElement("div", {
    className: "card",
    style: {
      marginBottom: 14
    }
  }, /*#__PURE__*/React.createElement("div", {
    style: {
      display: 'flex',
      alignItems: 'center',
      gap: 8,
      flexWrap: 'wrap',
      marginBottom: 10
    }
  }, /*#__PURE__*/React.createElement("div", {
    className: "card-title",
    style: {
      margin: 0
    }
  }, "Horario de la semana \xB7 ", window.fmtWeekRange ? window.fmtWeekRange(semana) : ''), /*#__PURE__*/React.createElement("span", {
    className: "small muted"
  }, sesiones.length, " ", sesiones.length === 1 ? 'sesión' : 'sesiones', " \xB7 ", Math.round(horas * 10) / 10, " h"), /*#__PURE__*/React.createElement("div", {
    style: {
      flex: 1
    }
  }), /*#__PURE__*/React.createElement("button", {
    className: "btn sm",
    onClick: () => mover(-7)
  }, "\u2039 Semana anterior"), /*#__PURE__*/React.createElement("button", {
    className: "btn sm",
    onClick: () => mover(7)
  }, "Semana siguiente \u203A"), /*#__PURE__*/React.createElement("button", {
    className: "btn sm ghost",
    onClick: () => setSemana(window.mondayOf(new Date()))
  }, "Esta semana")), sesiones.length ? /*#__PURE__*/React.createElement(HorarioSemana, {
    sesiones: sesiones,
    lunes: semana,
    extra: s => s.asig && window.asisFormalDeAsignacion ? window.asisFormalDeAsignacion(s.asig) : ''
  }) : /*#__PURE__*/React.createElement("div", {
    className: "empty",
    style: {
      padding: '18px 10px'
    }
  }, "No hay sesiones programadas en ", muni, " esta semana."), sinHorario.length > 0 && /*#__PURE__*/React.createElement("div", {
    className: "small muted",
    style: {
      marginTop: 8
    }
  }, sinHorario.length, " ", sinHorario.length === 1 ? 'asignación vigente no tiene' : 'asignaciones vigentes no tienen', " horario legible: ", sinHorario.slice(0, 4).map(a => a.nombre || a.institucion).join(' · '), sinHorario.length > 4 ? ' y otras' : '', "."), sesiones.some(s => s.estimado) && /*#__PURE__*/React.createElement("div", {
    className: "small muted"
  }, "* Franja estimada: el horario no trae hora exacta."));
}
Object.assign(window, {
  Municipios
});