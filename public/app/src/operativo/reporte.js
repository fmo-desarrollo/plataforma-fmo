// Reporte semanal — dos sub-reportes: asignaciones (grilla horaria) y asistencias.
function Reporte({
  data,
  setData,
  role,
  identity
}) {
  const [tab, setTab] = React.useState('asignaciones');
  // 'direccion' (Dirección Ejecutiva) ve el reporte de TODO el equipo, igual que
  // Operaciones, pero sin acciones de envío ni edición.
  const vistaEquipo = role === 'admin' || role === 'direccion' || role === 'coord';
  const profName = !vistaEquipo ? identity : null;
  return /*#__PURE__*/React.createElement(React.Fragment, null, /*#__PURE__*/React.createElement("div", {
    className: "page-header"
  }, /*#__PURE__*/React.createElement("div", null, /*#__PURE__*/React.createElement("h1", {
    className: "page-title"
  }, vistaEquipo ? 'Reporte semanal' : 'Mi reporte semanal'), /*#__PURE__*/React.createElement("p", {
    className: "page-subtitle"
  }, "Asignaciones realizadas y asistencia de estudiantes por formaci\xF3n"))), /*#__PURE__*/React.createElement("div", {
    className: "mo-tabs"
  }, /*#__PURE__*/React.createElement("button", {
    className: `mo-tab ${tab === 'asignaciones' ? 'active' : ''}`,
    onClick: () => setTab('asignaciones')
  }, "Reporte semanal de asignaciones"), /*#__PURE__*/React.createElement("button", {
    className: `mo-tab ${tab === 'asistencias' ? 'active' : ''}`,
    onClick: () => setTab('asistencias')
  }, "Reporte de asistencias")), tab === 'asignaciones' ? /*#__PURE__*/React.createElement(ReporteAsignaciones, {
    data: data,
    setData: setData,
    role: role,
    identity: identity
  }) : /*#__PURE__*/React.createElement(ReporteAsistencias, {
    data: data,
    setData: setData,
    role: role,
    identity: identity
  }));
}

// Reporte semanal de asignaciones — grilla tipo horario (Lun-Sáb).
function ReporteAsignaciones({
  data,
  setData,
  role,
  identity
}) {
  const {
    HOUR_CATS,
    PROGRAM_META
  } = window;
  const docentes = data.profesionales;
  const [prof, setProf] = React.useState(() => identity || docentes[0]?.nombre || '');
  const [base, setBase] = React.useState(() => window.mondayOf(new Date()));
  const [editing, setEditing] = React.useState(null);
  // Dirección y Coordinación solo consultan: el servidor no les acepta cambios en reportes.
  const soloVer = role === 'direccion' || role === 'coord';
  const days = ['Lunes', 'Martes', 'Miércoles', 'Jueves', 'Viernes', 'Sábado'];
  const daysShort = ['Lun', 'Mar', 'Mié', 'Jue', 'Vie', 'Sáb'];
  // Filas de 6:00 a 19:00, con línea a la media hora.
  const HOURS = [];
  for (let h = 6; h <= 18; h++) HOURS.push(h);
  const wk = window.weekKey(base);
  const fmtHour = h => {
    const h0 = Math.floor(h),
      mi = Math.round((h - h0) * 60);
    const ap = h0 >= 12 ? 'pm' : 'am';
    const hh = h0 > 12 ? h0 - 12 : h0;
    return mi ? `${hh}:${String(mi).padStart(2, '0')}${ap}` : `${hh}${ap}`;
  };
  const reportes = data.reportes || {};
  const slots = reportes[prof] && reportes[prof][wk] || [];
  function commit(next) {
    setData(d => {
      const r = {
        ...(d.reportes || {})
      };
      r[prof] = {
        ...(r[prof] || {}),
        [wk]: next
      };
      return {
        ...d,
        reportes: r
      };
    });
  }
  function saveSlot(s) {
    commit([...slots.filter(x => x.id !== s.id), s]);
    setEditing(null);
  }
  function deleteSlot(id) {
    commit(slots.filter(x => x.id !== id));
    setEditing(null);
  }

  // Totals
  const reportedH = slots.reduce((s, x) => s + (x.end - x.start), 0);
  const gridCells = HOURS.length * 6;
  const filledCells = slots.reduce((s, x) => s + (x.end - x.start), 0);
  const dispH = gridCells - filledCells;
  const catTotals = {};
  HOUR_CATS.forEach(c => catTotals[c.id] = 0);
  slots.forEach(s => {
    catTotals[s.cat] = (catTotals[s.cat] || 0) + (s.end - s.start);
  });
  return /*#__PURE__*/React.createElement(React.Fragment, null, /*#__PURE__*/React.createElement("div", {
    className: "filter-bar"
  }, role === 'admin' || role === 'direccion' || role === 'coord' ? /*#__PURE__*/React.createElement("select", {
    className: "select",
    style: {
      maxWidth: 240
    },
    value: prof,
    onChange: e => setProf(e.target.value)
  }, docentes.map(p => /*#__PURE__*/React.createElement("option", {
    key: p.nombre,
    value: p.nombre
  }, p.nombre))) : /*#__PURE__*/React.createElement("div", {
    className: "rep-whoami"
  }, /*#__PURE__*/React.createElement(MOAvatar, {
    name: prof,
    size: 24
  }), " ", /*#__PURE__*/React.createElement("strong", null, prof)), /*#__PURE__*/React.createElement("div", {
    className: "wsch-nav",
    style: {
      flex: 1
    }
  }, /*#__PURE__*/React.createElement("button", {
    className: "btn sm",
    onClick: () => {
      const b = new Date(base);
      b.setDate(b.getDate() - 7);
      setBase(b);
    }
  }, "\u2039 Semana anterior"), /*#__PURE__*/React.createElement("div", {
    className: "wsch-range"
  }, window.fmtWeekRange(base)), /*#__PURE__*/React.createElement("button", {
    className: "btn sm",
    onClick: () => {
      const b = new Date(base);
      b.setDate(b.getDate() + 7);
      setBase(b);
    }
  }, "Semana siguiente \u203A"), /*#__PURE__*/React.createElement("button", {
    className: "btn sm ghost",
    onClick: () => setBase(window.mondayOf(new Date()))
  }, "Esta semana")), !soloVer && /*#__PURE__*/React.createElement("span", {
    className: "muted small",
    title: "Cada franja queda guardada al darle Guardar en la ventana; no hace falta enviar nada m\xE1s"
  }, "Se guarda autom\xE1ticamente")), /*#__PURE__*/React.createElement("div", {
    className: "grid g-side"
  }, /*#__PURE__*/React.createElement("div", null, /*#__PURE__*/React.createElement("div", {
    className: "wsch-grid",
    style: {
      gridTemplateColumns: `52px repeat(6, 1fr)`
    }
  }, /*#__PURE__*/React.createElement("div", {
    className: "wsch-corner"
  }), days.map((d, i) => /*#__PURE__*/React.createElement("div", {
    key: d,
    className: "wsch-dayhead"
  }, /*#__PURE__*/React.createElement("span", {
    className: "d-long"
  }, d), /*#__PURE__*/React.createElement("span", {
    className: "d-short"
  }, daysShort[i]))), HOURS.map(h => /*#__PURE__*/React.createElement(React.Fragment, {
    key: h
  }, /*#__PURE__*/React.createElement("div", {
    className: "wsch-hour"
  }, fmtHour(h)), days.map((d, di) => {
    // Bloques que empiezan a la media hora (p. ej. 6:30) se dibujan desde su fila.
    const slot = slots.find(s => s.day === di && s.start < h + 1 && s.end > h);
    const isStart = slot && Math.floor(slot.start) === h;
    if (slot && !isStart) return /*#__PURE__*/React.createElement("div", {
      key: d,
      className: "wsch-cell occupied"
    });
    if (slot && isStart) {
      const span = slot.end - slot.start;
      const topFrac = slot.start - h;
      const crossings = Math.max(0, Math.floor(slot.end - 1e-6) - Math.floor(slot.start));
      const cat = HOUR_CATS.find(c => c.id === slot.cat);
      const col = cat ? cat.color : '#7b2cbf';
      return /*#__PURE__*/React.createElement("div", {
        key: d,
        className: "wsch-cell",
        style: {
          position: 'relative'
        }
      }, /*#__PURE__*/React.createElement("div", {
        className: "wsch-block",
        style: {
          top: `calc(${topFrac} * 100% + 1px)`,
          bottom: 'auto',
          height: `calc(${span} * 100% + ${crossings}px - 2px)`,
          background: `color-mix(in srgb, ${col} 18%, transparent)`,
          borderLeft: `3px solid ${col}`
        },
        onClick: e => {
          e.stopPropagation();
          if (!soloVer) setEditing(slot);
        }
      }, /*#__PURE__*/React.createElement("div", {
        className: "wsch-block-prog",
        style: {
          color: col
        }
      }, cat ? cat.label : 'Actividad'), slot.label && /*#__PURE__*/React.createElement("div", {
        className: "wsch-block-lbl"
      }, slot.label), slot.municipio && /*#__PURE__*/React.createElement("div", {
        className: "wsch-block-muni"
      }, slot.municipio), /*#__PURE__*/React.createElement("div", {
        className: "wsch-block-time"
      }, fmtHour(slot.start), "\u2013", fmtHour(slot.end), slot.asistentes ? ` · ${slot.asistentes}` : '')));
    }
    return /*#__PURE__*/React.createElement("div", {
      key: d,
      className: "wsch-cell wsch-free disp",
      title: soloVer ? 'Disponible' : 'Disponible — clic para reportar',
      onClick: e => {
        if (soloVer) return;
        const m = e.nativeEvent.offsetY > e.currentTarget.clientHeight / 2 ? 0.5 : 0;
        setEditing({
          id: 'new-' + Date.now(),
          day: di,
          start: h + m,
          end: Math.min(h + m + 1, 19),
          cat: 'formacion',
          label: '',
          municipio: '',
          asistentes: 0
        });
      }
    });
  })))), /*#__PURE__*/React.createElement("div", {
    className: "rep-hint"
  }, /*#__PURE__*/React.createElement("span", {
    className: "rep-hint-sw"
  }), " Las franjas en blanco se reportan como ", /*#__PURE__*/React.createElement("strong", null, "Disponibles"))), /*#__PURE__*/React.createElement("div", null, /*#__PURE__*/React.createElement("div", {
    className: "card",
    style: {
      marginBottom: 12
    }
  }, /*#__PURE__*/React.createElement("div", {
    className: "card-title"
  }, "Resumen de la semana"), /*#__PURE__*/React.createElement("div", {
    style: {
      display: 'flex',
      gap: 14,
      marginBottom: 12
    }
  }, /*#__PURE__*/React.createElement("div", null, /*#__PURE__*/React.createElement("div", {
    style: {
      fontSize: 28,
      fontWeight: 700
    }
  }, reportedH), /*#__PURE__*/React.createElement("div", {
    className: "muted small"
  }, "horas reportadas")), /*#__PURE__*/React.createElement("div", {
    style: {
      borderLeft: '1px solid var(--border)',
      paddingLeft: 14
    }
  }, /*#__PURE__*/React.createElement("div", {
    style: {
      fontSize: 28,
      fontWeight: 700,
      color: 'var(--fg-subtle)'
    }
  }, dispH), /*#__PURE__*/React.createElement("div", {
    className: "muted small"
  }, "franjas disponibles"))), /*#__PURE__*/React.createElement("div", {
    className: "hbar"
  }, HOUR_CATS.map(c => (catTotals[c.id] || 0) > 0 ? /*#__PURE__*/React.createElement("div", {
    key: c.id,
    className: "hbar-row",
    style: {
      gridTemplateColumns: '130px 1fr 34px'
    }
  }, /*#__PURE__*/React.createElement("div", {
    className: "hbar-label small",
    style: {
      fontSize: 11
    }
  }, c.label), /*#__PURE__*/React.createElement("div", {
    className: "hbar-track"
  }, /*#__PURE__*/React.createElement("div", {
    className: "hbar-fill",
    style: {
      width: `${catTotals[c.id] / Math.max(reportedH, 1) * 100}%`,
      background: c.color
    }
  })), /*#__PURE__*/React.createElement("div", {
    className: "hbar-val"
  }, catTotals[c.id], "h")) : null), reportedH === 0 && /*#__PURE__*/React.createElement("div", {
    className: "muted small"
  }, "A\xFAn no has reportado franjas esta semana."))), /*#__PURE__*/React.createElement("div", {
    className: "card"
  }, /*#__PURE__*/React.createElement("div", {
    className: "card-title"
  }, "Tipos de actividad"), /*#__PURE__*/React.createElement("div", {
    className: "tl-legend",
    style: {
      gridTemplateColumns: '1fr 1fr'
    }
  }, HOUR_CATS.map(c => /*#__PURE__*/React.createElement("div", {
    key: c.id,
    className: "tl-legend-item"
  }, /*#__PURE__*/React.createElement("span", {
    className: "sw",
    style: {
      background: c.color
    }
  }), c.label)))))), editing && /*#__PURE__*/React.createElement(ReportSlotModal, {
    slot: editing,
    days: days,
    cats: HOUR_CATS,
    munis: Object.keys(window.MUNI_COORDS),
    onSave: saveSlot,
    onDelete: editing.id && !String(editing.id).startsWith('new-') && window.fmoPuedeEliminar && window.fmoPuedeEliminar() ? () => deleteSlot(editing.id) : null,
    onClose: () => setEditing(null)
  }));
}
function ReportSlotModal({
  slot,
  days,
  cats,
  munis,
  onSave,
  onDelete,
  onClose
}) {
  const [f, setF] = React.useState({
    ...slot
  });
  const [soporte, setSoporte] = React.useState(slot.soporte || false);
  const set = (k, v) => setF(p => ({
    ...p,
    [k]: v
  }));
  // Opciones cada 30 minutos, de 6:00 a 19:00.
  const HOURS = [];
  for (let h = 6; h <= 19; h += 0.5) HOURS.push(h);
  const fmtHour = h => {
    const h0 = Math.floor(h),
      mi = Math.round((h - h0) * 60);
    const ap = h0 >= 12 ? 'pm' : 'am';
    const hh = h0 > 12 ? h0 - 12 : h0;
    return `${hh}:${String(mi).padStart(2, '0')} ${ap}`;
  };
  const isForm = f.cat === 'formacion';
  return /*#__PURE__*/React.createElement(Modal, {
    open: true,
    onClose: onClose,
    title: String(slot.id).startsWith('new-') ? 'Reportar franja' : 'Editar reporte'
  }, /*#__PURE__*/React.createElement("div", {
    className: "field",
    style: {
      marginBottom: 10
    }
  }, /*#__PURE__*/React.createElement("label", null, "D\xEDa"), /*#__PURE__*/React.createElement("select", {
    className: "select",
    value: f.day,
    onChange: e => set('day', +e.target.value)
  }, days.map((d, i) => /*#__PURE__*/React.createElement("option", {
    key: d,
    value: i
  }, d)))), /*#__PURE__*/React.createElement("div", {
    className: "grid g-2",
    style: {
      marginBottom: 10
    }
  }, /*#__PURE__*/React.createElement("div", {
    className: "field"
  }, /*#__PURE__*/React.createElement("label", null, "Desde"), /*#__PURE__*/React.createElement("select", {
    className: "select",
    value: f.start,
    onChange: e => {
      const v = +e.target.value;
      set('start', v);
      if (f.end <= v) set('end', Math.min(v + 1, 19));
    }
  }, HOURS.map(h => /*#__PURE__*/React.createElement("option", {
    key: h,
    value: h
  }, fmtHour(h))))), /*#__PURE__*/React.createElement("div", {
    className: "field"
  }, /*#__PURE__*/React.createElement("label", null, "Hasta"), /*#__PURE__*/React.createElement("select", {
    className: "select",
    value: f.end,
    onChange: e => set('end', +e.target.value)
  }, HOURS.filter(h => h > f.start).map(h => /*#__PURE__*/React.createElement("option", {
    key: h,
    value: h
  }, fmtHour(h)))))), /*#__PURE__*/React.createElement("div", {
    className: "field",
    style: {
      marginBottom: 10
    }
  }, /*#__PURE__*/React.createElement("label", null, "\xBFQu\xE9 hiciste? (tipo de actividad)"), /*#__PURE__*/React.createElement("select", {
    className: "select",
    value: f.cat,
    onChange: e => set('cat', e.target.value)
  }, cats.map(c => /*#__PURE__*/React.createElement("option", {
    key: c.id,
    value: c.id
  }, c.label)))), /*#__PURE__*/React.createElement("div", {
    className: "field",
    style: {
      marginBottom: 10
    }
  }, /*#__PURE__*/React.createElement("label", null, "Detalle / instituci\xF3n"), /*#__PURE__*/React.createElement("input", {
    className: "input",
    value: f.label,
    onChange: e => set('label', e.target.value),
    placeholder: "Ej. IE Marina Orth \xB7 Club de rob\xF3tica"
  })), /*#__PURE__*/React.createElement("div", {
    className: "grid g-2",
    style: {
      marginBottom: isForm ? 10 : 14
    }
  }, /*#__PURE__*/React.createElement("div", {
    className: "field"
  }, /*#__PURE__*/React.createElement("label", null, "Municipio"), /*#__PURE__*/React.createElement("select", {
    className: "select",
    value: f.municipio,
    onChange: e => set('municipio', e.target.value)
  }, /*#__PURE__*/React.createElement("option", {
    value: ""
  }, "\u2014"), munis.map(m => /*#__PURE__*/React.createElement("option", {
    key: m,
    value: m
  }, m)))), isForm && /*#__PURE__*/React.createElement("div", {
    className: "field"
  }, /*#__PURE__*/React.createElement("label", null, "N\xB0 asistentes"), /*#__PURE__*/React.createElement("input", {
    type: "number",
    className: "input",
    value: f.asistentes || 0,
    onChange: e => set('asistentes', +e.target.value)
  }))), isForm && /*#__PURE__*/React.createElement("div", {
    className: "field",
    style: {
      marginBottom: 14
    }
  }, /*#__PURE__*/React.createElement("label", null, "Soporte de asistencia"), /*#__PURE__*/React.createElement("button", {
    className: "btn",
    style: {
      width: 'fit-content'
    },
    onClick: () => setSoporte(true)
  }, /*#__PURE__*/React.createElement(MOIcon.upload, null), " ", soporte ? '✓ soporte-asistencia.pdf' : 'Cargar archivo')), /*#__PURE__*/React.createElement("div", {
    style: {
      display: 'flex',
      gap: 8,
      justifyContent: 'space-between'
    }
  }, /*#__PURE__*/React.createElement("div", null, onDelete && /*#__PURE__*/React.createElement("button", {
    className: "btn danger",
    onClick: onDelete
  }, /*#__PURE__*/React.createElement(MOIcon.trash, null), " Eliminar")), /*#__PURE__*/React.createElement("div", {
    style: {
      display: 'flex',
      gap: 8
    }
  }, /*#__PURE__*/React.createElement("button", {
    className: "btn",
    onClick: onClose
  }, "Cancelar"), /*#__PURE__*/React.createElement("button", {
    className: "btn primary",
    onClick: () => onSave({
      ...f,
      soporte
    })
  }, /*#__PURE__*/React.createElement(MOIcon.check, null), " Guardar"))));
}
function ReporteAsistencias({
  data,
  setData,
  role,
  identity
}) {
  const {
    PROGRAM_META
  } = window;
  const docentes = data.profesionales;
  const [prof, setProf] = React.useState(() => identity || docentes[0]?.nombre || '');

  // Asignaciones de este profesional. Se compara el nombre COMPLETO: filtrar
  // por nombre de pila mezclaba las asignaciones de personas que lo comparten
  // (p. ej. dos "Jorge"), y además dejaba fuera las creadas desde el formulario
  // de proyecto si el nombre venía con otro espaciado.
  const norm = x => (x || '').toString().trim().toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '');
  // «Andrés Alzate y Liliana Velásquez»: el grupo compartido es de los dos.
  const asignaciones = (data.projects || []).filter(p => window.personasDeAsignacion(p).some(x => norm(x) === norm(prof)));
  const [selId, setSelId] = React.useState('');
  const sel = asignaciones.find(a => a.id === selId) || asignaciones[0];
  const grupoId = sel ? sel.id : '';
  const isTeach = /teachlabs/i.test(sel && sel.programa || '');
  const unidad = isTeach ? 'Profesor' : 'Estudiante';

  // Attendance store: data.asistencias[grupoId] = { roster:[{id,nombre,estado,vinculacion}], fechas:[ISO], marks:{studentId:{fecha:bool}} }
  const asis = data.asistencias || {};
  const grupo = asis[grupoId] || {
    roster: [],
    fechas: [],
    marks: {}
  };

  /* Modo de registro. "nominal" (el listado general) es el privilegiado y el
     default; "grueso" es la alternativa para quien solo puede reportar la
     cifra total de asistentes por sesión. El puente lee ambos. */
  const [modo, setModo] = React.useState('nominal');
  const [showAddStudent, setShowAddStudent] = React.useState(false);
  const [showAddFecha, setShowAddFecha] = React.useState(false);
  function mutate(fn) {
    setData(d => {
      const a = {
        ...(d.asistencias || {})
      };
      const g = a[grupoId] ? JSON.parse(JSON.stringify(a[grupoId])) : {
        roster: [],
        fechas: [],
        marks: {}
      };
      fn(g);
      a[grupoId] = g;
      return {
        ...d,
        asistencias: a
      };
    });
  }
  /* Genera la lista base con los cupos previstos de la asignación. Se invoca
     SOLO desde el botón: antes corría al abrir el reporte y fabricaba
     10-12 "Estudiante N" que luego se horneaban como si fueran datos reales. */
  function generarListaBase() {
    if (!sel) return;
    const n = sel.estudiantes || 12;
    if (grupo.roster.length > 0 && !confirm(`Ya hay ${grupo.roster.length} registros. ¿Reemplazarlos por una lista nueva de ${n}?`)) return;
    mutate(g => {
      g.roster = [];
      g.marks = {};
      for (let i = 1; i <= n; i++) g.roster.push({
        id: 'e' + i,
        nombre: `${isTeach ? 'Profesor' : 'Estudiante'} ${i}`,
        estado: 'activo',
        vinculacion: 'matricula',
        aCargo: 0
      });
    });
  }
  function toggleMark(sid, fecha) {
    mutate(g => {
      g.marks[sid] = g.marks[sid] || {};
      g.marks[sid][fecha] = !g.marks[sid][fecha];
    });
  }
  function addStudent(nombre, vinculacion) {
    mutate(g => {
      g.roster.push({
        id: 'e' + Date.now(),
        nombre,
        estado: 'activo',
        vinculacion
      });
    });
    setShowAddStudent(false);
  }
  /* Total grueso por sesión: se guarda aparte del listado nominal para no
     destruirlo; el puente privilegia las marcas y solo cae al total cuando
     no hay ninguna. */
  function setTotalSesion(fecha, raw) {
    const n = raw === '' ? null : Math.max(0, parseInt(raw, 10) || 0);
    mutate(g => {
      if (!g.totales) g.totales = {};
      if (n === null) delete g.totales[fecha];else g.totales[fecha] = n;
    });
  }
  const totalDe = f => {
    const t = grupo.totales && grupo.totales[f];
    if (typeof t === 'number') return t;
    const activos = grupo.roster.filter(s => s.estado === 'activo');
    return activos.filter(s => grupo.marks[s.id] && grupo.marks[s.id][f]).length;
  };
  const esTotalManual = f => typeof (grupo.totales && grupo.totales[f]) === 'number';
  function setStudentField(sid, k, v) {
    mutate(g => {
      const s = g.roster.find(x => x.id === sid);
      if (s) s[k] = v;
    });
  }
  function removeStudent(sid) {
    mutate(g => {
      g.roster = g.roster.filter(x => x.id !== sid);
      delete g.marks[sid];
    });
  }
  function addFecha(fecha) {
    if (!fecha) return;
    mutate(g => {
      if (!g.fechas.includes(fecha)) {
        g.fechas.push(fecha);
        g.fechas.sort();
      }
    });
    setShowAddFecha(false);
  }
  function removeFecha(fecha) {
    mutate(g => {
      g.fechas = g.fechas.filter(f => f !== fecha);
      g.roster.forEach(s => {
        if (g.marks[s.id]) delete g.marks[s.id][fecha];
      });
    });
  }

  // Vuelca el conteo de presentes a la parrilla general de asistencia. Lo que
  // no se puede emparejar automáticamente se informa en vez de silenciarse.
  const [volcado, setVolcado] = React.useState(null);
  React.useEffect(() => {
    setVolcado(null);
  }, [grupoId]);
  function elegirFila(op) {
    window.fijarMapeoAsistencia(grupoId, op.registroId, op.nivel || 'primaria');
    enviarAParrilla(false);
  }
  function enviarAParrilla(forzar) {
    if (forzar === true) {} else forzar = false;
    const an = window.analizarReportesAsistencia(data);
    const miManual = an.manuales.find(x => x.grupoId === grupoId);
    if (miManual) {
      setVolcado({
        ok: false,
        motivo: miManual.motivo,
        opciones: miManual.opciones || []
      });
      return;
    }
    const misCeldas = (an.celdas || []).filter(c => c.grupos.includes(grupoId));
    if (!misCeldas.length) {
      setVolcado({
        ok: false,
        motivo: 'Aún no hay fechas con asistencia marcada que caigan en una semana de la parrilla.'
      });
      return;
    }
    const r = window.volcarReportesAParrilla(data, {
      forzar,
      grupoId
    });
    setVolcado({
      ok: true,
      n: r.aplicados,
      detalle: r.detalle,
      // Celdas que NO se escribieron por quedar incompletas o por bajar una
      // cifra de cohorte ya registrada: se piden confirmar, no se aplican solas.
      pendientes: (r.pendientes || []).filter(c => c.grupos.includes(grupoId))
    });
  }
  const fmtF = iso => {
    const d = new Date(iso + 'T12:00:00');
    const M = ['ene', 'feb', 'mar', 'abr', 'may', 'jun', 'jul', 'ago', 'sep', 'oct', 'nov', 'dic'];
    return `${d.getDate()} ${M[d.getMonth()]}`;
  };
  function pct(fecha) {
    const activos = grupo.roster.filter(s => s.estado === 'activo');
    if (!activos.length) return 0;
    const present = activos.filter(s => grupo.marks[s.id] && grupo.marks[s.id][fecha]).length;
    return Math.round(present / activos.length * 100);
  }
  return /*#__PURE__*/React.createElement(React.Fragment, null, /*#__PURE__*/React.createElement("div", {
    className: "filter-bar"
  }, role === 'admin' || role === 'direccion' || role === 'coord' ? /*#__PURE__*/React.createElement("select", {
    className: "select",
    style: {
      maxWidth: 220
    },
    value: prof,
    onChange: e => {
      setProf(e.target.value);
      setSelId('');
    }
  }, docentes.map(p => /*#__PURE__*/React.createElement("option", {
    key: p.nombre,
    value: p.nombre
  }, p.nombre))) : /*#__PURE__*/React.createElement("div", {
    className: "rep-whoami"
  }, /*#__PURE__*/React.createElement(MOAvatar, {
    name: prof,
    size: 24
  }), " ", /*#__PURE__*/React.createElement("strong", null, prof)), /*#__PURE__*/React.createElement("select", {
    className: "select",
    style: {
      maxWidth: 340
    },
    value: grupoId,
    onChange: e => setSelId(e.target.value)
  }, asignaciones.length === 0 && /*#__PURE__*/React.createElement("option", {
    value: ""
  }, "Sin asignaciones"), asignaciones.map(a => /*#__PURE__*/React.createElement("option", {
    key: a.id,
    value: a.id
  }, a.nombre ? a.nombre + ' · ' : '', a.programa, " \xB7 ", a.institucion, " (", a.municipio, ")"))), /*#__PURE__*/React.createElement("div", {
    className: "spacer",
    style: {
      flex: 1
    }
  }), sel && role !== 'direccion' && role !== 'coord' && /*#__PURE__*/React.createElement("button", {
    className: "btn primary",
    style: {
      whiteSpace: 'nowrap',
      flexShrink: 0
    },
    onClick: () => enviarAParrilla(false)
  }, /*#__PURE__*/React.createElement(MOIcon.check, null), " Enviar asistencia a la parrilla")), volcado && /*#__PURE__*/React.createElement("div", {
    className: 'rep-volcado ' + (volcado.ok && volcado.n > 0 ? 'ok' : volcado.ok && !(volcado.pendientes || []).length ? 'info' : 'warn')
  }, /*#__PURE__*/React.createElement("div", {
    className: "rep-volcado-h"
  }, /*#__PURE__*/React.createElement("b", null, volcado.ok ? volcado.n > 0 ? `Enviado a la parrilla: ${volcado.n} ${volcado.n === 1 ? 'celda actualizada' : 'celdas actualizadas'}` : (volcado.pendientes || []).length ? 'No se envió: hay cifras por confirmar' : 'La parrilla ya tiene estas cifras; no había cambios por enviar' : 'No se pudo enviar'), /*#__PURE__*/React.createElement("button", {
    className: "icon-btn",
    title: "Cerrar",
    onClick: () => setVolcado(null)
  }, "\xD7")), !volcado.ok && /*#__PURE__*/React.createElement("div", {
    className: "small"
  }, volcado.motivo), !volcado.ok && (volcado.opciones || []).length > 0 && /*#__PURE__*/React.createElement("div", {
    className: "rep-volcado-ops"
  }, volcado.opciones.map((op, i) => /*#__PURE__*/React.createElement("button", {
    key: i,
    className: "btn sm",
    onClick: () => elegirFila(op)
  }, op.actividad, op.nivel && !/primaria|secundaria/i.test(op.actividad) ? ' · ' + op.nivel : ''))), volcado.ok && (volcado.detalle || []).length > 0 && /*#__PURE__*/React.createElement("ul", {
    className: "small"
  }, volcado.detalle.map((d, i) => /*#__PURE__*/React.createElement("li", {
    key: i
  }, d))), volcado.ok && (volcado.pendientes || []).length > 0 && /*#__PURE__*/React.createElement(React.Fragment, null, /*#__PURE__*/React.createElement("ul", {
    className: "small"
  }, volcado.pendientes.map((c, i) => /*#__PURE__*/React.createElement("li", {
    key: i
  }, c.motivoConfirmacion))), /*#__PURE__*/React.createElement("button", {
    className: "btn sm primary",
    onClick: () => enviarAParrilla(true)
  }, "Enviar de todas formas"))), !sel ? /*#__PURE__*/React.createElement("div", {
    className: "card"
  }, /*#__PURE__*/React.createElement("div", {
    className: "empty",
    style: {
      padding: '40px'
    }
  }, "Este profesional no tiene espacios de formaci\xF3n asignados en la parrilla.")) : /*#__PURE__*/React.createElement(React.Fragment, null, /*#__PURE__*/React.createElement("div", {
    className: "card",
    style: {
      marginBottom: 12,
      display: 'flex',
      alignItems: 'center',
      gap: 14,
      flexWrap: 'wrap'
    }
  }, /*#__PURE__*/React.createElement(ProgramDot, {
    programa: sel.programa,
    size: 10
  }), /*#__PURE__*/React.createElement("div", {
    style: {
      flex: 1,
      minWidth: 180
    }
  }, /*#__PURE__*/React.createElement("div", {
    style: {
      fontWeight: 600
    }
  }, sel.nombre || sel.institucion), /*#__PURE__*/React.createElement("div", {
    className: "small muted"
  }, sel.nombre ? sel.institucion + ' · ' : '', sel.programa, " \xB7 ", sel.municipio, " \xB7 ", sel.formato || 'Formación', sel.modalidad ? ' · ' + sel.modalidad : '')), /*#__PURE__*/React.createElement("div", {
    className: "att-legend"
  }, /*#__PURE__*/React.createElement("span", null, /*#__PURE__*/React.createElement("span", {
    className: "att-sw activo"
  }), "Activo"), /*#__PURE__*/React.createElement("span", null, /*#__PURE__*/React.createElement("span", {
    className: "att-sw inasistente"
  }), "Inasistente"), /*#__PURE__*/React.createElement("span", null, /*#__PURE__*/React.createElement("span", {
    className: "att-sw nuevo"
  }), "Nuevo estudiante"))), /*#__PURE__*/React.createElement("div", {
    className: "rep-modo"
  }, /*#__PURE__*/React.createElement("div", {
    className: "seg",
    style: {
      margin: 0
    }
  }, /*#__PURE__*/React.createElement("button", {
    className: modo === 'nominal' ? 'active' : '',
    onClick: () => setModo('nominal')
  }, "Listado nominal"), /*#__PURE__*/React.createElement("button", {
    className: modo === 'grueso' ? 'active' : '',
    onClick: () => setModo('grueso')
  }, "Solo total por sesi\xF3n")), /*#__PURE__*/React.createElement("span", {
    className: "small muted"
  }, modo === 'nominal' ? 'Forma recomendada: marca la asistencia persona por persona y el total se calcula solo.' : 'Alternativa rápida: escribe únicamente cuántos asistieron en cada sesión. El total que escribas manda sobre las marcas del listado — útil cuando asisten personas que no están en la lista.')), /*#__PURE__*/React.createElement("fieldset", {
    className: "ro-fieldset",
    disabled: role === 'direccion' || role === 'coord'
  }, modo === 'grueso' ? /*#__PURE__*/React.createElement("div", {
    className: "card",
    style: {
      padding: 0,
      overflow: 'auto'
    }
  }, /*#__PURE__*/React.createElement("table", {
    className: "table att-table"
  }, /*#__PURE__*/React.createElement("thead", null, /*#__PURE__*/React.createElement("tr", null, /*#__PURE__*/React.createElement("th", {
    style: {
      minWidth: 150,
      position: 'sticky',
      left: 0
    }
  }, "Sesi\xF3n"), /*#__PURE__*/React.createElement("th", {
    style: {
      width: 150
    }
  }, "Asistentes"), /*#__PURE__*/React.createElement("th", null, "Origen del dato"), /*#__PURE__*/React.createElement("th", {
    style: {
      width: 40
    }
  }))), /*#__PURE__*/React.createElement("tbody", null, grupo.fechas.map(f => /*#__PURE__*/React.createElement("tr", {
    key: f
  }, /*#__PURE__*/React.createElement("td", {
    className: "name",
    style: {
      position: 'sticky',
      left: 0,
      background: 'var(--bg-elev)'
    }
  }, fmtF(f)), /*#__PURE__*/React.createElement("td", null, /*#__PURE__*/React.createElement("input", {
    type: "number",
    min: "0",
    className: "input",
    style: {
      width: 110,
      height: 28,
      textAlign: 'right'
    },
    value: totalDe(f),
    onChange: e => setTotalSesion(f, e.target.value)
  })), /*#__PURE__*/React.createElement("td", {
    className: "small muted"
  }, esTotalManual(f) ? /*#__PURE__*/React.createElement(React.Fragment, null, "Total cargado a mano", (() => {
    const marcadas = grupo.roster.filter(x => x.estado === 'activo' && grupo.marks[x.id] && grupo.marks[x.id][f]).length;
    return marcadas > 0 && marcadas !== grupo.totales[f] ? /*#__PURE__*/React.createElement("span", {
      className: "rep-ovr"
    }, " \xB7 reemplaza las ", marcadas, " marcas del listado") : null;
  })()) : grupo.roster.length ? 'Calculado del listado nominal' : 'Sin listado: escribe el total'), /*#__PURE__*/React.createElement("td", null, esTotalManual(f) && role !== 'direccion' && role !== 'coord' && /*#__PURE__*/React.createElement("button", {
    className: "icon-btn",
    title: "Volver al c\xE1lculo del listado",
    onClick: () => setTotalSesion(f, '')
  }, "\u21BA")))), grupo.fechas.length === 0 && /*#__PURE__*/React.createElement("tr", null, /*#__PURE__*/React.createElement("td", {
    colSpan: 4
  }, /*#__PURE__*/React.createElement("div", {
    className: "empty",
    style: {
      padding: '26px 14px'
    }
  }, "A\xF1ade una sesi\xF3n con el bot\xF3n \xAB+\xBB para registrar su total."))))), /*#__PURE__*/React.createElement("div", {
    style: {
      padding: '10px 14px',
      borderTop: '1px solid var(--border)',
      display: 'flex',
      gap: 10,
      alignItems: 'center',
      flexWrap: 'wrap'
    }
  }, role !== 'direccion' && role !== 'coord' && /*#__PURE__*/React.createElement("button", {
    className: "btn sm",
    onClick: () => setShowAddFecha(true)
  }, /*#__PURE__*/React.createElement(MOIcon.plus, null), " A\xF1adir sesi\xF3n"), /*#__PURE__*/React.createElement("span", {
    className: "small muted"
  }, grupo.fechas.length, " sesi\xF3n", grupo.fechas.length !== 1 ? 'es' : '', " \xB7 el mayor total de cada semana es el que se env\xEDa a la parrilla"))) : /*#__PURE__*/React.createElement("div", {
    className: "card",
    style: {
      padding: 0,
      overflow: 'auto'
    }
  }, /*#__PURE__*/React.createElement("table", {
    className: "table att-table"
  }, /*#__PURE__*/React.createElement("thead", null, /*#__PURE__*/React.createElement("tr", null, /*#__PURE__*/React.createElement("th", {
    style: {
      minWidth: 180,
      position: 'sticky',
      left: 0
    }
  }, unidad), /*#__PURE__*/React.createElement("th", {
    style: {
      width: 130
    }
  }, "Estado"), /*#__PURE__*/React.createElement("th", {
    style: {
      width: 150
    }
  }, "Tipo de ingreso"), isTeach && /*#__PURE__*/React.createElement("th", {
    style: {
      width: 120
    }
  }, "Estudiantes a cargo"), grupo.fechas.map(f => /*#__PURE__*/React.createElement("th", {
    key: f,
    className: "att-date"
  }, /*#__PURE__*/React.createElement("div", null, fmtF(f)), /*#__PURE__*/React.createElement("div", {
    className: "att-pct"
  }, pct(f), "%"), /*#__PURE__*/React.createElement("button", {
    className: "att-delf",
    title: "Quitar fecha",
    onClick: () => removeFecha(f)
  }, "\xD7"))), /*#__PURE__*/React.createElement("th", {
    style: {
      width: 40
    }
  }, role !== 'direccion' && role !== 'coord' && /*#__PURE__*/React.createElement("button", {
    className: "icon-btn",
    title: "A\xF1adir fecha",
    onClick: () => setShowAddFecha(true)
  }, /*#__PURE__*/React.createElement(MOIcon.plus, null))))), /*#__PURE__*/React.createElement("tbody", null, grupo.roster.map(s => /*#__PURE__*/React.createElement("tr", {
    key: s.id,
    className: s.estado === 'inasistente' ? 'att-row-out' : ''
  }, /*#__PURE__*/React.createElement("td", {
    className: "name",
    style: {
      position: 'sticky',
      left: 0,
      background: 'var(--bg-elev)'
    }
  }, /*#__PURE__*/React.createElement("span", {
    className: `att-vdot ${s.vinculacion}`,
    title: s.vinculacion === 'nuevo' ? 'Nuevo estudiante' : 'Matrícula original'
  }), /*#__PURE__*/React.createElement("input", {
    className: "att-name-input",
    value: s.nombre,
    onChange: e => setStudentField(s.id, 'nombre', e.target.value)
  })), /*#__PURE__*/React.createElement("td", null, /*#__PURE__*/React.createElement("select", {
    className: "select att-mini",
    value: s.estado,
    onChange: e => setStudentField(s.id, 'estado', e.target.value)
  }, /*#__PURE__*/React.createElement("option", {
    value: "activo"
  }, "Activo"), /*#__PURE__*/React.createElement("option", {
    value: "inasistente"
  }, "Inasistente"))), /*#__PURE__*/React.createElement("td", null, /*#__PURE__*/React.createElement("select", {
    className: "select att-mini",
    value: s.vinculacion,
    onChange: e => setStudentField(s.id, 'vinculacion', e.target.value)
  }, /*#__PURE__*/React.createElement("option", {
    value: "matricula"
  }, "Matr\xEDcula original"), /*#__PURE__*/React.createElement("option", {
    value: "nuevo"
  }, "Nuevo estudiante"))), isTeach && /*#__PURE__*/React.createElement("td", null, /*#__PURE__*/React.createElement("input", {
    type: "number",
    min: "0",
    className: "input att-mini",
    style: {
      width: 78
    },
    value: s.aCargo || 0,
    onChange: e => setStudentField(s.id, 'aCargo', Math.max(0, +e.target.value || 0))
  })), grupo.fechas.map(f => {
    const on = grupo.marks[s.id] && grupo.marks[s.id][f];
    return /*#__PURE__*/React.createElement("td", {
      key: f,
      className: "att-cell"
    }, /*#__PURE__*/React.createElement("button", {
      className: `att-check ${on ? 'on' : ''}`,
      onClick: () => toggleMark(s.id, f),
      title: on ? 'Asistió' : 'Marcar asistencia'
    }, on ? /*#__PURE__*/React.createElement(MOIcon.check, null) : ''));
  }), /*#__PURE__*/React.createElement("td", null, /*#__PURE__*/React.createElement("button", {
    className: "icon-btn danger",
    title: "Quitar estudiante",
    onClick: () => removeStudent(s.id)
  }, /*#__PURE__*/React.createElement(MOIcon.trash, null))))))), /*#__PURE__*/React.createElement("div", {
    style: {
      padding: '10px 14px',
      borderTop: '1px solid var(--border)'
    }
  }, role !== 'direccion' && role !== 'coord' && /*#__PURE__*/React.createElement("button", {
    className: "btn sm",
    onClick: () => setShowAddStudent(true)
  }, /*#__PURE__*/React.createElement(MOIcon.plus, null), " A\xF1adir ", unidad.toLowerCase()), grupo.roster.length === 0 && role !== 'direccion' && role !== 'coord' && /*#__PURE__*/React.createElement("button", {
    className: "btn sm",
    style: {
      marginLeft: 8
    },
    onClick: generarListaBase
  }, "Generar lista de ", sel && sel.estudiantes ? sel.estudiantes : 12, " cupos"), /*#__PURE__*/React.createElement("span", {
    className: "small muted",
    style: {
      marginLeft: 12
    }
  }, grupo.roster.length, " ", isTeach ? 'profesores' : 'estudiantes', " \xB7 ", grupo.roster.filter(s => s.estado === 'activo').length, " activos \xB7 ", grupo.roster.filter(s => s.vinculacion === 'nuevo').length, " nuevos", isTeach ? ` · ${grupo.roster.reduce((a, s) => a + (parseInt(s.aCargo) || 0), 0)} estudiantes a cargo (indirectos)` : ''))))), showAddStudent && /*#__PURE__*/React.createElement(AddStudentModal, {
    esProfesor: isTeach,
    onClose: () => setShowAddStudent(false),
    onAdd: addStudent
  }), showAddFecha && /*#__PURE__*/React.createElement(AddFechaModal, {
    onClose: () => setShowAddFecha(false),
    onAdd: addFecha
  }));
}
function AddStudentModal({
  onClose,
  onAdd,
  esProfesor
}) {
  const [nombre, setNombre] = React.useState('');
  const [vinc, setVinc] = React.useState('nuevo');
  const unidad = esProfesor ? 'profesor' : 'estudiante';
  return /*#__PURE__*/React.createElement(Modal, {
    open: true,
    onClose: onClose,
    title: `Añadir ${unidad}`
  }, /*#__PURE__*/React.createElement("div", {
    className: "field",
    style: {
      marginBottom: 10
    }
  }, /*#__PURE__*/React.createElement("label", null, "Nombre del ", unidad), /*#__PURE__*/React.createElement("input", {
    className: "input",
    value: nombre,
    onChange: e => setNombre(e.target.value),
    placeholder: "Nombre y apellido",
    autoFocus: true
  })), /*#__PURE__*/React.createElement("div", {
    className: "field",
    style: {
      marginBottom: 14
    }
  }, /*#__PURE__*/React.createElement("label", null, "Tipo de ingreso"), /*#__PURE__*/React.createElement("select", {
    className: "select",
    value: vinc,
    onChange: e => setVinc(e.target.value)
  }, /*#__PURE__*/React.createElement("option", {
    value: "matricula"
  }, "Matr\xEDcula original"), /*#__PURE__*/React.createElement("option", {
    value: "nuevo"
  }, "Nuevo estudiante"))), /*#__PURE__*/React.createElement("div", {
    style: {
      display: 'flex',
      gap: 8,
      justifyContent: 'flex-end'
    }
  }, /*#__PURE__*/React.createElement("button", {
    className: "btn",
    onClick: onClose
  }, "Cancelar"), /*#__PURE__*/React.createElement("button", {
    className: "btn primary",
    disabled: !nombre.trim(),
    onClick: () => onAdd(nombre.trim(), vinc)
  }, /*#__PURE__*/React.createElement(MOIcon.check, null), " A\xF1adir")));
}
function AddFechaModal({
  onClose,
  onAdd
}) {
  const [fecha, setFecha] = React.useState('');
  return /*#__PURE__*/React.createElement(Modal, {
    open: true,
    onClose: onClose,
    title: "A\xF1adir fecha de formaci\xF3n"
  }, /*#__PURE__*/React.createElement("div", {
    className: "field",
    style: {
      marginBottom: 14
    }
  }, /*#__PURE__*/React.createElement("label", null, "Fecha"), /*#__PURE__*/React.createElement("input", {
    type: "date",
    className: "input",
    value: fecha,
    onChange: e => setFecha(e.target.value),
    autoFocus: true
  })), /*#__PURE__*/React.createElement("div", {
    style: {
      display: 'flex',
      gap: 8,
      justifyContent: 'flex-end'
    }
  }, /*#__PURE__*/React.createElement("button", {
    className: "btn",
    onClick: onClose
  }, "Cancelar"), /*#__PURE__*/React.createElement("button", {
    className: "btn primary",
    disabled: !fecha,
    onClick: () => onAdd(fecha)
  }, /*#__PURE__*/React.createElement(MOIcon.check, null), " A\xF1adir")));
}
Object.assign(window, {
  Reporte
});