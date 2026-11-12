// Proyectos module. La pestaña general "Asignaciones operativas" se retiró
// (23-09-2026): las asignaciones se ven y editan en la ficha de cada proyecto
// y en el calendario de cada profesional.
// Dos pestañas (22-10-2026): «Dashboard de proyectos» (proyecto_dashboard.jsx,
// un proyecto a la vez) y «Monitoreo» (el listado de siempre, sin cambios).
function Proyectos({
  data,
  setData,
  role
}) {
  const formalCount = (data.formalProjects || window.PROYECTOS_2026 || []).length;
  const [tab, setTab] = React.useState(() => {
    try {
      return localStorage.getItem('fmo_proy_tab') || 'dashboard';
    } catch (e) {
      return 'dashboard';
    }
  });
  const cambiar = t => {
    setTab(t);
    try {
      localStorage.setItem('fmo_proy_tab', t);
    } catch (e) {}
  };
  return /*#__PURE__*/React.createElement(React.Fragment, null, /*#__PURE__*/React.createElement("style", null, (window.PROYECTO_FORM_STYLE || '') + (window.PROY_ASIG_STYLE || '') + (window.PROY_DASH_STYLE || '')), /*#__PURE__*/React.createElement("div", {
    className: "page-header"
  }, /*#__PURE__*/React.createElement("div", null, /*#__PURE__*/React.createElement("h1", {
    className: "page-title"
  }, "Proyectos"), /*#__PURE__*/React.createElement("p", {
    className: "page-subtitle"
  }, formalCount, " proyectos formalizados \xB7 ", data.projects.length, " asignaciones operativas")), /*#__PURE__*/React.createElement("div", {
    className: "page-actions",
    id: "proy-actions"
  })), /*#__PURE__*/React.createElement("div", {
    className: "mo-tabs",
    style: {
      marginBottom: 14
    }
  }, /*#__PURE__*/React.createElement("button", {
    className: `mo-tab ${tab === 'dashboard' ? 'active' : ''}`,
    onClick: () => cambiar('dashboard')
  }, "Dashboard de proyectos"), /*#__PURE__*/React.createElement("button", {
    className: `mo-tab ${tab === 'monitoreo' ? 'active' : ''}`,
    onClick: () => cambiar('monitoreo')
  }, "Monitoreo \xB7 ", formalCount)), tab === 'dashboard' && window.ProyectoDashboard ? /*#__PURE__*/React.createElement(ProyectoDashboard, {
    data: data,
    setData: setData,
    role: role
  }) : /*#__PURE__*/React.createElement(ProyectosFormalizados, {
    data: data,
    setData: setData,
    role: role
  }));
}

// Formalized projects (with formalizing document) — the 19 from the Excel
function ProyectosFormalizados({
  data,
  setData,
  role
}) {
  const [filter, setFilter] = React.useState('');
  const [tipoFilter, setTipoFilter] = React.useState('all');
  const [showAdd, setShowAdd] = React.useState(false);
  const [editando, setEditando] = React.useState(null); // proyecto en edición
  const [expanded, setExpanded] = React.useState(null);
  const projects = data.formalProjects || window.PROYECTOS_2026 || [];
  const MAP = window.PARRILLA_TO_FORMAL || {};
  function entregasFor(name) {
    return (data.projects || []).filter(p => window.fmoProyectoDeAsignacion(p) === name);
  }
  function fmtMoney(n) {
    return n ? '$' + Number(n).toLocaleString('es-CO') : '—';
  }
  const filtered = projects.filter(p => (tipoFilter === 'all' || (tipoFilter === 'interno' ? /interno/i.test(p.tipoProyecto) : !/interno/i.test(p.tipoProyecto))) && (!filter || (p.name + ' ' + (p.aliados || []).join(' ') + ' ' + (p.municipios || []).join(' ')).toLowerCase().includes(filter.toLowerCase())));

  // Escritura de horarios compartida con "Asignar por horario", para que el
  // calendario embebido en el formulario de proyecto guarde en el mismo sitio.
  function setHorario(pn, wk, slots) {
    setData(d => {
      const h = {
        ...(d.horarios || {})
      };
      h[pn] = {
        ...(h[pn] || {}),
        [wk]: slots
      };
      return {
        ...d,
        horarios: h
      };
    });
  }
  function addRecurringSlots(pn, instances) {
    setData(d => {
      const h = {
        ...(d.horarios || {})
      };
      const ph = {
        ...(h[pn] || {})
      };
      instances.forEach(({
        wk,
        slot
      }) => {
        const arr = (ph[wk] || []).filter(s => s.id !== slot.id);
        ph[wk] = [...arr, slot];
      });
      h[pn] = ph;
      return {
        ...d,
        horarios: h
      };
    });
  }
  function deleteSeriesFor(pn, seriesId) {
    setData(d => {
      const h = {
        ...(d.horarios || {})
      };
      const ph = {
        ...(h[pn] || {})
      };
      Object.keys(ph).forEach(wk => {
        ph[wk] = (ph[wk] || []).filter(s => s.seriesId !== seriesId);
      });
      h[pn] = ph;
      return {
        ...d,
        horarios: h
      };
    });
  }

  // Al crear un proyecto se guardan dos cosas: el proyecto formalizado y las
  // asignaciones operativas derivadas de su alcance (con el profesional ya
  // vinculado cuando se eligió uno), para no volver a capturarlas a mano.
  function addProject(np, asignaciones) {
    setData(d => {
      const base = d.projects || [];
      const nuevas = (asignaciones || []).map((a, i) => ({
        ...a,
        id: 'P' + (base.length + i + 1)
      }));
      return {
        ...d,
        // Id permanente del proyecto (visorth_id de la exportación a Cierres FMO).
        formalProjects: [{
          ...np,
          id: np.id || 'proy-' + Date.now().toString(36)
        }, ...(d.formalProjects || window.PROYECTOS_2026 || [])],
        projects: [...nuevas, ...base]
      };
    });
    setShowAdd(false);
  }
  return /*#__PURE__*/React.createElement(React.Fragment, null, /*#__PURE__*/React.createElement("div", {
    className: "filter-bar"
  }, role === 'admin' && /*#__PURE__*/React.createElement("button", {
    className: "btn primary",
    onClick: () => setShowAdd(true)
  }, /*#__PURE__*/React.createElement(MOIcon.plus, null), " Nuevo proyecto"), /*#__PURE__*/React.createElement("input", {
    className: "input",
    style: {
      maxWidth: 240
    },
    placeholder: "Buscar proyecto, aliado\u2026",
    value: filter,
    onChange: e => setFilter(e.target.value)
  }), /*#__PURE__*/React.createElement("select", {
    className: "select",
    style: {
      maxWidth: 160
    },
    value: tipoFilter,
    onChange: e => setTipoFilter(e.target.value)
  }, /*#__PURE__*/React.createElement("option", {
    value: "all"
  }, "Todos los tipos"), /*#__PURE__*/React.createElement("option", {
    value: "externo"
  }, "Externos"), /*#__PURE__*/React.createElement("option", {
    value: "interno"
  }, "Internos"))), /*#__PURE__*/React.createElement("div", {
    className: "card",
    style: {
      padding: 0,
      overflowX: 'auto'
    }
  }, /*#__PURE__*/React.createElement("table", {
    className: "table"
  }, /*#__PURE__*/React.createElement("thead", null, /*#__PURE__*/React.createElement("tr", null, /*#__PURE__*/React.createElement("th", {
    style: {
      width: 28
    }
  }), /*#__PURE__*/React.createElement("th", null, "Proyecto"), /*#__PURE__*/React.createElement("th", null, "Tipo"), /*#__PURE__*/React.createElement("th", null, "Financiaci\xF3n"), /*#__PURE__*/React.createElement("th", null, "Aliados"), /*#__PURE__*/React.createElement("th", null, "Municipios"), /*#__PURE__*/React.createElement("th", {
    className: "num"
  }, "Asignaciones"), /*#__PURE__*/React.createElement("th", {
    className: "num"
  }, "Aporte del aliado"))), /*#__PURE__*/React.createElement("tbody", null, filtered.map((p, i) => {
    const entregas = entregasFor(p.name);
    return /*#__PURE__*/React.createElement(React.Fragment, {
      key: p.name
    }, /*#__PURE__*/React.createElement("tr", {
      style: {
        cursor: 'pointer'
      },
      onClick: () => setExpanded(expanded === p.name ? null : p.name)
    }, /*#__PURE__*/React.createElement("td", null, /*#__PURE__*/React.createElement("span", {
      className: "formal-dot",
      style: {
        background: /interno/i.test(p.tipoProyecto) ? '#1F8A5B' : '#7b2cbf'
      }
    })), /*#__PURE__*/React.createElement("td", {
      className: "name"
    }, p.name), /*#__PURE__*/React.createElement("td", null, /*#__PURE__*/React.createElement("span", {
      className: `badge ${/interno/i.test(p.tipoProyecto) ? 'ok' : ''}`
    }, /interno/i.test(p.tipoProyecto) ? 'Interno' : 'Externo')), /*#__PURE__*/React.createElement("td", {
      className: "small muted"
    }, p.financiacion || '—'), /*#__PURE__*/React.createElement("td", {
      className: "small"
    }, (p.aliados || []).slice(0, 2).join(', '), (p.aliados || []).length > 2 && ` +${p.aliados.length - 2}`), /*#__PURE__*/React.createElement("td", {
      className: "small muted"
    }, (p.municipios || []).join(', ') || '—'), /*#__PURE__*/React.createElement("td", {
      className: "num"
    }, entregas.length || '—'), /*#__PURE__*/React.createElement("td", {
      className: "num"
    }, fmtMoney(p.monto))), expanded === p.name && /*#__PURE__*/React.createElement("tr", null, /*#__PURE__*/React.createElement("td", {
      className: "pa-host",
      colSpan: 8,
      style: {
        padding: 0
      }
    }, /*#__PURE__*/React.createElement("div", {
      className: "inline-detail"
    }, role === 'admin' && /*#__PURE__*/React.createElement("div", {
      style: {
        display: 'flex',
        justifyContent: 'flex-end',
        marginBottom: 10
      }
    }, /*#__PURE__*/React.createElement("button", {
      className: "btn sm",
      onClick: e => {
        e.stopPropagation();
        setEditando(p);
      }
    }, /*#__PURE__*/React.createElement(Icon, {
      name: "pencil",
      size: 12
    }), " Editar informaci\xF3n del proyecto")), /*#__PURE__*/React.createElement("div", {
      className: "grid g-3"
    }, /*#__PURE__*/React.createElement("div", null, /*#__PURE__*/React.createElement("div", {
      className: "card-title"
    }, "Aliados involucrados"), /*#__PURE__*/React.createElement("div", {
      style: {
        display: 'flex',
        flexWrap: 'wrap',
        gap: 5
      }
    }, p.aliadosDetalle && p.aliadosDetalle.length ? p.aliadosDetalle.map(a => /*#__PURE__*/React.createElement("span", {
      key: a.nombre,
      className: "badge"
    }, a.nombre, a.monto ? ' · ' + fmtMoney(a.monto) : '')) : (p.aliados || []).length ? p.aliados.map(a => /*#__PURE__*/React.createElement("span", {
      key: a,
      className: "badge"
    }, a)) : /*#__PURE__*/React.createElement("span", {
      className: "muted small"
    }, "FMO (interno)"))), /*#__PURE__*/React.createElement("div", null, /*#__PURE__*/React.createElement("div", {
      className: "card-title"
    }, "Municipios"), /*#__PURE__*/React.createElement("div", {
      style: {
        display: 'flex',
        flexWrap: 'wrap',
        gap: 5
      }
    }, (p.municipios || []).length ? (p.municipios || []).map(m => /*#__PURE__*/React.createElement("span", {
      key: m,
      className: "badge"
    }, m)) : /*#__PURE__*/React.createElement("span", {
      className: "muted small"
    }, "\u2014"))), /*#__PURE__*/React.createElement("div", null, /*#__PURE__*/React.createElement("div", {
      className: "card-title"
    }, "Aporte total"), /*#__PURE__*/React.createElement("div", {
      style: {
        fontWeight: 600
      }
    }, fmtMoney(p.monto)))), (p.programas && p.programas.length || p.modalidades && p.modalidades.length || p.inicio || p.fin) && /*#__PURE__*/React.createElement("div", {
      className: "grid g-3",
      style: {
        marginTop: 10
      }
    }, /*#__PURE__*/React.createElement("div", null, /*#__PURE__*/React.createElement("div", {
      className: "card-title"
    }, "Programas"), /*#__PURE__*/React.createElement("div", {
      style: {
        display: 'flex',
        flexWrap: 'wrap',
        gap: 5
      }
    }, (p.programas || []).length ? (p.programas || []).map(x => /*#__PURE__*/React.createElement(ProgramTag, {
      key: x,
      programa: x
    })) : /*#__PURE__*/React.createElement("span", {
      className: "muted small"
    }, "\u2014"))), /*#__PURE__*/React.createElement("div", null, /*#__PURE__*/React.createElement("div", {
      className: "card-title"
    }, "Formatos"), /*#__PURE__*/React.createElement("div", {
      style: {
        display: 'flex',
        flexWrap: 'wrap',
        gap: 5
      }
    }, (p.modalidades || []).length ? (p.modalidades || []).map(x => /*#__PURE__*/React.createElement("span", {
      key: x,
      className: "badge"
    }, x)) : /*#__PURE__*/React.createElement("span", {
      className: "muted small"
    }, "\u2014"))), /*#__PURE__*/React.createElement("div", null, /*#__PURE__*/React.createElement("div", {
      className: "card-title"
    }, "Vigencia"), /*#__PURE__*/React.createElement("div", {
      className: "small"
    }, p.inicio || p.fin ? (p.inicio ? window.fmtDate(p.inicio, {
      short: true
    }) : '—') + ' → ' + (p.fin ? window.fmtDate(p.fin, {
      short: true
    }) : '—') : /*#__PURE__*/React.createElement("span", {
      className: "muted"
    }, "Sin fechas")))), /*#__PURE__*/React.createElement(AsignacionesDeProyecto, {
      proyecto: p,
      data: data,
      setData: setData,
      role: role,
      onSetHorario: setHorario,
      onAddRecurring: addRecurringSlots,
      onDeleteSeries: deleteSeriesFor
    })))));
  })))), editando && /*#__PURE__*/React.createElement(EditarProyectoModal, {
    proyecto: editando,
    data: data,
    setData: setData,
    onClose: () => setEditando(null)
  }), showAdd && /*#__PURE__*/React.createElement(AddFormalProjectModal, {
    onClose: () => setShowAdd(false),
    onAdd: addProject,
    profesionales: data.profesionales,
    projects: data.projects,
    horarios: data.horarios || {},
    onSetHorario: setHorario,
    onAddRecurring: addRecurringSlots,
    onDeleteSeries: deleteSeriesFor
  }));
}
function AddFormalProjectModalLegacyRemoved() {
  return null;
}

// Operational assignments (parrilla) — each linked to a formalized project (parent)
function AsignacionesOperativas({
  data,
  setData,
  role
}) {
  const {
    PROGRAM_META
  } = window;
  const [filter, setFilter] = React.useState('');
  const [progFilter, setProgFilter] = React.useState('all');
  const [muniFilter, setMuniFilter] = React.useState('all');
  const [formalFilter, setFormalFilter] = React.useState('all');
  const [expanded, setExpanded] = React.useState(null);
  const isAdmin = role === 'admin';
  const FORMAL_PROJECTS = (window.PROYECTOS_2026 || []).map(p => p.name);
  const MAP = window.PARRILLA_TO_FORMAL || {};
  // Resolve parent formalized project for a parrilla item (override wins)
  // Regla única (vinculo_asis.js): aplica los renombres hechos en la app.
  const formalFor = p => window.fmoProyectoDeAsignacion(p);
  function setFormal(id, value) {
    setData(d => ({
      ...d,
      projects: d.projects.map(x => x.id === id ? {
        ...x,
        proyectoFormal: value || null
      } : x)
    }));
  }
  const programs = Object.keys(PROGRAM_META);
  const munis = [...new Set(data.projects.map(p => p.municipio))];
  const filtered = data.projects.filter(p => (progFilter === 'all' || p.programa === progFilter) && (muniFilter === 'all' || p.municipio === muniFilter) && (formalFilter === 'all' || (formalFilter === '__none' ? !formalFor(p) : formalFor(p) === formalFilter)) && (!filter || (p.institucion + ' ' + p.persona + ' ' + p.proyecto).toLowerCase().includes(filter.toLowerCase())));
  const linkedCount = data.projects.filter(p => formalFor(p)).length;
  return /*#__PURE__*/React.createElement(React.Fragment, null, /*#__PURE__*/React.createElement(SchedAssign, {
    data: data,
    setData: setData
  }), /*#__PURE__*/React.createElement("div", {
    className: "filter-bar"
  }, /*#__PURE__*/React.createElement("input", {
    className: "input",
    style: {
      maxWidth: 240
    },
    placeholder: "Buscar instituci\xF3n, profesional\u2026",
    value: filter,
    onChange: e => setFilter(e.target.value)
  }), /*#__PURE__*/React.createElement("select", {
    className: "select",
    style: {
      maxWidth: 160
    },
    value: progFilter,
    onChange: e => setProgFilter(e.target.value)
  }, /*#__PURE__*/React.createElement("option", {
    value: "all"
  }, "Todos los programas"), programs.map(p => /*#__PURE__*/React.createElement("option", {
    key: p,
    value: p
  }, p))), /*#__PURE__*/React.createElement("select", {
    className: "select",
    style: {
      maxWidth: 180
    },
    value: muniFilter,
    onChange: e => setMuniFilter(e.target.value)
  }, /*#__PURE__*/React.createElement("option", {
    value: "all"
  }, "Todos los municipios"), munis.map(m => /*#__PURE__*/React.createElement("option", {
    key: m,
    value: m
  }, m))), /*#__PURE__*/React.createElement("select", {
    className: "select",
    style: {
      maxWidth: 240
    },
    value: formalFilter,
    onChange: e => setFormalFilter(e.target.value)
  }, /*#__PURE__*/React.createElement("option", {
    value: "all"
  }, "Todos los proyectos formalizados"), FORMAL_PROJECTS.map(p => /*#__PURE__*/React.createElement("option", {
    key: p,
    value: p
  }, p)), /*#__PURE__*/React.createElement("option", {
    value: "__none"
  }, "\u2014 Sin vincular \u2014")), /*#__PURE__*/React.createElement("span", {
    className: "small muted",
    style: {
      alignSelf: 'center'
    }
  }, linkedCount, " vinculadas \xB7 ", filtered.length, " filtradas")), /*#__PURE__*/React.createElement("div", {
    className: "card",
    style: {
      padding: 0,
      overflowX: 'auto'
    }
  }, /*#__PURE__*/React.createElement("table", {
    className: "table"
  }, /*#__PURE__*/React.createElement("thead", null, /*#__PURE__*/React.createElement("tr", null, /*#__PURE__*/React.createElement("th", {
    style: {
      width: 28
    }
  }), /*#__PURE__*/React.createElement("th", null, "Programa"), /*#__PURE__*/React.createElement("th", null, "Proyecto formalizado"), /*#__PURE__*/React.createElement("th", null, "Instituci\xF3n"), /*#__PURE__*/React.createElement("th", null, "Municipio"), /*#__PURE__*/React.createElement("th", null, "Formato"), /*#__PURE__*/React.createElement("th", null, "Modalidad"), /*#__PURE__*/React.createElement("th", null, "Profesional"), /*#__PURE__*/React.createElement("th", {
    className: "num"
  }, "Estud."), /*#__PURE__*/React.createElement("th", null, "Estado"))), /*#__PURE__*/React.createElement("tbody", null, filtered.map(p => {
    const formal = formalFor(p);
    return /*#__PURE__*/React.createElement(React.Fragment, {
      key: p.id
    }, /*#__PURE__*/React.createElement("tr", {
      onClick: () => setExpanded(expanded === p.id ? null : p.id),
      style: {
        cursor: 'pointer'
      }
    }, /*#__PURE__*/React.createElement("td", null, /*#__PURE__*/React.createElement(ProgramDot, {
      programa: p.programa
    })), /*#__PURE__*/React.createElement("td", null, /*#__PURE__*/React.createElement(ProgramTag, {
      programa: p.programa
    })), /*#__PURE__*/React.createElement("td", {
      className: "name"
    }, formal ? /*#__PURE__*/React.createElement("span", {
      className: "formal-tag",
      title: formal
    }, formal) : /*#__PURE__*/React.createElement("span", {
      className: "formal-tag none"
    }, "Sin vincular")), /*#__PURE__*/React.createElement("td", null, p.institucion, /*#__PURE__*/React.createElement("div", {
      className: "small muted"
    }, p.grupo ? `Grupo ${p.grupo} de ${p.gruposTotal}` : p.nivel ? p.nivel : p.espacio !== p.institucion && p.espacio)), /*#__PURE__*/React.createElement("td", {
      className: "small"
    }, p.municipio), /*#__PURE__*/React.createElement("td", {
      className: "small muted"
    }, p.formato), /*#__PURE__*/React.createElement("td", {
      className: "small muted"
    }, p.modalidad), /*#__PURE__*/React.createElement("td", {
      className: "small"
    }, p.persona || /*#__PURE__*/React.createElement("span", {
      className: "muted"
    }, "Sin asignar")), /*#__PURE__*/React.createElement("td", {
      className: "num"
    }, p.estudiantes || '—'), /*#__PURE__*/React.createElement("td", null, /*#__PURE__*/React.createElement(EstadoAsignacion, {
      estado: p.estado
    }))), expanded === p.id && /*#__PURE__*/React.createElement("tr", null, /*#__PURE__*/React.createElement("td", {
      colSpan: 9,
      style: {
        padding: 0
      }
    }, /*#__PURE__*/React.createElement("div", {
      className: "inline-detail"
    }, /*#__PURE__*/React.createElement("div", {
      className: "formal-link-row"
    }, /*#__PURE__*/React.createElement("div", {
      className: "card-title",
      style: {
        marginBottom: 6
      }
    }, "Proyecto formalizado (padre)"), isAdmin ? /*#__PURE__*/React.createElement("select", {
      className: "select",
      style: {
        maxWidth: 360
      },
      value: formal || '',
      onClick: e => e.stopPropagation(),
      onChange: e => setFormal(p.id, e.target.value)
    }, /*#__PURE__*/React.createElement("option", {
      value: ""
    }, "\u2014 Sin vincular \u2014"), FORMAL_PROJECTS.map(fp => /*#__PURE__*/React.createElement("option", {
      key: fp,
      value: fp
    }, fp))) : /*#__PURE__*/React.createElement("div", null, formal || /*#__PURE__*/React.createElement("span", {
      className: "muted"
    }, "Sin vincular"))), /*#__PURE__*/React.createElement("div", {
      className: "grid g-3"
    }, /*#__PURE__*/React.createElement("div", null, /*#__PURE__*/React.createElement("div", {
      className: "card-title"
    }, "Frecuencia"), /*#__PURE__*/React.createElement("div", null, p.frecuencia)), /*#__PURE__*/React.createElement("div", null, /*#__PURE__*/React.createElement("div", {
      className: "card-title"
    }, "Sesiones"), /*#__PURE__*/React.createElement("div", null, p.sesiones)), /*#__PURE__*/React.createElement("div", null, /*#__PURE__*/React.createElement("div", {
      className: "card-title"
    }, "Horario"), /*#__PURE__*/React.createElement("div", null, p.horario)), /*#__PURE__*/React.createElement("div", null, /*#__PURE__*/React.createElement("div", {
      className: "card-title"
    }, "Primaria / Secundaria / Docentes"), /*#__PURE__*/React.createElement("div", null, p.primaria, " / ", p.secundaria, " / ", p.docentes)), /*#__PURE__*/React.createElement("div", null, /*#__PURE__*/React.createElement("div", {
      className: "card-title"
    }, "Aliado / proyecto (parrilla)"), /*#__PURE__*/React.createElement("div", null, p.aliado)), /*#__PURE__*/React.createElement("div", null, /*#__PURE__*/React.createElement("div", {
      className: "card-title"
    }, "ID"), /*#__PURE__*/React.createElement("div", {
      className: "mono"
    }, p.id)))))));
  })))));
}

// Inline weekly-schedule assigner: pick a professional, click a slot to assign
// (reuses WeeklySchedule + its full modal: días, tipo de actividad, periodicidad, inicio/fin).
function SchedAssign({
  data,
  setData
}) {
  const docentes = (data.profesionales || []).filter(p => window.esProfesionalMonitoreado(p));
  const [profName, setProfName] = React.useState(() => docentes[0]?.nombre || '');
  const prof = (data.profesionales || []).find(p => p.nombre === profName);
  const horarios = data.horarios || {};
  function setHorario(pn, wk, slots) {
    setData(d => {
      const h = {
        ...(d.horarios || {})
      };
      h[pn] = {
        ...(h[pn] || {}),
        [wk]: slots
      };
      return {
        ...d,
        horarios: h
      };
    });
  }
  function addRecurringSlots(pn, instances) {
    setData(d => {
      const h = {
        ...(d.horarios || {})
      };
      const ph = {
        ...(h[pn] || {})
      };
      instances.forEach(({
        wk,
        slot
      }) => {
        const arr = (ph[wk] || []).filter(s => s.id !== slot.id);
        ph[wk] = [...arr, slot];
      });
      h[pn] = ph;
      return {
        ...d,
        horarios: h
      };
    });
  }
  function notifyAssign(pn, wk, slot) {
    setData(d => {
      const n = {
        ...(d.notifs || {})
      };
      const list = (n[pn] || []).slice();
      list.unshift({
        id: 'n' + Date.now() + Math.random().toString(36).slice(2, 6),
        type: 'asignacion',
        ts: Date.now(),
        read: false,
        wk,
        slot: {
          day: slot.day,
          start: slot.start,
          end: slot.end,
          programa: slot.programa,
          label: slot.label,
          municipio: slot.municipio
        }
      });
      n[pn] = list;
      return {
        ...d,
        notifs: n
      };
    });
  }
  const WSched = window.WeeklySchedule;
  function deleteSeries(pn, seriesId) {
    setData(d => {
      const h = {
        ...(d.horarios || {})
      };
      const ph = {
        ...(h[pn] || {})
      };
      Object.keys(ph).forEach(wk => {
        ph[wk] = (ph[wk] || []).filter(s => s.seriesId !== seriesId);
      });
      h[pn] = ph;
      return {
        ...d,
        horarios: h
      };
    });
  }
  return /*#__PURE__*/React.createElement("div", {
    className: "card",
    style: {
      marginBottom: 14
    }
  }, /*#__PURE__*/React.createElement("div", {
    style: {
      display: 'flex',
      alignItems: 'center',
      gap: 12,
      marginBottom: 10,
      flexWrap: 'wrap'
    }
  }, /*#__PURE__*/React.createElement("div", {
    className: "card-title",
    style: {
      margin: 0
    }
  }, "Asignar por horario"), /*#__PURE__*/React.createElement("select", {
    className: "select",
    style: {
      maxWidth: 240
    },
    value: profName,
    onChange: e => setProfName(e.target.value)
  }, docentes.map(p => /*#__PURE__*/React.createElement("option", {
    key: p.nombre,
    value: p.nombre
  }, p.nombre))), /*#__PURE__*/React.createElement("span", {
    className: "small muted"
  }, "Clic en una franja para asignar \xB7 define d\xEDa(s), tipo de actividad, periodicidad y fechas de inicio/fin")), prof && WSched && /*#__PURE__*/React.createElement(WSched, {
    prof: prof,
    projects: data.projects,
    horarios: horarios,
    onChange: setHorario,
    onAssign: notifyAssign,
    onAddRecurring: addRecurringSlots,
    onDeleteSeries: deleteSeries
  }));
}
Object.assign(window, {
  Proyectos
});