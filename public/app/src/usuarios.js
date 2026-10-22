/* Administración → Usuarios (FMO_GESTORES: cuenta principal y Sergio Hernández; la cuenta principal no se modifica).
   Quién entra a la plataforma y con qué perfil. La base está en
   src/data_usuarios.js; aquí se guardan solo los cambios en la clave
   fmo-usuarios-v1 (D1): personas nuevas, cambios de perfil o cargo y cuentas
   desactivadas. El servidor valida y aplica lo mismo (functions/_lib.js). */

const PERFILES_USUARIO = [{
  id: 'admin',
  label: 'Administración',
  desc: 'Ve y edita todo'
}, {
  id: 'direccion',
  label: 'Dirección',
  desc: 'Ve todo, no edita'
}, {
  id: 'coord',
  label: 'Coordinación',
  desc: 'Ve todo; edita horarios y asignaciones'
}, {
  id: 'prof',
  label: 'Profesional',
  desc: 'Su calendario, su reporte y el panorama'
}, {
  id: 'junta',
  label: 'Junta',
  desc: 'Solo los dashboards'
}];
const perfilLabel = id => (PERFILES_USUARIO.find(p => p.id === id) || {}).label || id;
const correoValido = c => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(c);
const DOMINIO_EQUIPO = '@fundaorth.org';
function UsuariosAdmin({
  profesionales,
  onAltaProfesional
}) {
  const KEY = window.FMO_USUARIOS_KEY;
  const ELIM = window.FMO_ELIMINADOR;
  const [cambios, setCambios] = React.useState(() => window.fmoCambiosUsuarios());
  const [filtro, setFiltro] = React.useState('');
  const [perfilFiltro, setPerfilFiltro] = React.useState('');
  const [editar, setEditar] = React.useState(null); // null | 'nuevo' | usuario
  const [estado, setEstado] = React.useState(null); // { tipo, texto }

  // Lista completa: base + cambios (incluye desactivados para poder reactivarlos).
  const lista = React.useMemo(() => {
    const m = new Map();
    (window.FMO_USUARIOS_BASE || []).forEach(u => m.set(u.correo.toLowerCase(), {
      ...u,
      correo: u.correo.toLowerCase(),
      activo: true,
      origen: 'base'
    }));
    Object.values(cambios).forEach(c => {
      const prev = m.get(c.correo);
      m.set(c.correo, {
        ...(prev || {}),
        ...c,
        origen: prev ? 'modificado' : 'nuevo'
      });
    });
    return [...m.values()].sort((a, b) => b.activo - a.activo || a.nombre.localeCompare(b.nombre, 'es'));
  }, [cambios]);
  const nombresProf = (profesionales || []).map(p => p.nombre);
  const sinCuenta = nombresProf.filter(n => !lista.some(u => u.activo && u.nombre === n));
  async function guardar(nuevos, mensaje) {
    const valor = JSON.stringify({
      cambios: nuevos
    });
    localStorage.setItem(KEY, valor);
    setCambios(nuevos);
    window.fmoAplicarUsuarios();
    setEstado({
      tipo: 'guardando',
      texto: 'Guardando…'
    });
    const r = window.fmoSubirAhora ? await window.fmoSubirAhora() : {
      ok: true
    };
    setEstado(r.ok ? {
      tipo: 'ok',
      texto: mensaje + ' Ya rige para el ingreso.'
    } : {
      tipo: 'error',
      texto: 'No se guardó en el servidor (' + r.error + '). Recarga la página e inténtalo de nuevo.'
    });
  }
  function aplicar(u) {
    const base = (window.FMO_USUARIOS_BASE || []).find(b => b.correo.toLowerCase() === u.correo);
    const c = {
      nombre: u.nombre.trim(),
      correo: u.correo,
      rol: u.rol,
      cargo: (u.cargo || '').trim(),
      activo: u.activo !== false
    };
    const nuevos = {
      ...cambios
    };
    // Si queda igual que en el código, no hace falta guardarlo como cambio.
    if (base && c.activo && base.nombre === c.nombre && base.rol === c.rol && (base.cargo || '') === c.cargo) delete nuevos[c.correo];else nuevos[c.correo] = {
      ...c,
      fecha: new Date().toISOString().slice(0, 10)
    };
    return nuevos;
  }
  function cambiarActivo(u) {
    if (u.correo === ELIM) return;
    const accion = u.activo ? 'desactivar' : 'reactivar';
    if (!confirm(`¿${accion[0].toUpperCase() + accion.slice(1)} la cuenta de ${u.nombre} (${u.correo})?` + (u.activo ? '\n\nNo podrá entrar a la plataforma. Su historial (asignaciones, asistencia) se conserva.' : ''))) return;
    guardar(aplicar({
      ...u,
      activo: !u.activo
    }), u.activo ? `La cuenta de ${u.nombre} quedó desactivada.` : `La cuenta de ${u.nombre} quedó activa de nuevo.`);
  }
  const visibles = lista.filter(u => (!perfilFiltro || u.rol === perfilFiltro) && (!filtro || (u.nombre + ' ' + u.correo + ' ' + (u.cargo || '')).toLowerCase().includes(filtro.toLowerCase())));
  const activos = lista.filter(u => u.activo);
  return /*#__PURE__*/React.createElement(React.Fragment, null, /*#__PURE__*/React.createElement("div", {
    className: "page-header"
  }, /*#__PURE__*/React.createElement("div", null, /*#__PURE__*/React.createElement("h1", {
    className: "page-title"
  }, "Usuarios"), /*#__PURE__*/React.createElement("p", {
    className: "page-subtitle"
  }, activos.length, " cuentas activas \xB7 ", lista.length - activos.length, " desactivadas \xB7 qui\xE9n entra a la plataforma y con qu\xE9 perfil")), /*#__PURE__*/React.createElement("div", {
    className: "page-actions"
  }, /*#__PURE__*/React.createElement("button", {
    className: "btn primary",
    onClick: () => setEditar('nuevo')
  }, /*#__PURE__*/React.createElement(MOIcon.plus, null), " Agregar usuario"))), estado && /*#__PURE__*/React.createElement("div", {
    className: 'usr-estado ' + estado.tipo
  }, estado.texto, /*#__PURE__*/React.createElement("button", {
    className: "pf-aviso-x",
    onClick: () => setEstado(null)
  }, "\u2715")), /*#__PURE__*/React.createElement("div", {
    className: "usr-ayuda card"
  }, /*#__PURE__*/React.createElement("b", null, "C\xF3mo funciona."), " Cada persona entra con el c\xF3digo que le llega a su correo. El ", /*#__PURE__*/React.createElement("b", null, "perfil"), " define qu\xE9 ve y qu\xE9 puede editar. El ", /*#__PURE__*/React.createElement("b", null, "nombre"), " debe ser igual al de Profesionales: as\xED se conecta con sus asignaciones y su reporte semanal. Los cambios rigen de inmediato; quien tenga la plataforma abierta los ver\xE1 al recargar.", sinCuenta.length > 0 && /*#__PURE__*/React.createElement("div", {
    className: "usr-sin-cuenta"
  }, "Profesionales sin cuenta: ", sinCuenta.join(', '), ".")), /*#__PURE__*/React.createElement("div", {
    className: "filter-bar"
  }, /*#__PURE__*/React.createElement("input", {
    className: "input",
    style: {
      maxWidth: 280
    },
    placeholder: "Buscar por nombre, correo o cargo\u2026",
    value: filtro,
    onChange: e => setFiltro(e.target.value)
  }), /*#__PURE__*/React.createElement("button", {
    className: `chip ${!perfilFiltro ? 'active' : ''}`,
    onClick: () => setPerfilFiltro('')
  }, "Todos \xB7 ", lista.length), PERFILES_USUARIO.map(p => /*#__PURE__*/React.createElement("button", {
    key: p.id,
    className: `chip ${perfilFiltro === p.id ? 'active' : ''}`,
    onClick: () => setPerfilFiltro(perfilFiltro === p.id ? '' : p.id)
  }, p.label, " \xB7 ", lista.filter(u => u.rol === p.id).length))), /*#__PURE__*/React.createElement("div", {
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
  }), /*#__PURE__*/React.createElement("th", null, "Nombre"), /*#__PURE__*/React.createElement("th", null, "Correo"), /*#__PURE__*/React.createElement("th", null, "Perfil"), /*#__PURE__*/React.createElement("th", null, "Cargo"), /*#__PURE__*/React.createElement("th", null, "Estado"), /*#__PURE__*/React.createElement("th", {
    style: {
      width: 150
    }
  }))), /*#__PURE__*/React.createElement("tbody", null, visibles.map(u => /*#__PURE__*/React.createElement("tr", {
    key: u.correo,
    className: u.activo ? '' : 'usr-inactivo'
  }, /*#__PURE__*/React.createElement("td", null, /*#__PURE__*/React.createElement(MOAvatar, {
    name: u.nombre,
    size: 26
  })), /*#__PURE__*/React.createElement("td", {
    className: "name"
  }, u.nombre, u.origen === 'nuevo' && /*#__PURE__*/React.createElement("span", {
    className: "usr-tag"
  }, "agregado aqu\xED"), u.correo === ELIM && /*#__PURE__*/React.createElement("span", {
    className: "usr-tag principal"
  }, "cuenta principal"), u.activo && u.rol === 'prof' && !nombresProf.includes(u.nombre) && /*#__PURE__*/React.createElement("span", {
    className: "usr-tag aviso",
    title: "El nombre no coincide con ning\xFAn profesional"
  }, "sin profesional")), /*#__PURE__*/React.createElement("td", {
    className: "small"
  }, u.correo, !u.correo.endsWith(DOMINIO_EQUIPO) && /*#__PURE__*/React.createElement("span", {
    className: "usr-tag aviso",
    title: "Correo externo: requiere permitirlo en Cloudflare Access"
  }, "externo")), /*#__PURE__*/React.createElement("td", null, /*#__PURE__*/React.createElement("span", {
    className: 'usr-perfil ' + u.rol
  }, perfilLabel(u.rol))), /*#__PURE__*/React.createElement("td", {
    className: "small muted"
  }, u.cargo || '—'), /*#__PURE__*/React.createElement("td", null, u.activo ? /*#__PURE__*/React.createElement("span", {
    className: "badge completed"
  }, /*#__PURE__*/React.createElement("span", {
    className: "dot"
  }), "Activo") : /*#__PURE__*/React.createElement("span", {
    className: "badge idle"
  }, /*#__PURE__*/React.createElement("span", {
    className: "dot"
  }), "Desactivado")), /*#__PURE__*/React.createElement("td", null, u.correo !== ELIM && /*#__PURE__*/React.createElement("div", {
    className: "usr-acciones"
  }, /*#__PURE__*/React.createElement("button", {
    className: "icon-btn",
    title: `Editar a ${u.nombre}`,
    onClick: () => setEditar(u)
  }, /*#__PURE__*/React.createElement(MOIcon.pencil, null)), /*#__PURE__*/React.createElement("button", {
    className: "btn sm",
    onClick: () => cambiarActivo(u)
  }, u.activo ? 'Desactivar' : 'Reactivar'))))), !visibles.length && /*#__PURE__*/React.createElement("tr", null, /*#__PURE__*/React.createElement("td", {
    colSpan: 7,
    className: "small muted",
    style: {
      padding: 18,
      textAlign: 'center'
    }
  }, "No hay usuarios con ese filtro."))))), editar && /*#__PURE__*/React.createElement(UsuarioModal, {
    inicial: editar === 'nuevo' ? null : editar,
    existentes: lista,
    nombresProf: nombresProf,
    onClose: () => setEditar(null),
    onGuardar: u => {
      const nuevo = editar === 'nuevo';
      setEditar(null);
      // 22-10-2026: una cuenta de Profesional sin ficha estrena su ficha en
      // Profesionales, para que se monitoree y se pueda elegir en asignaciones.
      const altaProf = u.rol === 'prof' && u.nombre.trim() && !nombresProf.includes(u.nombre.trim()) && onAltaProfesional;
      if (altaProf) onAltaProfesional({
        nombre: u.nombre.trim(),
        rol: (u.cargo || '').trim() || 'Profesional',
        residencia: '',
        programas: [],
        proyectos: [],
        municipios: [],
        monitoreado: true
      });
      guardar(aplicar({
        ...u,
        activo: true
      }), (nuevo ? `Se agregó la cuenta de ${u.nombre}.` : `Se actualizó la cuenta de ${u.nombre}.`) + (altaProf ? ' También quedó en Profesionales.' : ''));
    }
  }));
}
function UsuarioModal({
  inicial,
  existentes,
  nombresProf,
  onClose,
  onGuardar
}) {
  const editando = !!inicial;
  const [f, setF] = React.useState(() => inicial ? {
    nombre: inicial.nombre,
    correo: inicial.correo,
    rol: inicial.rol,
    cargo: inicial.cargo || ''
  } : {
    nombre: '',
    correo: '',
    rol: 'prof',
    cargo: ''
  });
  const set = (k, v) => setF(p => ({
    ...p,
    [k]: v
  }));
  const correo = f.correo.trim().toLowerCase();
  const dupCorreo = !editando && existentes.some(u => u.correo === correo);
  const dupNombre = existentes.some(u => u.activo && u.nombre === f.nombre.trim() && u.correo !== correo);
  const externo = correo && correoValido(correo) && !correo.endsWith(DOMINIO_EQUIPO);
  const coincideProf = nombresProf.includes(f.nombre.trim());
  const error = !f.nombre.trim() ? 'Escribe el nombre.' : !correoValido(correo) ? 'Escribe un correo válido.' : dupCorreo ? 'Ese correo ya tiene cuenta (si está desactivada, reactívala desde la lista).' : dupNombre ? 'Ya hay otra cuenta activa con ese nombre.' : null;
  return /*#__PURE__*/React.createElement(Modal, {
    open: true,
    onClose: onClose,
    title: editando ? 'Editar usuario' : 'Agregar usuario'
  }, /*#__PURE__*/React.createElement("div", {
    className: "field",
    style: {
      marginBottom: 10
    }
  }, /*#__PURE__*/React.createElement("label", null, "Nombre completo"), /*#__PURE__*/React.createElement("input", {
    className: "input",
    list: "usr-profesionales",
    value: f.nombre,
    onChange: e => set('nombre', e.target.value),
    placeholder: "Como aparece en Profesionales"
  }), /*#__PURE__*/React.createElement("datalist", {
    id: "usr-profesionales"
  }, nombresProf.map(n => /*#__PURE__*/React.createElement("option", {
    key: n,
    value: n
  }))), f.nombre.trim() && f.rol === 'prof' && !coincideProf && /*#__PURE__*/React.createElement("div", {
    className: "small",
    style: {
      color: 'var(--warn-deep)',
      marginTop: 4
    }
  }, "No coincide con ning\xFAn profesional: al guardar se crear\xE1 su ficha en Profesionales (monitoreada y disponible para asignaciones). Si ya existe con otro nombre, el\xEDjalo de la lista.")), /*#__PURE__*/React.createElement("div", {
    className: "field",
    style: {
      marginBottom: 10
    }
  }, /*#__PURE__*/React.createElement("label", null, "Correo"), /*#__PURE__*/React.createElement("input", {
    className: "input",
    value: f.correo,
    disabled: editando,
    onChange: e => set('correo', e.target.value),
    placeholder: 'nombre' + DOMINIO_EQUIPO
  }), editando && /*#__PURE__*/React.createElement("div", {
    className: "small muted",
    style: {
      marginTop: 4
    }
  }, "Para cambiar el correo, desactiva esta cuenta y agrega una nueva."), externo && /*#__PURE__*/React.createElement("div", {
    className: "small",
    style: {
      color: 'var(--warn-deep)',
      marginTop: 4
    }
  }, "Correo externo (no ", DOMINIO_EQUIPO, "): adem\xE1s hay que permitirlo en Cloudflare Access \u2192 Plataforma FMO \u2192 pol\xEDtica con ese correo. P\xEDdeselo a Claude Code.")), /*#__PURE__*/React.createElement("div", {
    className: "field",
    style: {
      marginBottom: 10
    }
  }, /*#__PURE__*/React.createElement("label", null, "Perfil"), /*#__PURE__*/React.createElement("div", {
    className: "usr-perfiles"
  }, PERFILES_USUARIO.map(p => /*#__PURE__*/React.createElement("button", {
    key: p.id,
    type: "button",
    className: 'usr-perfil-op ' + (f.rol === p.id ? 'on' : ''),
    onClick: () => set('rol', p.id)
  }, /*#__PURE__*/React.createElement("b", null, p.label), /*#__PURE__*/React.createElement("span", null, p.desc))))), /*#__PURE__*/React.createElement("div", {
    className: "field",
    style: {
      marginBottom: 14
    }
  }, /*#__PURE__*/React.createElement("label", null, "Cargo"), /*#__PURE__*/React.createElement("input", {
    className: "input",
    value: f.cargo,
    onChange: e => set('cargo', e.target.value),
    placeholder: "Profesional de Ingl\xE9s"
  })), /*#__PURE__*/React.createElement("div", {
    style: {
      display: 'flex',
      gap: 8,
      justifyContent: 'flex-end',
      alignItems: 'center'
    }
  }, error && (f.nombre || f.correo) && /*#__PURE__*/React.createElement("span", {
    className: "small",
    style: {
      color: 'var(--risk)',
      marginRight: 'auto'
    }
  }, error), /*#__PURE__*/React.createElement("button", {
    className: "btn",
    onClick: onClose
  }, "Cancelar"), /*#__PURE__*/React.createElement("button", {
    className: "btn primary",
    disabled: !!error,
    onClick: () => onGuardar({
      ...f,
      nombre: f.nombre.trim(),
      correo,
      cargo: f.cargo.trim()
    })
  }, /*#__PURE__*/React.createElement(MOIcon.check, null), " ", editando ? 'Guardar' : 'Agregar')));
}
Object.assign(window, {
  UsuariosAdmin
});