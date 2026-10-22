// UI primitives: icons, tag helpers, modal, etc.

const MOIcon = {
  dashboard: () => /*#__PURE__*/React.createElement("svg", {
    viewBox: "0 0 24 24",
    fill: "none",
    stroke: "currentColor",
    strokeWidth: "2"
  }, /*#__PURE__*/React.createElement("rect", {
    x: "3",
    y: "3",
    width: "7",
    height: "9"
  }), /*#__PURE__*/React.createElement("rect", {
    x: "14",
    y: "3",
    width: "7",
    height: "5"
  }), /*#__PURE__*/React.createElement("rect", {
    x: "14",
    y: "12",
    width: "7",
    height: "9"
  }), /*#__PURE__*/React.createElement("rect", {
    x: "3",
    y: "16",
    width: "7",
    height: "5"
  })),
  program: () => /*#__PURE__*/React.createElement("svg", {
    viewBox: "0 0 24 24",
    fill: "none",
    stroke: "currentColor",
    strokeWidth: "2"
  }, /*#__PURE__*/React.createElement("path", {
    d: "M4 6h16M4 12h16M4 18h16"
  })),
  project: () => /*#__PURE__*/React.createElement("svg", {
    viewBox: "0 0 24 24",
    fill: "none",
    stroke: "currentColor",
    strokeWidth: "2"
  }, /*#__PURE__*/React.createElement("path", {
    d: "M3 7l9-4 9 4-9 4-9-4z"
  }), /*#__PURE__*/React.createElement("path", {
    d: "M3 12l9 4 9-4"
  }), /*#__PURE__*/React.createElement("path", {
    d: "M3 17l9 4 9-4"
  })),
  muni: () => /*#__PURE__*/React.createElement("svg", {
    viewBox: "0 0 24 24",
    fill: "none",
    stroke: "currentColor",
    strokeWidth: "2"
  }, /*#__PURE__*/React.createElement("path", {
    d: "M12 21s-7-7.5-7-13a7 7 0 0114 0c0 5.5-7 13-7 13z"
  }), /*#__PURE__*/React.createElement("circle", {
    cx: "12",
    cy: "8",
    r: "2.5"
  })),
  prof: () => /*#__PURE__*/React.createElement("svg", {
    viewBox: "0 0 24 24",
    fill: "none",
    stroke: "currentColor",
    strokeWidth: "2"
  }, /*#__PURE__*/React.createElement("circle", {
    cx: "12",
    cy: "8",
    r: "4"
  }), /*#__PURE__*/React.createElement("path", {
    d: "M4 21c0-4 4-6 8-6s8 2 8 6"
  })),
  report: () => /*#__PURE__*/React.createElement("svg", {
    viewBox: "0 0 24 24",
    fill: "none",
    stroke: "currentColor",
    strokeWidth: "2"
  }, /*#__PURE__*/React.createElement("path", {
    d: "M9 3h6l3 3v15H6V3z"
  }), /*#__PURE__*/React.createElement("path", {
    d: "M9 9h6M9 13h6M9 17h4"
  })),
  plus: () => /*#__PURE__*/React.createElement("svg", {
    viewBox: "0 0 24 24",
    fill: "none",
    stroke: "currentColor",
    strokeWidth: "2"
  }, /*#__PURE__*/React.createElement("path", {
    d: "M12 5v14M5 12h14"
  })),
  search: () => /*#__PURE__*/React.createElement("svg", {
    viewBox: "0 0 24 24",
    fill: "none",
    stroke: "currentColor",
    strokeWidth: "2"
  }, /*#__PURE__*/React.createElement("circle", {
    cx: "11",
    cy: "11",
    r: "7"
  }), /*#__PURE__*/React.createElement("path", {
    d: "m21 21-4.35-4.35"
  })),
  filter: () => /*#__PURE__*/React.createElement("svg", {
    viewBox: "0 0 24 24",
    fill: "none",
    stroke: "currentColor",
    strokeWidth: "2"
  }, /*#__PURE__*/React.createElement("path", {
    d: "M3 5h18l-7 8v6l-4 2v-8z"
  })),
  sun: () => /*#__PURE__*/React.createElement("svg", {
    viewBox: "0 0 24 24",
    fill: "none",
    stroke: "currentColor",
    strokeWidth: "2"
  }, /*#__PURE__*/React.createElement("circle", {
    cx: "12",
    cy: "12",
    r: "4"
  }), /*#__PURE__*/React.createElement("path", {
    d: "M12 2v2M12 20v2M4.93 4.93l1.41 1.41M17.66 17.66l1.41 1.41M2 12h2M20 12h2M4.93 19.07l1.41-1.41M17.66 6.34l1.41-1.41"
  })),
  moon: () => /*#__PURE__*/React.createElement("svg", {
    viewBox: "0 0 24 24",
    fill: "none",
    stroke: "currentColor",
    strokeWidth: "2"
  }, /*#__PURE__*/React.createElement("path", {
    d: "M21 12.8A9 9 0 1111.2 3a7 7 0 009.8 9.8z"
  })),
  chev: () => /*#__PURE__*/React.createElement("svg", {
    viewBox: "0 0 24 24",
    fill: "none",
    stroke: "currentColor",
    strokeWidth: "2"
  }, /*#__PURE__*/React.createElement("path", {
    d: "M6 9l6 6 6-6"
  })),
  x: () => /*#__PURE__*/React.createElement("svg", {
    viewBox: "0 0 24 24",
    fill: "none",
    stroke: "currentColor",
    strokeWidth: "2"
  }, /*#__PURE__*/React.createElement("path", {
    d: "M18 6L6 18M6 6l12 12"
  })),
  check: () => /*#__PURE__*/React.createElement("svg", {
    viewBox: "0 0 24 24",
    fill: "none",
    stroke: "currentColor",
    strokeWidth: "2"
  }, /*#__PURE__*/React.createElement("path", {
    d: "M20 6L9 17l-5-5"
  })),
  upload: () => /*#__PURE__*/React.createElement("svg", {
    viewBox: "0 0 24 24",
    fill: "none",
    stroke: "currentColor",
    strokeWidth: "2"
  }, /*#__PURE__*/React.createElement("path", {
    d: "M12 3v14M5 10l7-7 7 7M5 21h14"
  })),
  sliders: () => /*#__PURE__*/React.createElement("svg", {
    viewBox: "0 0 24 24",
    fill: "none",
    stroke: "currentColor",
    strokeWidth: "2"
  }, /*#__PURE__*/React.createElement("path", {
    d: "M4 6h10M18 6h2M4 12h4M12 12h8M4 18h14M18 18h2"
  }), /*#__PURE__*/React.createElement("circle", {
    cx: "16",
    cy: "6",
    r: "2"
  }), /*#__PURE__*/React.createElement("circle", {
    cx: "10",
    cy: "12",
    r: "2"
  }), /*#__PURE__*/React.createElement("circle", {
    cx: "16",
    cy: "18",
    r: "2"
  })),
  grip: () => /*#__PURE__*/React.createElement("svg", {
    viewBox: "0 0 24 24",
    fill: "currentColor"
  }, /*#__PURE__*/React.createElement("circle", {
    cx: "9",
    cy: "6",
    r: "1.5"
  }), /*#__PURE__*/React.createElement("circle", {
    cx: "15",
    cy: "6",
    r: "1.5"
  }), /*#__PURE__*/React.createElement("circle", {
    cx: "9",
    cy: "12",
    r: "1.5"
  }), /*#__PURE__*/React.createElement("circle", {
    cx: "15",
    cy: "12",
    r: "1.5"
  }), /*#__PURE__*/React.createElement("circle", {
    cx: "9",
    cy: "18",
    r: "1.5"
  }), /*#__PURE__*/React.createElement("circle", {
    cx: "15",
    cy: "18",
    r: "1.5"
  })),
  trash: () => /*#__PURE__*/React.createElement("svg", {
    viewBox: "0 0 24 24",
    fill: "none",
    stroke: "currentColor",
    strokeWidth: "2"
  }, /*#__PURE__*/React.createElement("path", {
    d: "M3 6h18M19 6l-1 14a2 2 0 01-2 2H8a2 2 0 01-2-2L5 6M10 11v6M14 11v6M9 6V4a2 2 0 012-2h2a2 2 0 012 2v2"
  })),
  pencil: () => /*#__PURE__*/React.createElement("svg", {
    viewBox: "0 0 24 24",
    fill: "none",
    stroke: "currentColor",
    strokeWidth: "2"
  }, /*#__PURE__*/React.createElement("path", {
    d: "M12 20h9"
  }), /*#__PURE__*/React.createElement("path", {
    d: "M16.5 3.5a2.1 2.1 0 0 1 3 3L7 19l-4 1 1-4 12.5-12.5z"
  }))
};

/* Ícono oficial del programa (manual de marca). Círculo de color con el
   pictograma en blanco; se sirve desde assets/ic-*.png. */
function ProgramIcon({
  programa,
  size = 18,
  title
}) {
  const meta = window.PROGRAM_META[programa] || {};
  if (!meta.iconFile) return /*#__PURE__*/React.createElement(ProgramDot, {
    programa: programa,
    size: Math.round(size * 0.55)
  });
  const src = window.__resources && window.__resources[meta.icon] || meta.iconFile;
  return /*#__PURE__*/React.createElement("img", {
    src: src,
    alt: "",
    title: title,
    width: size,
    height: size,
    style: {
      width: size,
      height: size,
      flexShrink: 0,
      display: 'inline-block',
      borderRadius: '50%'
    }
  });
}
function ProgramTag({
  programa,
  small
}) {
  const meta = window.PROGRAM_META[programa] || {
    slug: '',
    color: '#888'
  };
  return /*#__PURE__*/React.createElement("span", {
    className: `tag ${meta.slug} ${meta.iconFile ? 'has-ic' : ''}`
  }, meta.iconFile && /*#__PURE__*/React.createElement(ProgramIcon, {
    programa: programa,
    size: 15
  }), programa);
}
function EstadoAsignacion({
  estado
}) {
  const e = estado || 'En negociación de fechas';
  const k = window.ESTADO_ASIG_BADGE ? window.ESTADO_ASIG_BADGE(e) : '';
  return /*#__PURE__*/React.createElement("span", {
    className: `badge ${k}`
  }, e);
}
function ProgramDot({
  programa,
  size = 10
}) {
  const meta = window.PROGRAM_META[programa] || {
    color: '#888'
  };
  return /*#__PURE__*/React.createElement("span", {
    style: {
      width: size,
      height: size,
      borderRadius: '50%',
      background: meta.color,
      display: 'inline-block',
      flexShrink: 0
    }
  });
}
function Modal({
  open,
  onClose,
  title,
  children,
  size
}) {
  if (!open) return null;
  return /*#__PURE__*/React.createElement("div", {
    className: "modal-bg",
    onClick: onClose
  }, /*#__PURE__*/React.createElement("div", {
    className: "modal",
    style: size === 'xl' ? {
      maxWidth: 980
    } : size === 'lg' ? {
      maxWidth: 720
    } : {},
    onClick: e => e.stopPropagation()
  }, /*#__PURE__*/React.createElement("div", {
    className: "modal-header"
  }, /*#__PURE__*/React.createElement("h3", {
    className: "modal-title"
  }, title), /*#__PURE__*/React.createElement("button", {
    className: "icon-btn",
    onClick: onClose
  }, /*#__PURE__*/React.createElement(MOIcon.x, null))), children));
}

/* Programa principal de un profesional: de los programas de su ficha, aquel en
   el que tiene más asignaciones (no cerradas); en empate o sin asignaciones,
   el orden de la ficha. Ficha sin programas → null. */
window.fmoProgramaPrincipal = function (p, projects) {
  const progs = p && p.programas || [];
  if (!progs.length) return null;
  const nk = s => String(s || '').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').trim();
  const cuenta = {};
  (projects || []).forEach(a => {
    if (a.estado === 'Cerrado' || !progs.includes(a.programa)) return;
    if (String(a.persona || '').split(/\s+y\s+|\s+-\s+|,|\//i).some(x => nk(x) === nk(p.nombre))) cuenta[a.programa] = (cuenta[a.programa] || 0) + 1;
  });
  return progs.reduce((mejor, pr) => (cuenta[pr] || 0) > (cuenta[mejor] || 0) ? pr : mejor, progs[0]);
};

/* Iniciales en círculo. Color (20-10-2026) = el de su programa principal;
   sin programa, verde institucional. `programa` se puede pasar directo; si no,
   se busca a la persona en los profesionales. */
function MOAvatar({
  name,
  size = 24,
  color,
  programa
}) {
  const initials = (name || '').split(' ').filter(Boolean).slice(0, 2).map(s => s[0]).join('').toUpperCase();
  let prog = programa;
  if (prog === undefined) {
    const nk = s => String(s || '').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').trim();
    const D = window.__FMO_OPDATA || {};
    const f = (D.profesionales || []).find(x => nk(x.nombre) === nk(name));
    prog = f ? window.fmoProgramaPrincipal(f, D.projects) : null;
  }
  const bg = color || ((window.PROGRAM_META || {})[prog] || {}).color || (window.FMO_BRAND || {}).verde || '#abd037';
  return /*#__PURE__*/React.createElement("span", {
    style: {
      width: size,
      height: size,
      borderRadius: '50%',
      background: bg,
      color: 'white',
      fontSize: size * 0.38,
      fontWeight: 600,
      display: 'inline-grid',
      placeItems: 'center',
      flexShrink: 0
    }
  }, initials);
}
function StatBlock({
  label,
  value,
  sub,
  color,
  unit
}) {
  // Los números se formatean con separador de miles igual que en Inicio y
  // Metas, para que la misma cifra no se lea "6395" en una pantalla y
  // "6.395" en la otra.
  const shown = typeof value === 'number' ? value.toLocaleString('es-CO') : value;
  return /*#__PURE__*/React.createElement("div", {
    className: "kpi"
  }, color && /*#__PURE__*/React.createElement("div", {
    className: "kpi-accent",
    style: {
      background: color
    }
  }), /*#__PURE__*/React.createElement("div", {
    className: "kpi-label"
  }, label), /*#__PURE__*/React.createElement("div", {
    className: "kpi-value"
  }, shown, unit && /*#__PURE__*/React.createElement("small", null, unit)), sub && /*#__PURE__*/React.createElement("div", {
    className: "kpi-sub"
  }, sub));
}
Object.assign(window, {
  MOIcon,
  ProgramTag,
  ProgramIcon,
  EstadoAsignacion,
  ProgramDot,
  Modal,
  MOAvatar,
  StatBlock
});