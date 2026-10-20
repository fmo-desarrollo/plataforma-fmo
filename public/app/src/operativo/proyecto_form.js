/* ===== Formulario de nuevo proyecto formalizado =====
   Reemplaza el formulario plano anterior (nombre + aliados y municipios como
   texto separado por comas) por una estructura que refleja cómo se planea un
   proyecto en la Fundación:

   - Programas y modalidades como selección múltiple, no texto libre.
   - Hasta 4 aliados, cada uno con su monto aportado.
   - Instituciones/espacios de formación: se agregan de a uno (hasta 30) y en
     cada uno se define el ALCANCE — cuántos clubes/bootcamps/asesorías de
     cada programa y la cobertura esperada de cada línea.
   - "Número de asignaciones" y "Cobertura total" NO se escriben: se calculan
     sumando el alcance declarado, que es también de donde luego se toma la
     asignación operativa.

   El caso que guía el diseño: TCREA Labs → I.E. Llano de Córdoba → 2 bootcamps
   de HSE (60 est.), 3 clubes de Robótica (45 est.), 1 bootcamp de TeachLabs… */

const MODALIDADES_PROYECTO = ['Clubes', 'Bootcamps', 'Asesorías', 'Vacacional', 'Curricular', 'Campamento', 'Laboratorio'];
const MAX_ALIADOS = 4;
const MAX_INSTITUCIONES = 30;
function nuevaLineaAlcance(programa) {
  return {
    id: 'al-' + Math.random().toString(36).slice(2, 8),
    nombre: '',
    programa: programa || 'Robótica',
    formato: 'Clubes',
    modalidad: 'Extracurricular',
    cantidad: 1,
    cobertura: 0,
    profesional: ''
  };
}
function nuevaInstitucion() {
  return {
    id: 'ie-' + Math.random().toString(36).slice(2, 8),
    nombre: '',
    municipio: 'Medellín',
    alcance: [nuevaLineaAlcance()]
  };
}
function AddFormalProjectModal({
  onClose,
  onAdd,
  profesionales,
  horarios,
  onSetHorario,
  onAddRecurring,
  onDeleteSeries,
  projects
}) {
  const PROGRAMAS = Object.keys(window.PROGRAM_META || {});
  const MUNIS = window.municipiosDisponibles ? window.municipiosDisponibles() : Object.keys(window.MUNI_COORDS || {});
  const EQUIPO = (profesionales || []).filter(p => window.esProfesionalMonitoreado ? window.esProfesionalMonitoreado(p) : !window.isCoordinatorRole(p.rol));
  // Id de la línea cuyo calendario está desplegado (solo uno a la vez).
  const [calAbierto, setCalAbierto] = React.useState(null);
  const [f, setF] = React.useState({
    name: '',
    tipoProyecto: 'Proyecto externo',
    financiacion: 'Mixta',
    programas: [],
    modalidades: [],
    inicio: '',
    fin: ''
  });
  const [aliados, setAliados] = React.useState([{
    id: 'a1',
    nombre: '',
    monto: 0
  }]);
  const [instituciones, setInstituciones] = React.useState([nuevaInstitucion()]);
  const set = (k, v) => setF(p => ({
    ...p,
    [k]: v
  }));
  function toggleEnLista(campo, valor) {
    setF(p => {
      const actual = p[campo] || [];
      return {
        ...p,
        [campo]: actual.includes(valor) ? actual.filter(x => x !== valor) : [...actual, valor]
      };
    });
  }

  /* --- Aliados --- */
  function addAliado() {
    if (aliados.length >= MAX_ALIADOS) return;
    setAliados(a => [...a, {
      id: 'a' + Date.now().toString(36),
      nombre: '',
      monto: 0
    }]);
  }
  const setAliado = (id, k, v) => setAliados(a => a.map(x => x.id === id ? {
    ...x,
    [k]: v
  } : x));
  const delAliado = id => setAliados(a => a.length > 1 ? a.filter(x => x.id !== id) : a);

  /* --- Instituciones y su alcance --- */
  function addInstitucion() {
    if (instituciones.length >= MAX_INSTITUCIONES) return;
    setInstituciones(l => [...l, nuevaInstitucion()]);
  }
  const setInst = (id, k, v) => setInstituciones(l => l.map(x => x.id === id ? {
    ...x,
    [k]: v
  } : x));
  const delInst = id => setInstituciones(l => l.length > 1 ? l.filter(x => x.id !== id) : l);
  function addLinea(instId) {
    setInstituciones(l => l.map(x => x.id === instId ? {
      ...x,
      alcance: [...x.alcance, nuevaLineaAlcance(f.programas[0])]
    } : x));
  }
  function setLinea(instId, lineaId, k, v) {
    setInstituciones(l => l.map(x => x.id === instId ? {
      ...x,
      alcance: x.alcance.map(a => a.id === lineaId ? {
        ...a,
        [k]: v
      } : a)
    } : x));
  }
  function delLinea(instId, lineaId) {
    setInstituciones(l => l.map(x => x.id === instId ? {
      ...x,
      alcance: x.alcance.length > 1 ? x.alcance.filter(a => a.id !== lineaId) : x.alcance
    } : x));
  }

  /* --- Totales derivados (no editables) --- */
  /* Lo que realmente se va a crear. Los totales y crear() leen de AQUÍ para
     que no puedan discrepar: antes los totales recorrían todas las
     instituciones (incluida la fila en blanco que trae el formulario al
     abrirse) mientras la creación descartaba las sin nombre, así que el
     recuadro anunciaba más asignaciones de las que se generaban. */
  const iesValidas = React.useMemo(() => instituciones.filter(ie => ie.nombre.trim()).map(ie => ({
    nombre: ie.nombre.trim(),
    municipio: ie.municipio,
    alcance: ie.alcance.filter(a => (Number(a.cantidad) || 0) > 0).map(a => ({
      nombre: (a.nombre || '').trim(),
      programa: a.programa,
      formato: a.formato,
      modalidad: a.modalidad,
      cantidad: Number(a.cantidad) || 0,
      cobertura: Number(a.cobertura) || 0,
      profesional: a.profesional || ''
    }))
  })), [instituciones]);
  const totales = React.useMemo(() => {
    let asignaciones = 0,
      cobertura = 0;
    const conProf = new Set();
    iesValidas.forEach(ie => ie.alcance.forEach(a => {
      asignaciones += a.cantidad;
      cobertura += a.cobertura;
      if (a.profesional) conProf.add(a.profesional);
    }));
    const montoTotal = aliados.reduce((s, a) => s + (Number(a.monto) || 0), 0);
    return {
      asignaciones,
      cobertura,
      iesConNombre: iesValidas.length,
      montoTotal,
      profesionales: conProf.size
    };
  }, [iesValidas, aliados]);
  const fechasInvalidas = f.inicio && f.fin && f.fin < f.inicio;
  const puedeCrear = f.name.trim() && !fechasInvalidas;
  function crear() {
    const iesLimpias = iesValidas;
    const aliadosLimpios = aliados.filter(a => a.nombre.trim()).map(a => ({
      nombre: a.nombre.trim(),
      monto: Number(a.monto) || 0
    }));

    // Cada línea de alcance se expande en TANTAS asignaciones como declare su
    // cantidad: 3 clubes de robótica en una IE son 3 grupos distintos, cada uno
    // con su franja de horario y su cobertura. Así el número del recuadro de
    // totales coincide con las filas que realmente se crean (y con la pestaña
    // "Asignaciones operativas"), y la carga del profesional no se subestima.
    // La cobertura de la línea se reparte entre los grupos; el residuo se suma
    // a los primeros para que el total sea exacto.
    // El horario queda sin definir a propósito (estado "Sin programar"): se
    // programa luego desde Profesionales o desde "Asignar por horario".
    const asignaciones = [];
    iesLimpias.forEach(ie => ie.alcance.forEach(a => {
      const n = Math.max(1, a.cantidad);
      const cobBase = Math.floor(a.cobertura / n);
      const resto = a.cobertura - cobBase * n;
      for (let i = 0; i < n; i++) {
        // El nombre base se numera cuando la línea declara varios grupos:
        // "Club Robótica 4to y 5to" → "… #1", "… #2". Si no se escribió nombre,
        // se arma uno legible con institución y modalidad.
        const base = a.nombre || `${a.formato} ${a.programa} · ${ie.nombre}`;
        asignaciones.push({
          nombre: n > 1 ? `${base} #${i + 1}` : base,
          programa: a.programa,
          proyecto: f.name.trim(),
          proyectoFormal: f.name.trim(),
          aliado: aliadosLimpios.length ? aliadosLimpios[0].nombre : f.name.trim(),
          institucion: ie.nombre,
          espacio: ie.nombre,
          municipio: ie.municipio,
          formato: a.formato,
          modalidad: a.modalidad,
          frecuencia: 'Semanal',
          sesiones: '',
          // Distingue los grupos de una misma línea (Grupo 2 de 3).
          grupo: n > 1 ? i + 1 : null,
          gruposTotal: n > 1 ? n : null,
          primaria: 0,
          secundaria: 0,
          docentes: 0,
          estudiantes: cobBase + (i < resto ? 1 : 0),
          horario: '',
          persona: a.profesional || '',
          estado: 'En negociación de fechas'
        });
      }
    }));
    onAdd({
      name: f.name.trim(),
      tipoProyecto: f.tipoProyecto,
      financiacion: f.financiacion,
      programas: f.programas,
      modalidades: f.modalidades,
      inicio: f.inicio || null,
      fin: f.fin || null,
      // `aliados` se mantiene como arreglo de nombres por compatibilidad con
      // las vistas existentes; el detalle con montos va en `aliadosDetalle`.
      aliados: aliadosLimpios.map(a => a.nombre),
      aliadosDetalle: aliadosLimpios,
      monto: totales.montoTotal,
      municipios: [...new Set(iesLimpias.map(ie => ie.municipio))],
      instituciones: iesLimpias,
      asignacionesPlaneadas: totales.asignaciones,
      coberturaTotal: totales.cobertura
    }, asignaciones);
  }
  return /*#__PURE__*/React.createElement(Modal, {
    open: true,
    onClose: onClose,
    title: "Nuevo proyecto formalizado",
    size: "xl"
  }, /*#__PURE__*/React.createElement("div", {
    className: "np-form"
  }, /*#__PURE__*/React.createElement("div", {
    className: "field"
  }, /*#__PURE__*/React.createElement("label", null, "Nombre del proyecto"), /*#__PURE__*/React.createElement("input", {
    className: "input",
    value: f.name,
    autoFocus: true,
    onChange: e => set('name', e.target.value),
    placeholder: "Ej. TCREA Labs"
  })), /*#__PURE__*/React.createElement("div", {
    className: "grid g-2",
    style: {
      gap: 12
    }
  }, /*#__PURE__*/React.createElement("div", {
    className: "field"
  }, /*#__PURE__*/React.createElement("label", null, "Tipo"), /*#__PURE__*/React.createElement("select", {
    className: "select",
    value: f.tipoProyecto,
    onChange: e => set('tipoProyecto', e.target.value)
  }, /*#__PURE__*/React.createElement("option", null, "Proyecto externo"), /*#__PURE__*/React.createElement("option", null, "Proyecto Interno"))), /*#__PURE__*/React.createElement("div", {
    className: "field"
  }, /*#__PURE__*/React.createElement("label", null, "Financiaci\xF3n"), /*#__PURE__*/React.createElement("select", {
    className: "select",
    value: f.financiacion,
    onChange: e => set('financiacion', e.target.value)
  }, /*#__PURE__*/React.createElement("option", null, "Mixta"), /*#__PURE__*/React.createElement("option", null, "Aliado"), /*#__PURE__*/React.createElement("option", null, "FMO"), /*#__PURE__*/React.createElement("option", null, "Donaci\xF3n")))), /*#__PURE__*/React.createElement("div", {
    className: "field"
  }, /*#__PURE__*/React.createElement("label", null, "Programas involucrados"), /*#__PURE__*/React.createElement("div", {
    className: "np-chips"
  }, PROGRAMAS.map(p => /*#__PURE__*/React.createElement("button", {
    key: p,
    type: "button",
    className: `np-chip ${f.programas.includes(p) ? 'on' : ''}`,
    onClick: () => toggleEnLista('programas', p)
  }, /*#__PURE__*/React.createElement(ProgramDot, {
    programa: p,
    size: 7
  }), " ", p))), f.programas.length === 0 && /*#__PURE__*/React.createElement("div", {
    className: "np-hint"
  }, "Selecciona uno o m\xE1s programas.")), /*#__PURE__*/React.createElement("div", {
    className: "field"
  }, /*#__PURE__*/React.createElement("label", null, "Modalidad"), /*#__PURE__*/React.createElement("div", {
    className: "np-chips"
  }, MODALIDADES_PROYECTO.map(m => /*#__PURE__*/React.createElement("button", {
    key: m,
    type: "button",
    className: `np-chip ${f.modalidades.includes(m) ? 'on' : ''}`,
    onClick: () => toggleEnLista('modalidades', m)
  }, m)))), /*#__PURE__*/React.createElement("div", {
    className: "grid g-2",
    style: {
      gap: 12
    }
  }, /*#__PURE__*/React.createElement("div", {
    className: "field"
  }, /*#__PURE__*/React.createElement("label", null, "Inicio"), /*#__PURE__*/React.createElement("input", {
    type: "date",
    className: "input",
    value: f.inicio,
    onChange: e => set('inicio', e.target.value)
  })), /*#__PURE__*/React.createElement("div", {
    className: "field"
  }, /*#__PURE__*/React.createElement("label", null, "Fin"), /*#__PURE__*/React.createElement("input", {
    type: "date",
    className: "input",
    value: f.fin,
    onChange: e => set('fin', e.target.value)
  }), fechasInvalidas && /*#__PURE__*/React.createElement("div", {
    className: "np-err"
  }, "La fecha de fin es anterior al inicio."))), /*#__PURE__*/React.createElement("div", {
    className: "np-section"
  }, /*#__PURE__*/React.createElement("div", {
    className: "np-section-hd"
  }, /*#__PURE__*/React.createElement("span", {
    className: "np-section-t"
  }, "Aliados y montos aportados"), /*#__PURE__*/React.createElement("span", {
    className: "np-count"
  }, aliados.length, " de ", MAX_ALIADOS)), aliados.map((a, i) => /*#__PURE__*/React.createElement("div", {
    key: a.id,
    className: "np-ali-row"
  }, /*#__PURE__*/React.createElement("div", {
    className: "field"
  }, /*#__PURE__*/React.createElement("label", null, "Aliado ", i + 1), /*#__PURE__*/React.createElement("input", {
    className: "input",
    value: a.nombre,
    placeholder: "Nombre del aliado",
    onChange: e => setAliado(a.id, 'nombre', e.target.value)
  })), /*#__PURE__*/React.createElement("div", {
    className: "field"
  }, /*#__PURE__*/React.createElement("label", null, "Monto aportado (COP)"), /*#__PURE__*/React.createElement("input", {
    type: "number",
    min: "0",
    className: "input",
    value: a.monto,
    onChange: e => setAliado(a.id, 'monto', e.target.value)
  })), /*#__PURE__*/React.createElement("button", {
    type: "button",
    className: "np-x",
    title: "Quitar aliado",
    disabled: aliados.length === 1,
    onClick: () => delAliado(a.id)
  }, /*#__PURE__*/React.createElement(MOIcon.trash, null)))), /*#__PURE__*/React.createElement("div", {
    className: "np-section-ft"
  }, /*#__PURE__*/React.createElement("button", {
    type: "button",
    className: "np-add",
    disabled: aliados.length >= MAX_ALIADOS,
    onClick: addAliado
  }, /*#__PURE__*/React.createElement(MOIcon.plus, null), " Agregar aliado"), /*#__PURE__*/React.createElement("span", {
    className: "np-total"
  }, "Total aportado: ", /*#__PURE__*/React.createElement("b", null, "$", totales.montoTotal.toLocaleString('es-CO'))))), /*#__PURE__*/React.createElement("div", {
    className: "np-section"
  }, /*#__PURE__*/React.createElement("div", {
    className: "np-section-hd"
  }, /*#__PURE__*/React.createElement("span", {
    className: "np-section-t"
  }, "Instituciones educativas y espacios de formaci\xF3n"), /*#__PURE__*/React.createElement("span", {
    className: "np-count"
  }, instituciones.length, " de ", MAX_INSTITUCIONES)), /*#__PURE__*/React.createElement("div", {
    className: "np-hint",
    style: {
      marginBottom: 8
    }
  }, "En cada instituci\xF3n define el alcance: cu\xE1ntos clubes, bootcamps o asesor\xEDas de cada programa y la cobertura esperada. De aqu\xED se toma despu\xE9s la asignaci\xF3n operativa. Si asignas un profesional, la l\xEDnea queda vinculada a su carga de una vez; el horario puede quedar sin definir y programarse luego en Profesionales."), instituciones.map((ie, idx) => {
    const subAsig = ie.alcance.reduce((s, a) => s + (Number(a.cantidad) || 0), 0);
    const subCob = ie.alcance.reduce((s, a) => s + (Number(a.cobertura) || 0), 0);
    return /*#__PURE__*/React.createElement("div", {
      key: ie.id,
      className: "np-ie"
    }, /*#__PURE__*/React.createElement("div", {
      className: "np-ie-hd"
    }, /*#__PURE__*/React.createElement("span", {
      className: "np-ie-n"
    }, idx + 1), /*#__PURE__*/React.createElement("div", {
      className: "field",
      style: {
        flex: 2,
        minWidth: 160
      }
    }, /*#__PURE__*/React.createElement("label", null, "Instituci\xF3n o espacio de formaci\xF3n"), /*#__PURE__*/React.createElement("input", {
      className: "input",
      value: ie.nombre,
      placeholder: "Ej. I.E. Llano de C\xF3rdoba",
      onChange: e => setInst(ie.id, 'nombre', e.target.value)
    })), /*#__PURE__*/React.createElement("div", {
      className: "field",
      style: {
        flex: 1,
        minWidth: 130
      }
    }, /*#__PURE__*/React.createElement("label", null, "Municipio"), /*#__PURE__*/React.createElement("select", {
      className: "select",
      value: ie.municipio,
      onChange: e => setInst(ie.id, 'municipio', e.target.value)
    }, MUNIS.map(m => /*#__PURE__*/React.createElement("option", {
      key: m
    }, m)))), /*#__PURE__*/React.createElement("button", {
      type: "button",
      className: "np-x",
      title: "Quitar instituci\xF3n",
      disabled: instituciones.length === 1,
      onClick: () => delInst(ie.id)
    }, /*#__PURE__*/React.createElement(MOIcon.trash, null))), /*#__PURE__*/React.createElement("div", {
      className: "np-alc"
    }, ie.alcance.map(a => {
      const prof = EQUIPO.find(p => p.nombre === a.profesional);
      const calVisible = calAbierto === a.id && prof && window.WeeklySchedule;
      const WS = window.WeeklySchedule;
      return /*#__PURE__*/React.createElement("div", {
        key: a.id,
        className: "np-alc-item"
      }, /*#__PURE__*/React.createElement("div", {
        className: "np-f np-alc-nombre"
      }, /*#__PURE__*/React.createElement("label", null, "Nombre de la asignaci\xF3n"), /*#__PURE__*/React.createElement("input", {
        className: "input",
        value: a.nombre || '',
        placeholder: `Ej. Club Robótica 4to y 5to${a.cantidad > 1 ? ' — se numerará #1…#' + a.cantidad : ''}`,
        onChange: e => setLinea(ie.id, a.id, 'nombre', e.target.value)
      })), /*#__PURE__*/React.createElement("div", {
        className: "np-alc-row"
      }, /*#__PURE__*/React.createElement("div", {
        className: "np-f"
      }, /*#__PURE__*/React.createElement("label", null, "Programa"), /*#__PURE__*/React.createElement("select", {
        className: "select",
        value: a.programa,
        onChange: e => setLinea(ie.id, a.id, 'programa', e.target.value)
      }, (f.programas.length ? f.programas : PROGRAMAS).map(p => /*#__PURE__*/React.createElement("option", {
        key: p
      }, p)))), /*#__PURE__*/React.createElement("div", {
        className: "np-f"
      }, /*#__PURE__*/React.createElement("label", null, "Formato"), /*#__PURE__*/React.createElement("select", {
        className: "select",
        value: a.formato,
        onChange: e => setLinea(ie.id, a.id, 'formato', e.target.value)
      }, (window.FORMATOS_ASIGNACION || MODALIDADES_PROYECTO).map(m => /*#__PURE__*/React.createElement("option", {
        key: m
      }, m)))), /*#__PURE__*/React.createElement("div", {
        className: "np-f"
      }, /*#__PURE__*/React.createElement("label", null, "Modalidad"), /*#__PURE__*/React.createElement("select", {
        className: "select",
        value: a.modalidad,
        onChange: e => setLinea(ie.id, a.id, 'modalidad', e.target.value)
      }, (window.MODALIDADES_ASIGNACION || ['Curricular', 'Extracurricular', 'Mixta']).map(m => /*#__PURE__*/React.createElement("option", {
        key: m
      }, m)))), /*#__PURE__*/React.createElement("div", {
        className: "np-f np-f-sm"
      }, /*#__PURE__*/React.createElement("label", null, "Cantidad"), /*#__PURE__*/React.createElement("input", {
        type: "number",
        min: "0",
        className: "input",
        value: a.cantidad,
        onChange: e => setLinea(ie.id, a.id, 'cantidad', e.target.value)
      })), /*#__PURE__*/React.createElement("div", {
        className: "np-f np-f-sm"
      }, /*#__PURE__*/React.createElement("label", null, "Cobertura"), /*#__PURE__*/React.createElement("input", {
        type: "number",
        min: "0",
        className: "input",
        value: a.cobertura,
        placeholder: "est.",
        onChange: e => setLinea(ie.id, a.id, 'cobertura', e.target.value)
      })), /*#__PURE__*/React.createElement("button", {
        type: "button",
        className: "np-x sm",
        title: "Quitar l\xEDnea",
        disabled: ie.alcance.length === 1,
        onClick: () => delLinea(ie.id, a.id)
      }, "\u2715")), /*#__PURE__*/React.createElement("div", {
        className: "np-alc-prof"
      }, /*#__PURE__*/React.createElement("div", {
        className: "np-f",
        style: {
          flex: 1
        }
      }, /*#__PURE__*/React.createElement("label", null, "Profesional asignado"), /*#__PURE__*/React.createElement("select", {
        className: "select",
        value: a.profesional || '',
        onChange: e => {
          setLinea(ie.id, a.id, 'profesional', e.target.value);
          if (!e.target.value) setCalAbierto(null);
        }
      }, /*#__PURE__*/React.createElement("option", {
        value: ""
      }, "\u2014 Sin asignar \u2014"), EQUIPO.map(p => /*#__PURE__*/React.createElement("option", {
        key: p.nombre,
        value: p.nombre
      }, p.nombre)))), prof && WS && /*#__PURE__*/React.createElement("button", {
        type: "button",
        className: `np-cal-btn ${calVisible ? 'on' : ''}`,
        onClick: () => setCalAbierto(calAbierto === a.id ? null : a.id)
      }, calVisible ? 'Ocultar calendario' : 'Programar en su calendario')), calVisible && /*#__PURE__*/React.createElement("div", {
        className: "np-cal"
      }, /*#__PURE__*/React.createElement("div", {
        className: "np-cal-hint"
      }, "Calendario de ", /*#__PURE__*/React.createElement("b", null, prof.nombre), ". Clic en una franja libre para programar", /*#__PURE__*/React.createElement("b", null, " ", (ie.nombre.trim() || 'esta institución') + ' · ' + a.formato), ". Tambi\xE9n puedes dejarlo sin programar y hacerlo despu\xE9s en Profesionales."), /*#__PURE__*/React.createElement(WS, {
        prof: prof,
        projects: projects || [],
        horarios: horarios || {},
        slotDefaults: {
          programa: a.programa,
          label: (ie.nombre.trim() || '') + ' · ' + a.formato,
          municipio: ie.municipio
        },
        onChange: onSetHorario,
        onAddRecurring: onAddRecurring,
        onDeleteSeries: onDeleteSeries
      })));
    }), /*#__PURE__*/React.createElement("div", {
      className: "np-alc-ft"
    }, /*#__PURE__*/React.createElement("button", {
      type: "button",
      className: "np-add sm",
      onClick: () => addLinea(ie.id)
    }, /*#__PURE__*/React.createElement(MOIcon.plus, null), " Agregar l\xEDnea de alcance"), /*#__PURE__*/React.createElement("span", {
      className: "np-sub"
    }, subAsig, " asignaciones \xB7 ", subCob.toLocaleString('es-CO'), " estudiantes"))));
  }), /*#__PURE__*/React.createElement("button", {
    type: "button",
    className: "np-add",
    disabled: instituciones.length >= MAX_INSTITUCIONES,
    onClick: addInstitucion
  }, /*#__PURE__*/React.createElement(MOIcon.plus, null), " Agregar instituci\xF3n")), /*#__PURE__*/React.createElement("div", {
    className: "np-tot"
  }, /*#__PURE__*/React.createElement("div", {
    className: "np-tot-i"
  }, /*#__PURE__*/React.createElement("span", {
    className: "np-tot-l"
  }, "N\xFAmero de asignaciones"), /*#__PURE__*/React.createElement("span", {
    className: "np-tot-v"
  }, totales.asignaciones)), /*#__PURE__*/React.createElement("div", {
    className: "np-tot-i"
  }, /*#__PURE__*/React.createElement("span", {
    className: "np-tot-l"
  }, "Cobertura total del proyecto"), /*#__PURE__*/React.createElement("span", {
    className: "np-tot-v"
  }, totales.cobertura.toLocaleString('es-CO'))), /*#__PURE__*/React.createElement("div", {
    className: "np-tot-i"
  }, /*#__PURE__*/React.createElement("span", {
    className: "np-tot-l"
  }, "Instituciones"), /*#__PURE__*/React.createElement("span", {
    className: "np-tot-v"
  }, totales.iesConNombre)), /*#__PURE__*/React.createElement("div", {
    className: "np-tot-i"
  }, /*#__PURE__*/React.createElement("span", {
    className: "np-tot-l"
  }, "Profesionales"), /*#__PURE__*/React.createElement("span", {
    className: "np-tot-v"
  }, totales.profesionales)), /*#__PURE__*/React.createElement("div", {
    className: "np-tot-note"
  }, "Se calculan desde el alcance declarado arriba."))), /*#__PURE__*/React.createElement("div", {
    style: {
      display: 'flex',
      gap: 8,
      marginTop: 16,
      justifyContent: 'flex-end'
    }
  }, /*#__PURE__*/React.createElement("button", {
    className: "btn",
    onClick: onClose
  }, "Cancelar"), /*#__PURE__*/React.createElement("button", {
    className: "btn primary",
    disabled: !puedeCrear,
    onClick: crear
  }, /*#__PURE__*/React.createElement(MOIcon.check, null), " Crear proyecto")));
}
const PROYECTO_FORM_STYLE = `
/* Sin scroller propio: el .modal ya desplaza, y dos barras anidadas en un
   mismo diálogo confunden. */
.np-form{display:flex;flex-direction:column;gap:12px}
.np-chips{display:flex;flex-wrap:wrap;gap:6px}
.np-chip{display:inline-flex;align-items:center;gap:5px;padding:5px 10px;border-radius:999px;border:1px solid var(--border);background:var(--bg-elev);color:var(--ink-2);font:inherit;font-size:11.5px;cursor:pointer}
.np-chip:hover{border-color:var(--purple)}
.np-chip.on{border-color:var(--purple);background:var(--purple-soft);color:var(--purple);font-weight:600}
.np-hint{font-size:10.5px;color:var(--ink-3);margin-top:4px}
.np-err{font-size:10.5px;color:var(--risk);margin-top:4px}

.np-section{border:1px solid var(--border);border-radius:10px;padding:12px;background:var(--bg-soft)}
.np-section-hd{display:flex;justify-content:space-between;align-items:baseline;gap:8px;margin-bottom:8px}
.np-section-t{font-size:12px;font-weight:600;color:var(--ink)}
.np-count{font-size:10.5px;color:var(--ink-3)}
.np-section-ft{display:flex;justify-content:space-between;align-items:center;gap:10px;flex-wrap:wrap;margin-top:8px}
.np-total{font-size:11px;color:var(--ink-2)}
.np-total b{color:var(--ink)}

.np-ali-row{display:grid;grid-template-columns:minmax(0,1.6fr) minmax(0,1fr) 28px;gap:8px;align-items:end;margin-bottom:8px}
.np-x{width:28px;height:30px;border-radius:7px;border:1px solid var(--border);background:var(--bg-elev);color:var(--ink-3);display:inline-flex;align-items:center;justify-content:center;cursor:pointer;flex-shrink:0;padding:0}
.np-x:hover:not(:disabled){border-color:var(--risk);color:var(--risk)}
.np-x:disabled{opacity:.35;cursor:default}
.np-x.sm{height:26px;width:26px;font-size:11px}
.np-add{display:inline-flex;align-items:center;gap:5px;padding:6px 11px;border-radius:7px;border:1px dashed var(--purple);background:transparent;color:var(--purple);font:inherit;font-size:11.5px;font-weight:600;cursor:pointer}
.np-add:hover:not(:disabled){background:var(--purple-soft)}
.np-add:disabled{opacity:.4;cursor:default;border-color:var(--border);color:var(--ink-4)}
.np-add.sm{font-size:10.5px;padding:4px 9px}

.np-ie{border:1px solid var(--border);border-radius:9px;background:var(--bg-elev);padding:10px;margin-bottom:8px}
.np-ie-hd{display:flex;gap:8px;align-items:end;flex-wrap:wrap}
.np-ie-n{width:20px;height:20px;border-radius:50%;background:var(--purple-soft);color:var(--purple);font-size:10px;font-weight:700;display:inline-flex;align-items:center;justify-content:center;flex-shrink:0;margin-bottom:6px}
.np-alc{margin-top:10px;border-top:1px dashed var(--border);padding-top:9px}
.np-alc-item{border-bottom:1px dashed var(--line-2);padding-bottom:8px;margin-bottom:8px}
.np-alc-item:last-of-type{border-bottom:none;margin-bottom:0}
/* Cada control con su etiqueta y ancho propio: las pistas fijas de antes
   (74px/104px con selects en 1fr) recortaban "Nuevas Tecnologías",
   "Laboratorio" y los nombres de los profesionales. */
.np-alc-row{display:grid;grid-template-columns:minmax(150px,1.5fr) minmax(140px,1.3fr) minmax(76px,.6fr) minmax(86px,.7fr) 26px;gap:8px;align-items:end;margin-bottom:8px}
.np-alc-nombre{margin-bottom:8px}
.np-f{display:flex;flex-direction:column;gap:3px;min-width:0}
.np-f label{font-size:9.5px;font-weight:600;letter-spacing:.05em;text-transform:uppercase;color:var(--ink-3);white-space:nowrap}
/* Sin altura fija: la regla base de .select/.input ya aporta 8px de padding
   vertical + borde, así que forzar 30px recortaba por abajo el texto
   ("Robótica", "Clubes", "— Sin asignar —" quedaban cortados). Se ajusta el
   padding y se deja que la altura la calcule el contenido. */
.np-f .select,.np-f .input{padding:7px 9px;font-size:12px;line-height:1.5;min-width:0;width:100%;height:auto;min-height:32px}
.np-alc-prof{display:flex;align-items:end;gap:8px;flex-wrap:wrap}
.np-cal-btn{display:inline-flex;align-items:center;gap:5px;min-height:32px;padding:6px 11px;border-radius:7px;border:1px solid var(--purple);background:transparent;color:var(--purple);font:inherit;font-size:11.5px;font-weight:600;cursor:pointer;white-space:nowrap;flex-shrink:0}
.np-cal-btn:hover{background:var(--purple-soft)}
.np-cal-btn.on{background:var(--purple);color:#fff}
.np-cal{margin-top:10px;border:1px solid var(--purple);border-radius:9px;padding:10px;background:var(--bg-soft);overflow-x:auto}
.np-cal-hint{font-size:11px;color:var(--ink-2);margin-bottom:8px;line-height:1.45}
.np-cal-hint b{color:var(--ink)}
.np-alc-ft{display:flex;justify-content:space-between;align-items:center;gap:8px;flex-wrap:wrap;margin-top:4px}
.np-sub{font-size:10.5px;color:var(--ink-3)}

.np-tot{display:flex;flex-wrap:wrap;gap:14px;align-items:center;border:1px solid var(--purple);border-radius:10px;background:var(--purple-soft);padding:11px 14px}
.np-tot-i{display:flex;flex-direction:column;gap:1px}
.np-tot-l{font-size:9.5px;font-weight:600;letter-spacing:.06em;text-transform:uppercase;color:var(--ink-3)}
.np-tot-v{font-size:19px;font-weight:700;color:var(--ink);font-variant-numeric:tabular-nums;line-height:1.1}
.np-tot-note{font-size:10.5px;color:var(--ink-3);flex:1;min-width:140px;text-align:right}

@media(max-width:620px){
  .np-alc-hd{display:none}
  .np-alc-row{grid-template-columns:1fr 1fr;grid-auto-rows:auto}
  .np-ali-row{grid-template-columns:1fr 1fr}
}
`;
Object.assign(window, {
  AddFormalProjectModal,
  PROYECTO_FORM_STYLE,
  MODALIDADES_PROYECTO
});