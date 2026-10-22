// Profesionales module
function Profesionales({
  data,
  setData,
  role,
  onGo
}) {
  // La capa Dirección Ejecutiva (y cualquier otra que no sea admin) ve el módulo
  // completo pero sin acciones de escritura.
  const puedeEditar = role === 'admin';
  // Horarios y asignaciones desde el calendario: también Coordinación.
  const puedeProgramar = role === 'admin' || role === 'coord';
  const [expanded, setExpanded] = React.useState(null);
  const [showAdd, setShowAdd] = React.useState(false);
  const [editProf, setEditProf] = React.useState(null);
  const [progFiltro, setProgFiltro] = React.useState(''); // '' = todos
  const carga = React.useMemo(() => window.cargaProfesionales ? window.cargaProfesionales(data, new Date()) : {}, [data.projects, data.horarios, data.formalProjects]);

  /* Editar nombre, rol, residencia y programas. Un cambio de nombre se
     propaga a asignaciones (incluidas las compartidas "A y B"), horario,
     notificaciones y cuenta de ingreso, y queda en renombresEquipo para que
     los datos horneados no traigan de vuelta el nombre anterior. */
  function saveProf(viejo, nuevo) {
    setData(d => {
      const nombre = nuevo.nombre.trim();
      const renombra = nombre && nombre !== viejo;
      const eraMon = window.esProfesionalMonitoreado(d.profesionales.find(p => p.nombre === viejo));
      const profesionales = d.profesionales.map(p => p.nombre === viejo ? {
        ...p,
        ...nuevo,
        nombre,
        monitoreado: eraMon || undefined
      } : p);
      if (!renombra) return {
        ...d,
        profesionales
      };
      const esc = viejo.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
      const re = new RegExp('(^|\\s+y\\s+|\\s+-\\s+|,\\s*|\\/\\s*)' + esc + '(?=$|\\s+y\\s+|\\s+-\\s+|,|\\/)', 'gi');
      const projects = (d.projects || []).map(p => {
        if (!p.persona) return p;
        const np = p.persona.replace(re, (m, pre) => pre + nombre);
        return np !== p.persona ? {
          ...p,
          persona: np
        } : p;
      });
      const mover = o => {
        if (!o || !o[viejo]) return o;
        const x = {
          ...o,
          [nombre]: o[viejo]
        };
        delete x[viejo];
        return x;
      };
      const renombresEquipo = {
        ...(d.renombresEquipo || {})
      };
      Object.keys(renombresEquipo).forEach(k => {
        if (renombresEquipo[k] === viejo) renombresEquipo[k] = nombre;
      });
      delete renombresEquipo[nombre];
      renombresEquipo[viejo] = nombre;
      window.fmoAplicarRenombresEquipo(renombresEquipo);
      return {
        ...d,
        profesionales,
        projects,
        horarios: mover(d.horarios),
        notifs: mover(d.notifs),
        renombresEquipo
      };
    });
    setEditProf(null);
    setExpanded(null);
  }
  const [filter, setFilter] = React.useState('');
  const [tab, setTab] = React.useState('dashboard'); // 'dashboard' | 'docentes'
  // Desde el dashboard («Profesionales por carga»): abre su calendario en la
  // pestaña de monitoreados y lo trae a la vista.
  const [irA, setIrA] = React.useState(null);
  const verCalendario = nombre => {
    setFilter('');
    setTab('docentes');
    setExpanded(nombre);
    setIrA(nombre);
  };
  React.useEffect(() => {
    if (!irA || tab !== 'docentes') return;
    // Espera a que el calendario se dibuje: si no, el desplazamiento queda corto.
    const t = setTimeout(() => {
      const fila = [...document.querySelectorAll('tr.prof-row[data-prof]')].find(el => el.getAttribute('data-prof') === irA);
      if (fila) fila.scrollIntoView({
        block: 'start'
      });
      setIrA(null);
    }, 120);
    return () => clearTimeout(t);
  }, [irA, tab]);
  const {
    HOUR_CATS,
    PROGRAM_META
  } = window;
  const horarios = data.horarios || {};
  function setHorario(profName, wk, slots) {
    setData(d => {
      const h = {
        ...(d.horarios || {})
      };
      h[profName] = {
        ...(h[profName] || {}),
        [wk]: slots
      };
      return {
        ...d,
        horarios: h
      };
    });
  }
  // Materialize a recurring assignment into multiple weeks at once (reads latest state)
  function addRecurringSlots(profName, instances) {
    setData(d => {
      const h = {
        ...(d.horarios || {})
      };
      const profH = {
        ...(h[profName] || {})
      };
      instances.forEach(({
        wk,
        slot
      }) => {
        const arr = (profH[wk] || []).filter(s => s.id !== slot.id);
        profH[wk] = [...arr, slot];
      });
      h[profName] = profH;
      return {
        ...d,
        horarios: h
      };
    });
  }
  // Create an in-app notification (+ email draft hook) when a new assignment is added
  function notifyAssign(profName, wk, slot) {
    setData(d => {
      const notifs = {
        ...(d.notifs || {})
      };
      const list = (notifs[profName] || []).slice();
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
      notifs[profName] = list;
      return {
        ...d,
        notifs
      };
    });
  }

  // Calendario → «Asignar a»: el profesional queda a cargo de esa asignación en
  // Proyectos (junto con quien ya la tenga) y, si no tenía horario, toma el del bloque.
  function vincularAsignacion(profName, asigId, horarioTexto) {
    setData(d => ({
      ...d,
      projects: (d.projects || []).map(p => {
        if (p.id !== asigId) return p;
        const nk = s => String(s || '').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').trim();
        const ps = String(p.persona || '').split(/\s+y\s+|\s+-\s+|,|\//i).map(x => x.trim()).filter(Boolean);
        const persona = ps.some(x => nk(x) === nk(profName)) ? p.persona : ps.length ? p.persona + ' y ' + profName : profName;
        return {
          ...p,
          persona,
          horario: p.horario || horarioTexto
        };
      })
    }));
  }
  function deleteSeries(profName, seriesId) {
    setData(d => {
      const h = {
        ...(d.horarios || {})
      };
      const ph = {
        ...(h[profName] || {})
      };
      Object.keys(ph).forEach(wk => {
        ph[wk] = (ph[wk] || []).filter(s => s.seriesId !== seriesId);
      });
      h[profName] = ph;
      return {
        ...d,
        horarios: h
      };
    });
  }

  // Retiro definitivo (renuncia / desvinculación): saca a la persona del
  // listado y limpia su horario y notificaciones para que no queden restos
  // huérfanos. No toca las filas de `projects` (el campo `persona` puede
  // quedar apuntando a alguien ya no vinculado; se reasigna manualmente
  // desde Proyectos si hace falta).
  function deleteProf(nombre) {
    if (!(window.fmoPuedeEliminar && window.fmoPuedeEliminar())) return;
    if (!confirm(`¿Eliminar a ${nombre} de profesionales?\n\nSe perderá su horario asignado. Esta acción no se puede deshacer.`)) return;
    setData(d => {
      const horarios = {
        ...(d.horarios || {})
      };
      delete horarios[nombre];
      const el = d.eliminados || {};
      d = {
        ...d,
        eliminados: {
          ...el,
          profesionales: [...new Set([...(el.profesionales || []), nombre])]
        }
      };
      const notifs = {
        ...(d.notifs || {})
      };
      delete notifs[nombre];
      return {
        ...d,
        profesionales: d.profesionales.filter(p => p.nombre !== nombre),
        horarios,
        notifs
      };
    });
    setExpanded(e => e === nombre ? null : e);
  }
  const monitoreado = p => window.esProfesionalMonitoreado ? window.esProfesionalMonitoreado(p) : !window.isCoordinatorRole(p.rol);
  const coordinadores = data.profesionales.filter(p => !monitoreado(p));
  const docentes = data.profesionales.filter(monitoreado);
  /* Programas de una persona: los de su ficha + los de sus asignaciones
     vigentes. El filtro por programa aplica a las dos pestañas. */
  const nkP = s => String(s || '').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').trim();
  const progsDe = p => {
    const vig = (data.projects || []).filter(a => a.persona && String(a.persona).split(/\s+y\s+|\s+-\s+|,|\//i).some(x => nkP(x) === nkP(p.nombre)) && (!window.asignacionVigente || window.asignacionVigente(a, new Date(), data.formalProjects)));
    return [...new Set([...(p.programas || []), ...vig.map(a => a.programa)].filter(Boolean))];
  };
  const programasEquipo = [...new Set(docentes.flatMap(progsDe))].sort((a, b) => Object.keys(PROGRAM_META).indexOf(a) - Object.keys(PROGRAM_META).indexOf(b));
  const enPrograma = p => !progFiltro || progsDe(p).includes(progFiltro);
  const docentesF = docentes.filter(enPrograma);
  const baseList = docentesF;
  const list = baseList.filter(p => !filter || (p.nombre + ' ' + p.rol + ' ' + p.residencia).toLowerCase().includes(filter.toLowerCase()));
  return /*#__PURE__*/React.createElement(React.Fragment, null, /*#__PURE__*/React.createElement("div", {
    className: "page-header"
  }, /*#__PURE__*/React.createElement("div", null, /*#__PURE__*/React.createElement("h1", {
    className: "page-title"
  }, "Profesionales"), /*#__PURE__*/React.createElement("p", {
    className: "page-subtitle"
  }, docentes.length, " profesionales monitoreados \xB7 ", docentes.filter(p => window.isCoordinatorRole(p.rol)).length, " de coordinaci\xF3n")), /*#__PURE__*/React.createElement("div", {
    className: "page-actions"
  }, puedeEditar && /*#__PURE__*/React.createElement("button", {
    className: "btn primary",
    onClick: () => setShowAdd(true)
  }, /*#__PURE__*/React.createElement(MOIcon.plus, null), " Nuevo profesional"))), /*#__PURE__*/React.createElement("div", {
    className: "mo-tabs"
  }, /*#__PURE__*/React.createElement("button", {
    className: `mo-tab ${tab === 'dashboard' ? 'active' : ''}`,
    onClick: () => {
      setTab('dashboard');
      setExpanded(null);
    }
  }, "Dashboard de profesionales"), /*#__PURE__*/React.createElement("button", {
    className: `mo-tab ${tab === 'docentes' ? 'active' : ''}`,
    onClick: () => {
      setTab('docentes');
      setExpanded(null);
    }
  }, "Profesionales monitoreados \xB7 ", progFiltro ? docentesF.length + ' de ' : '', docentes.length)), /*#__PURE__*/React.createElement("div", {
    className: "filter-bar pd-progs"
  }, /*#__PURE__*/React.createElement("span", {
    className: "small muted"
  }, "Programa"), /*#__PURE__*/React.createElement("button", {
    className: `chip ${!progFiltro ? 'active' : ''}`,
    onClick: () => setProgFiltro('')
  }, "Todos \xB7 ", docentes.length), programasEquipo.map(pr => {
    const n = docentes.filter(p => progsDe(p).includes(pr)).length;
    const on = progFiltro === pr;
    return /*#__PURE__*/React.createElement("button", {
      key: pr,
      className: `chip ${on ? 'prog-active' : ''}`,
      style: on ? {
        background: (PROGRAM_META[pr] || {}).color,
        color: '#fff'
      } : {},
      onClick: () => setProgFiltro(on ? '' : pr)
    }, /*#__PURE__*/React.createElement(ProgramIcon, {
      programa: pr,
      size: 16
    }), pr, " \xB7 ", n);
  })), tab === 'dashboard' ? /*#__PURE__*/React.createElement(ProfesionalesDashboard, {
    data: data,
    equipo: docentesF,
    programa: progFiltro,
    onVerCalendario: verCalendario,
    onVerAsistencia: onGo && window.canAccess(role, 'mo', 'asistencia') ? nombre => onGo('mo', 'asistencia', {
      profesional: nombre
    }) : null
  }) : /*#__PURE__*/React.createElement(React.Fragment, null, /*#__PURE__*/React.createElement("div", {
    className: "filter-bar"
  }, /*#__PURE__*/React.createElement("input", {
    className: "input",
    style: {
      maxWidth: 280
    },
    placeholder: "Buscar por nombre, rol, residencia\u2026",
    value: filter,
    onChange: e => setFilter(e.target.value)
  }), tab === 'docentes' && /*#__PURE__*/React.createElement("span", {
    className: "small muted",
    style: {
      alignSelf: 'center'
    }
  }, "Ocupaci\xF3n semana a semana \xB7 clic en una franja para asignar")), /*#__PURE__*/React.createElement("div", {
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
  }), /*#__PURE__*/React.createElement("th", null, "Nombre"), /*#__PURE__*/React.createElement("th", null, "Rol"), /*#__PURE__*/React.createElement("th", null, "Programas"), /*#__PURE__*/React.createElement("th", null, "Residencia"), tab === 'coordinadores' ? /*#__PURE__*/React.createElement(React.Fragment, null, /*#__PURE__*/React.createElement("th", {
    className: "num"
  }, "Iniciativas"), /*#__PURE__*/React.createElement("th", {
    className: "num"
  }, "Proyectos")) : /*#__PURE__*/React.createElement(React.Fragment, null, /*#__PURE__*/React.createElement("th", {
    className: "num"
  }, "Municipios"), /*#__PURE__*/React.createElement("th", {
    className: "num"
  }, "Horas/sem")), /*#__PURE__*/React.createElement("th", {
    style: {
      width: 64
    }
  }))), /*#__PURE__*/React.createElement("tbody", null, list.map(p => {
    const c = carga[p.nombre];
    const totalH = c ? c.horas : 0;
    const inis = window.initiativesForPerson(p.nombre);
    return /*#__PURE__*/React.createElement(React.Fragment, {
      key: p.nombre
    }, /*#__PURE__*/React.createElement("tr", {
      className: "prof-row",
      "data-prof": p.nombre,
      onClick: () => setExpanded(expanded === p.nombre ? null : p.nombre)
    }, /*#__PURE__*/React.createElement("td", null, /*#__PURE__*/React.createElement(MOAvatar, {
      name: p.nombre,
      programa: window.fmoProgramaPrincipal(p, data.projects),
      size: 26
    })), /*#__PURE__*/React.createElement("td", {
      className: "name"
    }, p.nombre), /*#__PURE__*/React.createElement("td", {
      className: "small"
    }, p.rol), /*#__PURE__*/React.createElement("td", null, /*#__PURE__*/React.createElement("div", {
      style: {
        display: 'flex',
        gap: 3,
        flexWrap: 'wrap'
      }
    }, p.programas.slice(0, 3).map(pr => /*#__PURE__*/React.createElement(ProgramDot, {
      key: pr,
      programa: pr,
      size: 8
    })), p.programas.length > 3 && /*#__PURE__*/React.createElement("span", {
      className: "small muted"
    }, "+", p.programas.length - 3), p.programas.length === 0 && /*#__PURE__*/React.createElement("span", {
      className: "small muted"
    }, "\u2014"))), /*#__PURE__*/React.createElement("td", {
      className: "small muted"
    }, p.residencia || '—'), tab === 'coordinadores' ? /*#__PURE__*/React.createElement(React.Fragment, null, /*#__PURE__*/React.createElement("td", {
      className: "num"
    }, inis.length), /*#__PURE__*/React.createElement("td", {
      className: "num"
    }, (p.proyectos || []).length)) : /*#__PURE__*/React.createElement(React.Fragment, null, /*#__PURE__*/React.createElement("td", {
      className: "num"
    }, p.municipios.length), /*#__PURE__*/React.createElement("td", {
      className: "num",
      title: c ? `${c.programadas} h con horario · ${c.estimadas} h estimadas por formato` : 'Sin asignaciones vigentes esta semana',
      style: {
        color: totalH > (window.JORNADA_SEMANAL || 42) && c && !c.estimada ? 'var(--warn-deep)' : undefined
      }
    }, c && c.estimada ? '~' : '', String(totalH).replace('.', ','), "h")), /*#__PURE__*/React.createElement("td", {
      onClick: e => e.stopPropagation(),
      style: {
        whiteSpace: 'nowrap'
      }
    }, puedeEditar && /*#__PURE__*/React.createElement("button", {
      className: "icon-btn",
      title: `Editar a ${p.nombre}`,
      onClick: () => setEditProf(p)
    }, /*#__PURE__*/React.createElement(MOIcon.pencil, null)), window.fmoPuedeEliminar && window.fmoPuedeEliminar() && /*#__PURE__*/React.createElement("button", {
      className: "icon-btn",
      title: `Eliminar a ${p.nombre}`,
      onClick: () => deleteProf(p.nombre)
    }, /*#__PURE__*/React.createElement(MOIcon.trash, null)))), expanded === p.nombre && /*#__PURE__*/React.createElement("tr", null, /*#__PURE__*/React.createElement("td", {
      colSpan: 8,
      style: {
        padding: 0
      }
    }, /*#__PURE__*/React.createElement("div", {
      className: "inline-detail"
    }, !monitoreado(p) ? /*#__PURE__*/React.createElement(CoordinatorDetail, {
      prof: p,
      inis: inis,
      projects: data.projects
    }) : /*#__PURE__*/React.createElement(WeeklySchedule, {
      prof: p,
      projects: data.projects,
      horarios: horarios,
      onChange: setHorario,
      onAssign: notifyAssign,
      onAddRecurring: addRecurringSlots,
      onDeleteSeries: deleteSeries,
      readOnly: !puedeProgramar,
      formales: data.formalProjects || window.PROYECTOS_2026 || [],
      onVincular: vincularAsignacion
    })))));
  }), list.length > 0 && tab === 'docentes' && (() => {
    const J = window.JORNADA_SEMANAL || 42;
    const tot = list.reduce((s, p) => s + ((carga[p.nombre] || {}).horas || 0), 0);
    const disp = list.reduce((s, p) => s + Math.max(0, J - ((carga[p.nombre] || {}).horas || 0)), 0);
    const f1 = v => (Math.round(v * 10) / 10).toLocaleString('es-CO');
    return /*#__PURE__*/React.createElement("tr", {
      className: "pd-total"
    }, /*#__PURE__*/React.createElement("td", null), /*#__PURE__*/React.createElement("td", {
      colSpan: 5
    }, /*#__PURE__*/React.createElement("b", null, list.length, " ", list.length === 1 ? 'profesional' : 'profesionales', progFiltro ? ' · ' + progFiltro : ''), " ", /*#__PURE__*/React.createElement("span", {
      className: "muted"
    }, "\xB7 disponibles ", f1(disp), " h (", f1(disp / list.length), " h por persona)")), /*#__PURE__*/React.createElement("td", {
      className: "num"
    }, /*#__PURE__*/React.createElement("b", null, f1(tot), "h")), /*#__PURE__*/React.createElement("td", null));
  })(), list.length === 0 && /*#__PURE__*/React.createElement("tr", null, /*#__PURE__*/React.createElement("td", {
    colSpan: 8
  }, /*#__PURE__*/React.createElement("div", {
    className: "empty",
    style: {
      padding: '30px'
    }
  }, "Sin resultados.")))))), editProf && /*#__PURE__*/React.createElement(AddProfModal, {
    inicial: editProf,
    existentes: data.profesionales.map(p => p.nombre),
    onClose: () => setEditProf(null),
    onAdd: np => saveProf(editProf.nombre, np)
  }), tab === 'docentes' && /*#__PURE__*/React.createElement("div", {
    className: "small muted",
    style: {
      marginTop: 8
    }
  }, "Horas/sem = carga efectiva de formaci\xF3n de esta semana (calendario u horario de las asignaciones vigentes). \xAB~\xBB = mayor\xEDa estimada por formato porque el horario no se puede leer.")), showAdd && /*#__PURE__*/React.createElement(AddProfModal, {
    existentes: data.profesionales.map(p => p.nombre),
    onClose: () => setShowAdd(false),
    onAdd: np => {
      setData(d => ({
        ...d,
        profesionales: [np, ...d.profesionales]
      }));
      setShowAdd(false);
    }
  }));
}

// Coordinator detail: strategic initiatives, objectives, operational projects (no hours bar)
function CoordinatorDetail({
  prof,
  inis,
  projects
}) {
  const objs = {};
  inis.forEach(({
    ini
  }) => {
    const o = window.objectiveById ? window.objectiveById(ini.objective) : null;
    if (o) objs[o.id] = o;
  });
  const objList = Object.values(objs);
  const mine = projects.filter(p => p.persona && p.persona.includes(prof.nombre.split(' ')[0]));
  return /*#__PURE__*/React.createElement("div", {
    className: "grid g-2",
    style: {
      gap: 18
    }
  }, /*#__PURE__*/React.createElement("div", null, /*#__PURE__*/React.createElement("div", {
    className: "card-title",
    style: {
      marginBottom: 8
    }
  }, "Iniciativas estrat\xE9gicas (", inis.length, ")"), inis.length === 0 ? /*#__PURE__*/React.createElement("div", {
    className: "muted small"
  }, "Sin iniciativas asignadas.") : /*#__PURE__*/React.createElement("div", {
    style: {
      display: 'flex',
      flexDirection: 'column',
      gap: 6
    }
  }, inis.map(({
    ini,
    role
  }) => /*#__PURE__*/React.createElement("div", {
    key: ini.id,
    className: "coord-ini-row"
  }, /*#__PURE__*/React.createElement("span", {
    className: "coord-ini-code"
  }, ini.code), /*#__PURE__*/React.createElement("span", {
    className: "coord-ini-name"
  }, ini.name), /*#__PURE__*/React.createElement("span", {
    className: `badge ${role === 'Líder' ? 'ok' : ''}`
  }, role)))), /*#__PURE__*/React.createElement("div", {
    className: "card-title",
    style: {
      margin: '16px 0 8px'
    }
  }, "Objetivos estrat\xE9gicos (", objList.length, ")"), /*#__PURE__*/React.createElement("div", {
    style: {
      display: 'flex',
      flexWrap: 'wrap',
      gap: 6
    }
  }, objList.length === 0 ? /*#__PURE__*/React.createElement("span", {
    className: "muted small"
  }, "\u2014") : objList.map(o => /*#__PURE__*/React.createElement("span", {
    key: o.id,
    className: "badge",
    style: {
      background: 'color-mix(in srgb, #7b2cbf 12%, transparent)',
      color: '#7b2cbf'
    }
  }, o.short)))), /*#__PURE__*/React.createElement("div", null, /*#__PURE__*/React.createElement("div", {
    className: "card-title",
    style: {
      marginBottom: 8
    }
  }, "Proyectos operativos (", mine.length, ")"), mine.length === 0 ? /*#__PURE__*/React.createElement("div", {
    className: "muted small"
  }, "Sin proyectos operativos directos.") : /*#__PURE__*/React.createElement("div", {
    style: {
      display: 'flex',
      flexDirection: 'column',
      gap: 4
    }
  }, mine.slice(0, 12).map(pr => /*#__PURE__*/React.createElement("div", {
    key: pr.id,
    style: {
      display: 'flex',
      alignItems: 'center',
      gap: 8,
      padding: '5px 0',
      borderBottom: '1px dashed var(--border)',
      fontSize: 11.5
    }
  }, /*#__PURE__*/React.createElement(ProgramDot, {
    programa: pr.programa,
    size: 7
  }), /*#__PURE__*/React.createElement("span", {
    style: {
      flex: 1
    }
  }, pr.institucion, " \xB7 ", /*#__PURE__*/React.createElement("span", {
    className: "muted"
  }, pr.municipio)), /*#__PURE__*/React.createElement("span", {
    className: "badge"
  }, pr.formato)))), /*#__PURE__*/React.createElement("div", {
    className: "card-title",
    style: {
      margin: '16px 0 8px'
    }
  }, "Programas"), /*#__PURE__*/React.createElement("div", {
    style: {
      display: 'flex',
      flexWrap: 'wrap',
      gap: 5
    }
  }, prof.programas.length ? prof.programas.map(pr => /*#__PURE__*/React.createElement(ProgramTag, {
    key: pr,
    programa: pr
  })) : /*#__PURE__*/React.createElement("span", {
    className: "muted small"
  }, "Transversal"))));
}
function AddProfModal({
  onClose,
  onAdd,
  inicial,
  existentes
}) {
  const editando = !!inicial;
  const [f, setF] = React.useState(() => inicial ? {
    nombre: inicial.nombre,
    rol: inicial.rol || '',
    residencia: inicial.residencia || '',
    programas: [...(inicial.programas || [])]
  } : {
    nombre: '',
    rol: 'Docente',
    residencia: 'Medellín',
    programas: [],
    proyectos: [],
    municipios: []
  });
  const dup = editando && f.nombre.trim() !== inicial.nombre && (existentes || []).includes(f.nombre.trim());
  const set = (k, v) => setF(p => ({
    ...p,
    [k]: v
  }));
  const toggleProg = pr => setF(p => ({
    ...p,
    programas: p.programas.includes(pr) ? p.programas.filter(x => x !== pr) : [...p.programas, pr]
  }));
  return /*#__PURE__*/React.createElement(Modal, {
    open: true,
    onClose: onClose,
    title: editando ? 'Editar profesional' : 'Nuevo profesional'
  }, /*#__PURE__*/React.createElement("div", {
    className: "field",
    style: {
      marginBottom: 10
    }
  }, /*#__PURE__*/React.createElement("label", null, "Nombre completo"), /*#__PURE__*/React.createElement("input", {
    className: "input",
    value: f.nombre,
    onChange: e => set('nombre', e.target.value)
  })), /*#__PURE__*/React.createElement("div", {
    className: "field",
    style: {
      marginBottom: 10
    }
  }, /*#__PURE__*/React.createElement("label", null, "Rol"), /*#__PURE__*/React.createElement("input", {
    className: "input",
    value: f.rol,
    onChange: e => set('rol', e.target.value),
    placeholder: "Docente Rob\xF3tica"
  })), /*#__PURE__*/React.createElement("div", {
    className: "field",
    style: {
      marginBottom: 10
    }
  }, /*#__PURE__*/React.createElement("label", null, "Residencia"), /*#__PURE__*/React.createElement("select", {
    className: "select",
    value: f.residencia,
    onChange: e => set('residencia', e.target.value)
  }, f.residencia && !window.MUNI_COORDS[f.residencia] && /*#__PURE__*/React.createElement("option", null, f.residencia), !f.residencia && /*#__PURE__*/React.createElement("option", {
    value: ""
  }, "\u2014"), Object.keys(window.MUNI_COORDS).map(m => /*#__PURE__*/React.createElement("option", {
    key: m
  }, m)))), /*#__PURE__*/React.createElement("div", {
    className: "field",
    style: {
      marginBottom: 14
    }
  }, /*#__PURE__*/React.createElement("label", null, "Programas"), /*#__PURE__*/React.createElement("div", {
    style: {
      display: 'flex',
      flexWrap: 'wrap',
      gap: 6
    }
  }, Object.keys(window.PROGRAM_META).map(p => /*#__PURE__*/React.createElement("button", {
    key: p,
    className: `chip ${f.programas.includes(p) ? 'prog-active' : ''}`,
    style: f.programas.includes(p) ? {
      background: window.PROGRAM_META[p].color
    } : {},
    onClick: () => toggleProg(p)
  }, /*#__PURE__*/React.createElement(ProgramDot, {
    programa: p,
    size: 7
  }), "\xA0", p)))), /*#__PURE__*/React.createElement("div", {
    style: {
      display: 'flex',
      gap: 8,
      justifyContent: 'flex-end'
    }
  }, /*#__PURE__*/React.createElement("button", {
    className: "btn",
    onClick: onClose
  }, "Cancelar"), dup && /*#__PURE__*/React.createElement("span", {
    className: "small",
    style: {
      color: 'var(--risk)',
      alignSelf: 'center',
      marginRight: 'auto'
    }
  }, "Ya existe un profesional con ese nombre."), editando && f.nombre.trim() !== inicial.nombre && !dup && /*#__PURE__*/React.createElement("span", {
    className: "small muted",
    style: {
      alignSelf: 'center',
      marginRight: 'auto',
      maxWidth: 300
    }
  }, "El nuevo nombre se aplica a sus asignaciones, horario y cuenta de ingreso."), /*#__PURE__*/React.createElement("button", {
    className: "btn primary",
    disabled: !f.nombre.trim() || dup,
    onClick: () => onAdd(f)
  }, /*#__PURE__*/React.createElement(MOIcon.check, null), " ", editando ? 'Guardar' : 'Crear')));
}
Object.assign(window, {
  Profesionales
});