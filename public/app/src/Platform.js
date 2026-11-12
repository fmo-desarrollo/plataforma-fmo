/* Platform — unified root shell (Iniciativas + Modelo Operativo) */

const {
  useState: useStateP,
  useEffect: useEffectP,
  useMemo: useMemoP
} = React;
const INI_KEY = 'fmo-tablero-v1';
const OP_KEY = 'fmo-operativo-v1';
const OBJ_KEY = 'fmo-objetivos-v1';
const LINKS_KEY = 'fmo-cross-links-v1';
const ALIADOS_KEY = 'fmo-aliados-v3';
function loadJSON(key) {
  try {
    const r = localStorage.getItem(key);
    return r ? JSON.parse(r) : null;
  } catch (e) {
    return null;
  }
}
const PLATFORM_TWEAKS = /*EDITMODE-BEGIN*/{
  "accent": "marca",
  "showCodes": true
} /*EDITMODE-END*/;

/* ---------------- Roles & access codes ---------------- */
const ROLES = {
  admin: {
    label: 'Dirección y Operaciones',
    av: 'DO',
    code: 'FMO-DIR-2026',
    desc: 'Acceso completo: estrategia, operación, equipo, aliados y proyección.',
    icon: 'grid'
  },
  direccion: {
    label: 'Dirección Ejecutiva',
    av: 'DE',
    code: 'FMO-EJECUTIVA-2026',
    desc: 'Toda la plataforma en modo consulta, sin edición.',
    icon: 'flag'
  },
  coord: {
    label: 'Coordinación',
    av: 'CO',
    code: 'FMO-COORD-2026',
    desc: 'Ve toda la plataforma; edita horarios y asignaciones de los profesionales.',
    icon: 'people'
  },
  prof: {
    label: 'Profesionales y formadores',
    av: 'PF',
    code: 'FMO-EQUIPO-2026',
    desc: 'Tu reporte semanal, tu horario y el panorama operativo.',
    icon: 'user'
  },
  aliado: {
    label: 'Aliados',
    av: 'AL',
    code: 'FMO-ALIADOS-2026',
    desc: 'Proyectos, aliados e impacto territorial de la Fundación.',
    icon: 'layers'
  },
  junta: {
    label: 'Junta Directiva',
    av: 'JD',
    code: 'FMO-JUNTA-2026',
    desc: 'Mirada de gobierno: avance estratégico, impacto y finanzas.',
    icon: 'flag'
  }
};

/* Claves cambiadas por cada persona en su primer ingreso. Las de
   data_usuarios.js son temporales; esta capa las sustituye sin tocar el
   archivo. */
const CLAVES_KEY = 'fmo_claves_v1';
function clavesLocales() {
  try {
    return JSON.parse(localStorage.getItem(CLAVES_KEY)) || {};
  } catch (e) {
    return {};
  }
}
function guardarClave(login, clave) {
  const c = clavesLocales();
  c[login] = clave;
  try {
    localStorage.setItem(CLAVES_KEY, JSON.stringify(c));
  } catch (e) {}
}
function buscarUsuario(login) {
  const l = (login || '').trim().toLowerCase();
  if (!l) return null;
  const J = window.FMO_JUNTA || {};
  if (l === (J.usuario || '').toLowerCase()) {
    return {
      nombre: J.label || 'Junta Directiva',
      correo: J.usuario,
      rol: 'junta',
      cargo: 'Perfil compartido de Junta',
      clave: J.clave,
      claveTemporal: false
    };
  }
  const conArroba = l.includes('@') ? l : l + '@fundaorth.org';
  return (window.FMO_USUARIOS || []).find(u => (u.correo || '').toLowerCase() === conArroba) || null;
}

/* Secciones que ve cada nivel (Inicio siempre). Niveles desde el 15-10-2026:
   junta = solo dashboards; direccion = todo sin editar; admin = todo y edita
   (eliminar y usuarios: FMO_GESTORES; correos, respaldos y editar metas: solo FMO_ELIMINADOR); coord = todo, edita
   solo horarios y asignaciones; prof = Inicio, panorama operativo y su reporte. */
const ACCESS = {
  admin: {
    ini: '*',
    mo: '*'
  },
  direccion: {
    ini: '*',
    mo: '*'
  },
  coord: {
    ini: '*',
    mo: '*'
  },
  prof: {
    ini: [],
    mo: ['mis', 'reporte']
  },
  aliado: {
    ini: ['aliados', 'objetivosestrategicos'],
    mo: ['dashboard', 'programas', 'proyectos', 'municipios', 'asistencia']
  },
  junta: {
    ini: ['dashboard'],
    mo: ['dashboard']
  }
};
function canAccess(role, module, section) {
  if (module === 'home') return true;
  // Administración: Usuarios para los gestores (cuenta principal y Sergio);
  // Correos solo para la cuenta principal (FMO_ELIMINADOR).
  if (module === 'adm') return role === 'admin' && (section === 'correos' ? !!(window.fmoEsCuentaPrincipal && window.fmoEsCuentaPrincipal()) : !!(window.fmoPuedeGestionarUsuarios && window.fmoPuedeGestionarUsuarios()));
  const a = (ACCESS[role] || {})[module];
  if (!a) return false;
  if (a === '*') return true;
  return a.includes(section);
}
window.canAccess = canAccess;
function firstAllowed(role) {
  // default landing per role
  if (role === 'aliado') return {
    module: 'ini',
    section: 'aliados'
  };
  if (role === 'prof') return {
    module: 'mo',
    section: 'mis'
  };
  if (role === 'junta') return {
    module: 'home',
    section: 'main'
  };
  return {
    module: 'home',
    section: 'main'
  };
}

/* ---------------- Login ---------------- */
/* Un solo formulario: correo institucional + clave. El perfil (capa de acceso)
   sale del usuario, no lo elige quien entra. Junta Directiva usa el usuario
   compartido "junta", sin correo. */
function LoginScreen({
  onEnter
}) {
  const [login, setLogin] = useStateP('');
  const [clave, setClave] = useStateP('');
  const [err, setErr] = useStateP('');
  const [cambio, setCambio] = useStateP(null); // usuario con clave temporal
  const [nueva, setNueva] = useStateP('');
  const [nueva2, setNueva2] = useStateP('');
  const C = window.FMO_CONFIG || {};
  const [porAcceso, setPorAcceso] = useStateP(!!C.accesoCloudflare);
  // Producción: Cloudflare Access ya verificó el correo (Google o código de un
  // solo uso). La plataforma toma esa identidad y no pide clave propia.
  React.useEffect(() => {
    if (!C.accesoCloudflare) return;
    fetch('/cdn-cgi/access/get-identity', {
      credentials: 'include'
    }).then(r => r.ok ? r.json() : null).then(j => {
      const correo = (j && j.email || '').toLowerCase();
      if (!correo) {
        setPorAcceso(false);
        return;
      }
      if ((C.juntaCorreos || []).map(x => x.toLowerCase()).includes(correo)) {
        onEnter({
          role: 'junta',
          identity: null
        });
        return;
      }
      const u = buscarUsuario(correo);
      if (u) {
        onEnter({
          role: u.rol,
          identity: u.rol === 'junta' ? null : u.nombre
        });
        return;
      }
      setPorAcceso(false);
      setErr('Tu correo (' + correo + ') no tiene un perfil en la plataforma. Escribe a Desarrollo Institucional.');
    }).catch(() => setPorAcceso(false));
  }, []);
  function submit() {
    const u = buscarUsuario(login);
    if (!u) {
      setErr('No encontramos ese usuario. Revisa el correo institucional.');
      return;
    }
    // Junta: perfil único con clave fija (FMO_JUNTA); nunca pide cambiarla ni
    // lee claves guardadas en el navegador.
    const guardada = u.rol === 'junta' ? null : clavesLocales()[(u.correo || '').toLowerCase()];
    // Primer acceso: basta el correo institucional. La clave se define ahí
    // mismo y a partir de entonces es obligatoria.
    if (!guardada && u.claveTemporal && u.rol !== 'junta') {
      setCambio(u);
      setErr('');
      return;
    }
    const esperada = guardada || u.clave;
    if ((clave || '') !== esperada) {
      setErr('Clave incorrecta.');
      return;
    }
    onEnter({
      role: u.rol,
      identity: u.rol === 'junta' ? null : u.nombre
    });
  }
  function confirmarCambio() {
    if ((nueva || '').length < 8) {
      setErr('La nueva clave debe tener al menos 8 caracteres.');
      return;
    }
    if (nueva !== nueva2) {
      setErr('Las dos claves no coinciden.');
      return;
    }
    guardarClave((cambio.correo || '').toLowerCase(), nueva);
    onEnter({
      role: cambio.rol,
      identity: cambio.rol === 'junta' ? null : cambio.nombre
    });
  }
  if (porAcceso) {
    return /*#__PURE__*/React.createElement("div", {
      className: "pf-login-bg"
    }, /*#__PURE__*/React.createElement("div", {
      className: "pf-login-card"
    }, /*#__PURE__*/React.createElement("h2", null, "Ingresando\u2026"), /*#__PURE__*/React.createElement("p", {
      className: "sub"
    }, "Verificando tu cuenta institucional.")));
  }
  if (C.accesoCloudflare && err) {
    return /*#__PURE__*/React.createElement("div", {
      className: "pf-login-bg"
    }, /*#__PURE__*/React.createElement("div", {
      className: "pf-login-card"
    }, /*#__PURE__*/React.createElement("h2", null, "Sin perfil asignado"), /*#__PURE__*/React.createElement("div", {
      className: "pf-login-err"
    }, err), /*#__PURE__*/React.createElement("a", {
      className: "pf-btn-block",
      style: {
        textAlign: 'center',
        textDecoration: 'none'
      },
      href: "/cdn-cgi/access/logout"
    }, "Salir y entrar con otra cuenta")));
  }
  if (cambio) {
    return /*#__PURE__*/React.createElement("div", {
      className: "pf-login-bg"
    }, /*#__PURE__*/React.createElement("div", {
      className: "pf-login-card"
    }, /*#__PURE__*/React.createElement("img", {
      className: "pf-login-logo pf-logo-light",
      src: window.__resources && window.__resources.logoLight || "assets/logo-fmo-light.png",
      alt: "Fundaci\xF3n Marina Orth"
    }), /*#__PURE__*/React.createElement("img", {
      className: "pf-login-logo pf-logo-dark",
      src: window.__resources && window.__resources.logoDark || "assets/logo-fmo-dark.png",
      alt: "Fundaci\xF3n Marina Orth"
    }), /*#__PURE__*/React.createElement("h2", null, "Crea tu clave"), /*#__PURE__*/React.createElement("p", {
      className: "sub"
    }, "Hola, ", cambio.nombre, ". Es tu primer ingreso: define la clave con la que entrar\xE1s de ahora en adelante."), /*#__PURE__*/React.createElement("div", {
      className: "pf-login-field"
    }, /*#__PURE__*/React.createElement("label", null, "Tu clave"), /*#__PURE__*/React.createElement("input", {
      type: "password",
      value: nueva,
      placeholder: "M\xEDnimo 8 caracteres",
      onChange: e => {
        setNueva(e.target.value);
        setErr('');
      }
    })), /*#__PURE__*/React.createElement("div", {
      className: "pf-login-field"
    }, /*#__PURE__*/React.createElement("label", null, "Conf\xEDrmala"), /*#__PURE__*/React.createElement("input", {
      type: "password",
      value: nueva2,
      placeholder: "Repite la clave",
      onChange: e => {
        setNueva2(e.target.value);
        setErr('');
      },
      onKeyDown: e => {
        if (e.key === 'Enter') confirmarCambio();
      }
    })), err && /*#__PURE__*/React.createElement("div", {
      className: "pf-login-err"
    }, err), /*#__PURE__*/React.createElement("button", {
      className: "pf-btn-block",
      onClick: confirmarCambio
    }, "Guardar y entrar")));
  }
  return /*#__PURE__*/React.createElement("div", {
    className: "pf-login-bg"
  }, /*#__PURE__*/React.createElement("div", {
    className: "pf-login-card"
  }, /*#__PURE__*/React.createElement("img", {
    className: "pf-login-logo pf-logo-light",
    src: window.__resources && window.__resources.logoLight || "assets/logo-fmo-light.png",
    alt: "Fundaci\xF3n Marina Orth"
  }), /*#__PURE__*/React.createElement("img", {
    className: "pf-login-logo pf-logo-dark",
    src: window.__resources && window.__resources.logoDark || "assets/logo-fmo-dark.png",
    alt: "Fundaci\xF3n Marina Orth"
  }), /*#__PURE__*/React.createElement("h2", null, "Plataforma de Gesti\xF3n Estrat\xE9gica"), /*#__PURE__*/React.createElement("p", {
    className: "sub"
  }, "Monitoreo de la Estrategia y Modelo Operativo de la Fundaci\xF3n Marina Orth. Ingresa con tu correo institucional; en el primer acceso defines tu clave."), /*#__PURE__*/React.createElement("div", {
    className: "pf-login-field"
  }, /*#__PURE__*/React.createElement("label", null, "Correo institucional"), /*#__PURE__*/React.createElement("input", {
    type: "text",
    value: login,
    placeholder: "nombre@fundaorth.org",
    autoComplete: "username",
    onChange: e => {
      setLogin(e.target.value);
      setErr('');
    },
    onKeyDown: e => {
      if (e.key === 'Enter') submit();
    }
  })), /*#__PURE__*/React.createElement("div", {
    className: "pf-login-field"
  }, /*#__PURE__*/React.createElement("label", null, "Clave ", /*#__PURE__*/React.createElement("span", {
    className: "pf-lbl-hint"
  }, "\u2014 d\xE9jala vac\xEDa si es tu primer ingreso")), /*#__PURE__*/React.createElement("input", {
    type: "password",
    value: clave,
    placeholder: "Ingresa tu clave",
    autoComplete: "current-password",
    onChange: e => {
      setClave(e.target.value);
      setErr('');
    },
    onKeyDown: e => {
      if (e.key === 'Enter') submit();
    }
  })), err && /*#__PURE__*/React.createElement("div", {
    className: "pf-login-err"
  }, err), /*#__PURE__*/React.createElement("button", {
    className: "pf-btn-block",
    onClick: submit
  }, "Ingresar"), /*#__PURE__*/React.createElement("p", {
    className: "pf-login-foot"
  }, "Junta Directiva ingresa con el usuario compartido, sin correo.")));
}

/* ---------------- Sidebar ---------------- */
function PlatformSidebar({
  role,
  nav,
  go,
  counts,
  collapsed,
  toggleGroup
}) {
  const iniItems = [{
    id: 'ini:dashboard',
    label: 'Dashboard',
    icon: 'dashboard'
  }, {
    id: 'ini:objetivosestrategicos',
    label: 'Objetivos Estratégicos',
    icon: 'flag'
  }, {
    id: 'ini:list',
    label: 'Iniciativas Estratégicas',
    icon: 'target',
    count: counts.initiatives
  }, {
    id: 'ini:metas',
    label: 'Metas 2026',
    icon: 'flag'
  }, {
    id: 'ini:objetivos',
    label: 'OKRs por área',
    icon: 'target2'
  }, {
    id: 'ini:aliados',
    label: 'Aliados',
    icon: 'user'
  }, {
    id: 'ini:ingresos',
    label: 'Ingresos',
    icon: 'layers'
  }];
  const moItemsAdmin = [{
    id: 'mo:dashboard',
    label: 'Dashboard',
    icon: 'grid'
  }, {
    id: 'mo:programas',
    label: 'Programas',
    icon: 'list'
  }, {
    id: 'mo:proyectos',
    label: 'Proyectos',
    icon: 'folder',
    count: counts.formalProjects
  }, {
    id: 'mo:municipios',
    label: 'Municipios',
    icon: 'map'
  }, {
    id: 'mo:asistencia',
    label: 'Asistencia',
    icon: 'report'
  }, {
    id: 'mo:profesionales',
    label: 'Profesionales',
    icon: 'people',
    count: counts.profesionales
  }, {
    id: 'mo:reporte',
    label: 'Reporte semanal',
    icon: 'report'
  }];
  const moItemsProf = [{
    id: 'mo:mis',
    label: 'Mis asignaciones',
    icon: 'grid'
  }, {
    id: 'mo:reporte',
    label: 'Mi reporte semanal',
    icon: 'report'
  }];
  const iniItemsProf = [{
    id: 'ini:objetivosestrategicos',
    label: 'Objetivos Estratégicos',
    icon: 'flag'
  }, {
    id: 'ini:list',
    label: 'Iniciativas Estratégicas',
    icon: 'target',
    count: counts.initiatives
  }, {
    id: 'ini:metas',
    label: 'Metas 2026',
    icon: 'flag'
  }, {
    id: 'ini:objetivos',
    label: 'OKRs por área',
    icon: 'target2'
  }, {
    id: 'ini:aliados',
    label: 'Aliados',
    icon: 'user'
  }];
  const iniItemsAliado = [{
    id: 'ini:aliados',
    label: 'Aliados',
    icon: 'user'
  }, {
    id: 'ini:objetivosestrategicos',
    label: 'Objetivos Estratégicos',
    icon: 'flag'
  }];
  const iniItemsJunta = [{
    id: 'ini:dashboard',
    label: 'Dashboard',
    icon: 'dashboard'
  }];
  const moItemsAliado = [{
    id: 'mo:dashboard',
    label: 'Panorama de impacto',
    icon: 'grid'
  }, {
    id: 'mo:programas',
    label: 'Programas',
    icon: 'list'
  }, {
    id: 'mo:proyectos',
    label: 'Proyectos',
    icon: 'folder',
    count: counts.formalProjects
  }, {
    id: 'mo:municipios',
    label: 'Municipios',
    icon: 'map'
  }, {
    id: 'mo:asistencia',
    label: 'Asistencia',
    icon: 'report'
  }];
  const moItemsJunta = [{
    id: 'mo:dashboard',
    label: 'Dashboard',
    icon: 'grid'
  }];
  const moItems = role === 'admin' || role === 'direccion' || role === 'coord' ? moItemsAdmin : role === 'aliado' ? moItemsAliado : role === 'junta' ? moItemsJunta : moItemsProf;
  const iniList = role === 'admin' || role === 'direccion' || role === 'coord' ? iniItems : role === 'aliado' ? iniItemsAliado : role === 'junta' ? iniItemsJunta : []; // Profesionales: sin Estrategia

  const cur = `${nav.module}:${nav.section}`;
  const renderItem = (it, barColor) => /*#__PURE__*/React.createElement("button", {
    key: it.id,
    className: `pf-nav-item ${cur === it.id ? 'active' : ''}`,
    style: cur === it.id ? {
      '--accent-bar': barColor
    } : {},
    onClick: () => go(it.id.split(':')[0], it.id.split(':')[1])
  }, /*#__PURE__*/React.createElement(Icon, {
    name: it.icon,
    size: 15
  }), it.label, it.count != null && /*#__PURE__*/React.createElement("span", {
    className: "pf-count"
  }, it.count));
  return /*#__PURE__*/React.createElement("aside", {
    className: "pf-sidebar"
  }, /*#__PURE__*/React.createElement("div", {
    className: "pf-brand"
  }, /*#__PURE__*/React.createElement("img", {
    className: "pf-logo-blanco",
    src: window.__resources && window.__resources.logoDark || "assets/logo-fmo-dark.png",
    alt: "Fundaci\xF3n Marina Orth"
  })), /*#__PURE__*/React.createElement("button", {
    className: `pf-nav-top ${nav.module === 'home' ? 'active' : ''}`,
    onClick: () => go('home', 'main')
  }, /*#__PURE__*/React.createElement(Icon, {
    name: "home",
    size: 16
  }), "Inicio"), iniList.length > 0 && /*#__PURE__*/React.createElement("div", {
    className: "pf-group"
  }, /*#__PURE__*/React.createElement("button", {
    className: `pf-group-head ${collapsed.ini ? 'collapsed' : ''}`,
    onClick: () => toggleGroup('ini')
  }, /*#__PURE__*/React.createElement("span", {
    className: "pf-grp-dot",
    style: {
      background: 'var(--purple)'
    }
  }), "Monitoreo de la Estrategia", /*#__PURE__*/React.createElement("span", {
    className: "pf-chev"
  }, /*#__PURE__*/React.createElement(Icon, {
    name: "chevron",
    size: 13
  }))), !collapsed.ini && iniList.map(it => renderItem(it, 'var(--purple)'))), /*#__PURE__*/React.createElement("div", {
    className: "pf-group"
  }, /*#__PURE__*/React.createElement("button", {
    className: `pf-group-head ${collapsed.mo ? 'collapsed' : ''}`,
    onClick: () => toggleGroup('mo')
  }, /*#__PURE__*/React.createElement("span", {
    className: "pf-grp-dot",
    style: {
      background: 'var(--green-deep)'
    }
  }), role === 'prof' ? 'Mi espacio' : 'Modelo Operativo', /*#__PURE__*/React.createElement("span", {
    className: "pf-chev"
  }, /*#__PURE__*/React.createElement(Icon, {
    name: "chevron",
    size: 13
  }))), !collapsed.mo && moItems.map(it => renderItem(it, 'var(--green-deep)'))), canAccess(role, 'adm', 'usuarios') && /*#__PURE__*/React.createElement("div", {
    className: "pf-group"
  }, /*#__PURE__*/React.createElement("button", {
    className: `pf-group-head ${collapsed.adm ? 'collapsed' : ''}`,
    onClick: () => toggleGroup('adm')
  }, /*#__PURE__*/React.createElement("span", {
    className: "pf-grp-dot"
  }), "Administraci\xF3n", /*#__PURE__*/React.createElement("span", {
    className: "pf-chev"
  }, /*#__PURE__*/React.createElement(Icon, {
    name: "chevron",
    size: 13
  }))), !collapsed.adm && renderItem({
    id: 'adm:usuarios',
    label: 'Usuarios',
    icon: 'people'
  }, 'var(--purple)'), !collapsed.adm && canAccess(role, 'adm', 'correos') && renderItem({
    id: 'adm:correos',
    label: 'Correos',
    icon: 'send'
  }, 'var(--purple)')), /*#__PURE__*/React.createElement("div", {
    className: "pf-side-foot"
  }, /*#__PURE__*/React.createElement("div", {
    className: "pf-muted",
    style: {
      paddingLeft: 4
    }
  }, (() => {
    // Fecha del último cambio guardado en la plataforma (por cualquier persona).
    const f = (window.__FMO_SYNC || {}).ultimaActualizacion;
    const d = f ? new Date(f) : new Date();
    const M = ['ene', 'feb', 'mar', 'abr', 'may', 'jun', 'jul', 'ago', 'sep', 'oct', 'nov', 'dic'];
    return /*#__PURE__*/React.createElement("span", {
      title: f ? 'Último cambio guardado: ' + d.toLocaleString('es-CO') : ''
    }, "Vista al ", d.getDate(), " ", M[d.getMonth()], " ", d.getFullYear());
  })(), /*#__PURE__*/React.createElement("br", null), "FMO \xB7 Planeaci\xF3n 2026")));
}

/* ---------------- Tweaks ---------------- */
function PlatformTweaks({
  onResetIni
}) {
  const [tweaks, setTweak] = window.useTweaks(PLATFORM_TWEAKS);
  return /*#__PURE__*/React.createElement(window.TweaksPanel, {
    title: "Tweaks"
  }, /*#__PURE__*/React.createElement(window.TweakSection, {
    label: "Apariencia"
  }, /*#__PURE__*/React.createElement(window.TweakRadio, {
    label: "\xC9nfasis de marca",
    value: tweaks.accent,
    options: [{
      value: 'marca',
      label: 'Mixto'
    }, {
      value: 'purple',
      label: 'Púrpura'
    }, {
      value: 'green',
      label: 'Verde'
    }],
    onChange: v => setTweak('accent', v)
  })), /*#__PURE__*/React.createElement(window.TweakSection, {
    label: "Datos"
  }, /*#__PURE__*/React.createElement("button", {
    className: "btn",
    onClick: onResetIni
  }, "Restaurar iniciativas")));
}

/* ---------------- Notification bell (profesionales) ---------------- */
function NotifBell({
  notifs,
  onRead
}) {
  const [open, setOpen] = useStateP(false);
  const unread = notifs.filter(n => !n.read).length;
  const days = ['Lun', 'Mar', 'Mié', 'Jue', 'Vie', 'Sáb', 'Dom'];
  const fmtHour = h => {
    const ap = h >= 12 ? 'pm' : 'am';
    const hh = h > 12 ? h - 12 : h;
    return `${hh}${ap}`;
  };
  function wkLabel(wk) {
    const d = new Date(wk + 'T12:00:00');
    const M = ['ene', 'feb', 'mar', 'abr', 'may', 'jun', 'jul', 'ago', 'sep', 'oct', 'nov', 'dic'];
    return `sem. ${d.getDate()} ${M[d.getMonth()]}`;
  }
  function toggle() {
    const next = !open;
    setOpen(next);
    if (next && unread > 0) setTimeout(() => onRead(null), 1200);
  }
  return /*#__PURE__*/React.createElement("div", {
    className: "pf-notif"
  }, /*#__PURE__*/React.createElement("button", {
    className: "pf-icon-btn",
    onClick: toggle,
    title: "Notificaciones"
  }, /*#__PURE__*/React.createElement(Icon, {
    name: "bell",
    size: 16
  }), unread > 0 && /*#__PURE__*/React.createElement("span", {
    className: "pf-notif-badge"
  }, unread)), open && /*#__PURE__*/React.createElement(React.Fragment, null, /*#__PURE__*/React.createElement("div", {
    className: "pf-notif-back",
    onClick: () => setOpen(false)
  }), /*#__PURE__*/React.createElement("div", {
    className: "pf-notif-panel"
  }, /*#__PURE__*/React.createElement("div", {
    className: "pf-notif-head"
  }, /*#__PURE__*/React.createElement("span", null, "Notificaciones"), unread > 0 && /*#__PURE__*/React.createElement("button", {
    className: "pf-notif-readall",
    onClick: () => onRead(null)
  }, "Marcar le\xEDdas")), /*#__PURE__*/React.createElement("div", {
    className: "pf-notif-list"
  }, notifs.length === 0 && /*#__PURE__*/React.createElement("div", {
    className: "pf-notif-empty"
  }, "No tienes notificaciones."), notifs.map(n => /*#__PURE__*/React.createElement("div", {
    key: n.id,
    className: `pf-notif-item ${n.read ? '' : 'unread'}`
  }, /*#__PURE__*/React.createElement("div", {
    className: "pf-notif-ic"
  }, /*#__PURE__*/React.createElement(Icon, {
    name: "flag",
    size: 13
  })), n.asig ? /*#__PURE__*/React.createElement("div", {
    className: "pf-notif-body"
  }, /*#__PURE__*/React.createElement("div", {
    className: "pf-notif-title"
  }, n.type === 'actualizada' ? 'Se actualizó tu asignación' : n.type === 'retirada' ? 'Ya no tienes a cargo esta asignación' : 'Te asignaron un grupo'), n.type === 'actualizada' && n.cambios && n.cambios.length > 0 && /*#__PURE__*/React.createElement("div", {
    className: "pf-notif-meta"
  }, "Cambi\xF3: ", n.cambios.join(', ').toLowerCase()), /*#__PURE__*/React.createElement("div", {
    className: "pf-notif-fila"
  }, /*#__PURE__*/React.createElement("strong", null, n.asig.programa), " \xB7 ", n.asig.institucion), /*#__PURE__*/React.createElement("div", {
    className: "pf-notif-meta"
  }, [n.asig.proyecto, n.asig.formato, n.asig.municipio].filter(Boolean).join(' · ')), n.asig.horario && /*#__PURE__*/React.createElement("div", {
    className: "pf-notif-meta"
  }, "Horario: ", n.asig.horario)) : /*#__PURE__*/React.createElement("div", {
    className: "pf-notif-body"
  }, /*#__PURE__*/React.createElement("div", {
    className: "pf-notif-title"
  }, "Nueva asignaci\xF3n operativa"), /*#__PURE__*/React.createElement("div", {
    className: "pf-notif-fila"
  }, /*#__PURE__*/React.createElement("strong", null, n.slot.programa), " \xB7 ", n.slot.label || 'Actividad'), /*#__PURE__*/React.createElement("div", {
    className: "pf-notif-meta"
  }, days[n.slot.day], " ", fmtHour(n.slot.start), "\u2013", fmtHour(n.slot.end), n.slot.municipio ? ` · ${n.slot.municipio}` : '', " \xB7 ", wkLabel(n.wk))), !n.read && /*#__PURE__*/React.createElement("span", {
    className: "pf-notif-dot"
  })))), /*#__PURE__*/React.createElement("div", {
    className: "pf-notif-foot"
  }, "Estas asignaciones tambi\xE9n se notifican por correo."))));
}

/* ---------------- Respaldo de datos (solo Desarrollo Institucional) ----------------
   Descarga un .json con todo lo editado (iniciativas, operación, asistencia,
   metas, aliados…) y permite cargarlo en otro navegador o en producción. Es
   el puente para llevar los datos de este entorno al despliegue. */
function RespaldoDatos() {
  const [open, setOpen] = useStateP(false);
  const ref = React.useRef(null);
  const claves = window.FMO_SYNC_KEYS || [];
  function descargar() {
    const o = {
      _fmo: 'respaldo',
      fecha: new Date().toISOString(),
      version: (window.FMO_CONFIG || {}).version,
      datos: {}
    };
    claves.forEach(k => {
      const v = localStorage.getItem(k);
      if (v != null) o.datos[k] = v;
    });
    const url = URL.createObjectURL(new Blob([JSON.stringify(o)], {
      type: 'application/json'
    }));
    const a = document.createElement('a');
    a.href = url;
    a.download = 'FMO_respaldo_' + o.fecha.slice(0, 10) + '.json';
    a.click();
    setTimeout(() => URL.revokeObjectURL(url), 2000);
  }
  function importar(ev) {
    const f = ev.target.files && ev.target.files[0];
    if (!f) return;
    f.text().then(txt => {
      const o = JSON.parse(txt);
      if (!o || o._fmo !== 'respaldo' || !o.datos) throw new Error('El archivo no es un respaldo de la plataforma.');
      if (!confirm('Se reemplazarán los datos actuales por los del respaldo del ' + String(o.fecha).slice(0, 10) + '. ¿Continuar?')) return;
      Object.entries(o.datos).forEach(([k, v]) => {
        if (claves.includes(k)) localStorage.setItem(k, v);
      });
      // En producción, esperar a que todo quede guardado en el servidor antes de recargar.
      return (window.fmoSubirAhora ? window.fmoSubirAhora() : Promise.resolve({
        ok: true
      })).then(r => {
        if (!r.ok) {
          alert('El respaldo no se guardó completo en el servidor (' + r.error + '). No cierres la página y vuelve a intentarlo.');
          return;
        }
        location.reload();
      });
    }).catch(e => alert(e.message || 'No se pudo leer el respaldo.'));
    ev.target.value = '';
  }
  return /*#__PURE__*/React.createElement("div", {
    className: "pf-notif"
  }, /*#__PURE__*/React.createElement("button", {
    className: "pf-icon-btn",
    title: "Respaldo de datos",
    onClick: () => setOpen(o => !o)
  }, /*#__PURE__*/React.createElement(Icon, {
    name: "download",
    size: 16
  })), open && /*#__PURE__*/React.createElement(React.Fragment, null, /*#__PURE__*/React.createElement("div", {
    className: "pf-notif-back",
    onClick: () => setOpen(false)
  }), /*#__PURE__*/React.createElement("div", {
    className: "pf-notif-panel",
    style: {
      width: 300,
      padding: 14,
      display: 'flex',
      flexDirection: 'column',
      gap: 8
    }
  }, /*#__PURE__*/React.createElement("b", {
    style: {
      fontSize: 13
    }
  }, "Respaldo de datos"), /*#__PURE__*/React.createElement("span", {
    style: {
      fontSize: 12,
      color: 'var(--ink-3)'
    }
  }, "Todo lo editado en la plataforma, en un archivo. Sirve para llevar los datos a otro navegador o al despliegue."), /*#__PURE__*/React.createElement("button", {
    className: "btn",
    onClick: descargar
  }, "Descargar respaldo"), /*#__PURE__*/React.createElement("button", {
    className: "btn",
    onClick: () => ref.current && ref.current.click()
  }, "Cargar respaldo\u2026"), /*#__PURE__*/React.createElement("input", {
    ref: ref,
    type: "file",
    accept: ".json,application/json",
    style: {
      display: 'none'
    },
    onChange: importar
  }))));
}

/* ---------------- App root ---------------- */
function Platform() {
  const [theme, setTheme] = useStateP(() => localStorage.getItem('fmo_theme') || 'light');
  const [role, setRole] = useStateP(() => localStorage.getItem('fmo_role') || null);
  const [identity, setIdentity] = useStateP(() => localStorage.getItem('fmo_identity') || null);
  window.__FMO_IDENTITY = identity;
  // Si a la persona que tiene la sesión abierta la renombraron, seguirla.
  React.useEffect(() => {
    const R = window.FMO_RENOMBRES_EQUIPO || {};
    if (identity && R[identity]) {
      setIdentity(R[identity]);
      localStorage.setItem('fmo_identity', R[identity]);
    }
  });
  function enter({
    role: r,
    identity: id
  }) {
    setRole(r);
    setIdentity(id || null);
    if (id) localStorage.setItem('fmo_identity', id);else localStorage.removeItem('fmo_identity');
  }
  function logout() {
    localStorage.removeItem('fmo_role');
    localStorage.removeItem('fmo_identity');
    setRole(null);
    setIdentity(null);
    if ((window.FMO_CONFIG || {}).accesoCloudflare) {
      localStorage.removeItem('fmo_role');
      localStorage.removeItem('fmo_identity');
      location.href = '/cdn-cgi/access/logout';
    }
  }
  function markNotifsRead(ids) {
    if (!identity) return;
    setOpData(d => {
      const notifs = {
        ...(d.notifs || {})
      };
      const list = (notifs[identity] || []).map(n => !ids || ids.includes(n.id) ? {
        ...n,
        read: true
      } : n);
      notifs[identity] = list;
      return {
        ...d,
        notifs
      };
    });
  }
  const [nav, setNav] = useStateP(() => loadJSON('fmo_nav') || {
    module: 'home',
    section: 'main'
  });
  const [collapsed, setCollapsed] = useStateP({
    ini: false,
    mo: false
  });
  const [horizonFilter, setHorizonFilter] = useStateP('all');
  const [opView, setOpView] = useStateP('general');
  const [moFocus, setMoFocus] = useStateP(null);
  function toggleGroup(g) {
    setCollapsed(c => ({
      ...c,
      [g]: !c[g]
    }));
  }
  const [initiatives, setInitiatives] = useStateP(() => {
    const s = loadJSON(INI_KEY);
    return s && s.initiatives || window.INITIATIVES;
  });
  const [opData, setOpData] = useStateP(() => {
    const s = loadJSON(OP_KEY);
    const base = s || {
      projects: window.PROJECTS_RAW,
      profesionales: window.PROFESIONALES_RAW
    };
    // Migration: fix Luisa Vélez role on previously-persisted data
    if (base.profesionales) {
      base.profesionales = base.profesionales.map(p => p.nombre === 'Luisa Vélez' && p.rol === 'Comunicadora' ? {
        ...p,
        rol: 'Coordinadora de Comunicaciones'
      } : p);
      // Migration: drop the earlier misnamed Emir Asprilla
      base.profesionales = base.profesionales.filter(p => p.nombre !== 'Emir Asprilla');

      /* Cambios de equipo horneados en sep-2026: bajas, reemplazos de plaza e
         ingresos. Se aplican sobre el estado ya persistido para que el equipo
         guardado en el navegador coincida con el desplegado.
         (La migración anterior reinsertaba a Emir Pérez; se retiró porque hoy
         su plaza la ocupa Sebastián Mejía Grisales.) */
      const BAJAS = window.EQUIPO_BAJAS || [];
      // Renombres horneados + los hechos en la app (Editar profesional).
      const RENOM = {
        ...(window.EQUIPO_RENOMBRADOS || {}),
        ...(base.renombresEquipo || {})
      };
      window.fmoAplicarRenombresEquipo && window.fmoAplicarRenombresEquipo(base.renombresEquipo);
      base.profesionales = base.profesionales.map(p => RENOM[p.nombre] ? {
        ...p,
        nombre: RENOM[p.nombre]
      } : p).filter(p => !BAJAS.includes(p.nombre));
      // Ingresos que falten respecto al listado horneado
      // …salvo los que se eliminaron a propósito desde la app.
      const ELIM_PROF = (base.eliminados || {}).profesionales || [];
      (window.PROFESIONALES_RAW || []).forEach(p => {
        if (!base.profesionales.some(x => x.nombre === p.nombre) && !ELIM_PROF.includes(p.nombre) && !RENOM[p.nombre]) base.profesionales.push(p);
      });
      // 23-09-2026: Mateo Rodríguez no es de HSE.
      base.profesionales = base.profesionales.map(p => p.nombre === 'Mateo Rodríguez' && (p.programas || []).includes('HSE') ? {
        ...p,
        programas: p.programas.filter(x => x !== 'HSE')
      } : p);
      // 23-09-2026: Santiago Galeano coordina Robótica y Nuevas Tecnologías.
      base.profesionales = base.profesionales.map(p => p.nombre === 'Santiago Galeano' && !(p.programas || []).length ? {
        ...p,
        rol: 'Coordinador de Robótica y Nuevas Tecnologías',
        programas: ['Robótica', 'Nuevas Tecnologías']
      } : p);
      // Toda ficha debe tener `proyectos`: las creadas desde la app no lo
      // traían y varias vistas hacen p.proyectos.length sin guarda.
      base.profesionales = base.profesionales.map(p => Array.isArray(p.proyectos) ? p : {
        ...p,
        proyectos: []
      });
      // Arrastrar los mismos cambios a las asignaciones y a los horarios
      const normP = s => (s || '').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/\s+/g, ' ').trim();
      const VAR = window.EQUIPO_VARIANTES || {};
      if (base.projects) {
        base.projects = base.projects.map(p => {
          if (!p.persona) return p;
          const n = normP(p.persona);
          if (VAR[n] === null) return {
            ...p,
            persona: ''
          };
          if (VAR[n]) return {
            ...p,
            persona: VAR[n]
          };
          if (RENOM[p.persona]) return {
            ...p,
            persona: RENOM[p.persona]
          };
          if (BAJAS.includes(p.persona)) return {
            ...p,
            persona: ''
          };
          return p;
        });
        // Cubrir con los ingresos las plazas indicadas por la Dirección
        (window.EQUIPO_ASIGNACIONES_NUEVAS || []).forEach(a => {
          base.projects = base.projects.map(p => !p.persona && p.institucion === a.inst && p.municipio === a.muni && p.programa === a.prog ? {
            ...p,
            persona: a.persona
          } : p);
        });
        // Formato / Modalidad / Estado con el catálogo vigente (ver
        // src/operativo/asignacion_campos.js). Idempotente.
        if (window.normalizarAsignacion) base.projects = base.projects.map(window.normalizarAsignacion);
        // 23-09-2026: los Clubes de Robótica de la Alcaldía de Medellín cerraron
        // tras la semana del 15-06. Se aplica una sola vez; después el estado se puede editar.
        // 22-10-2026: «Agregar asignación» guardaba una fila vacía antes de
        // Guardar; si se salía sin cancelar, quedaba (Inglés en Remedios y en
        // Medellín) y contaba en Municipios. Ya no se crean; se descartan las
        // que quedaron: sin nombre, institución, profesional ni horario.
        base.projects = base.projects.filter(p => p.institucion || p.nombre || p.persona || p.horario || (p.registrosAsis || []).length);
        if (!base.__cierreMedellin0615) {
          base.projects = base.projects.map(p => p.proyecto === 'Clubes de Robótica de la Alcaldía de Medellín' ? {
            ...p,
            estado: 'Cerrado'
          } : p);
          base.__cierreMedellin0615 = true;
        }
      }
      if (base.horarios) {
        const h = {};
        Object.entries(base.horarios).forEach(([nombre, sem]) => {
          if (BAJAS.includes(nombre)) return;
          h[RENOM[nombre] || nombre] = sem;
        });
        base.horarios = h;
      }
    }
    // Drop stale schedule for the old name
    if (base.horarios && base.horarios['Emir Asprilla']) {
      const {
        'Emir Asprilla': _drop,
        ...rest
      } = base.horarios;
      base.horarios = rest;
    }
    // Migración: incorporar los proyectos nuevos del Excel sin pisar los que
    // el usuario haya editado en la app. `formalProjects` se persiste, así que
    // sin esto un navegador con estado previo seguiría mostrando la lista
    // vieja y los proyectos recién cargados no aparecerían nunca.
    if (base.formalProjects) {
      // Renombres hechos en la app (Editar proyecto). Un navegador que
      // renombró antes de existir este registro se reconcilia aquí: una ficha
      // guardada que no está en la semilla y una de la semilla que falta en lo
      // guardado, con los mismos aliados y monto, son el mismo proyecto.
      base.renombres = {
        ...(base.renombres || {})
      };
      if (window.fmoAplicarRenombres) window.fmoAplicarRenombres(base.renombres);
      const nomGuard = new Set(base.formalProjects.map(p => p.name));
      const firma = p => (p.aliados || []).slice().sort().join('|') + '#' + (Number(p.monto) || 0);
      const seedHuerf = (window.PROYECTOS_2026 || []).filter(p => !nomGuard.has(p.name) && !(window.PROYECTOS_RENOMBRADOS || {})[p.name]);
      const nomSeed = new Set((window.PROYECTOS_2026 || []).map(p => p.name));
      const REN0 = window.PROYECTOS_RENOMBRADOS || {};
      base.formalProjects.filter(p => !nomSeed.has(p.name) && !REN0[p.name]).forEach(p => {
        const cands = seedHuerf.filter(s => firma(s) === firma(p));
        if (cands.length === 1 && window.fmoRegistrarRenombre) {
          base.renombres = window.fmoRegistrarRenombre(base.renombres, cands[0].name, p.name);
          seedHuerf.splice(seedHuerf.indexOf(cands[0]), 1);
        }
      });
      const REN = {
        ...(window.PROYECTOS_RENOMBRADOS || {}),
        ...base.renombres
      };
      const delSeed = new Map((window.PROYECTOS_2026 || []).map(p => [p.name, p]));
      const porNombre = new Map();
      base.formalProjects.forEach(p => {
        // Un proyecto renombrado en el Excel debe reconciliarse con su nombre
        // actual: fusionar solo por nombre dejaba la entrada vieja viva como
        // proyecto fantasma (con su monto contado dos veces).
        const nombre = REN[p.name] || p.name;
        if (nombre !== p.name && delSeed.has(nombre)) return; // ya lo aporta el seed
        porNombre.set(nombre, nombre === p.name ? p : {
          ...p,
          name: nombre
        });
      });
      const ELIM_PROY = (base.eliminados || {}).proyectos || [];
      delSeed.forEach((p, nombre) => {
        if (!porNombre.has(nombre) && !ELIM_PROY.includes(nombre)) porNombre.set(nombre, p);
      });
      // Normalizar municipios persistidos al catálogo canónico: el estado
      // guardado puede traer nombres de una importación anterior ("La Ceja")
      // que el desplegable y el mapa no resuelven.
      const REN_MUNI = window.MUNICIPIOS_RENOMBRADOS || {};
      base.formalProjects = [...porNombre.values()].map(p => (p.municipios || []).some(m => REN_MUNI[m]) ? {
        ...p,
        municipios: [...new Set(p.municipios.map(m => REN_MUNI[m] || m))]
      } : p);
      // 23-10-2026 («Aliados y Proyectos», Dirección): El Retiro suma un colegio
      // (4 espacios) y los proyectos de la columna G comparten sus espacios con
      // otros proyectos: quedan como «compartidos» y no suman al total de
      // instituciones (78). Una sola vez; después se editan en la ficha.
      if (!base.__espacios1023) {
        const G = {
          'Vacacionales en La Ceja - Junio y Julio': 3,
          'Clubes de Robótica con enfoque ambiental en El Carmen de Viboral': 3,
          'Vacacional La Ceja - Octubre': 1,
          'Club de Robótica en La Ceja y El Carmen': 3
        };
        const ren = n => window.fmoNombreFormal ? window.fmoNombreFormal(n) : n;
        const enG = n => Object.keys(G).find(k => k === n || ren(k) === n);
        base.formalProjects = base.formalProjects.map(p => {
          const g = enG(p.name);
          if (g) return {
            ...p,
            espaciosFormacion: null,
            espaciosCompartidos: G[g]
          };
          if (p.name === 'Alianza por la Educación - El Retiro') return {
            ...p,
            espaciosFormacion: 4
          };
          return p;
        });
        base.__espacios1023 = true;
      }
      // 12-11-2026: id permanente por proyecto (exportación a Cierres FMO). Los
      // existentes toman el de PROYECTOS_IDS (siguiendo renombres); uno sin id
      // conocido (creado antes de esto) recibe uno nuevo. Nunca se reasigna.
      const IDS = window.PROYECTOS_IDS || {};
      const idPorNombre = n => IDS[n] || Object.keys(IDS).find(s => (window.fmoNombreFormal ? window.fmoNombreFormal(s) : s) === n) && IDS[Object.keys(IDS).find(s => (window.fmoNombreFormal ? window.fmoNombreFormal(s) : s) === n)];
      base.formalProjects = base.formalProjects.map((p, i) => p.id ? p : {
        ...p,
        id: idPorNombre(p.name) || 'proy-' + Date.now().toString(36) + i
      });
    }
    // Migration: explode the old single "Alcaldía de Medellín" parrilla row (P15)
    // into the 24 club rows (one per IE + formador) from PROJECTS_RAW.
    if (base.projects && !base.projects.some(p => /Clubes de Robótica de la Alcald/.test(p.proyecto || ''))) {
      const clubRows = (window.PROJECTS_RAW || []).filter(p => /Clubes de Robótica de la Alcald/.test(p.proyecto || ''));
      if (clubRows.length) {
        base.projects = base.projects.filter(p => !(p.id === 'P15' && /Múltiples instituciones/.test(p.institucion || ''))).concat(clubRows.map(r => ({
          ...r
        })));
      }
    }
    // Migration: refresh club rows' academic level (nivel/primaria/secundaria) from PROJECTS_RAW
    if (base.projects) {
      const rawByIe = {};
      (window.PROJECTS_RAW || []).forEach(p => {
        if (/Clubes de Robótica de la Alcald/.test(p.proyecto || '')) rawByIe[p.institucion] = p;
      });
      base.projects = base.projects.map(p => {
        const raw = rawByIe[p.institucion];
        if (raw && p.nivel === undefined && raw.nivel !== undefined) {
          return {
            ...p,
            nivel: raw.nivel,
            primaria: raw.primaria,
            secundaria: raw.secundaria
          };
        }
        return p;
      });
    }
    // Migration: IE La Aurora · Robótica venía como UNA asignación con dos
    // responsables ("Andrés Alzate Y Liliana Velásquez"). Son dos clubes
    // distintos: Liliana primaria (lunes en la mañana), Andrés secundaria
    // (martes en la tarde). Se reemplaza por las dos filas de PROJECTS_RAW.
    if (base.projects) {
      const vieja = base.projects.find(p => p.id === 'P24' && / y /i.test(p.persona || ''));
      if (vieja) {
        const nuevas = (window.PROJECTS_RAW || []).filter(p => p.id === 'P24' || p.id === 'P24b');
        if (nuevas.length === 2) {
          base.projects = base.projects.filter(p => p.id !== 'P24' && p.id !== 'P24b').concat(nuevas.map(r => ({
            ...r
          })));
        }
      }
    }
    // Seed Coopprogresa schedule assignments (Emir, Manuela Mazo = TeachLabs; Sara Arias = HSE)
    // without clobbering any manual edits the user already made for those weeks.
    if (window.HORARIOS_SEED) {
      const h = {
        ...(base.horarios || {})
      };
      for (const [name, weeks] of Object.entries(window.HORARIOS_SEED)) {
        h[name] = h[name] || {};
        for (const [wk, slots] of Object.entries(weeks)) {
          if (h[name][wk] === undefined) h[name][wk] = slots;
        }
      }
      base.horarios = h;
    }
    // 23-09-2026: la asistencia se cargó antes que las asignaciones. Cada
    // renglón de asistencia sin asignación operativa genera la suya (vínculo
    // explícito en registrosAsis). Una sola vez: si luego se borra una de
    // estas asignaciones, no reaparece.
    if (!base.__asignacionesDesdeAsis1 && window.asisAsignacionesFaltantes && base.projects) {
      try {
        const nuevas = window.asisAsignacionesFaltantes(base.projects).filter(n => !base.projects.some(p => p.id === n.id));
        base.projects = [...base.projects, ...nuevas];
        base.__asignacionesDesdeAsis1 = true;
      } catch (e) {
        console.warn('asignaciones desde asistencia', e);
      }
    }
    // 23-09-2026: Biblioteca La Esperanza (Ratón de Biblioteca) es de
    // Alexander García; distinta de CER La Esperanza (El Carmen), también suya.
    if (!base.__esperanzaRaton1 && base.projects) {
      const VIEJO = 'Inglés||Fundación Ratón de Biblioteca||La esperanza||';
      const i = ((window.ASISTENCIA_DATA || {}).records || []).findIndex(r => r.programa === 'Inglés' && r.institucion === 'Biblioteca La Esperanza');
      const NUEVO = i >= 0 && window.ASISTENCIA_IDS ? window.ASISTENCIA_IDS[i] : null;
      if (NUEVO) {
        base.projects = base.projects.map(p => p.origen === 'asistencia' && /inglés/i.test(p.programa || '') && /esperanza/i.test(p.institucion || '') && /rat[oó]n/i.test(p.proyecto || '') ? {
          ...p,
          institucion: 'Biblioteca La Esperanza',
          nombre: 'Biblioteca La Esperanza',
          persona: p.persona || 'Alexander García',
          registrosAsis: [NUEVO]
        } : p);
        try {
          const ed = JSON.parse(localStorage.getItem('fmo-asistencia-edits-v1') || 'null');
          if (ed && ed.celdas && ed.celdas[VIEJO] && !ed.celdas[NUEVO]) {
            ed.celdas[NUEVO] = ed.celdas[VIEJO];
            delete ed.celdas[VIEJO];
            localStorage.setItem('fmo-asistencia-edits-v1', JSON.stringify(ed));
          }
        } catch (e) {}
        base.__esperanzaRaton1 = true;
      }
    }
    return base;
  });
  const [objetivos, setObjetivos] = useStateP(() => {
    const guardado = loadJSON(OBJ_KEY);
    if (!guardado) return window.OBJETIVOS_AREAS;
    // Migración: traer los indicadores y metas de los documentos de OKR
    // ajustados sobre el estado ya persistido. Solo se reemplazan los
    // indicadores que el usuario NO ha tocado (sin meta, avance ni
    // evidencia propios), para no perder su trabajo.
    const T = window.OKR_INDICADORES || {};
    const nuevos = new Map((window.OBJETIVOS_AREAS || []).map(a => [a.id, a]));
    return guardado.map(area => {
      const ref = nuevos.get(area.id);
      if (!ref) return area;
      const refObjs = new Map(ref.objetivos.map(o => [o.id, o]));
      const objetivos = area.objetivos.map(o => {
        const d = T[o.id],
          r = refObjs.get(o.id);
        if (!d || !r) return o;
        // La procedencia (propuesta vs. documento de la coordinación) es
        // metadata, no dato del usuario: se aplica siempre. Los indicadores
        // solo se reemplazan si el usuario no los ha tocado.
        const base = {
          ...o,
          name: d.name || o.name,
          estado: d.estado || o.estado,
          fuenteOKR: d.fuente,
          propuestaOKR: !!d.propuesta
        };
        const intacto = (o.indicadores || []).every(i => !i.meta && !i.progress && !i.evidencia);
        return intacto ? {
          ...base,
          indicadores: r.indicadores
        } : base;
      });
      // Objetivos que el documento añade y no existían en el estado guardado.
      ref.objetivos.forEach(r => {
        if (!objetivos.some(o => o.id === r.id)) objetivos.push(r);
      });
      return {
        ...area,
        objetivos,
        pendienteOKR: ref.pendienteOKR
      };
    });
  });
  const [crossLinks, setCrossLinksRaw] = useStateP(() => {
    const v = loadJSON(LINKS_KEY) || window.INITIATIVE_OBJECTIVE_LINKS;
    window.INITIATIVE_OBJECTIVE_LINKS = v;
    return v;
  });
  function setCrossLinks(next) {
    const v = typeof next === 'function' ? next(crossLinks) : next;
    window.INITIATIVE_OBJECTIVE_LINKS = v; // sync helpers before re-render
    setCrossLinksRaw(v);
  }
  useEffectP(() => {
    localStorage.setItem('fmo_theme', theme);
    document.documentElement.setAttribute('data-theme', theme);
  }, [theme]);
  useEffectP(() => {
    if (role) localStorage.setItem('fmo_role', role);
  }, [role]);
  useEffectP(() => {
    localStorage.setItem('fmo_nav', JSON.stringify(nav));
  }, [nav]);
  useEffectP(() => {
    localStorage.setItem(INI_KEY, JSON.stringify({
      initiatives
    }));
  }, [initiatives]);
  useEffectP(() => {
    localStorage.setItem(OP_KEY, JSON.stringify(opData));
  }, [opData]);
  useEffectP(() => {
    localStorage.setItem(OBJ_KEY, JSON.stringify(objetivos));
  }, [objetivos]);
  const [aliadosData, setAliadosData] = useStateP(() => loadJSON(ALIADOS_KEY) || window.ALIADOS_MATRIZ || {});
  useEffectP(() => {
    localStorage.setItem(ALIADOS_KEY, JSON.stringify(aliadosData));
  }, [aliadosData]);
  // Expose ops data so the Aliados view (in the ini module) can count linked entregas
  useEffectP(() => {
    window.__FMO_OPDATA = opData;
  }, [opData]);

  /* Alertas de asignación (campana + correo con las plantillas de
     Administración → Correos). Se compara una foto de cada asignación:
       · nueva: le aparece una persona que antes no tenía (nueva, reasignada o compartida);
       · actualizada: misma persona y cambió horario, lugar, programa, formato,
         modalidad, estado o proyecto;
       · retirada: la persona sale de la asignación o la asignación se elimina.
     La primera pasada solo toma la foto: cargar la app no notifica nada. */
  const fotoAsig = React.useRef(null);
  const [avisos, setAvisos] = useStateP([]);
  useEffectP(() => {
    const nk = s => String(s || '').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').trim();
    const pers = s => String(s || '').split(/\s+y\s+|\s+-\s+|,|\//i).map(x => x.trim()).filter(Boolean);
    const CAMPOS = [['horario', 'Horario'], ['frecuencia', 'Frecuencia'], ['sesiones', 'Sesiones'], ['institucion', 'Institución'], ['espacio', 'Espacio'], ['municipio', 'Municipio'], ['programa', 'Programa'], ['formato', 'Formato'], ['modalidad', 'Modalidad'], ['estado', 'Estado'], ['proyectoFormal', 'Proyecto']];
    const ahora = new Map((opData.projects || []).map(p => [p.id, {
      p,
      personas: pers(p.persona)
    }]));
    const antes = fotoAsig.current;
    fotoAsig.current = ahora;
    if (!antes || role === 'junta' || role === 'direccion' || role === 'prof') return;
    const R = opData.renombresEquipo || {};
    const igual = (a, b) => nk(a) === nk(b) || R[a] === b;
    const porTipo = {
      nueva: {},
      actualizada: {},
      retirada: {}
    };
    const agregar = (tipo, n, asig, cambios) => {
      (porTipo[tipo][n] = porTipo[tipo][n] || []).push({
        asig,
        cambios
      });
    };
    ahora.forEach(({
      p,
      personas
    }, id) => {
      const prev = antes.get(id);
      const prevPers = prev ? prev.personas : [];
      personas.forEach(n => {
        if (!prevPers.some(x => igual(x, n))) {
          if (p.estado !== 'Cerrado') agregar('nueva', n, p);
          return;
        }
        const cambios = CAMPOS.filter(([k]) => String(prev.p[k] == null ? '' : prev.p[k]) !== String(p[k] == null ? '' : p[k])).map(([k, campo]) => ({
          campo,
          antes: String(prev.p[k] == null ? '' : prev.p[k]),
          despues: String(p[k] == null ? '' : p[k])
        }));
        if (cambios.length) agregar('actualizada', n, p, cambios);
      });
      prevPers.forEach(n => {
        if (!personas.some(x => igual(n, x))) agregar('retirada', n, prev.p);
      });
    });
    antes.forEach(({
      p,
      personas
    }, id) => {
      if (!ahora.has(id)) personas.forEach(n => agregar('retirada', n, p));
    });
    const lotes = [];
    Object.entries(porTipo).forEach(([tipo, m]) => Object.entries(m).forEach(([n, items]) => lotes.push({
      tipo,
      n,
      items
    })));
    if (!lotes.length) return;
    const ts = Date.now();
    const TIPO_NOTIF = {
      nueva: 'proyecto',
      actualizada: 'actualizada',
      retirada: 'retirada'
    };
    setOpData(d => {
      const notifs = {
        ...(d.notifs || {})
      };
      lotes.forEach(({
        tipo,
        n,
        items
      }) => {
        notifs[n] = [...items.map(({
          asig: p,
          cambios
        }) => ({
          id: 'n' + ts + Math.random().toString(36).slice(2, 6),
          type: TIPO_NOTIF[tipo],
          ts,
          read: false,
          cambios: cambios ? cambios.map(c => c.campo) : undefined,
          asig: {
            id: p.id,
            programa: p.programa,
            institucion: p.institucion,
            municipio: p.municipio,
            proyecto: window.asisFormalDeAsignacion ? window.asisFormalDeAsignacion(p) : p.proyecto,
            formato: p.formato,
            modalidad: p.modalidad,
            horario: p.horario
          }
        })), ...(notifs[n] || [])].slice(0, 60);
      });
      return {
        ...d,
        notifs
      };
    });
    const plantillas = window.fmoPlantillas ? window.fmoPlantillas() : null;
    const nuevos = [];
    lotes.forEach(({
      tipo,
      n,
      items
    }) => {
      const u = (window.FMO_USUARIOS || []).find(x => nk(x.nombre) === nk(n));
      const correo = window.fmoArmarCorreo ? window.fmoArmarCorreo(tipo, n, items, plantillas) : null;
      const aviso = {
        id: tipo + n + ts,
        tipo,
        persona: n,
        n: items.length,
        correo: u && u.correo,
        estado: u && u.correo && correo ? 'enviando' : 'sin-correo',
        mailto: u && u.correo && correo ? `mailto:${u.correo}?subject=${encodeURIComponent(correo.subject)}&body=${encodeURIComponent(correo.text)}` : null
      };
      nuevos.push(aviso);
      if (u && u.correo && correo) window.fmoEnviarCorreo({
        to: u.correo,
        subject: correo.subject,
        text: correo.text,
        html: correo.html
      }).then(r => setAvisos(a => a.map(x => x.id === aviso.id ? {
        ...x,
        estado: r.estado
      } : x)));
    });
    setAvisos(a => [...nuevos, ...a].slice(0, 6));
  }, [opData.projects]);
  const [sync, setSync] = useStateP(() => ({
    ...(window.__FMO_SYNC || {})
  }));
  useEffectP(() => {
    const h = () => setSync({
      ...(window.__FMO_SYNC || {})
    });
    window.addEventListener('fmo-sync', h);
    return () => window.removeEventListener('fmo-sync', h);
  }, []);
  const [syncOculto, setSyncOculto] = useStateP(''); // texto del aviso de sincronización que se cerró con ✕
  const syncMsg = !sync.activo ? null : sync.ok === false ? {
    alerta: true,
    titulo: 'Datos sin conexión',
    texto: 'No se pudieron cargar los datos compartidos. Lo que veas puede estar desactualizado y tus cambios no se guardarán en el servidor.'
  } : sync.conflicto ? {
    alerta: true,
    titulo: 'Cambio sin guardar',
    texto: 'No se pudo combinar tu último cambio con los de otras personas. Recarga para trabajar sobre la versión más reciente.'
  } : sync.error ? {
    alerta: true,
    titulo: 'Cambio sin guardar',
    texto: sync.error
  } : sync.versionNueva ? {
    alerta: true,
    titulo: 'Versión nueva de la plataforma',
    texto: 'Recarga para seguir trabajando. Tus cambios ya están guardados.'
  } : sync.cambiosRemotos ? {
    titulo: 'Hay cambios nuevos de otras personas',
    texto: 'Tus cambios ya están guardados. Recarga para verlos.'
  } : null;
  // Toda asignación activa tiene su renglón en la parrilla de asistencia, sin
  // importar desde dónde se creó (ficha del proyecto, formulario de proyecto
  // nuevo, tabla general). El renglón queda amarrado a la asignación, así el
  // profesional lo encuentra listo en Reporte de asistencias.
  useEffectP(() => {
    if (!window.asisVinculos || !window.asisCrearRenglonDesdeAsignacion) return;
    const V = window.asisVinculos(opData.projects);
    let creados = 0;
    (opData.projects || []).forEach(p => {
      if (!p.institucion || !p.programa || p.estado === 'Cerrado' || V.deAsignacion.has(p.id)) return;
      if (window.asisCrearRenglonDesdeAsignacion(p, {
        silencioso: true
      })) creados++;
    });
    if (creados) window.dispatchEvent(new CustomEvent('fmo-asistencia-changed'));
  }, [opData.projects]);
  const fullData = useMemoP(() => {
    const stats = window.computeStats(opData.projects, opData.profesionales);
    const totalWeekly = stats.totalProfesionales * (window.JORNADA_SEMANAL || 42); // monitoreados
    const hoursByProgram = {};
    // Estimación de horas: escala con las asignaciones (filas de la parrilla),
    // no con el número de proyectos formalizados.
    stats.programs.forEach(p => {
      hoursByProgram[p.nombre] = Math.round(p.asignaciones * 3.5);
    });
    const studentsByProgram = {};
    stats.programs.forEach(p => studentsByProgram[p.nombre] = p.estudiantes);
    const estadoMap = {};
    opData.projects.forEach(p => {
      const key = (window.ESTADOS_ASIGNACION || []).includes(p.estado) ? p.estado : 'En negociación de fechas';
      estadoMap[key] = (estadoMap[key] || 0) + 1;
    });
    const estadoData = Object.entries(estadoMap).map(([l, v]) => ({
      label: l,
      value: v,
      color: l === 'En implementación' ? 'var(--ok)' : l === 'En negociación de fechas' ? 'var(--warn)' : l === 'En proceso de cierre' ? 'var(--c-nt)' : 'var(--ink-4)'
    }));
    return {
      ...opData,
      stats,
      totalWeekly,
      hoursByProgram,
      studentsByProgram,
      estadoData
    };
  }, [opData]);

  // extra: datos para la sección de destino (p. ej. { profesional } para filtrar Asistencia).
  function go(module, section, extra) {
    setNav({
      module,
      section,
      ...(extra || {})
    });
  }
  function updateInitiative(updated) {
    setInitiatives(arr => arr.map(i => i.id === updated.id ? updated : i));
  }
  function resetIni() {
    if (!confirm('¿Restaurar las iniciativas a su estado inicial? Se perderán los cambios.')) return;
    localStorage.removeItem(INI_KEY);
    setInitiatives(window.INITIATIVES);
  }
  if (!role) {
    // ensure theme applied even on login
    document.documentElement.setAttribute('data-theme', theme);
    return /*#__PURE__*/React.createElement(LoginScreen, {
      onEnter: enter
    });
  }

  // Clamp navigation to what this role can access
  if (!canAccess(role, nav.module, nav.section)) {
    const dest = firstAllowed(role);
    setNav(dest);
    return null;
  }

  // crumb labels
  const moduleLabel = nav.module === 'home' ? 'Inicio' : nav.module === 'ini' ? 'Monitoreo de la Estrategia' : nav.module === 'adm' ? 'Administración' : role === 'prof' ? 'Mi espacio' : 'Modelo Operativo';
  const sectionLabels = {
    'dashboard': 'Dashboard',
    'objetivosestrategicos': 'Objetivos Estratégicos',
    'list': 'Iniciativas Estratégicas',
    'metas': 'Metas 2026',
    'objetivos': 'OKRs por área',
    'aliados': 'Aliados',
    'ingresos': 'Ingresos 2026',
    'programas': 'Programas',
    'proyectos': 'Proyectos',
    'municipios': 'Municipios',
    'profesionales': 'Profesionales',
    'reporte': 'Reporte semanal',
    'asistencia': 'Asistencia',
    'usuarios': 'Usuarios',
    'correos': 'Correos',
    'mis': 'Mis asignaciones',
    'main': ''
  };
  const sectionLabel = sectionLabels[nav.section] || '';
  const counts = {
    initiatives: initiatives.length,
    projects: opData.projects.length,
    formalProjects: (opData.formalProjects || window.PROYECTOS_2026 || []).length,
    profesionales: opData.profesionales.filter(window.esProfesionalMonitoreado).length
  };
  return /*#__PURE__*/React.createElement("div", {
    className: "pf-app"
  }, /*#__PURE__*/React.createElement(PlatformSidebar, {
    role: role,
    nav: nav,
    go: go,
    counts: counts,
    collapsed: collapsed,
    toggleGroup: toggleGroup
  }), /*#__PURE__*/React.createElement("div", {
    className: "pf-main"
  }, /*#__PURE__*/React.createElement("header", {
    className: "pf-topbar"
  }, /*#__PURE__*/React.createElement("div", {
    className: "pf-crumb"
  }, /*#__PURE__*/React.createElement("b", null, moduleLabel), sectionLabel && /*#__PURE__*/React.createElement(React.Fragment, null, /*#__PURE__*/React.createElement("span", {
    className: "sep"
  }, "/"), /*#__PURE__*/React.createElement("span", null, sectionLabel))), /*#__PURE__*/React.createElement("div", {
    className: "pf-top-right"
  }, /*#__PURE__*/React.createElement("button", {
    className: "pf-icon-btn",
    onClick: () => setTheme(theme === 'light' ? 'dark' : 'light'),
    title: "Tema claro / oscuro"
  }, /*#__PURE__*/React.createElement(Icon, {
    name: theme === 'light' ? 'moon' : 'sun',
    size: 16
  })), role === 'admin' && window.fmoEsCuentaPrincipal && window.fmoEsCuentaPrincipal() && /*#__PURE__*/React.createElement(RespaldoDatos, null), identity && /*#__PURE__*/React.createElement(NotifBell, {
    notifs: (fullData.notifs || {})[identity] || [],
    onRead: markNotifsRead
  }), /*#__PURE__*/React.createElement("div", {
    className: "pf-role-pill"
  }, /*#__PURE__*/React.createElement("span", {
    className: "pf-role-av"
  }, ROLES[role] ? ROLES[role].av : '?'), /*#__PURE__*/React.createElement("span", {
    className: "pf-role-name"
  }, identity || (ROLES[role] ? ROLES[role].label : role)), role === 'direccion' && /*#__PURE__*/React.createElement("span", {
    className: "pf-ro-pill",
    title: "Esta capa ve toda la plataforma, sin editar"
  }, "Solo lectura"), role === 'coord' && /*#__PURE__*/React.createElement("span", {
    className: "pf-ro-pill",
    title: "Ve toda la plataforma; edita horarios y asignaciones de los profesionales"
  }, "Coordinaci\xF3n"), role === 'junta' && /*#__PURE__*/React.createElement("span", {
    className: "pf-ro-pill",
    title: "Ve los dashboards de la plataforma"
  }, "Junta Directiva"), /*#__PURE__*/React.createElement("button", {
    className: "pf-logout",
    onClick: logout
  }, "Salir")))), (avisos.length > 0 || syncMsg && syncMsg.texto !== syncOculto) && /*#__PURE__*/React.createElement("div", {
    className: "pf-avisos"
  }, syncMsg && syncMsg.texto !== syncOculto && /*#__PURE__*/React.createElement("div", {
    className: 'pf-aviso' + (syncMsg.alerta ? ' alerta' : '')
  }, /*#__PURE__*/React.createElement("div", null, /*#__PURE__*/React.createElement("b", null, syncMsg.titulo)), /*#__PURE__*/React.createElement("div", {
    className: "small"
  }, syncMsg.texto), /*#__PURE__*/React.createElement("div", null, /*#__PURE__*/React.createElement("button", {
    className: "btn sm",
    onClick: () => location.reload()
  }, "Recargar")), /*#__PURE__*/React.createElement("button", {
    className: "pf-aviso-x",
    onClick: () => setSyncOculto(syncMsg.texto)
  }, "\u2715")), avisos.map(a => /*#__PURE__*/React.createElement("div", {
    key: a.id,
    className: "pf-aviso"
  }, /*#__PURE__*/React.createElement("div", null, /*#__PURE__*/React.createElement("b", null, a.persona), " ", a.tipo === 'actualizada' ? a.n === 1 ? 'recibió la actualización de una asignación' : 'recibió la actualización de ' + a.n + ' asignaciones' : a.tipo === 'retirada' ? a.n === 1 ? 'ya no tiene a cargo una asignación' : 'ya no tiene a cargo ' + a.n + ' asignaciones' : a.n === 1 ? 'recibió una asignación nueva' : 'recibió ' + a.n + ' asignaciones nuevas', "."), /*#__PURE__*/React.createElement("div", {
    className: "small"
  }, "Notificaci\xF3n en la plataforma: enviada \xB7 Correo: ", a.estado === 'enviado' ? 'enviado' : a.estado === 'enviando' ? 'enviando…' : a.estado === 'sin-correo' ? 'sin correo registrado' : a.estado === 'sin-servicio' ? 'no configurado en esta versión' : 'falló', (a.estado === 'sin-servicio' || a.estado === 'error') && a.mailto && /*#__PURE__*/React.createElement(React.Fragment, null, " \xB7 ", /*#__PURE__*/React.createElement("a", {
    href: a.mailto
  }, "Enviarlo desde mi correo"))), /*#__PURE__*/React.createElement("button", {
    className: "pf-aviso-x",
    onClick: () => setAvisos(l => l.filter(x => x.id !== a.id))
  }, "\u2715")))), nav.module === 'home' && /*#__PURE__*/React.createElement(Home, {
    initiatives: initiatives,
    opData: fullData,
    role: role,
    onGo: go,
    aliadosData: aliadosData
  }), nav.module === 'ini' && /*#__PURE__*/React.createElement(InitiativesModule, {
    initiatives: initiatives,
    updateInitiative: updateInitiative,
    resetData: resetIni,
    section: nav.section,
    horizonFilter: horizonFilter,
    setHorizonFilter: setHorizonFilter,
    goToList: () => go('ini', 'list'),
    goSection: s => go('ini', s),
    objetivos: objetivos,
    updateObjetivos: setObjetivos,
    resetObjetivos: () => {
      localStorage.removeItem(OBJ_KEY);
      setObjetivos(window.OBJETIVOS_AREAS);
    },
    crossLinks: crossLinks,
    updateCrossLinks: setCrossLinks,
    resetCrossLinks: () => {
      localStorage.removeItem(LINKS_KEY);
      setCrossLinks(window.__DEFAULT_LINKS || window.INITIATIVE_OBJECTIVE_LINKS);
    },
    aliadosData: aliadosData,
    setAliadosData: setAliadosData,
    role: role
  }), nav.module === 'mo' && /*#__PURE__*/React.createElement("div", {
    className: "mo-scope"
  }, /*#__PURE__*/React.createElement("div", {
    className: "pf-content"
  }, nav.section === 'dashboard' && /*#__PURE__*/React.createElement(MODashboard, {
    view: opView,
    setView: setOpView,
    data: fullData,
    role: role,
    onSelectMuni: name => {
      setMoFocus(name);
      go('mo', 'municipios');
    }
  }), nav.section === 'programas' && /*#__PURE__*/React.createElement(Programas, {
    data: fullData
  }), nav.section === 'proyectos' && /*#__PURE__*/React.createElement(Proyectos, {
    data: fullData,
    setData: setOpData,
    role: role
  }), nav.section === 'municipios' && /*#__PURE__*/React.createElement(Municipios, {
    data: fullData,
    focusMuni: moFocus,
    clearFocus: () => setMoFocus(null)
  }), nav.section === 'asistencia' && /*#__PURE__*/React.createElement(Asistencia, {
    key: nav.profesional || '',
    data: fullData,
    role: role,
    profesionalInicial: nav.profesional || null
  }), nav.section === 'profesionales' && /*#__PURE__*/React.createElement(Profesionales, {
    data: fullData,
    setData: setOpData,
    role: role,
    onGo: go
  }), nav.section === 'reporte' && /*#__PURE__*/React.createElement(Reporte, {
    data: fullData,
    setData: setOpData,
    role: role,
    identity: identity
  }), nav.section === 'mis' && /*#__PURE__*/React.createElement(MisAsignaciones, {
    data: fullData,
    setData: setOpData,
    identity: identity
  }))), nav.module === 'adm' && /*#__PURE__*/React.createElement("div", {
    className: "mo-scope"
  }, /*#__PURE__*/React.createElement("div", {
    className: "pf-content"
  }, nav.section === 'usuarios' && /*#__PURE__*/React.createElement(UsuariosAdmin, {
    profesionales: opData.profesionales,
    onAltaProfesional: ficha => setOpData(d => {
      if ((d.profesionales || []).some(p => p.nombre === ficha.nombre)) return d;
      const el = d.eliminados || {};
      return {
        ...d,
        profesionales: [...(d.profesionales || []), ficha],
        eliminados: {
          ...el,
          profesionales: (el.profesionales || []).filter(n => n !== ficha.nombre)
        }
      };
    })
  }), nav.section === 'correos' && /*#__PURE__*/React.createElement(CorreosAdmin, null)))), /*#__PURE__*/React.createElement(PlatformTweaks, {
    onResetIni: resetIni
  }), /*#__PURE__*/React.createElement(BotAsistente, {
    role: role,
    identity: identity,
    moduleLabel: moduleLabel,
    sectionLabel: sectionLabel
  }));
}
window.Platform = Platform;