/* ===== Aliados — sub-vistas: Vinculados · Base de datos · Matriz · Seguimiento ===== */
const {
  aliMoney: _m,
  aliMoneyShort: _ms,
  aliInitials: _ini,
  splitProgs: _sp,
  cuadFor: _cf,
  CUAD_ESTRATEGIA: _ce,
  ESTADO_COLOR: _ec,
  CUAD_COLOR: _cc,
  COMP_COLOR: _pc
} = window.__aliHelpers;

/* ---- Vinculados (aliados con proyectos materializados en el año) ---- */
function AporteDirectoModal({
  inicial,
  onSave,
  onClose
}) {
  const [f, setF] = React.useState({
    ...inicial,
    municipios: inicial.municipios || []
  });
  const set = (k, v) => setF(p => ({
    ...p,
    [k]: v
  }));
  const MUNIS = window.municipiosDisponibles ? window.municipiosDisponibles() : Object.keys(window.MUNI_COORDS || {});
  const ok = f.name.trim() && Number(f.monto) >= 0;
  return /*#__PURE__*/React.createElement("div", {
    className: "modal-back",
    onClick: onClose
  }, /*#__PURE__*/React.createElement("div", {
    className: "modal",
    style: {
      width: 560,
      maxWidth: '94vw'
    },
    onClick: e => e.stopPropagation()
  }, /*#__PURE__*/React.createElement("h3", null, inicial.id ? 'Editar aporte directo' : 'Nuevo aporte directo'), /*#__PURE__*/React.createElement(AliField, {
    label: "Aliado o donante"
  }, /*#__PURE__*/React.createElement("input", {
    list: "av-aliados",
    value: f.name,
    onChange: e => set('name', e.target.value),
    placeholder: "Nombre del aliado",
    autoFocus: true
  })), /*#__PURE__*/React.createElement("datalist", {
    id: "av-aliados"
  }, ((window.ALIADOS_MATRIZ || {}).aliados || []).map(x => /*#__PURE__*/React.createElement("option", {
    key: x.id,
    value: x.nombre
  }))), /*#__PURE__*/React.createElement("div", {
    className: "form-grid"
  }, /*#__PURE__*/React.createElement(AliField, {
    label: "Tipo de aporte"
  }, /*#__PURE__*/React.createElement("select", {
    className: "ali-select",
    value: f.tipoRelacion,
    onChange: e => set('tipoRelacion', e.target.value)
  }, window.TIPOS_APORTE_DIRECTO.map(x => /*#__PURE__*/React.createElement("option", {
    key: x
  }, x)))), /*#__PURE__*/React.createElement(AliField, {
    label: "Monto (COP)"
  }, /*#__PURE__*/React.createElement("input", {
    type: "number",
    min: "0",
    value: f.monto,
    onChange: e => set('monto', e.target.value)
  })), /*#__PURE__*/React.createElement(AliField, {
    label: "Fecha"
  }, /*#__PURE__*/React.createElement("input", {
    type: "date",
    value: f.fecha || '',
    onChange: e => set('fecha', e.target.value)
  })), /*#__PURE__*/React.createElement(AliField, {
    label: "Municipio (opcional)"
  }, /*#__PURE__*/React.createElement("select", {
    className: "ali-select",
    value: f.municipios[0] || '',
    onChange: e => set('municipios', e.target.value ? [e.target.value] : [])
  }, /*#__PURE__*/React.createElement("option", {
    value: ""
  }, "\u2014"), MUNIS.map(m => /*#__PURE__*/React.createElement("option", {
    key: m
  }, m))))), /*#__PURE__*/React.createElement(AliField, {
    label: "Nota"
  }, /*#__PURE__*/React.createElement("textarea", {
    rows: 2,
    value: f.nota || '',
    onChange: e => set('nota', e.target.value),
    placeholder: "Destino del aporte, condiciones\u2026"
  })), /*#__PURE__*/React.createElement("div", {
    style: {
      fontSize: 11.5,
      color: 'var(--ink-4)',
      marginTop: 6
    }
  }, "Los aportes que llegan por un proyecto no se registran aqu\xED: se toman solos de la ficha del proyecto."), /*#__PURE__*/React.createElement("div", {
    style: {
      display: 'flex',
      justifyContent: 'flex-end',
      gap: 8,
      marginTop: 14
    }
  }, /*#__PURE__*/React.createElement("button", {
    className: "btn",
    onClick: onClose
  }, "Cancelar"), /*#__PURE__*/React.createElement("button", {
    className: "btn primary",
    disabled: !ok,
    onClick: () => onSave({
      ...f,
      name: f.name.trim(),
      monto: Number(f.monto) || 0
    })
  }, "Guardar"))));
}
function AliVinculados({
  D,
  patch,
  isAdmin
}) {
  const aliados = window.aliadosVinculadosEfectivos(D);
  const RM = window.recursosMovilizadosDetalle(D);
  const proyectos = window.__FMO_OPDATA && window.__FMO_OPDATA.formalProjects || window.PROYECTOS_2026 || [];
  const [editDir, setEditDir] = React.useState(null);
  const directos = window.aliadosDirectos(D);
  function guardarDirecto(d) {
    const lista = d.id && directos.some(x => x.id === d.id) ? directos.map(x => x.id === d.id ? d : x) : [...directos, {
      ...d,
      id: 'dd-' + Date.now().toString(36)
    }];
    patch('vinculadosManual', lista);
    setEditDir(null);
  }
  function borrarDirecto(d) {
    if (!(window.fmoPuedeEliminar && window.fmoPuedeEliminar())) return;
    if (!confirm(`¿Eliminar el aporte directo de "${d.name}"?`)) return;
    patch('vinculadosManual', directos.filter(x => x.id !== d.id));
  }
  const [sub, setSub] = React.useState('aliado');
  const [query, setQuery] = React.useState('');
  const projByName = React.useMemo(() => {
    const m = {};
    proyectos.forEach(p => m[p.name] = p);
    return m;
  }, [proyectos]);
  const entregasByProject = (() => {
    const counts = {};
    const ops = window.__FMO_OPDATA && window.__FMO_OPDATA.projects || window.PROJECTS_RAW || [];
    const MAP = window.PARRILLA_TO_FORMAL || {};
    ops.forEach(p => {
      const f = p.proyectoFormal !== undefined ? p.proyectoFormal : MAP[p.proyecto] !== undefined ? MAP[p.proyecto] : null;
      if (f) counts[f] = (counts[f] || 0) + 1;
    });
    return counts;
  })();
  const fAliados = aliados.filter(a => !query || a.name.toLowerCase().includes(query.toLowerCase()) || a.projects.some(p => p.toLowerCase().includes(query.toLowerCase()))).sort((a, b) => (b.monto || 0) - (a.monto || 0));
  const fProy = proyectos.filter(p => !query || p.name.toLowerCase().includes(query.toLowerCase()) || (p.aliados || []).some(a => a.toLowerCase().includes(query.toLowerCase()))).sort((a, b) => (b.monto || 0) - (a.monto || 0));
  return /*#__PURE__*/React.createElement("div", null, /*#__PURE__*/React.createElement("div", {
    className: "filter-row",
    style: {
      marginBottom: 14
    }
  }, /*#__PURE__*/React.createElement("div", {
    className: "tabs",
    style: {
      border: 'none',
      margin: 0
    }
  }, /*#__PURE__*/React.createElement("button", {
    className: `tab ${sub === 'aliado' ? 'active' : ''}`,
    onClick: () => setSub('aliado')
  }, "Por aliado \xB7 ", aliados.length), /*#__PURE__*/React.createElement("button", {
    className: `tab ${sub === 'proyecto' ? 'active' : ''}`,
    onClick: () => setSub('proyecto')
  }, "Por proyecto \xB7 ", proyectos.length)), /*#__PURE__*/React.createElement("div", {
    className: "spacer"
  }), isAdmin && /*#__PURE__*/React.createElement("button", {
    className: "btn primary sm",
    onClick: () => setEditDir({
      name: '',
      tipoRelacion: 'Donación directa',
      monto: '',
      fecha: '',
      municipios: [],
      nota: ''
    })
  }, /*#__PURE__*/React.createElement(Icon, {
    name: "plus",
    size: 13
  }), " Aporte directo"), /*#__PURE__*/React.createElement("div", {
    className: "search",
    style: {
      width: 240
    }
  }, /*#__PURE__*/React.createElement(Icon, {
    name: "search",
    size: 14
  }), /*#__PURE__*/React.createElement("input", {
    placeholder: "Buscar\u2026",
    value: query,
    onChange: e => setQuery(e.target.value)
  }))), /*#__PURE__*/React.createElement("div", {
    className: "av-sum"
  }, /*#__PURE__*/React.createElement("div", {
    className: "av-sum-main"
  }, /*#__PURE__*/React.createElement("span", {
    className: "l"
  }, "Recursos movilizados"), /*#__PURE__*/React.createElement("span", {
    className: "v"
  }, _m(RM.total))), /*#__PURE__*/React.createElement("div", {
    className: "av-sum-part"
  }, /*#__PURE__*/React.createElement("span", {
    className: "sw",
    style: {
      background: 'var(--purple)'
    }
  }), /*#__PURE__*/React.createElement("span", {
    className: "l"
  }, "Proyectos"), /*#__PURE__*/React.createElement("b", null, _m(RM.proyectos))), /*#__PURE__*/React.createElement("div", {
    className: "av-sum-part"
  }, /*#__PURE__*/React.createElement("span", {
    className: "sw",
    style: {
      background: 'var(--green)'
    }
  }), /*#__PURE__*/React.createElement("span", {
    className: "l"
  }, "Aportes directos"), /*#__PURE__*/React.createElement("b", null, _m(RM.directos))), /*#__PURE__*/React.createElement("div", {
    className: "av-sum-bar"
  }, /*#__PURE__*/React.createElement("span", {
    style: {
      width: (RM.total ? RM.proyectos / RM.total * 100 : 0) + '%',
      background: 'var(--purple)'
    }
  }), /*#__PURE__*/React.createElement("span", {
    style: {
      flex: 1,
      background: 'var(--green)'
    }
  }))), sub === 'aliado' && /*#__PURE__*/React.createElement("div", {
    className: "aliados-grid"
  }, fAliados.map(a => {
    const isDon = a.origen.includes('directo');
    const soloDir = isDon && !a.origen.includes('proyectos');
    return /*#__PURE__*/React.createElement("div", {
      key: a.name,
      className: "aliado-card"
    }, /*#__PURE__*/React.createElement("div", {
      className: "aliado-head"
    }, /*#__PURE__*/React.createElement("div", {
      className: "aliado-av",
      style: {
        background: soloDir ? 'var(--green-deep)' : isDon ? 'linear-gradient(135deg, var(--purple) 50%, var(--green-deep) 50%)' : 'var(--purple)'
      }
    }, _ini(a.name)), /*#__PURE__*/React.createElement("div", {
      style: {
        flex: 1,
        minWidth: 0
      }
    }, /*#__PURE__*/React.createElement("div", {
      className: "aliado-name"
    }, a.name), /*#__PURE__*/React.createElement("div", {
      className: "aliado-sub"
    }, /*#__PURE__*/React.createElement("span", {
      className: `badge ${soloDir ? 'completed' : 'progress'}`,
      style: {
        marginRight: 6
      }
    }, /*#__PURE__*/React.createElement("span", {
      className: "dot"
    }), a.tipoRelacion), a.monto > 0 && /*#__PURE__*/React.createElement("span", {
      className: "aliado-monto"
    }, _m(a.monto))))), a.municipios.length > 0 && /*#__PURE__*/React.createElement("div", {
      className: "aliado-munis"
    }, /*#__PURE__*/React.createElement(Icon, {
      name: "flag",
      size: 11
    }), a.municipios.join(' · ')), a.directos.length > 0 && /*#__PURE__*/React.createElement("div", {
      className: "aliado-projs"
    }, /*#__PURE__*/React.createElement("div", {
      className: "aliado-projs-label"
    }, "Aportes directos (", a.directos.length, ")"), a.directos.map(d => /*#__PURE__*/React.createElement("div", {
      key: d.id,
      className: "aliado-proj-row"
    }, /*#__PURE__*/React.createElement("span", {
      className: "aliado-proj-dot",
      style: {
        background: 'var(--green-deep)'
      }
    }), /*#__PURE__*/React.createElement("span", {
      className: "aliado-proj-name"
    }, d.tipoRelacion, d.fecha ? ' · ' + d.fecha : '', d.nota ? /*#__PURE__*/React.createElement("span", {
      className: "subtle"
    }, " \xB7 ", d.nota) : null), d.monto > 0 && /*#__PURE__*/React.createElement("span", {
      className: "aliado-proj-monto"
    }, _m(d.monto)), isAdmin && /*#__PURE__*/React.createElement("button", {
      className: "icon-btn",
      title: "Editar aporte",
      onClick: () => setEditDir(d)
    }, /*#__PURE__*/React.createElement(Icon, {
      name: "pencil",
      size: 12
    })), isAdmin && window.fmoPuedeEliminar && window.fmoPuedeEliminar() && /*#__PURE__*/React.createElement("button", {
      className: "icon-btn danger",
      title: "Eliminar aporte",
      onClick: () => borrarDirecto(d)
    }, /*#__PURE__*/React.createElement(Icon, {
      name: "trash",
      size: 12
    }))))), a.projects.length > 0 && /*#__PURE__*/React.createElement("div", {
      className: "aliado-projs"
    }, /*#__PURE__*/React.createElement("div", {
      className: "aliado-projs-label"
    }, "Proyectos (", a.projects.length, ") ", /*#__PURE__*/React.createElement("span", {
      className: "subtle",
      style: {
        textTransform: 'none',
        letterSpacing: 0,
        fontWeight: 400
      }
    }, "\xB7 se actualiza desde Proyectos")), a.projects.map(pn => {
      const p = projByName[pn];
      return /*#__PURE__*/React.createElement("div", {
        key: pn,
        className: "aliado-proj-row"
      }, /*#__PURE__*/React.createElement("span", {
        className: "aliado-proj-dot",
        style: {
          background: p && /interno/i.test(p.tipoProyecto) ? 'var(--green-deep)' : 'var(--purple)'
        }
      }), /*#__PURE__*/React.createElement("span", {
        className: "aliado-proj-name"
      }, pn), p && p.monto > 0 && /*#__PURE__*/React.createElement("span", {
        className: "aliado-proj-monto"
      }, _m(p.monto)));
    })));
  })), editDir && /*#__PURE__*/React.createElement(AporteDirectoModal, {
    inicial: editDir,
    onSave: guardarDirecto,
    onClose: () => setEditDir(null)
  }), sub === 'proyecto' && /*#__PURE__*/React.createElement("div", {
    className: "section"
  }, /*#__PURE__*/React.createElement("table", {
    className: "act-table"
  }, /*#__PURE__*/React.createElement("thead", null, /*#__PURE__*/React.createElement("tr", null, /*#__PURE__*/React.createElement("th", {
    style: {
      width: 36
    }
  }, "#"), /*#__PURE__*/React.createElement("th", null, "Proyecto"), /*#__PURE__*/React.createElement("th", {
    style: {
      width: 110
    }
  }, "Tipo"), /*#__PURE__*/React.createElement("th", null, "Aliados"), /*#__PURE__*/React.createElement("th", {
    style: {
      width: 96
    }
  }, "Asignaciones"), /*#__PURE__*/React.createElement("th", {
    style: {
      width: 150
    }
  }, "Municipios"), /*#__PURE__*/React.createElement("th", {
    style: {
      width: 140
    }
  }, "Aporte"))), /*#__PURE__*/React.createElement("tbody", null, fProy.map((p, i) => /*#__PURE__*/React.createElement("tr", {
    key: p.name
  }, /*#__PURE__*/React.createElement("td", {
    style: {
      color: 'var(--ink-4)',
      fontVariantNumeric: 'tabular-nums'
    }
  }, i + 1), /*#__PURE__*/React.createElement("td", {
    className: "act-name"
  }, p.name), /*#__PURE__*/React.createElement("td", null, /*#__PURE__*/React.createElement("span", {
    className: `badge ${/interno/i.test(p.tipoProyecto) ? 'completed' : 'progress'}`
  }, /*#__PURE__*/React.createElement("span", {
    className: "dot"
  }), /interno/i.test(p.tipoProyecto) ? 'Interno' : 'Externo')), /*#__PURE__*/React.createElement("td", null, /*#__PURE__*/React.createElement("div", {
    style: {
      display: 'flex',
      flexWrap: 'wrap',
      gap: 4
    }
  }, (p.aliados || []).length ? p.aliados.map(a => /*#__PURE__*/React.createElement("span", {
    key: a,
    className: "cross-chip sm",
    style: {
      cursor: 'default'
    }
  }, a)) : /*#__PURE__*/React.createElement("span", {
    className: "subtle"
  }, "FMO (interno)"))), /*#__PURE__*/React.createElement("td", {
    style: {
      fontVariantNumeric: 'tabular-nums'
    }
  }, entregasByProject[p.name] ? /*#__PURE__*/React.createElement("span", {
    className: "weight-pill",
    style: {
      background: 'var(--purple-soft)',
      color: 'var(--purple-deep)'
    }
  }, entregasByProject[p.name]) : /*#__PURE__*/React.createElement("span", {
    className: "subtle"
  }, "\u2014")), /*#__PURE__*/React.createElement("td", {
    style: {
      color: 'var(--ink-3)',
      fontSize: 11.5
    }
  }, p.municipios.join(', ') || '—'), /*#__PURE__*/React.createElement("td", {
    style: {
      fontWeight: 600,
      fontVariantNumeric: 'tabular-nums'
    }
  }, _m(p.monto))))))));
}

/* ---- Base de datos ---- */
function AliBaseDatos({
  D,
  patch,
  isAdmin
}) {
  const base = D.aliados || [];
  const tip = D.tipologias || {};
  const [query, setQuery] = React.useState('');
  const [estadoF, setEstadoF] = React.useState('all');
  const [claseF, setClaseF] = React.useState('all');
  const [editing, setEditing] = React.useState(null);
  const seg = D.seguimiento || [];
  function ultimaInteraccion(id) {
    const rows = seg.filter(s => s.aliadoId === id && s.fecha).sort((a, b) => b.fecha.localeCompare(a.fecha));
    return rows[0] ? rows[0].fecha : '';
  }
  const filtered = base.filter(a => (estadoF === 'all' || a.estado === estadoF) && (claseF === 'all' || (a.clase || 'estrategico') === claseF) && (!query || (a.nombre + ' ' + a.tipo + ' ' + a.sector + ' ' + (a.responsable || '')).toLowerCase().includes(query.toLowerCase())));
  function saveAliado(rec) {
    if (rec.id) patch('aliados', base.map(a => a.id === rec.id ? rec : a));else {
      const n = base.length + 1;
      const newId = 'AL-' + String(n).padStart(3, '0');
      patch('aliados', [...base, {
        ...rec,
        id: newId
      }]);
      // Also seed a matriz (poder-interés) entry so the new ally can be rated
      const mtz = D.matriz || [];
      if (!mtz.some(m => m.id === newId)) {
        patch('matriz', [...mtz, {
          id: newId,
          nombre: rec.nombre,
          tipo: rec.tipo || '',
          programa: _sp(rec.programas)[0] || '',
          estado: rec.estado || '',
          poder: 5,
          interes: 5,
          capacidad: 5,
          cuadrante: _cf(5, 5),
          score: 25,
          estrategia: _ce[_cf(5, 5)],
          frecuencia: rec.frecuencia || '',
          notas: ''
        }]);
      }
    }
    setEditing(null);
  }
  function removeAliado(id) {
    if (confirm('¿Eliminar este aliado de la base de datos? También se quitará de la matriz influencia-interés.')) {
      patch('aliados', base.filter(a => a.id !== id));
      const mtz = D.matriz || [];
      patch('matriz', mtz.filter(m => m.id !== id));
      setEditing(null);
    }
  }
  return /*#__PURE__*/React.createElement("div", null, /*#__PURE__*/React.createElement("div", {
    className: "filter-row",
    style: {
      marginBottom: 12
    }
  }, /*#__PURE__*/React.createElement("div", {
    className: "search",
    style: {
      width: 240
    }
  }, /*#__PURE__*/React.createElement(Icon, {
    name: "search",
    size: 14
  }), /*#__PURE__*/React.createElement("input", {
    placeholder: "Buscar aliado\u2026",
    value: query,
    onChange: e => setQuery(e.target.value)
  })), /*#__PURE__*/React.createElement("select", {
    className: "ali-select",
    value: estadoF,
    onChange: e => setEstadoF(e.target.value)
  }, /*#__PURE__*/React.createElement("option", {
    value: "all"
  }, "Todos los estados"), (tip['Estado del relacionamiento'] || []).map(s => /*#__PURE__*/React.createElement("option", {
    key: s,
    value: s
  }, s))), /*#__PURE__*/React.createElement("select", {
    className: "ali-select",
    value: claseF,
    onChange: e => setClaseF(e.target.value)
  }, /*#__PURE__*/React.createElement("option", {
    value: "all"
  }, "Toda clasificaci\xF3n"), /*#__PURE__*/React.createElement("option", {
    value: "estrategico"
  }, "Estrat\xE9gicos"), /*#__PURE__*/React.createElement("option", {
    value: "tecnico"
  }, "T\xE9cnicos")), /*#__PURE__*/React.createElement("div", {
    className: "spacer"
  }), /*#__PURE__*/React.createElement("span", {
    className: "subtle"
  }, filtered.length, " de ", base.length), isAdmin && /*#__PURE__*/React.createElement("button", {
    className: "btn accent",
    onClick: () => setEditing({})
  }, /*#__PURE__*/React.createElement(Icon, {
    name: "plus",
    size: 12
  }), " A\xF1adir aliado")), /*#__PURE__*/React.createElement("div", {
    className: "section",
    style: {
      overflowX: 'auto'
    }
  }, /*#__PURE__*/React.createElement("table", {
    className: "act-table ali-db-table"
  }, /*#__PURE__*/React.createElement("thead", null, /*#__PURE__*/React.createElement("tr", null, /*#__PURE__*/React.createElement("th", {
    style: {
      width: 64
    }
  }, "ID"), /*#__PURE__*/React.createElement("th", {
    style: {
      minWidth: 180
    }
  }, "Aliado"), /*#__PURE__*/React.createElement("th", null, "Clasificaci\xF3n"), /*#__PURE__*/React.createElement("th", null, "Tipo"), /*#__PURE__*/React.createElement("th", null, "Sector"), /*#__PURE__*/React.createElement("th", null, "Estado"), /*#__PURE__*/React.createElement("th", null, "Programas"), /*#__PURE__*/React.createElement("th", null, "Aporte"), /*#__PURE__*/React.createElement("th", {
    style: {
      width: 120
    }
  }, "Valor anual"), /*#__PURE__*/React.createElement("th", null, "Responsable FMO"), /*#__PURE__*/React.createElement("th", null, "\xDAlt. interacci\xF3n"), /*#__PURE__*/React.createElement("th", {
    style: {
      width: 40
    }
  }))), /*#__PURE__*/React.createElement("tbody", null, filtered.map(a => /*#__PURE__*/React.createElement("tr", {
    key: a.id,
    style: {
      cursor: isAdmin ? 'pointer' : 'default'
    },
    onClick: () => isAdmin && setEditing(a)
  }, /*#__PURE__*/React.createElement("td", {
    style: {
      fontVariantNumeric: 'tabular-nums',
      color: 'var(--ink-4)'
    }
  }, a.id), /*#__PURE__*/React.createElement("td", {
    className: "act-name"
  }, a.nombre, /*#__PURE__*/React.createElement("div", {
    className: "subtle",
    style: {
      fontWeight: 400
    }
  }, a.contactoNombre, a.contactoCargo ? ` · ${a.contactoCargo}` : '')), /*#__PURE__*/React.createElement("td", null, /*#__PURE__*/React.createElement("span", {
    className: "badge",
    style: {
      background: a.clase === 'tecnico' ? 'color-mix(in srgb, #abd037 22%, transparent)' : 'var(--purple-soft)',
      color: a.clase === 'tecnico' ? '#5a7a00' : 'var(--purple-deep)'
    }
  }, a.clase === 'tecnico' ? 'Técnico' : 'Estratégico')), /*#__PURE__*/React.createElement("td", {
    style: {
      fontSize: 11.5
    }
  }, a.tipo), /*#__PURE__*/React.createElement("td", {
    style: {
      fontSize: 11.5,
      color: 'var(--ink-3)'
    }
  }, a.sector), /*#__PURE__*/React.createElement("td", null, /*#__PURE__*/React.createElement("span", {
    className: "badge",
    style: {
      background: 'color-mix(in srgb, ' + (_ec[a.estado] || '#888') + ' 15%, transparent)',
      color: _ec[a.estado] || '#888'
    }
  }, /*#__PURE__*/React.createElement("span", {
    className: "dot",
    style: {
      background: _ec[a.estado] || '#888'
    }
  }), a.estado)), /*#__PURE__*/React.createElement("td", null, /*#__PURE__*/React.createElement("div", {
    style: {
      display: 'flex',
      flexWrap: 'wrap',
      gap: 3
    }
  }, _sp(a.programas).map(p => /*#__PURE__*/React.createElement("span", {
    key: p,
    className: "weight-pill",
    style: {
      fontSize: 10
    }
  }, p)))), /*#__PURE__*/React.createElement("td", {
    style: {
      fontSize: 11.5
    }
  }, a.aporte), /*#__PURE__*/React.createElement("td", {
    style: {
      fontVariantNumeric: 'tabular-nums',
      fontWeight: 600
    }
  }, _ms(a.valor)), /*#__PURE__*/React.createElement("td", {
    style: {
      fontSize: 11
    }
  }, a.responsable), /*#__PURE__*/React.createElement("td", {
    style: {
      fontSize: 11,
      color: 'var(--ink-3)'
    }
  }, ultimaInteraccion(a.id) || '—'), /*#__PURE__*/React.createElement("td", null, isAdmin && window.fmoPuedeEliminar && window.fmoPuedeEliminar() && /*#__PURE__*/React.createElement("button", {
    className: "icon-btn danger",
    onClick: e => {
      e.stopPropagation();
      removeAliado(a.id);
    },
    title: "Eliminar"
  }, /*#__PURE__*/React.createElement(Icon, {
    name: "trash",
    size: 13
  })))))))), editing && /*#__PURE__*/React.createElement(AliEditModal, {
    rec: editing,
    tip: tip,
    onSave: saveAliado,
    onClose: () => setEditing(null)
  }));
}
function AliField({
  label,
  children
}) {
  return /*#__PURE__*/React.createElement("div", {
    className: "form-row"
  }, /*#__PURE__*/React.createElement("label", null, label), children);
}
function AliEditModal({
  rec,
  tip,
  onSave,
  onClose
}) {
  const [f, setF] = React.useState({
    estado: 'Prospecto',
    tipo: '',
    sector: '',
    aporte: '',
    frecuencia: '',
    responsable: '',
    programas: '',
    valor: 0,
    clase: 'estrategico',
    ...rec
  });
  const set = (k, v) => setF(p => ({
    ...p,
    [k]: v
  }));
  const sel = (key, list) => /*#__PURE__*/React.createElement("select", {
    className: "ali-select",
    value: f[key] || '',
    onChange: e => set(key, e.target.value)
  }, /*#__PURE__*/React.createElement("option", {
    value: ""
  }, "\u2014"), (list || []).map(o => /*#__PURE__*/React.createElement("option", {
    key: o,
    value: o
  }, o)));
  return /*#__PURE__*/React.createElement("div", {
    className: "modal-back",
    onClick: onClose
  }, /*#__PURE__*/React.createElement("div", {
    className: "modal",
    style: {
      width: 620,
      maxWidth: '94vw'
    },
    onClick: e => e.stopPropagation()
  }, /*#__PURE__*/React.createElement("h3", null, rec.id ? `Editar ${rec.id}` : 'Nuevo aliado'), /*#__PURE__*/React.createElement("div", {
    className: "form-grid"
  }, /*#__PURE__*/React.createElement(AliField, {
    label: "Nombre del aliado"
  }, /*#__PURE__*/React.createElement("input", {
    value: f.nombre || '',
    onChange: e => set('nombre', e.target.value),
    autoFocus: true
  })), /*#__PURE__*/React.createElement(AliField, {
    label: "Estado del relacionamiento"
  }, sel('estado', tip['Estado del relacionamiento'])), /*#__PURE__*/React.createElement(AliField, {
    label: "Tipo de aliado"
  }, sel('tipo', tip['Tipo de aliado'])), /*#__PURE__*/React.createElement(AliField, {
    label: "Sector"
  }, sel('sector', tip['Sector'])), /*#__PURE__*/React.createElement(AliField, {
    label: "Clasificaci\xF3n"
  }, /*#__PURE__*/React.createElement("select", {
    className: "ali-select",
    value: f.clase || 'estrategico',
    onChange: e => set('clase', e.target.value)
  }, /*#__PURE__*/React.createElement("option", {
    value: "estrategico"
  }, "Estrat\xE9gico"), /*#__PURE__*/React.createElement("option", {
    value: "tecnico"
  }, "T\xE9cnico"))), /*#__PURE__*/React.createElement(AliField, {
    label: "Programa(s) de inter\xE9s"
  }, /*#__PURE__*/React.createElement("input", {
    value: f.programas || '',
    onChange: e => set('programas', e.target.value),
    placeholder: "Ingl\xE9s, Rob\xF3tica\u2026"
  })), /*#__PURE__*/React.createElement(AliField, {
    label: "Tipo de aporte"
  }, sel('aporte', tip['Tipo de aporte'])), /*#__PURE__*/React.createElement(AliField, {
    label: "Valor estimado anual (COP)"
  }, /*#__PURE__*/React.createElement("input", {
    type: "number",
    value: f.valor || 0,
    onChange: e => set('valor', +e.target.value)
  })), /*#__PURE__*/React.createElement(AliField, {
    label: "Frecuencia de contacto"
  }, sel('frecuencia', tip['Frecuencia de contacto'])), /*#__PURE__*/React.createElement(AliField, {
    label: "Responsable interno FMO"
  }, sel('responsable', tip['Responsable interno FMO'])), /*#__PURE__*/React.createElement(AliField, {
    label: "Sede (ciudad / pa\xEDs)"
  }, /*#__PURE__*/React.createElement("input", {
    value: f.sede || '',
    onChange: e => set('sede', e.target.value)
  })), /*#__PURE__*/React.createElement(AliField, {
    label: "Contacto principal"
  }, /*#__PURE__*/React.createElement("input", {
    value: f.contactoNombre || '',
    onChange: e => set('contactoNombre', e.target.value)
  })), /*#__PURE__*/React.createElement(AliField, {
    label: "Cargo del contacto"
  }, /*#__PURE__*/React.createElement("input", {
    value: f.contactoCargo || '',
    onChange: e => set('contactoCargo', e.target.value)
  })), /*#__PURE__*/React.createElement(AliField, {
    label: "Email"
  }, /*#__PURE__*/React.createElement("input", {
    value: f.email || '',
    onChange: e => set('email', e.target.value)
  })), /*#__PURE__*/React.createElement(AliField, {
    label: "Tel\xE9fono"
  }, /*#__PURE__*/React.createElement("input", {
    value: f.telefono || '',
    onChange: e => set('telefono', e.target.value)
  }))), /*#__PURE__*/React.createElement(AliField, {
    label: "Notas / observaciones"
  }, /*#__PURE__*/React.createElement("textarea", {
    rows: 2,
    value: f.notas || '',
    onChange: e => set('notas', e.target.value)
  })), /*#__PURE__*/React.createElement("div", {
    style: {
      display: 'flex',
      justifyContent: 'flex-end',
      gap: 8,
      marginTop: 14
    }
  }, /*#__PURE__*/React.createElement("button", {
    className: "btn",
    onClick: onClose
  }, "Cancelar"), /*#__PURE__*/React.createElement("button", {
    className: "btn primary",
    disabled: !f.nombre,
    onClick: () => onSave(f)
  }, "Guardar"))));
}

/* ---- Interpretaciones por dimensión (influencia, interés, capacidad) ---- */
function aliInterpretaciones(m) {
  const n = m.nombre;
  const nivel = v => v >= 8 ? 'Muy alto' : v >= 6 ? 'Alto' : v >= 4 ? 'Moderado' : 'Bajo';
  const cap = m.capacidad === undefined ? 5 : m.capacidad;
  const inf = m.poder,
    intr = m.interes;
  const out = [];
  // Influencia
  let ti;
  if (inf >= 8) ti = `La influencia de ${n} sobre la Fundación la posiciona como un actor estratégico que conviene gestionar de cerca en esta dimensión, asegurando su involucramiento en decisiones clave.`;else if (inf >= 6) ti = `${n} tiene una influencia considerable; conviene mantenerlo satisfecho y visible en los hitos relevantes de la Fundación.`;else if (inf >= 4) ti = `La influencia de ${n} es moderada: aporta pero no determina; útil como aliado de apoyo en acciones puntuales.`;else ti = `La influencia de ${n} es baja por ahora; su peso en la agenda institucional es limitado y no requiere gestión intensiva.`;
  out.push({
    dim: 'Influencia',
    nivel: nivel(inf),
    color: '#7b2cbf',
    text: ti
  });
  // Interés
  let tt;
  if (intr >= 8) tt = `${n} muestra un interés muy alto en la relación, lo que abre la puerta a profundizar la colaboración y co-crear nuevas iniciativas.`;else if (intr >= 6) tt = `El interés de ${n} es alto; hay terreno para consolidar acuerdos y ampliar el alcance de la alianza.`;else if (intr >= 4) tt = `El interés de ${n} es moderado; conviene nutrir la relación con casos de impacto para elevar su compromiso.`;else tt = `El interés actual de ${n} es bajo; activar valor con evidencia de impacto antes de invertir esfuerzo de gestión.`;
  out.push({
    dim: 'Interés',
    nivel: nivel(intr),
    color: '#2A6FDB',
    text: tt
  });
  // Capacidades de gestión
  let tc;
  if (cap >= 8) tc = `La Fundación cuenta con recursos y capacidades sólidas para agenciar esta relación, lo que permite un relacionamiento proactivo y sostenido.`;else if (cap >= 6) tc = `Existen capacidades adecuadas para gestionar la relación con ${n}; conviene formalizar responsables y rutinas de seguimiento.`;else if (cap >= 4) tc = `Las capacidades para agenciar esta alianza son moderadas; priorizar los momentos de mayor retorno para no dispersar esfuerzos.`;else tc = `Las capacidades internas para gestionar esta alianza son limitadas; asignar un responsable claro o apoyarse en aliados técnicos antes de escalar.`;
  out.push({
    dim: 'Capacidades',
    nivel: nivel(cap),
    color: '#1F8A5B',
    text: tc
  });
  return out;
}

/* ---- Matriz influencia-interés (gráfico vivo + calificación) ---- */
function AliMatriz({
  D,
  patch,
  isAdmin,
  initialSel
}) {
  const matriz = (D.matriz || []).filter(m => m.id && m.nombre);
  const [selId, setSelId] = React.useState(initialSel || (matriz[0] ? matriz[0].id : null));
  React.useEffect(() => {
    if (initialSel) setSelId(initialSel);
  }, [initialSel]);
  const sel = matriz.find(m => m.id === selId);
  function setRating(id, k, v) {
    patch('matriz', matriz.map(m => m.id === id ? {
      ...m,
      [k]: v,
      cuadrante: cuadFromVals(k === 'poder' ? v : m.poder, k === 'interes' ? v : m.interes)
    } : m));
  }
  function cuadFromVals(p, i) {
    return _cf(p, i);
  }
  return /*#__PURE__*/React.createElement("div", {
    className: "dash-row",
    style: {
      gridTemplateColumns: '1.4fr 1fr'
    }
  }, /*#__PURE__*/React.createElement("div", {
    className: "col-card"
  }, /*#__PURE__*/React.createElement("h4", null, "Matriz de influencia e inter\xE9s \xB7 gr\xE1fico vivo"), /*#__PURE__*/React.createElement(window.__aliHelpers.PIScatter, {
    matriz: matriz,
    onPick: setSelId,
    selectedId: selId,
    height: 430
  }), /*#__PURE__*/React.createElement("div", {
    className: "ali-quad-legend"
  }, Object.entries(_cc).map(([k, c]) => /*#__PURE__*/React.createElement("span", {
    key: k
  }, /*#__PURE__*/React.createElement("span", {
    className: "sw",
    style: {
      background: c
    }
  }), k)), /*#__PURE__*/React.createElement("span", {
    style: {
      marginLeft: 'auto',
      color: 'var(--ink-4)'
    }
  }, /*#__PURE__*/React.createElement("span", {
    className: "sw",
    style: {
      background: 'var(--ink-4)',
      width: 14,
      height: 14,
      borderRadius: '50%'
    }
  }), "Tama\xF1o = capacidades de gesti\xF3n"))), /*#__PURE__*/React.createElement("div", {
    className: "col-card"
  }, /*#__PURE__*/React.createElement("h4", null, "Calificaci\xF3n del aliado"), !sel ? /*#__PURE__*/React.createElement("div", {
    className: "subtle"
  }, "Selecciona un punto en la matriz.") : /*#__PURE__*/React.createElement("div", null, /*#__PURE__*/React.createElement("select", {
    className: "ali-select",
    style: {
      width: '100%',
      marginBottom: 12
    },
    value: selId,
    onChange: e => setSelId(e.target.value)
  }, matriz.map(m => /*#__PURE__*/React.createElement("option", {
    key: m.id,
    value: m.id
  }, m.nombre))), /*#__PURE__*/React.createElement("div", {
    style: {
      display: 'flex',
      gap: 8,
      marginBottom: 10
    }
  }, /*#__PURE__*/React.createElement("span", {
    className: "badge",
    style: {
      background: 'color-mix(in srgb, ' + (_cc[_cf(sel.poder, sel.interes)] || '#888') + ' 15%, transparent)',
      color: _cc[_cf(sel.poder, sel.interes)] || '#888'
    }
  }, /*#__PURE__*/React.createElement("span", {
    className: "dot"
  }), _cf(sel.poder, sel.interes)), /*#__PURE__*/React.createElement("span", {
    className: "weight-pill"
  }, "Score ", sel.poder * sel.interes)), /*#__PURE__*/React.createElement("div", {
    className: "ali-rate"
  }, /*#__PURE__*/React.createElement("label", null, "Influencia ", /*#__PURE__*/React.createElement("strong", null, sel.poder)), /*#__PURE__*/React.createElement("input", {
    type: "range",
    min: "1",
    max: "10",
    step: "1",
    value: sel.poder,
    disabled: !isAdmin,
    onChange: e => setRating(sel.id, 'poder', +e.target.value),
    style: {
      accentColor: 'var(--purple)'
    }
  })), /*#__PURE__*/React.createElement("div", {
    className: "ali-rate"
  }, /*#__PURE__*/React.createElement("label", null, "Inter\xE9s ", /*#__PURE__*/React.createElement("strong", null, sel.interes)), /*#__PURE__*/React.createElement("input", {
    type: "range",
    min: "1",
    max: "10",
    step: "1",
    value: sel.interes,
    disabled: !isAdmin,
    onChange: e => setRating(sel.id, 'interes', +e.target.value),
    style: {
      accentColor: 'var(--purple)'
    }
  })), /*#__PURE__*/React.createElement("div", {
    className: "ali-rate"
  }, /*#__PURE__*/React.createElement("label", null, "Capacidades de gesti\xF3n ", /*#__PURE__*/React.createElement("strong", null, sel.capacidad === undefined ? 5 : sel.capacidad)), /*#__PURE__*/React.createElement("input", {
    type: "range",
    min: "1",
    max: "10",
    step: "1",
    value: sel.capacidad === undefined ? 5 : sel.capacidad,
    disabled: !isAdmin,
    onChange: e => setRating(sel.id, 'capacidad', +e.target.value),
    style: {
      accentColor: 'var(--green-deep)'
    }
  }), /*#__PURE__*/React.createElement("span", {
    className: "subtle",
    style: {
      marginTop: 2
    }
  }, "Recursos y capacidades FMO para agenciar la relaci\xF3n \xB7 define el tama\xF1o de la burbuja.")), /*#__PURE__*/React.createElement("div", {
    className: "ali-estrategia"
  }, /*#__PURE__*/React.createElement("div", {
    className: "ali-estrategia-t"
  }, "Estrategia recomendada"), _ce[_cf(sel.poder, sel.interes)]), /*#__PURE__*/React.createElement("div", {
    className: "ali-interp"
  }, /*#__PURE__*/React.createElement("div", {
    className: "ali-estrategia-t",
    style: {
      marginBottom: 6
    }
  }, "An\xE1lisis por dimensi\xF3n"), aliInterpretaciones(sel).map((it, i) => /*#__PURE__*/React.createElement("div", {
    key: i,
    className: "ali-interp-row"
  }, /*#__PURE__*/React.createElement("span", {
    className: "ali-interp-dim",
    style: {
      color: it.color
    }
  }, it.dim, /*#__PURE__*/React.createElement("span", {
    className: "ali-interp-lvl"
  }, it.nivel)), /*#__PURE__*/React.createElement("span", {
    className: "ali-interp-txt"
  }, it.text)))), sel.notas && /*#__PURE__*/React.createElement("div", {
    className: "subtle",
    style: {
      marginTop: 10
    }
  }, /*#__PURE__*/React.createElement("strong", null, "Notas:"), " ", sel.notas), !isAdmin && /*#__PURE__*/React.createElement("div", {
    className: "subtle",
    style: {
      marginTop: 8
    }
  }, "Solo Direcci\xF3n puede recalificar."))));
}

/* ---- Seguimiento (interacciones + compromisos) ---- */
function AliSeguimiento({
  D,
  patch,
  isAdmin
}) {
  const seg = D.seguimiento || [];
  const com = D.compromisos || [];
  const base = D.aliados || [];
  const [sub, setSub] = React.useState('bitacora');
  const [editInt, setEditInt] = React.useState(null);
  const [editCom, setEditCom] = React.useState(null);

  // Fecha real (antes fija en 06-jul-2026, de la demostración del diseño).
  const today = window.TODAY;
  const hoyISO = today.getFullYear() + '-' + String(today.getMonth() + 1).padStart(2, '0') + '-' + String(today.getDate()).padStart(2, '0');
  function diasRestantes(f) {
    if (!f) return null;
    return Math.round((new Date(f + 'T12:00:00') - today) / 86400000);
  }
  const pend = com.filter(c => /pendiente|proceso/i.test(c.estado)).length;
  const vencidos = com.filter(c => {
    const d = diasRestantes(c.fechaLimite);
    return d !== null && d < 0 && !/cumplido|cancelado/i.test(c.estado);
  }).length;
  function saveInt(rec) {
    const ali = base.find(a => a.id === rec.aliadoId);
    rec.aliado = ali ? ali.nombre : rec.aliado || '';
    if (rec.id) patch('seguimiento', seg.map(s => s.id === rec.id ? rec : s));else patch('seguimiento', [{
      ...rec,
      id: 'INT-' + String(seg.length + 1).padStart(4, '0')
    }, ...seg]);
    setEditInt(null);
  }
  function saveCom(rec) {
    const ali = base.find(a => a.id === rec.aliadoId);
    rec.aliado = ali ? ali.nombre : rec.aliado || '';
    if (rec.id) patch('compromisos', com.map(c => c.id === rec.id ? rec : c));else patch('compromisos', [{
      ...rec,
      id: 'COM-' + String(com.length + 1).padStart(4, '0')
    }, ...com]);
    setEditCom(null);
  }
  function delInt(id) {
    if (confirm('¿Eliminar interacción?')) patch('seguimiento', seg.filter(s => s.id !== id));
  }
  function delCom(id) {
    if (confirm('¿Eliminar compromiso?')) patch('compromisos', com.filter(c => c.id !== id));
  }
  return /*#__PURE__*/React.createElement("div", null, /*#__PURE__*/React.createElement("div", {
    className: "kpi-row",
    style: {
      gridTemplateColumns: 'repeat(auto-fit, minmax(120px, 1fr))',
      marginBottom: 14
    }
  }, /*#__PURE__*/React.createElement("div", {
    className: "kpi"
  }, /*#__PURE__*/React.createElement("div", {
    className: "kpi-accent",
    style: {
      background: 'var(--purple)'
    }
  }), /*#__PURE__*/React.createElement("div", {
    className: "kpi-label"
  }, "Interacciones"), /*#__PURE__*/React.createElement("div", {
    className: "kpi-value"
  }, seg.length), /*#__PURE__*/React.createElement("div", {
    className: "kpi-foot"
  }, "registradas en bit\xE1cora")), /*#__PURE__*/React.createElement("div", {
    className: "kpi"
  }, /*#__PURE__*/React.createElement("div", {
    className: "kpi-accent",
    style: {
      background: 'var(--green-deep)'
    }
  }), /*#__PURE__*/React.createElement("div", {
    className: "kpi-label"
  }, "Compromisos"), /*#__PURE__*/React.createElement("div", {
    className: "kpi-value"
  }, com.length), /*#__PURE__*/React.createElement("div", {
    className: "kpi-foot"
  }, pend, " en curso")), /*#__PURE__*/React.createElement("div", {
    className: "kpi warn"
  }, /*#__PURE__*/React.createElement("div", {
    className: "kpi-accent"
  }), /*#__PURE__*/React.createElement("div", {
    className: "kpi-label"
  }, "Vencidos"), /*#__PURE__*/React.createElement("div", {
    className: "kpi-value"
  }, vencidos), /*#__PURE__*/React.createElement("div", {
    className: "kpi-foot"
  }, "requieren gesti\xF3n")), /*#__PURE__*/React.createElement("div", {
    className: "kpi"
  }, /*#__PURE__*/React.createElement("div", {
    className: "kpi-accent",
    style: {
      background: '#0A3C63'
    }
  }), /*#__PURE__*/React.createElement("div", {
    className: "kpi-label"
  }, "Aliados con actividad"), /*#__PURE__*/React.createElement("div", {
    className: "kpi-value"
  }, new Set(seg.map(s => s.aliadoId)).size), /*#__PURE__*/React.createElement("div", {
    className: "kpi-foot"
  }, "en seguimiento"))), /*#__PURE__*/React.createElement("div", {
    className: "filter-row",
    style: {
      marginBottom: 14
    }
  }, /*#__PURE__*/React.createElement("div", {
    className: "tabs",
    style: {
      border: 'none',
      margin: 0
    }
  }, /*#__PURE__*/React.createElement("button", {
    className: `tab ${sub === 'bitacora' ? 'active' : ''}`,
    onClick: () => setSub('bitacora')
  }, "Bit\xE1cora de interacciones \xB7 ", seg.length), /*#__PURE__*/React.createElement("button", {
    className: `tab ${sub === 'compromisos' ? 'active' : ''}`,
    onClick: () => setSub('compromisos')
  }, "Compromisos \xB7 ", com.length)), /*#__PURE__*/React.createElement("div", {
    className: "spacer"
  }), isAdmin && sub === 'bitacora' && /*#__PURE__*/React.createElement("button", {
    className: "btn accent",
    onClick: () => setEditInt({
      fecha: hoyISO
    })
  }, /*#__PURE__*/React.createElement(Icon, {
    name: "plus",
    size: 12
  }), " Registrar interacci\xF3n"), isAdmin && sub === 'compromisos' && /*#__PURE__*/React.createElement("button", {
    className: "btn accent",
    onClick: () => setEditCom({
      estado: 'Pendiente'
    })
  }, /*#__PURE__*/React.createElement(Icon, {
    name: "plus",
    size: 12
  }), " Nuevo compromiso")), sub === 'bitacora' && /*#__PURE__*/React.createElement("div", {
    style: {
      display: 'flex',
      flexDirection: 'column',
      gap: 10
    }
  }, seg.slice().sort((a, b) => (b.fecha || '').localeCompare(a.fecha || '')).map(s => /*#__PURE__*/React.createElement("div", {
    key: s.id,
    className: "ali-int-card",
    onClick: () => isAdmin && setEditInt(s),
    style: {
      cursor: isAdmin ? 'pointer' : 'default'
    }
  }, /*#__PURE__*/React.createElement("div", {
    className: "ali-int-date"
  }, /*#__PURE__*/React.createElement("div", {
    className: "d"
  }, (s.fecha || '').slice(8, 10) || '—'), /*#__PURE__*/React.createElement("div", {
    className: "m"
  }, mesCorto(s.fecha))), /*#__PURE__*/React.createElement("div", {
    style: {
      flex: 1,
      minWidth: 0
    }
  }, /*#__PURE__*/React.createElement("div", {
    style: {
      display: 'flex',
      alignItems: 'center',
      gap: 8,
      flexWrap: 'wrap'
    }
  }, /*#__PURE__*/React.createElement("strong", {
    style: {
      fontSize: 13
    }
  }, s.aliado), /*#__PURE__*/React.createElement("span", {
    className: "badge idle"
  }, /*#__PURE__*/React.createElement("span", {
    className: "dot"
  }), s.tipo), /*#__PURE__*/React.createElement("span", {
    className: "subtle"
  }, s.responsable)), /*#__PURE__*/React.createElement("div", {
    style: {
      fontSize: 12.5,
      fontWeight: 600,
      margin: '3px 0'
    }
  }, s.tema), /*#__PURE__*/React.createElement("div", {
    style: {
      fontSize: 12,
      color: 'var(--ink-2)',
      lineHeight: 1.5
    }
  }, s.resumen), s.acuerdos && /*#__PURE__*/React.createElement("div", {
    className: "ali-int-sub"
  }, /*#__PURE__*/React.createElement(Icon, {
    name: "check",
    size: 11
  }), " ", /*#__PURE__*/React.createElement("span", null, /*#__PURE__*/React.createElement("strong", null, "Acuerdos:"), " ", s.acuerdos)), s.proximos && /*#__PURE__*/React.createElement("div", {
    className: "ali-int-sub"
  }, /*#__PURE__*/React.createElement(Icon, {
    name: "flag",
    size: 11
  }), " ", /*#__PURE__*/React.createElement("span", null, /*#__PURE__*/React.createElement("strong", null, "Pr\xF3ximos pasos:"), " ", s.proximos))), isAdmin && window.fmoPuedeEliminar && window.fmoPuedeEliminar() && /*#__PURE__*/React.createElement("button", {
    className: "icon-btn danger",
    onClick: e => {
      e.stopPropagation();
      delInt(s.id);
    },
    title: "Eliminar"
  }, /*#__PURE__*/React.createElement(Icon, {
    name: "trash",
    size: 13
  })))), seg.length === 0 && /*#__PURE__*/React.createElement("div", {
    className: "empty"
  }, "Sin interacciones registradas.")), sub === 'compromisos' && /*#__PURE__*/React.createElement("div", {
    className: "section",
    style: {
      overflowX: 'auto'
    }
  }, /*#__PURE__*/React.createElement("table", {
    className: "act-table"
  }, /*#__PURE__*/React.createElement("thead", null, /*#__PURE__*/React.createElement("tr", null, /*#__PURE__*/React.createElement("th", {
    style: {
      width: 80
    }
  }, "ID"), /*#__PURE__*/React.createElement("th", null, "Compromiso"), /*#__PURE__*/React.createElement("th", null, "Aliado"), /*#__PURE__*/React.createElement("th", null, "Responsable"), /*#__PURE__*/React.createElement("th", {
    style: {
      width: 110
    }
  }, "Fecha l\xEDmite"), /*#__PURE__*/React.createElement("th", {
    style: {
      width: 96
    }
  }, "D\xEDas"), /*#__PURE__*/React.createElement("th", {
    style: {
      width: 120
    }
  }, "Estado"), /*#__PURE__*/React.createElement("th", {
    style: {
      width: 40
    }
  }))), /*#__PURE__*/React.createElement("tbody", null, com.slice().sort((a, b) => (a.fechaLimite || '').localeCompare(b.fechaLimite || '')).map(c => {
    const d = diasRestantes(c.fechaLimite);
    const done = /cumplido|cancelado/i.test(c.estado);
    return /*#__PURE__*/React.createElement("tr", {
      key: c.id,
      style: {
        cursor: isAdmin ? 'pointer' : 'default'
      },
      onClick: () => isAdmin && setEditCom(c)
    }, /*#__PURE__*/React.createElement("td", {
      style: {
        fontVariantNumeric: 'tabular-nums',
        color: 'var(--ink-4)'
      }
    }, c.id), /*#__PURE__*/React.createElement("td", {
      className: "act-name"
    }, c.descripcion, /*#__PURE__*/React.createElement("div", {
      className: "subtle",
      style: {
        fontWeight: 400
      }
    }, c.origen)), /*#__PURE__*/React.createElement("td", {
      style: {
        fontSize: 11.5
      }
    }, c.aliado), /*#__PURE__*/React.createElement("td", {
      style: {
        fontSize: 11
      }
    }, c.responsable), /*#__PURE__*/React.createElement("td", {
      style: {
        fontSize: 11.5,
        color: 'var(--ink-3)'
      }
    }, c.fechaLimite || '—'), /*#__PURE__*/React.createElement("td", null, d === null || done ? /*#__PURE__*/React.createElement("span", {
      className: "subtle"
    }, "\u2014") : /*#__PURE__*/React.createElement("span", {
      className: "weight-pill",
      style: {
        background: d < 0 ? '#FCE3E3' : d < 7 ? '#FDEDD3' : 'var(--surface-2)',
        color: d < 0 ? '#E04A4A' : d < 7 ? '#A66100' : 'var(--ink-3)'
      }
    }, d < 0 ? `${Math.abs(d)}d vencido` : `${d}d`)), /*#__PURE__*/React.createElement("td", null, /*#__PURE__*/React.createElement("span", {
      className: "badge",
      style: {
        background: 'color-mix(in srgb, ' + (_pc[c.estado] || '#888') + ' 15%, transparent)',
        color: _pc[c.estado] || '#888'
      }
    }, /*#__PURE__*/React.createElement("span", {
      className: "dot",
      style: {
        background: _pc[c.estado] || '#888'
      }
    }), c.estado)), /*#__PURE__*/React.createElement("td", null, isAdmin && window.fmoPuedeEliminar && window.fmoPuedeEliminar() && /*#__PURE__*/React.createElement("button", {
      className: "icon-btn danger",
      onClick: e => {
        e.stopPropagation();
        delCom(c.id);
      },
      title: "Eliminar"
    }, /*#__PURE__*/React.createElement(Icon, {
      name: "trash",
      size: 13
    }))));
  })))), editInt && /*#__PURE__*/React.createElement(AliIntModal, {
    rec: editInt,
    base: base,
    tip: D.tipologias || {},
    onSave: saveInt,
    onClose: () => setEditInt(null)
  }), editCom && /*#__PURE__*/React.createElement(AliComModal, {
    rec: editCom,
    base: base,
    tip: D.tipologias || {},
    onSave: saveCom,
    onClose: () => setEditCom(null)
  }));
}
function mesCorto(iso) {
  if (!iso) return '';
  const M = ['ene', 'feb', 'mar', 'abr', 'may', 'jun', 'jul', 'ago', 'sep', 'oct', 'nov', 'dic'];
  return M[+iso.slice(5, 7) - 1] || '';
}
function AliIntModal({
  rec,
  base,
  tip,
  onSave,
  onClose
}) {
  const [f, setF] = React.useState({
    tipo: '',
    responsable: '',
    ...rec
  });
  const set = (k, v) => setF(p => ({
    ...p,
    [k]: v
  }));
  return /*#__PURE__*/React.createElement("div", {
    className: "modal-back",
    onClick: onClose
  }, /*#__PURE__*/React.createElement("div", {
    className: "modal",
    style: {
      width: 560,
      maxWidth: '94vw'
    },
    onClick: e => e.stopPropagation()
  }, /*#__PURE__*/React.createElement("h3", null, rec.id ? 'Editar interacción' : 'Registrar interacción'), /*#__PURE__*/React.createElement("div", {
    className: "form-grid"
  }, /*#__PURE__*/React.createElement(AliField, {
    label: "Fecha"
  }, /*#__PURE__*/React.createElement("input", {
    type: "date",
    value: f.fecha || '',
    onChange: e => set('fecha', e.target.value)
  })), /*#__PURE__*/React.createElement(AliField, {
    label: "Aliado"
  }, /*#__PURE__*/React.createElement("select", {
    className: "ali-select",
    value: f.aliadoId || '',
    onChange: e => set('aliadoId', e.target.value)
  }, /*#__PURE__*/React.createElement("option", {
    value: ""
  }, "\u2014"), base.map(a => /*#__PURE__*/React.createElement("option", {
    key: a.id,
    value: a.id
  }, a.nombre)))), /*#__PURE__*/React.createElement(AliField, {
    label: "Tipo de interacci\xF3n"
  }, /*#__PURE__*/React.createElement("select", {
    className: "ali-select",
    value: f.tipo || '',
    onChange: e => set('tipo', e.target.value)
  }, /*#__PURE__*/React.createElement("option", {
    value: ""
  }, "\u2014"), (tip['Tipo de interacción'] || []).map(o => /*#__PURE__*/React.createElement("option", {
    key: o,
    value: o
  }, o)))), /*#__PURE__*/React.createElement(AliField, {
    label: "Responsable interno"
  }, /*#__PURE__*/React.createElement("select", {
    className: "ali-select",
    value: f.responsable || '',
    onChange: e => set('responsable', e.target.value)
  }, /*#__PURE__*/React.createElement("option", {
    value: ""
  }, "\u2014"), (tip['Responsable interno FMO'] || []).map(o => /*#__PURE__*/React.createElement("option", {
    key: o,
    value: o
  }, o))))), /*#__PURE__*/React.createElement(AliField, {
    label: "Tema / asunto"
  }, /*#__PURE__*/React.createElement("input", {
    value: f.tema || '',
    onChange: e => set('tema', e.target.value)
  })), /*#__PURE__*/React.createElement(AliField, {
    label: "Resumen"
  }, /*#__PURE__*/React.createElement("textarea", {
    rows: 2,
    value: f.resumen || '',
    onChange: e => set('resumen', e.target.value)
  })), /*#__PURE__*/React.createElement(AliField, {
    label: "Acuerdos / compromisos generados"
  }, /*#__PURE__*/React.createElement("textarea", {
    rows: 2,
    value: f.acuerdos || '',
    onChange: e => set('acuerdos', e.target.value)
  })), /*#__PURE__*/React.createElement(AliField, {
    label: "Pr\xF3ximos pasos"
  }, /*#__PURE__*/React.createElement("input", {
    value: f.proximos || '',
    onChange: e => set('proximos', e.target.value)
  })), /*#__PURE__*/React.createElement("div", {
    style: {
      display: 'flex',
      justifyContent: 'flex-end',
      gap: 8,
      marginTop: 14
    }
  }, /*#__PURE__*/React.createElement("button", {
    className: "btn",
    onClick: onClose
  }, "Cancelar"), /*#__PURE__*/React.createElement("button", {
    className: "btn primary",
    disabled: !f.aliadoId || !f.tema,
    onClick: () => onSave(f)
  }, "Guardar"))));
}
function AliComModal({
  rec,
  base,
  tip,
  onSave,
  onClose
}) {
  const [f, setF] = React.useState({
    estado: 'Pendiente',
    ...rec
  });
  const set = (k, v) => setF(p => ({
    ...p,
    [k]: v
  }));
  return /*#__PURE__*/React.createElement("div", {
    className: "modal-back",
    onClick: onClose
  }, /*#__PURE__*/React.createElement("div", {
    className: "modal",
    style: {
      width: 560,
      maxWidth: '94vw'
    },
    onClick: e => e.stopPropagation()
  }, /*#__PURE__*/React.createElement("h3", null, rec.id ? 'Editar compromiso' : 'Nuevo compromiso'), /*#__PURE__*/React.createElement(AliField, {
    label: "Descripci\xF3n del compromiso"
  }, /*#__PURE__*/React.createElement("input", {
    value: f.descripcion || '',
    onChange: e => set('descripcion', e.target.value),
    autoFocus: true
  })), /*#__PURE__*/React.createElement("div", {
    className: "form-grid"
  }, /*#__PURE__*/React.createElement(AliField, {
    label: "Aliado"
  }, /*#__PURE__*/React.createElement("select", {
    className: "ali-select",
    value: f.aliadoId || '',
    onChange: e => set('aliadoId', e.target.value)
  }, /*#__PURE__*/React.createElement("option", {
    value: ""
  }, "\u2014"), base.map(a => /*#__PURE__*/React.createElement("option", {
    key: a.id,
    value: a.id
  }, a.nombre)))), /*#__PURE__*/React.createElement(AliField, {
    label: "Origen / responsable del compromiso"
  }, /*#__PURE__*/React.createElement("input", {
    value: f.origen || '',
    onChange: e => set('origen', e.target.value),
    placeholder: "FMO / Aliado"
  })), /*#__PURE__*/React.createElement(AliField, {
    label: "Responsable interno"
  }, /*#__PURE__*/React.createElement("select", {
    className: "ali-select",
    value: f.responsable || '',
    onChange: e => set('responsable', e.target.value)
  }, /*#__PURE__*/React.createElement("option", {
    value: ""
  }, "\u2014"), (tip['Responsable interno FMO'] || []).map(o => /*#__PURE__*/React.createElement("option", {
    key: o,
    value: o
  }, o)))), /*#__PURE__*/React.createElement(AliField, {
    label: "Fecha l\xEDmite"
  }, /*#__PURE__*/React.createElement("input", {
    type: "date",
    value: f.fechaLimite || '',
    onChange: e => set('fechaLimite', e.target.value)
  })), /*#__PURE__*/React.createElement(AliField, {
    label: "Estado"
  }, /*#__PURE__*/React.createElement("select", {
    className: "ali-select",
    value: f.estado || '',
    onChange: e => set('estado', e.target.value)
  }, (tip['Estado del compromiso'] || ['Pendiente', 'En proceso', 'Cumplido', 'Vencido', 'Cancelado']).map(o => /*#__PURE__*/React.createElement("option", {
    key: o,
    value: o
  }, o))))), /*#__PURE__*/React.createElement(AliField, {
    label: "Notas"
  }, /*#__PURE__*/React.createElement("textarea", {
    rows: 2,
    value: f.notas || '',
    onChange: e => set('notas', e.target.value)
  })), /*#__PURE__*/React.createElement("div", {
    style: {
      display: 'flex',
      justifyContent: 'flex-end',
      gap: 8,
      marginTop: 14
    }
  }, /*#__PURE__*/React.createElement("button", {
    className: "btn",
    onClick: onClose
  }, "Cancelar"), /*#__PURE__*/React.createElement("button", {
    className: "btn primary",
    disabled: !f.descripcion || !f.aliadoId,
    onClick: () => onSave(f)
  }, "Guardar"))));
}
Object.assign(window, {
  AliVinculados,
  AliBaseDatos,
  AliMatriz,
  AliSeguimiento
});