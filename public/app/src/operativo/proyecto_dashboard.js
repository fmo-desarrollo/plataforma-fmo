/* Dashboard de proyectos (22-10-2026) — pestaña de Proyectos.
   Un proyecto a la vez (selector): su ficha, la semana de implementación
   (agendaOperativa), la asistencia de sus grupos (asisFormalDeRegistro), sus
   profesionales con su carga (cargaProfesionales) y el dinero: aporte de los
   aliados y flujo de ingresos de la hoja Ingresos 2026 (INGRESOS_2026, que solo
   llega completa a admin, dirección y coordinación). */

/* Proyecto → fuentes de la hoja Ingresos 2026. La hoja está por aliado (fuente),
   no por proyecto: esta tabla las relaciona. Las marcadas «por confirmar» se
   asociaron por nombre y monto; corríjalas aquí si no corresponden. */
window.PROYECTO_FUENTES_INGRESOS = {
  'TCREA Labs': ['Fundación Quintana'],
  'Clubes de Robótica de la Alcaldía de Medellín': ['Secretaría de Educación – Alcaldía de Medellín (Clubes de robótica)'],
  'Clubes de Habilidades Digitales del Siglo XXI': ['Alcaldía de Medellín – Clubes de Habilidades Digitales'],
  'Alianza por la Educación - La Ceja': ['Secretaría de Educación – Alcaldía de La Ceja (ASENRED)'],
  'Alianza por la Educación - El Carmen': ['Secretaría de Educación – Alcaldía de El Carmen de Viboral'],
  'Alianza por la Educación - El Retiro': ['Secretaría de Educación – Alcaldía de El Retiro'],
  'Alianza por la Educación - Coopprogresa': ['Coopprogresa'],
  'Alianza por la Educación - Corporación Hogar': ['Corporación Hogar'],
  'Alianza por la Educación - Barbosa': ['Municipio de Barbosa'],
  'Vacacionales en La Ceja - Junio y Julio': ['Corporación Bedoya'],
  'Clubes de Robótica con enfoque ambiental en El Carmen de Viboral': ['Fundación Benedikta'],
  'Vacacional La Ceja - Octubre': ['Fundación Nicolás Jordán – Vacacional octubre'],
  'Club de Robótica en La Ceja y El Carmen': ['Fundación Nicolás Jordán – Club de robótica La Ceja / El Carmen'],
  'Club de Robótica e Inglés - Altavista': ['Fundación Ratón de Biblioteca – Altavista'],
  'Clubes de Inglés Fundación Ratón de Biblioteca': ['Fundación Ratón de Biblioteca – Clubes de Inglés'],
  'Habilidades para la Vida en Medellín, La Ceja y El Carmen': ['Fundación Sofía Pérez de Soto'],
  // Por confirmar con Desarrollo Institucional:
  'Laboratorio 3D Nuquí': ['Nuquí'],
  'Manos y Mentes Robóticas': ['Escuela de La Pedrera (Nariño) – Donación FSPS', 'Joe Hawkins'],
  'Club de Robótica Continuidad La Ceja': ['Corporación Bedoya – Club de Robótica La Ceja']
};
window.PROYECTO_FUENTES_POR_CONFIRMAR = ['Laboratorio 3D Nuquí', 'Manos y Mentes Robóticas', 'Club de Robótica Continuidad La Ceja'];

/* Entregables e informes al aliado (22-10-2026): lista guardada en el proyecto
   formalizado (formalProjects[i].entregables). Edita Administración; eliminar,
   los gestores (fmoPuedeEliminar). Estados: Pendiente, En elaboración, Entregado, Aprobado. */
const PDP_ESTADOS_ENT = ['Pendiente', 'En elaboración', 'Entregado', 'Aprobado'];
const PDP_COLOR_ENT = {
  'Pendiente': '#E0852C',
  'En elaboración': '#2CACD0',
  'Entregado': '#1F8A5B',
  'Aprobado': '#7b2cbf'
};
function PdpEntregables({
  proyecto,
  puedeEditar,
  puedeEliminar,
  guardar
}) {
  const lista = (proyecto.entregables || []).slice().sort((a, b) => String(a.fecha || '9').localeCompare(String(b.fecha || '9')));
  const [edit, setEdit] = React.useState(null); // entregable en edición (o nuevo)
  const hoyISO = new Date().toISOString().slice(0, 10);
  const enDias = f => f ? Math.round((new Date(f + 'T12:00:00') - new Date(hoyISO + 'T12:00:00')) / 864e5) : null;
  const cerrado = e => e.estado === 'Entregado' || e.estado === 'Aprobado';
  const fechaTxt = f => f ? new Date(f + 'T12:00:00').toLocaleDateString('es-CO', {
    day: 'numeric',
    month: 'short',
    year: 'numeric'
  }) : 'Sin fecha';
  const grabar = () => {
    const e = {
      ...edit,
      nombre: (edit.nombre || '').trim()
    };
    if (!e.nombre) return;
    const id = e.id || 'ent-' + Date.now().toString(36);
    guardar([...lista.filter(x => x.id !== id), {
      ...e,
      id
    }]);
    setEdit(null);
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
      gap: 10,
      marginBottom: 8
    }
  }, /*#__PURE__*/React.createElement("div", {
    className: "card-title",
    style: {
      margin: 0
    }
  }, "Entregables e informes al aliado"), /*#__PURE__*/React.createElement("div", {
    style: {
      flex: 1
    }
  }), puedeEditar && /*#__PURE__*/React.createElement("button", {
    className: "btn sm",
    onClick: () => setEdit({
      nombre: '',
      tipo: 'Informe',
      fecha: '',
      estado: 'Pendiente',
      responsable: '',
      nota: ''
    })
  }, /*#__PURE__*/React.createElement(MOIcon.plus, null), " Agregar entregable")), lista.length ? /*#__PURE__*/React.createElement("div", {
    style: {
      overflowX: 'auto'
    }
  }, /*#__PURE__*/React.createElement("table", {
    className: "table"
  }, /*#__PURE__*/React.createElement("thead", null, /*#__PURE__*/React.createElement("tr", null, /*#__PURE__*/React.createElement("th", null, "Entregable"), /*#__PURE__*/React.createElement("th", null, "Tipo"), /*#__PURE__*/React.createElement("th", null, "Fecha"), /*#__PURE__*/React.createElement("th", null, "Estado"), /*#__PURE__*/React.createElement("th", null, "Responsable"), /*#__PURE__*/React.createElement("th", null, "Nota"), puedeEditar && /*#__PURE__*/React.createElement("th", {
    style: {
      width: 70
    }
  }))), /*#__PURE__*/React.createElement("tbody", null, lista.map(e => {
    const d = enDias(e.fecha);
    const vencido = !cerrado(e) && d != null && d < 0;
    return /*#__PURE__*/React.createElement("tr", {
      key: e.id
    }, /*#__PURE__*/React.createElement("td", {
      className: "name"
    }, e.nombre), /*#__PURE__*/React.createElement("td", {
      className: "small"
    }, e.tipo || '—'), /*#__PURE__*/React.createElement("td", {
      className: "small",
      style: {
        color: vencido ? 'var(--risk, #C0392B)' : undefined,
        whiteSpace: 'nowrap'
      }
    }, fechaTxt(e.fecha), !cerrado(e) && d != null ? d < 0 ? ` · vencido hace ${-d} d` : d <= 15 ? ` · en ${d} d` : '' : ''), /*#__PURE__*/React.createElement("td", null, /*#__PURE__*/React.createElement("span", {
      className: "pdp-estado"
    }, /*#__PURE__*/React.createElement("i", {
      style: {
        background: PDP_COLOR_ENT[e.estado] || '#9aa3ab'
      }
    }), e.estado)), /*#__PURE__*/React.createElement("td", {
      className: "small"
    }, e.responsable || '—'), /*#__PURE__*/React.createElement("td", {
      className: "small muted"
    }, e.nota || ''), puedeEditar && /*#__PURE__*/React.createElement("td", {
      style: {
        whiteSpace: 'nowrap'
      }
    }, /*#__PURE__*/React.createElement("button", {
      className: "icon-btn",
      title: "Editar entregable",
      onClick: () => setEdit({
        ...e
      })
    }, /*#__PURE__*/React.createElement(MOIcon.pencil, null)), puedeEliminar && /*#__PURE__*/React.createElement("button", {
      className: "icon-btn",
      title: "Eliminar entregable",
      onClick: () => {
        if (confirm(`¿Eliminar el entregable «${e.nombre}»?`)) guardar(lista.filter(x => x.id !== e.id));
      }
    }, /*#__PURE__*/React.createElement(MOIcon.trash, null))));
  })))) : /*#__PURE__*/React.createElement("div", {
    className: "empty",
    style: {
      padding: '18px 10px'
    }
  }, "Sin entregables registrados.", puedeEditar ? ' Use «Agregar entregable» para registrar informes, actas o productos comprometidos con el aliado.' : ''), edit && /*#__PURE__*/React.createElement(Modal, {
    open: true,
    onClose: () => setEdit(null),
    title: edit.id ? 'Editar entregable' : 'Nuevo entregable'
  }, /*#__PURE__*/React.createElement("div", {
    className: "field",
    style: {
      marginBottom: 10
    }
  }, /*#__PURE__*/React.createElement("label", null, "Entregable"), /*#__PURE__*/React.createElement("input", {
    className: "input",
    value: edit.nombre,
    placeholder: "Ej.: Informe trimestral de avance",
    onChange: ev => setEdit(x => ({
      ...x,
      nombre: ev.target.value
    }))
  })), /*#__PURE__*/React.createElement("div", {
    className: "grid g-2",
    style: {
      marginBottom: 10
    }
  }, /*#__PURE__*/React.createElement("div", {
    className: "field"
  }, /*#__PURE__*/React.createElement("label", null, "Tipo"), /*#__PURE__*/React.createElement("select", {
    className: "select",
    value: edit.tipo || 'Informe',
    onChange: ev => setEdit(x => ({
      ...x,
      tipo: ev.target.value
    }))
  }, ['Informe', 'Acta', 'Evidencias', 'Producto', 'Factura o cuenta de cobro', 'Otro'].map(t => /*#__PURE__*/React.createElement("option", {
    key: t
  }, t)))), /*#__PURE__*/React.createElement("div", {
    className: "field"
  }, /*#__PURE__*/React.createElement("label", null, "Fecha de entrega"), /*#__PURE__*/React.createElement("input", {
    type: "date",
    className: "input",
    value: edit.fecha || '',
    onChange: ev => setEdit(x => ({
      ...x,
      fecha: ev.target.value
    }))
  })), /*#__PURE__*/React.createElement("div", {
    className: "field"
  }, /*#__PURE__*/React.createElement("label", null, "Estado"), /*#__PURE__*/React.createElement("select", {
    className: "select",
    value: edit.estado || 'Pendiente',
    onChange: ev => setEdit(x => ({
      ...x,
      estado: ev.target.value
    }))
  }, PDP_ESTADOS_ENT.map(t => /*#__PURE__*/React.createElement("option", {
    key: t
  }, t)))), /*#__PURE__*/React.createElement("div", {
    className: "field"
  }, /*#__PURE__*/React.createElement("label", null, "Responsable"), /*#__PURE__*/React.createElement("input", {
    className: "input",
    value: edit.responsable || '',
    onChange: ev => setEdit(x => ({
      ...x,
      responsable: ev.target.value
    }))
  }))), /*#__PURE__*/React.createElement("div", {
    className: "field",
    style: {
      marginBottom: 12
    }
  }, /*#__PURE__*/React.createElement("label", null, "Nota"), /*#__PURE__*/React.createElement("input", {
    className: "input",
    value: edit.nota || '',
    placeholder: "Opcional",
    onChange: ev => setEdit(x => ({
      ...x,
      nota: ev.target.value
    }))
  })), /*#__PURE__*/React.createElement("div", {
    style: {
      display: 'flex',
      justifyContent: 'flex-end',
      gap: 8
    }
  }, /*#__PURE__*/React.createElement("button", {
    className: "btn",
    onClick: () => setEdit(null)
  }, "Cancelar"), /*#__PURE__*/React.createElement("button", {
    className: "btn primary",
    disabled: !(edit.nombre || '').trim(),
    onClick: grabar
  }, /*#__PURE__*/React.createElement(MOIcon.check, null), " Guardar"))));
}

/* Horario de la semana (solo lectura): días en columnas, horas en filas y cada
   sesión como bloque del color de su programa. Las sesiones que se cruzan en
   el mismo día se reparten el ancho. Lo usan el Dashboard de proyectos y
   Municipios. `extra(s)` = línea adicional del bloque (p. ej. el proyecto). */
function HorarioSemana({
  sesiones,
  lunes,
  extra
}) {
  const PM = window.PROGRAM_META || {};
  const DIAS = ['Lunes', 'Martes', 'Miércoles', 'Jueves', 'Viernes', 'Sábado'];
  const PX = 46; // alto de una hora
  const hora = h => {
    const H = Math.floor(h),
      m = Math.round((h - H) * 60);
    return (H > 12 ? H - 12 : H) + (m ? ':' + String(m).padStart(2, '0') : '') + (H >= 12 ? ' pm' : ' am');
  };
  const conHora = sesiones.filter(s => s.start != null && s.end != null && s.day >= 0 && s.day < 6);
  const sinHora = sesiones.filter(s => !conHora.includes(s));
  const h0 = Math.min(7, ...conHora.map(s => Math.floor(s.start)));
  const h1 = Math.max(17, ...conHora.map(s => Math.ceil(s.end)));
  const fechaDia = d => {
    if (!lunes) return '';
    const x = new Date(lunes);
    x.setDate(x.getDate() + d);
    return x.toLocaleDateString('es-CO', {
      day: 'numeric',
      month: 'short'
    });
  };
  // Carriles por día: cada sesión toma el primer carril libre; el ancho se
  // divide entre los carriles del grupo de sesiones que se cruzan.
  const porDia = DIAS.map((_, d) => {
    const ss = conHora.filter(s => s.day === d).sort((a, b) => a.start - b.start || b.end - a.end);
    const out = [];
    let grupo = [],
      finGrupo = -1;
    const cerrar = () => {
      const n = Math.max(1, ...grupo.map(g => g.carril + 1));
      grupo.forEach(g => {
        g.n = n;
        out.push(g);
      });
      grupo = [];
    };
    ss.forEach(s => {
      if (s.start >= finGrupo && grupo.length) cerrar();
      const ocupados = grupo.filter(g => g.s.end > s.start).map(g => g.carril);
      let c = 0;
      while (ocupados.includes(c)) c++;
      grupo.push({
        s,
        carril: c
      });
      finGrupo = Math.max(finGrupo, s.end);
    });
    if (grupo.length) cerrar();
    return out;
  });
  const bloque = (s, estilo) => {
    const det = [s.asig && s.asig.nombre && s.asig.nombre !== s.institucion ? s.asig.nombre : '', s.personas.join(', ') || 'sin responsable', extra ? extra(s) : ''].filter(Boolean);
    const titulo = [s.programa, s.institucion, ...det, s.start != null ? `${hora(s.start)} – ${hora(s.end)}` : 'Hora por confirmar', s.municipio, s.estimado ? 'Franja estimada: el horario no trae hora exacta' : ''].filter(Boolean).join('\n');
    return /*#__PURE__*/React.createElement("div", {
      className: 'hsem-blq' + (s.estimado ? ' est' : ''),
      style: {
        ...estilo,
        '--c': (PM[s.programa] || {}).color || '#7b2cbf'
      },
      title: titulo
    }, /*#__PURE__*/React.createElement("b", null, s.institucion || s.programa), s.start != null && /*#__PURE__*/React.createElement("span", null, hora(s.start), " \u2013 ", hora(s.end), s.estimado ? ' *' : ''), det.map((x, i) => /*#__PURE__*/React.createElement("span", {
      key: i
    }, x)));
  };
  return /*#__PURE__*/React.createElement(React.Fragment, null, /*#__PURE__*/React.createElement("div", {
    className: "hsem-wrap"
  }, /*#__PURE__*/React.createElement("div", {
    className: "hsem",
    style: {
      '--hsem-h': PX + 'px'
    }
  }, /*#__PURE__*/React.createElement("div", {
    className: "hsem-hd"
  }), DIAS.map((d, i) => /*#__PURE__*/React.createElement("div", {
    key: d,
    className: "hsem-hd"
  }, d, /*#__PURE__*/React.createElement("small", null, fechaDia(i)))), /*#__PURE__*/React.createElement("div", {
    className: "hsem-horas",
    style: {
      height: (h1 - h0) * PX
    }
  }, Array.from({
    length: h1 - h0
  }, (_, i) => i > 0 && /*#__PURE__*/React.createElement("span", {
    key: i,
    style: {
      top: i * PX
    }
  }, hora(h0 + i)))), porDia.map((lista, d) => /*#__PURE__*/React.createElement("div", {
    key: d,
    className: "hsem-dia",
    style: {
      height: (h1 - h0) * PX
    }
  }, lista.map(({
    s,
    carril,
    n
  }, i) => /*#__PURE__*/React.createElement(React.Fragment, {
    key: i
  }, bloque(s, {
    top: (s.start - h0) * PX + 1,
    height: Math.max(22, (s.end - s.start) * PX - 3),
    left: `calc(${carril * 100 / n}% + 2px)`,
    width: `calc(${100 / n}% - 4px)`
  }))))))), sinHora.length > 0 && /*#__PURE__*/React.createElement(React.Fragment, null, /*#__PURE__*/React.createElement("div", {
    className: "small muted",
    style: {
      marginTop: 8
    }
  }, "Sin hora definida esta semana:"), /*#__PURE__*/React.createElement("div", {
    className: "hsem-sinhora"
  }, sinHora.map((s, i) => /*#__PURE__*/React.createElement(React.Fragment, {
    key: i
  }, bloque(s, {}))))));
}
window.HorarioSemana = HorarioSemana;
function ProyectoDashboard({
  data,
  setData,
  role
}) {
  const nk = s => String(s || '').toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').trim();
  const personas = s => window.personasDeAsignacion({
    persona: s
  }); // regla única (data.jsx)
  const formales = data.formalProjects || window.PROYECTOS_2026 || [];
  const asigs = data.projects || [];
  const formalDe = p => (window.asisFormalDeAsignacion ? window.asisFormalDeAsignacion(p) : p.proyecto) || '';
  // Por defecto: el proyecto con más asignaciones vigentes.
  const conteo = React.useMemo(() => {
    const c = {};
    asigs.forEach(a => {
      if (a.estado !== 'Cerrado') {
        const n = formalDe(a);
        c[n] = (c[n] || 0) + 1;
      }
    });
    return c;
  }, [asigs]);
  const ordenados = React.useMemo(() => [...formales].sort((a, b) => String(a.name).localeCompare(String(b.name), 'es')), [formales]);
  const [sel, setSel] = React.useState(() => {
    try {
      const g = localStorage.getItem('fmo_proy_dash');
      if (g && formales.some(p => p.name === g)) return g;
    } catch (e) {}
    return ([...formales].sort((a, b) => (conteo[b.name] || 0) - (conteo[a.name] || 0))[0] || {}).name || '';
  });
  const elegir = n => {
    setSel(n);
    try {
      localStorage.setItem('fmo_proy_dash', n);
    } catch (e) {}
  };
  const [semana, setSemana] = React.useState(() => window.mondayOf(new Date()));
  const P = formales.find(p => p.name === sel) || formales[0] || {};
  const mias = asigs.filter(a => nk(formalDe(a)) === nk(P.name));
  const vigentes = mias.filter(a => a.estado !== 'Cerrado');
  const f1 = v => (Math.round(v * 10) / 10).toLocaleString('es-CO');
  const M = v => window.fmtMillones ? window.fmtMillones(v) : '$' + Math.round(v).toLocaleString('es-CO');
  const fecha = iso => iso ? new Date(iso + 'T12:00:00').toLocaleDateString('es-CO', {
    day: 'numeric',
    month: 'short',
    year: 'numeric'
  }) : '—';
  const PM = window.PROGRAM_META || {};

  // Vigencia del proyecto (si tiene fechas).
  const hoy = new Date();
  const ini = P.inicio ? new Date(P.inicio + 'T12:00:00') : null,
    fin = P.fin ? new Date(P.fin + 'T12:00:00') : null;
  const pctTiempo = ini && fin && fin > ini ? Math.max(0, Math.min(100, Math.round((hoy - ini) / (fin - ini) * 100))) : null;

  // Semana de implementación: sesiones de la agenda que pertenecen a este proyecto.
  const ag = React.useMemo(() => window.agendaOperativa ? window.agendaOperativa(data, semana, 'semana') : {
    sesiones: [],
    sinHorarioLista: []
  }, [data, semana]);
  const delProyecto = s => s.asig && nk(formalDe(s.asig)) === nk(P.name);
  const sesiones = ag.sesiones.filter(delProyecto).sort((a, b) => a.day - b.day || (a.start || 0) - (b.start || 0));
  const sinHorario = (ag.sinHorarioLista || []).filter(a => nk(formalDe(a)) === nk(P.name));
  const horasSemana = sesiones.reduce((s, x) => s + (x.horas || 0), 0);
  const DIAS = ['Lunes', 'Martes', 'Miércoles', 'Jueves', 'Viernes', 'Sábado'];
  const hora = h => {
    if (h == null) return 'Por confirmar';
    const H = Math.floor(h),
      m = Math.round((h - H) * 60);
    return (H > 12 ? H - 12 : H) + ':' + String(m).padStart(2, '0') + (H >= 12 ? ' pm' : ' am');
  };

  // Asistencia de los grupos del proyecto.
  const D = window.asistenciaEfectiva ? window.asistenciaEfectiva() : window.ASISTENCIA_DATA || {
    weekLabels: [],
    records: []
  };
  const labels = D.weekLabels || [];
  const iC = D.semanaCerrada != null ? Math.min(D.semanaCerrada, labels.length - 1) : labels.length - 1;
  const renglones = D.records.map((r, i) => ({
    r,
    i
  })).filter(x => nk(window.asisFormalDeRegistro ? window.asisFormalDeRegistro(x.r) : x.r.proyecto) === nk(P.name));
  const serie = labels.map((_, i) => renglones.reduce((s, x) => s + ((x.r.series || [])[i] || 0), 0));
  const porInst = {};
  renglones.forEach(({
    r
  }) => {
    porInst[r.institucion] = porInst[r.institucion] || labels.map(() => 0);
    (r.series || []).forEach((v, i) => porInst[r.institucion][i] += v || 0);
  });
  const cobertura = window.coberturaPorActividad(renglones.map(x => x.r), 'series').total; // máx. por actividad
  const grupos = renglones.map(({
    r,
    i
  }) => ({
    r,
    nivel: window.asisNivelRenglon ? window.asisNivelRenglon(r, iC, P.name) : null,
    profs: window.asisProfesionalesDe ? window.asisProfesionalesDe(r, i) : [],
    ultima: (r.series || [])[iC] || 0
  })).sort((a, b) => (b.nivel && b.nivel.avg || 0) - (a.nivel && a.nivel.avg || 0));
  const conNivel = grupos.filter(g => g.nivel && g.nivel.avg != null);
  const nivelProm = conNivel.length ? conNivel.reduce((s, g) => s + g.nivel.avg, 0) / conNivel.length : null;
  const nivelDe = v => window.asisNivelDe ? window.asisNivelDe(v) : {
    label: '',
    color: '#9aa3ab'
  };

  // Profesionales del proyecto y su carga.
  const CARGA = React.useMemo(() => window.cargaProfesionales ? window.cargaProfesionales(data, semana) : {}, [data, semana]);
  const JORNADA = window.JORNADA_SEMANAL || 42;
  // Responsables de las asignaciones y, además, quien dicta sesiones del proyecto
  // según su calendario (aunque la asignación aún no lo tenga como responsable).
  // «A definir», «Por definir»…: texto de relleno de asignaciones sin responsable, no personas.
  const real = n => !/^(a|por) definir$|^sin (asignar|responsable)$|^pendiente$/i.test(nk(n));
  const personasReales = s => personas(s).filter(real);
  const nombresProf = [...new Set([...vigentes.flatMap(a => personasReales(a.persona)), ...sesiones.flatMap(s => s.personas.filter(real))])];
  // Horas sin horario legible: misma estimación por formato que la carga horaria
  // (club 2 h; bootcamp 1 h, o 4 h si es semanal), repartida entre responsables.
  const estimadaDe = a => {
    const f = nk(a.formato || a.modalidad),
      fr = nk(a.frecuencia);
    return /bootcamp/.test(f) ? /seman/.test(fr) ? 4 : 1 : 2;
  };
  const profs = nombresProf.map(n => {
    const programadas = sesiones.filter(s => s.personas.some(x => nk(x) === nk(n))).reduce((s, x) => s + (x.horas || 0) / Math.max(1, x.personas.length), 0);
    const estimadas = sinHorario.filter(a => personasReales(a.persona).some(x => nk(x) === nk(n))).reduce((s, a) => s + estimadaDe(a) / Math.max(1, personasReales(a.persona).length), 0);
    const c = CARGA[n] || {
      horas: 0,
      estimada: false
    };
    const g = grupos.filter(x => x.profs.some(y => nk(y) === nk(n)) && x.nivel && x.nivel.avg != null);
    return {
      n,
      asignaciones: vigentes.filter(a => personasReales(a.persona).some(x => nk(x) === nk(n))).length,
      enProy: programadas + estimadas,
      enProyEstimada: estimadas > programadas,
      total: c.horas || 0,
      estimada: c.estimada,
      nivel: g.length ? g.reduce((s, x) => s + x.nivel.avg, 0) / g.length : null
    };
  }).sort((a, b) => b.enProy - a.enProy || b.asignaciones - a.asignaciones);
  const sinResponsable = vigentes.filter(a => !personasReales(a.persona).length).length;

  // Dinero: aporte de los aliados y flujo de ingresos.
  const ING = window.INGRESOS_2026;
  const verIngresos = !!ING && window.canAccess && window.canAccess(role, 'ini', 'ingresos');
  const nombresFuentes = (window.PROYECTO_FUENTES_INGRESOS || {})[P.name] || [];
  const fuentes = verIngresos ? (ING.fuentes || []).filter(f => nombresFuentes.includes(f.nombre)) : [];
  const sum = k => fuentes.reduce((s, f) => s + (Number(f[k]) || 0), 0);
  const totalEsperado = Math.max(Number(P.monto) || 0, sum('presupuesto'), sum('cierre'));
  const recibido = sum('ejecutado');
  const meses = ['Ene', 'Feb', 'Mar', 'Abr', 'May', 'Jun', 'Jul', 'Ago', 'Sep', 'Oct', 'Nov', 'Dic'];
  const mensual = meses.map((_, i) => ({
    ejec: fuentes.reduce((s, f) => s + (((f.mensual || {}).ejec || [])[i] || 0), 0),
    pres: fuentes.reduce((s, f) => s + (((f.mensual || {}).pres || [])[i] || 0), 0),
    porRecibir: fuentes.reduce((s, f) => s + (i === 9 ? f.oct || 0 : i === 10 ? f.nov || 0 : i === 11 ? f.dic || 0 : 0), 0)
  }));
  const maxMes = Math.max(1, ...mensual.map(m => Math.max(m.ejec + m.porRecibir, m.pres)));
  const estados = {};
  mias.forEach(a => {
    estados[a.estado || 'Sin estado'] = (estados[a.estado || 'Sin estado'] || 0) + 1;
  });
  const COLOR_ESTADO = {
    'En implementación': 'var(--ok)',
    'En negociación de fechas': 'var(--warn)',
    'En proceso de cierre': '#2CACD0',
    'Cerrado': '#9aa3ab'
  };

  // Entregables: se guardan en el proyecto formalizado (solo Administración edita).
  const puedeEditar = role === 'admin' && !!setData;
  const guardarEntregables = lista => setData(d => {
    const base = d.formalProjects || window.PROYECTOS_2026 || [];
    return {
      ...d,
      formalProjects: base.map(p => p.name === P.name ? {
        ...p,
        entregables: lista
      } : p)
    };
  });

  // Alertas del proyecto: lo que pide atención, de lo más urgente a lo informativo.
  const hoyISO = hoy.toISOString().slice(0, 10);
  const dias = f => Math.round((new Date(f + 'T12:00:00') - new Date(hoyISO + 'T12:00:00')) / 864e5);
  const entregables = P.entregables || [];
  const abiertos = entregables.filter(e => e.estado !== 'Entregado' && e.estado !== 'Aprobado' && e.fecha);
  const criticos = conNivel.filter(g => g.nivel.label === 'Crítico');
  const negociacion = vigentes.filter(a => a.estado === 'En negociación de fechas');
  const rezago = fuentes.filter(f => (Number(f.rezago) || 0) > 0);
  const alertas = [...(fin && dias(P.fin) < 0 && vigentes.length ? [{
    t: 'riesgo',
    x: `El proyecto terminó el ${fecha(P.fin)} y tiene ${vigentes.length} asignaciones vigentes.`
  }] : []), ...(fin && dias(P.fin) >= 0 && dias(P.fin) <= 30 ? [{
    t: 'aviso',
    x: `El proyecto termina en ${dias(P.fin)} días (${fecha(P.fin)}).`
  }] : []), ...abiertos.filter(e => dias(e.fecha) < 0).map(e => ({
    t: 'riesgo',
    x: `Entregable vencido: «${e.nombre}» (${fecha(e.fecha)}).`
  })), ...abiertos.filter(e => dias(e.fecha) >= 0 && dias(e.fecha) <= 15).map(e => ({
    t: 'aviso',
    x: `Entregable próximo: «${e.nombre}» en ${dias(e.fecha)} días.`
  })), ...(criticos.length ? [{
    t: 'riesgo',
    x: `${criticos.length} ${criticos.length === 1 ? 'grupo' : 'grupos'} con nivel de asistencia Crítico: ${criticos.slice(0, 3).map(g => g.r.institucion).join(' · ')}${criticos.length > 3 ? ' y otros' : ''}.`
  }] : []), ...(sinResponsable ? [{
    t: 'aviso',
    x: `${sinResponsable} ${sinResponsable === 1 ? 'asignación vigente sin responsable' : 'asignaciones vigentes sin responsable'}.`
  }] : []), ...(sinHorario.length ? [{
    t: 'aviso',
    x: `${sinHorario.length} ${sinHorario.length === 1 ? 'asignación sin horario legible' : 'asignaciones sin horario legible'} esta semana.`
  }] : []), ...(negociacion.length ? [{
    t: 'info',
    x: `${negociacion.length} ${negociacion.length === 1 ? 'asignación' : 'asignaciones'} en negociación de fechas.`
  }] : []), ...rezago.map(f => ({
    t: 'aviso',
    x: `Pago con rezago de ${f.nombre}: ${M(f.rezago)}${f.mesRezago ? ' (' + f.mesRezago + ')' : ''}.`
  })), ...(!ini && !fin ? [{
    t: 'info',
    x: 'El proyecto no tiene fechas de inicio y fin: regístrelas en Monitoreo › Editar información del proyecto.'
  }] : [])];

  // Mapa: municipios del proyecto con sus instituciones (por ahora, a nivel municipal).
  const munisProyecto = React.useMemo(() => {
    const m = {};
    (P.municipios || []).forEach(n => {
      m[n] = m[n] || {
        nombre: n,
        instituciones: [],
        programas: []
      };
    });
    vigentes.forEach(a => {
      if (!a.municipio) return;
      const x = m[a.municipio] = m[a.municipio] || {
        nombre: a.municipio,
        instituciones: [],
        programas: []
      };
      if (a.institucion && !x.instituciones.includes(a.institucion)) x.instituciones.push(a.institucion);
      if (a.programa && !x.programas.includes(a.programa)) x.programas.push(a.programa);
    });
    return Object.values(m);
  }, [P.name, vigentes.length]);
  if (!formales.length) return /*#__PURE__*/React.createElement("div", {
    className: "card"
  }, /*#__PURE__*/React.createElement("div", {
    className: "empty"
  }, "No hay proyectos formalizados."));
  return /*#__PURE__*/React.createElement(React.Fragment, null, /*#__PURE__*/React.createElement("div", {
    className: "filter-bar",
    style: {
      marginBottom: 12
    }
  }, /*#__PURE__*/React.createElement("span", {
    className: "small muted",
    style: {
      alignSelf: 'center'
    }
  }, "Proyecto"), /*#__PURE__*/React.createElement("select", {
    className: "select",
    style: {
      maxWidth: 520
    },
    value: P.name,
    onChange: e => elegir(e.target.value)
  }, ordenados.map(p => /*#__PURE__*/React.createElement("option", {
    key: p.name,
    value: p.name
  }, p.name, conteo[p.name] ? ` · ${conteo[p.name]} asignaciones` : '')))), /*#__PURE__*/React.createElement("div", {
    className: "card pdp-ficha",
    style: {
      marginBottom: 14
    }
  }, /*#__PURE__*/React.createElement("div", {
    style: {
      display: 'flex',
      gap: 16,
      flexWrap: 'wrap',
      alignItems: 'flex-start'
    }
  }, /*#__PURE__*/React.createElement("div", {
    style: {
      flex: '1 1 320px'
    }
  }, /*#__PURE__*/React.createElement("div", {
    className: "pdp-nombre"
  }, P.name), /*#__PURE__*/React.createElement("div", {
    className: "small muted"
  }, P.tipoProyecto || 'Proyecto', " \xB7 Financiaci\xF3n ", String(P.financiacion || '—').toLowerCase()), /*#__PURE__*/React.createElement("div", {
    style: {
      display: 'flex',
      flexWrap: 'wrap',
      gap: 5,
      marginTop: 8
    }
  }, (P.aliados || []).map(a => /*#__PURE__*/React.createElement("span", {
    key: a,
    className: "badge"
  }, a)), (P.municipios || []).map(m => /*#__PURE__*/React.createElement("span", {
    key: m,
    className: "badge pdp-muni"
  }, m)))), /*#__PURE__*/React.createElement("div", {
    style: {
      flex: '0 1 300px'
    }
  }, /*#__PURE__*/React.createElement("div", {
    className: "small muted"
  }, "Vigencia"), /*#__PURE__*/React.createElement("div", {
    style: {
      fontWeight: 600
    }
  }, ini || fin ? `${fecha(P.inicio)} › ${fecha(P.fin)}` : 'Sin fechas registradas'), pctTiempo != null && /*#__PURE__*/React.createElement(React.Fragment, null, /*#__PURE__*/React.createElement("div", {
    className: "pdp-barra",
    style: {
      marginTop: 6
    }
  }, /*#__PURE__*/React.createElement("i", {
    style: {
      width: pctTiempo + '%'
    }
  })), /*#__PURE__*/React.createElement("div", {
    className: "small muted"
  }, pctTiempo, "% del tiempo transcurrido")), /*#__PURE__*/React.createElement("div", {
    style: {
      display: 'flex',
      flexWrap: 'wrap',
      gap: 6,
      marginTop: 8
    }
  }, Object.entries(estados).map(([e, n]) => /*#__PURE__*/React.createElement("span", {
    key: e,
    className: "pdp-estado"
  }, /*#__PURE__*/React.createElement("i", {
    style: {
      background: COLOR_ESTADO[e] || '#9aa3ab'
    }
  }), e, " \xB7 ", n)))))), /*#__PURE__*/React.createElement("div", {
    className: "kpi-grid",
    style: {
      marginBottom: 14
    }
  }, /*#__PURE__*/React.createElement(StatBlock, {
    label: "Asignaciones vigentes",
    value: vigentes.length,
    color: "#7b2cbf",
    sub: `${mias.length} en total · ${sinResponsable} sin responsable`
  }), /*#__PURE__*/React.createElement(StatBlock, {
    label: "Profesionales",
    value: nombresProf.length,
    color: "#013a52",
    sub: "responsables o con sesiones en su calendario"
  }), /*#__PURE__*/React.createElement(StatBlock, {
    label: "Instituciones",
    value: new Set(vigentes.map(a => nk(a.institucion)).filter(Boolean)).size,
    color: "#2CACD0",
    sub: `${(P.municipios || []).length} municipios`
  }), /*#__PURE__*/React.createElement(StatBlock, {
    label: "Cobertura directa",
    value: cobertura,
    color: "#abd037",
    sub: "m\xE1x. semanal por actividad"
  }), /*#__PURE__*/React.createElement(StatBlock, {
    label: "Nivel de asistencia",
    value: nivelProm != null ? f1(nivelProm) : '—',
    color: nivelProm != null ? nivelDe(nivelProm).color : '#9aa3ab',
    sub: nivelProm != null ? `${nivelDe(nivelProm).label} · promedio de ${conNivel.length} grupos` : 'Sin datos'
  }), /*#__PURE__*/React.createElement(StatBlock, {
    label: "Horas esta semana",
    value: f1(horasSemana),
    unit: "h",
    color: "#E0852C",
    sub: `${sesiones.length} sesiones${sinHorario.length ? ` · ${sinHorario.length} sin horario` : ''}`
  }), /*#__PURE__*/React.createElement(StatBlock, {
    label: "Monto del proyecto",
    value: M(Number(P.monto) || 0),
    color: "#5F7D0C",
    sub: `${(P.aliadosDetalle || []).length} aliados`
  }), verIngresos && /*#__PURE__*/React.createElement(StatBlock, {
    label: "Recibido",
    value: fuentes.length ? M(recibido) : '—',
    color: "#1F8A5B",
    sub: fuentes.length ? `${totalEsperado ? Math.round(recibido / totalEsperado * 100) : 0}% de ${M(totalEsperado)}` : 'Sin fuente en la hoja de Ingresos'
  })), /*#__PURE__*/React.createElement("div", {
    className: "grid g-side",
    style: {
      marginBottom: 14
    }
  }, /*#__PURE__*/React.createElement("div", {
    className: "card"
  }, /*#__PURE__*/React.createElement("div", {
    className: "card-title"
  }, "Alertas del proyecto"), alertas.length ? /*#__PURE__*/React.createElement("div", {
    className: "pdp-alertas"
  }, alertas.map((a, i) => /*#__PURE__*/React.createElement("div", {
    key: i,
    className: 'pdp-alerta ' + a.t
  }, /*#__PURE__*/React.createElement("i", null), a.x))) : /*#__PURE__*/React.createElement("div", {
    className: "empty",
    style: {
      padding: '18px 10px'
    }
  }, "Sin alertas: el proyecto no tiene pendientes que requieran atenci\xF3n.")), /*#__PURE__*/React.createElement("div", {
    className: "card"
  }, /*#__PURE__*/React.createElement("div", {
    className: "card-title"
  }, "Territorio del proyecto"), munisProyecto.length ? /*#__PURE__*/React.createElement(React.Fragment, null, /*#__PURE__*/React.createElement(ColombiaMap, {
    munis: munisProyecto,
    height: 260
  }), /*#__PURE__*/React.createElement("div", {
    className: "small muted",
    style: {
      marginTop: 4
    }
  }, munisProyecto.map(m => `${m.nombre} (${m.instituciones.length} ${m.instituciones.length === 1 ? 'institución' : 'instituciones'})`).join(' · '))) : /*#__PURE__*/React.createElement("div", {
    className: "empty",
    style: {
      padding: '18px 10px'
    }
  }, "Sin municipios registrados."))), /*#__PURE__*/React.createElement("div", {
    className: "card",
    style: {
      marginBottom: 14
    }
  }, /*#__PURE__*/React.createElement("div", {
    style: {
      display: 'flex',
      alignItems: 'center',
      gap: 10,
      flexWrap: 'wrap',
      marginBottom: 8
    }
  }, /*#__PURE__*/React.createElement("div", {
    className: "card-title",
    style: {
      margin: 0
    }
  }, "Semana del proyecto \xB7 ", window.fmtWeekRange ? window.fmtWeekRange(semana) : ''), /*#__PURE__*/React.createElement("div", {
    style: {
      flex: 1
    }
  }), /*#__PURE__*/React.createElement("button", {
    className: "btn sm",
    onClick: () => {
      const b = new Date(semana);
      b.setDate(b.getDate() - 7);
      setSemana(b);
    }
  }, "\u2039 Semana anterior"), /*#__PURE__*/React.createElement("button", {
    className: "btn sm",
    onClick: () => {
      const b = new Date(semana);
      b.setDate(b.getDate() + 7);
      setSemana(b);
    }
  }, "Semana siguiente \u203A"), /*#__PURE__*/React.createElement("button", {
    className: "btn sm ghost",
    onClick: () => setSemana(window.mondayOf(new Date()))
  }, "Esta semana")), sesiones.length ? /*#__PURE__*/React.createElement(HorarioSemana, {
    sesiones: sesiones,
    lunes: semana,
    extra: s => (P.municipios || []).length > 1 ? s.municipio : ''
  }) : /*#__PURE__*/React.createElement("div", {
    className: "empty",
    style: {
      padding: '18px 10px'
    }
  }, "No hay sesiones programadas de este proyecto en esta semana."), sinHorario.length > 0 && /*#__PURE__*/React.createElement("div", {
    className: "small muted",
    style: {
      marginTop: 8
    }
  }, sinHorario.length, " ", sinHorario.length === 1 ? 'asignación vigente no tiene' : 'asignaciones vigentes no tienen', " horario legible: ", sinHorario.slice(0, 4).map(a => a.nombre || a.institucion).join(' · '), sinHorario.length > 4 ? '…' : ''), sesiones.some(s => s.estimado) && /*#__PURE__*/React.createElement("div", {
    className: "small muted"
  }, "* Franja estimada: el horario no trae hora exacta.")), /*#__PURE__*/React.createElement("div", {
    className: "grid g-side",
    style: {
      marginBottom: 14
    }
  }, /*#__PURE__*/React.createElement("div", {
    className: "card"
  }, /*#__PURE__*/React.createElement("div", {
    className: "card-title"
  }, "Asistencia del proyecto \xB7 estudiantes por semana"), renglones.length ? /*#__PURE__*/React.createElement(React.Fragment, null, /*#__PURE__*/React.createElement(LineChart, {
    labels: labels,
    area: true,
    height: 230,
    showLegend: false,
    series: [{
      name: 'Estudiantes',
      color: '#7b2cbf',
      values: serie
    }]
  }), /*#__PURE__*/React.createElement("div", {
    className: "small muted",
    style: {
      marginTop: 4
    }
  }, "\xDAltima semana cerrada (", labels[iC], "): ", /*#__PURE__*/React.createElement("b", null, (serie[iC] || 0).toLocaleString('es-CO')), " \xB7 pico ", Math.max(0, ...serie).toLocaleString('es-CO'), " \xB7 ", renglones.length, " grupos con registro")) : /*#__PURE__*/React.createElement("div", {
    className: "empty",
    style: {
      padding: '24px 10px'
    }
  }, "Este proyecto todav\xEDa no tiene asistencia registrada.")), /*#__PURE__*/React.createElement("div", {
    className: "card"
  }, /*#__PURE__*/React.createElement("div", {
    className: "card-title"
  }, "Nivel de asistencia por grupo"), conNivel.length ? /*#__PURE__*/React.createElement("div", {
    className: "pd-list"
  }, conNivel.slice(0, 8).map((g, i) => /*#__PURE__*/React.createElement("div", {
    key: i,
    className: "pd-row"
  }, /*#__PURE__*/React.createElement("div", {
    style: {
      flex: 1,
      minWidth: 0
    }
  }, /*#__PURE__*/React.createElement("div", {
    className: "pd-name"
  }, g.r.institucion), /*#__PURE__*/React.createElement("div", {
    className: "pd-sub"
  }, /*#__PURE__*/React.createElement("span", null, g.r.actividad || g.r.programa), g.profs.length ? /*#__PURE__*/React.createElement("span", null, " \xB7 ", g.profs.join(', ')) : null)), /*#__PURE__*/React.createElement("span", {
    className: "att-nivel",
    style: {
      '--nv': g.nivel.color
    }
  }, g.nivel.label, /*#__PURE__*/React.createElement("b", null, f1(g.nivel.avg)))))) : /*#__PURE__*/React.createElement("div", {
    className: "empty",
    style: {
      padding: '24px 10px'
    }
  }, "Sin grupos con nivel de asistencia (aplica a clubes y bootcamps)."), conNivel.length > 8 && /*#__PURE__*/React.createElement("div", {
    className: "small muted",
    style: {
      marginTop: 6
    }
  }, "Y ", conNivel.length - 8, " grupos m\xE1s. Ver todos en Asistencia."))), /*#__PURE__*/React.createElement("div", {
    className: "card",
    style: {
      marginBottom: 14
    }
  }, /*#__PURE__*/React.createElement("div", {
    className: "card-title"
  }, "Profesionales y carga \xB7 tope ", JORNADA, " h (Ley 2101)"), profs.length ? /*#__PURE__*/React.createElement("div", {
    style: {
      overflowX: 'auto'
    }
  }, /*#__PURE__*/React.createElement("table", {
    className: "table"
  }, /*#__PURE__*/React.createElement("thead", null, /*#__PURE__*/React.createElement("tr", null, /*#__PURE__*/React.createElement("th", null, "Profesional"), /*#__PURE__*/React.createElement("th", {
    className: "num"
  }, "Asignaciones"), /*#__PURE__*/React.createElement("th", {
    className: "num"
  }, "Horas en el proyecto"), /*#__PURE__*/React.createElement("th", null, "Carga total de la semana"), /*#__PURE__*/React.createElement("th", null, "Nivel de asistencia"))), /*#__PURE__*/React.createElement("tbody", null, profs.map(p => /*#__PURE__*/React.createElement("tr", {
    key: p.n
  }, /*#__PURE__*/React.createElement("td", null, /*#__PURE__*/React.createElement("span", {
    style: {
      display: 'inline-flex',
      alignItems: 'center',
      gap: 8
    }
  }, /*#__PURE__*/React.createElement(MOAvatar, {
    name: p.n,
    size: 24
  }), p.n)), /*#__PURE__*/React.createElement("td", {
    className: "num"
  }, p.asignaciones), /*#__PURE__*/React.createElement("td", {
    className: "num",
    title: p.enProyEstimada ? 'Mayoría estimada por formato: el horario de sus asignaciones no se puede leer' : undefined
  }, p.enProyEstimada ? '~' : '', f1(p.enProy), " h"), /*#__PURE__*/React.createElement("td", {
    style: {
      minWidth: 180
    }
  }, /*#__PURE__*/React.createElement("div", {
    className: "pdp-barra"
  }, /*#__PURE__*/React.createElement("i", {
    style: {
      width: Math.min(100, p.total / JORNADA * 100) + '%',
      background: p.total > JORNADA && !p.estimada ? 'var(--warn-deep)' : undefined
    }
  })), /*#__PURE__*/React.createElement("span", {
    className: "small muted"
  }, p.estimada ? '~' : '', f1(p.total), " de ", JORNADA, " h")), /*#__PURE__*/React.createElement("td", null, p.nivel != null ? /*#__PURE__*/React.createElement("span", {
    className: "att-nivel",
    style: {
      '--nv': nivelDe(p.nivel).color
    }
  }, nivelDe(p.nivel).label, /*#__PURE__*/React.createElement("b", null, f1(p.nivel))) : /*#__PURE__*/React.createElement("span", {
    className: "subtle small"
  }, "\u2014"))))))) : /*#__PURE__*/React.createElement("div", {
    className: "empty",
    style: {
      padding: '18px 10px'
    }
  }, "Ninguna asignaci\xF3n vigente tiene responsable."), profs.some(p => p.enProyEstimada) && /*#__PURE__*/React.createElement("div", {
    className: "small muted",
    style: {
      marginTop: 6
    }
  }, "\xAB~\xBB = horas estimadas por formato, porque el horario de esas asignaciones no se puede leer."), sinResponsable > 0 && /*#__PURE__*/React.createElement("div", {
    className: "small muted",
    style: {
      marginTop: 6
    }
  }, sinResponsable, " ", sinResponsable === 1 ? 'asignación vigente no tiene' : 'asignaciones vigentes no tienen', " responsable. As\xEDgnelas desde la pesta\xF1a Monitoreo o desde el calendario del profesional.")), /*#__PURE__*/React.createElement("div", {
    className: "grid g-side",
    style: {
      marginBottom: 14
    }
  }, /*#__PURE__*/React.createElement("div", {
    className: "card"
  }, /*#__PURE__*/React.createElement("div", {
    className: "card-title"
  }, "Aporte de los aliados"), (P.aliadosDetalle || []).length ? /*#__PURE__*/React.createElement("div", {
    className: "pd-list"
  }, P.aliadosDetalle.map(a => /*#__PURE__*/React.createElement("div", {
    key: a.nombre,
    className: "pd-row"
  }, /*#__PURE__*/React.createElement("div", {
    style: {
      flex: 1
    }
  }, /*#__PURE__*/React.createElement("div", {
    className: "pd-name"
  }, a.nombre)), /*#__PURE__*/React.createElement("div", {
    className: "mono"
  }, M(a.monto || 0)))), /*#__PURE__*/React.createElement("div", {
    className: "pd-row"
  }, /*#__PURE__*/React.createElement("div", {
    style: {
      flex: 1
    }
  }, /*#__PURE__*/React.createElement("b", null, "Total del proyecto")), /*#__PURE__*/React.createElement("b", {
    className: "mono"
  }, M(Number(P.monto) || 0)))) : /*#__PURE__*/React.createElement("div", {
    className: "empty",
    style: {
      padding: '18px 10px'
    }
  }, "Sin aportes registrados (proyecto interno o sin monto).")), /*#__PURE__*/React.createElement("div", {
    className: "card"
  }, /*#__PURE__*/React.createElement("div", {
    className: "card-title"
  }, "Flujo de ingresos \xB7 recibido frente al total"), !verIngresos ? /*#__PURE__*/React.createElement("div", {
    className: "empty",
    style: {
      padding: '18px 10px'
    }
  }, "Los ingresos no est\xE1n disponibles para su perfil.") : !fuentes.length ? /*#__PURE__*/React.createElement("div", {
    className: "empty",
    style: {
      padding: '18px 10px'
    }
  }, "Este proyecto no tiene una fuente asociada en la hoja de Ingresos.") : /*#__PURE__*/React.createElement(React.Fragment, null, /*#__PURE__*/React.createElement("div", {
    className: "pdp-barra grande"
  }, /*#__PURE__*/React.createElement("i", {
    style: {
      width: Math.min(100, recibido / (totalEsperado || 1) * 100) + '%'
    }
  }), /*#__PURE__*/React.createElement("i", {
    className: "por-recibir",
    style: {
      width: Math.min(100, sum('porRecibir') / (totalEsperado || 1) * 100) + '%'
    }
  })), /*#__PURE__*/React.createElement("div", {
    className: "pdp-montos"
  }, /*#__PURE__*/React.createElement("div", null, /*#__PURE__*/React.createElement("span", {
    className: "small muted"
  }, "Recibido"), /*#__PURE__*/React.createElement("b", null, M(recibido))), /*#__PURE__*/React.createElement("div", null, /*#__PURE__*/React.createElement("span", {
    className: "small muted"
  }, "Por recibir oct\u2013dic"), /*#__PURE__*/React.createElement("b", null, M(sum('porRecibir')))), /*#__PURE__*/React.createElement("div", null, /*#__PURE__*/React.createElement("span", {
    className: "small muted"
  }, "Estimado al cierre"), /*#__PURE__*/React.createElement("b", null, M(sum('cierre')))), /*#__PURE__*/React.createElement("div", null, /*#__PURE__*/React.createElement("span", {
    className: "small muted"
  }, "Presupuesto"), /*#__PURE__*/React.createElement("b", null, M(sum('presupuesto'))))), /*#__PURE__*/React.createElement("div", {
    className: "pdp-meses"
  }, mensual.map((m, i) => /*#__PURE__*/React.createElement("div", {
    key: i,
    title: `${meses[i]} · recibido ${M(m.ejec)}${m.porRecibir ? ' · por recibir ' + M(m.porRecibir) : ''} · presupuestado ${M(m.pres)}`
  }, /*#__PURE__*/React.createElement("div", {
    className: "col"
  }, /*#__PURE__*/React.createElement("i", {
    className: "pres",
    style: {
      height: m.pres / maxMes * 100 + '%'
    }
  }), /*#__PURE__*/React.createElement("i", {
    className: "ejec",
    style: {
      height: m.ejec / maxMes * 100 + '%'
    }
  }), /*#__PURE__*/React.createElement("i", {
    className: "porr",
    style: {
      height: m.porRecibir / maxMes * 100 + '%',
      bottom: m.ejec / maxMes * 100 + '%'
    }
  })), /*#__PURE__*/React.createElement("span", null, meses[i])))), /*#__PURE__*/React.createElement("div", {
    className: "small muted",
    style: {
      marginTop: 6
    }
  }, "Fuente: hoja Ingresos 2026 (", fuentes.map(f => f.nombre).join(' · '), ")", (window.PROYECTO_FUENTES_POR_CONFIRMAR || []).includes(P.name) ? ' · asociación por confirmar' : '', ". Barras: verde = recibido, verde claro = por recibir, gris = presupuestado.")))), /*#__PURE__*/React.createElement(PdpEntregables, {
    proyecto: P,
    puedeEditar: puedeEditar,
    puedeEliminar: !!(window.fmoPuedeEliminar && window.fmoPuedeEliminar()),
    guardar: guardarEntregables
  }));
}
window.PROY_DASH_STYLE = `
.mo-scope .pdp-nombre{font-size:18px;font-weight:700;color:var(--fg);margin-bottom:2px}
.mo-scope .pdp-muni{background:color-mix(in srgb,#2CACD0 14%,transparent)}
.mo-scope .pdp-estado{display:inline-flex;align-items:center;gap:5px;font-size:11.5px;color:var(--fg-muted)}
.mo-scope .pdp-estado i{width:8px;height:8px;border-radius:50%;display:inline-block}
.mo-scope .pdp-barra{height:8px;border-radius:6px;background:color-mix(in srgb,var(--fg) 8%,transparent);overflow:hidden;display:flex}
.mo-scope .pdp-barra i{display:block;height:100%;background:var(--green-deep, #5F7D0C);border-radius:6px 0 0 6px}
.mo-scope .pdp-barra.grande{height:14px;margin:6px 0 10px}
.mo-scope .pdp-barra i.por-recibir{background:color-mix(in srgb,#abd037 55%,transparent);border-radius:0}
.mo-scope .pdp-montos{display:grid;grid-template-columns:repeat(auto-fit,minmax(110px,1fr));gap:8px;margin-bottom:12px}
.mo-scope .pdp-montos>div{display:flex;flex-direction:column;gap:2px}
.mo-scope .pdp-meses{display:grid;grid-template-columns:repeat(12,1fr);gap:4px;align-items:end;height:110px}
.mo-scope .pdp-meses>div{display:flex;flex-direction:column;align-items:center;height:100%}
.mo-scope .pdp-meses .col{position:relative;flex:1;width:70%;}
.mo-scope .pdp-meses .col i{position:absolute;left:0;right:0;bottom:0;border-radius:3px 3px 0 0}
.mo-scope .pdp-meses .col i.pres{background:color-mix(in srgb,var(--fg) 12%,transparent);left:-12%;right:-12%}
.mo-scope .pdp-meses .col i.ejec{background:#1F8A5B}
.mo-scope .pdp-meses .col i.porr{background:color-mix(in srgb,#abd037 70%,transparent)}
.mo-scope .pdp-alertas{display:flex;flex-direction:column;gap:6px}
.mo-scope .pdp-alerta{display:flex;gap:8px;align-items:flex-start;font-size:12.5px;padding:7px 10px;border-radius:8px;background:color-mix(in srgb,var(--fg) 4%,transparent)}
.mo-scope .pdp-alerta i{flex:0 0 8px;height:8px;border-radius:50%;margin-top:5px;background:#2CACD0}
.mo-scope .pdp-alerta.riesgo{background:color-mix(in srgb,#C0392B 8%,transparent)}.mo-scope .pdp-alerta.riesgo i{background:#C0392B}
.mo-scope .pdp-alerta.aviso{background:color-mix(in srgb,#E0852C 9%,transparent)}.mo-scope .pdp-alerta.aviso i{background:#E0852C}
.mo-scope .pdp-meses span{font-size:10px;color:var(--fg-muted);margin-top:3px}
`;
Object.assign(window, {
  ProyectoDashboard
});