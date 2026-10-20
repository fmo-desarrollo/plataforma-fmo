/* ===== Aliados — módulo ampliado =====
   5 sub-vistas: Dashboard · Vinculados · Base de datos · Matriz poder-interés · Seguimiento.
   Datos vivos desde window.ALIADOS_MATRIZ (base de datos, matriz, seguimiento, compromisos, tipologías)
   + window.ALIADOS_2026 (aliados con proyectos materializados en el año). */

const ESTADO_COLOR = {
  'Activo': '#1F8A5B',
  'Activación inicial': '#abd037',
  'Prospecto': '#2A6FDB',
  'En pausa': '#F0A030',
  'Inactivo': '#8A8E99',
  'Histórico': '#5B5F6A'
};
const CUAD_COLOR = {
  'Gestionar de cerca': '#7b2cbf',
  'Mantener satisfecho': '#2A6FDB',
  'Mantener informado': '#1F8A5B',
  'Monitorear': '#8A8E99'
};
const COMP_COLOR = {
  'Cumplido': '#1F8A5B',
  'En proceso': '#2A6FDB',
  'Pendiente': '#F0A030',
  'Vencido': '#E04A4A',
  'Cancelado': '#8A8E99'
};
function aliMoney(n) {
  if (!n) return '—';
  return '$' + Number(n).toLocaleString('es-CO');
}
function aliMoneyShort(n) {
  if (!n) return '—';
  if (n >= 1e9) return '$' + (n / 1e9).toFixed(n >= 1e10 ? 0 : 2).replace('.', ',') + ' MM';
  if (n >= 1e6) return '$' + (n / 1e6).toFixed(0) + ' M';
  return '$' + Number(n).toLocaleString('es-CO');
}
function aliInitials(name) {
  return (name || '').split(/\s+/).slice(0, 2).map(p => p[0]).join('').toUpperCase();
}
function splitProgs(s) {
  return (s || '').split(/[,;]/).map(x => x.trim()).filter(Boolean);
}
function cuadFor(poder, interes) {
  const hiP = poder >= 6,
    hiI = interes >= 6;
  if (hiP && hiI) return 'Gestionar de cerca';
  if (hiP && !hiI) return 'Mantener satisfecho';
  if (!hiP && hiI) return 'Mantener informado';
  return 'Monitorear';
}
const CUAD_ESTRATEGIA = {
  'Gestionar de cerca': 'Relacionamiento prioritario. Involucrar activamente en la planeación, compartir información estratégica y reportar resultados con rigor.',
  'Mantener satisfecho': 'Alto poder, menor interés actual: mantener informado de forma selectiva, evitar saturación y activar interés con casos de impacto.',
  'Mantener informado': 'Alto interés, menor poder: cultivar la relación, aprovechar como prescriptor y dar visibilidad a su involucramiento.',
  'Monitorear': 'Bajo poder e interés: monitoreo de bajo esfuerzo, reevaluar periódicamente si cambian las condiciones.'
};
function AliadosView({
  aliadosData,
  setAliadosData,
  role
}) {
  const [tab, setTab] = React.useState('dashboard');
  const [matrizSel, setMatrizSel] = React.useState(null);
  const D = aliadosData || {};
  const isAdmin = role === 'admin';
  function patch(key, value) {
    setAliadosData(prev => ({
      ...prev,
      [key]: value
    }));
  }
  function goMatriz(id) {
    setMatrizSel(id);
    setTab('matriz');
  }
  const tabs = [{
    id: 'dashboard',
    label: 'Dashboard de aliados'
  }, {
    id: 'vinculados',
    label: 'Aliados vinculados'
  }, {
    id: 'base',
    label: 'Base de datos'
  }, {
    id: 'matriz',
    label: 'Matriz influencia-interés'
  }, {
    id: 'seguimiento',
    label: 'Seguimiento'
  }];
  return /*#__PURE__*/React.createElement("div", null, /*#__PURE__*/React.createElement("div", {
    className: "detail-head",
    style: {
      marginBottom: 16
    }
  }, /*#__PURE__*/React.createElement("h2", {
    className: "detail-title",
    style: {
      marginBottom: 8
    }
  }, "Aliados estrat\xE9gicos"), /*#__PURE__*/React.createElement("p", {
    className: "obj-estr-intro",
    style: {
      maxWidth: 900
    }
  }, "Sistema de seguimiento y monitoreo de las alianzas de la Fundaci\xF3n Marina Orth: inventario maestro, priorizaci\xF3n por influencia e inter\xE9s, bit\xE1cora de relacionamiento y compromisos. Los ", /*#__PURE__*/React.createElement("strong", null, "aliados vinculados"), " son aquellos con los que se han materializado proyectos durante el a\xF1o."), /*#__PURE__*/React.createElement(AliRelaciones, null)), /*#__PURE__*/React.createElement("div", {
    className: "tabs ali-tabs",
    style: {
      marginBottom: 16
    }
  }, tabs.map(t => /*#__PURE__*/React.createElement("button", {
    key: t.id,
    className: `tab ${tab === t.id ? 'active' : ''}`,
    onClick: () => setTab(t.id)
  }, t.label))), tab === 'dashboard' && /*#__PURE__*/React.createElement(AliDashboard, {
    D: D,
    onPickActor: goMatriz
  }), tab === 'vinculados' && /*#__PURE__*/React.createElement(AliVinculados, {
    D: D,
    patch: patch,
    isAdmin: isAdmin
  }), tab === 'base' && /*#__PURE__*/React.createElement(AliBaseDatos, {
    D: D,
    patch: patch,
    isAdmin: isAdmin
  }), tab === 'matriz' && /*#__PURE__*/React.createElement(AliMatriz, {
    D: D,
    patch: patch,
    isAdmin: isAdmin,
    initialSel: matrizSel
  }), tab === 'seguimiento' && /*#__PURE__*/React.createElement(AliSeguimiento, {
    D: D,
    patch: patch,
    isAdmin: isAdmin
  }));
}

/* ---- Objetivo estratégico + iniciativas relacionadas con aliados ---- */
function AliRelaciones() {
  const obj = (window.STRATEGIC_OBJECTIVES || []).find(o => o.id === 'ali');
  const inits = (window.INITIATIVES || []).filter(i => i.objective === 'ali');
  if (!obj) return null;
  return /*#__PURE__*/React.createElement("div", {
    className: "ali-rel"
  }, /*#__PURE__*/React.createElement("div", {
    className: "ali-rel-obj"
  }, /*#__PURE__*/React.createElement("span", {
    className: "ali-rel-tag"
  }, /*#__PURE__*/React.createElement(Icon, {
    name: "target2",
    size: 12
  }), " Objetivo estrat\xE9gico"), /*#__PURE__*/React.createElement("span", {
    className: "ali-rel-objname"
  }, obj.name)), inits.length > 0 && /*#__PURE__*/React.createElement("div", {
    className: "ali-rel-inis"
  }, /*#__PURE__*/React.createElement("span", {
    className: "ali-rel-tag"
  }, /*#__PURE__*/React.createElement(Icon, {
    name: "layers",
    size: 12
  }), " Iniciativas relacionadas"), /*#__PURE__*/React.createElement("div", {
    className: "ali-rel-chips"
  }, inits.map(i => /*#__PURE__*/React.createElement("span", {
    key: i.id,
    className: "cross-chip sm",
    style: {
      cursor: 'default'
    }
  }, /*#__PURE__*/React.createElement("span", {
    className: "cross-chip-code"
  }, i.code), i.name)))));
}

/* ---- Distribution bar list ---- */
function DistBars({
  title,
  counts,
  colorMap
}) {
  const entries = Object.entries(counts).sort((a, b) => b[1] - a[1]);
  const max = Math.max(1, ...entries.map(e => e[1]));
  return /*#__PURE__*/React.createElement("div", {
    className: "col-card"
  }, /*#__PURE__*/React.createElement("h4", null, title), /*#__PURE__*/React.createElement("div", {
    style: {
      display: 'flex',
      flexDirection: 'column',
      gap: 9
    }
  }, entries.map(([k, v]) => /*#__PURE__*/React.createElement("div", {
    key: k
  }, /*#__PURE__*/React.createElement("div", {
    style: {
      display: 'flex',
      justifyContent: 'space-between',
      fontSize: 12,
      marginBottom: 4
    }
  }, /*#__PURE__*/React.createElement("span", {
    style: {
      display: 'inline-flex',
      alignItems: 'center',
      gap: 6
    }
  }, /*#__PURE__*/React.createElement("span", {
    style: {
      width: 8,
      height: 8,
      borderRadius: 2,
      background: colorMap && colorMap[k] || 'var(--purple)'
    }
  }), k), /*#__PURE__*/React.createElement("span", {
    style: {
      color: 'var(--ink-3)',
      fontWeight: 600
    }
  }, v)), /*#__PURE__*/React.createElement("div", {
    className: "progress-bar",
    style: {
      height: 5
    }
  }, /*#__PURE__*/React.createElement("div", {
    style: {
      height: '100%',
      width: `${v / max * 100}%`,
      background: colorMap && colorMap[k] || 'var(--purple)',
      borderRadius: 3
    }
  })))), entries.length === 0 && /*#__PURE__*/React.createElement("div", {
    className: "subtle"
  }, "Sin datos.")));
}

/* ---- Power-Interest scatter (shared by dashboard + matriz) ---- */
function PIScatter({
  matriz,
  onPick,
  selectedId,
  height
}) {
  const [hoverId, setHoverId] = React.useState(null);
  const W = 520,
    H = height || 420,
    pad = 44;
  const plotW = W - pad * 2,
    plotH = H - pad * 2;
  const sx = v => pad + (v - 0) / 10 * plotW;
  const sy = v => pad + plotH - (v - 0) / 10 * plotH;
  const cut = 6;
  // jitter overlapping points slightly
  const seen = {};
  const placed = matriz.filter(m => m.poder > 0 || m.interes > 0).map(m => {
    const key = m.interes + ',' + m.poder;
    seen[key] = (seen[key] || 0) + 1;
    const off = (seen[key] - 1) * 9;
    const cap = m.capacidad === undefined ? 5 : m.capacidad;
    return {
      m,
      cx: sx(m.interes) + off,
      cy: sy(m.poder) - off,
      rBase: 2.5 + Math.pow(cap / 10, 1.5) * 16
    };
  });
  const hovered = placed.find(p => p.m.id === hoverId);
  return /*#__PURE__*/React.createElement("div", {
    style: {
      overflowX: 'auto'
    }
  }, /*#__PURE__*/React.createElement("svg", {
    viewBox: `0 0 ${W} ${H}`,
    style: {
      width: '100%',
      minWidth: 440,
      maxWidth: 620,
      display: 'block'
    }
  }, /*#__PURE__*/React.createElement("rect", {
    x: sx(cut),
    y: pad,
    width: sx(10) - sx(cut),
    height: sy(cut) - pad,
    fill: "color-mix(in srgb, #7b2cbf 8%, transparent)"
  }), /*#__PURE__*/React.createElement("rect", {
    x: pad,
    y: pad,
    width: sx(cut) - pad,
    height: sy(cut) - pad,
    fill: "color-mix(in srgb, #2A6FDB 6%, transparent)"
  }), /*#__PURE__*/React.createElement("rect", {
    x: sx(cut),
    y: sy(cut),
    width: sx(10) - sx(cut),
    height: pad + plotH - sy(cut),
    fill: "color-mix(in srgb, #1F8A5B 6%, transparent)"
  }), /*#__PURE__*/React.createElement("line", {
    x1: pad,
    y1: pad,
    x2: pad,
    y2: pad + plotH,
    stroke: "var(--line)",
    strokeWidth: "1"
  }), /*#__PURE__*/React.createElement("line", {
    x1: pad,
    y1: pad + plotH,
    x2: pad + plotW,
    y2: pad + plotH,
    stroke: "var(--line)",
    strokeWidth: "1"
  }), /*#__PURE__*/React.createElement("line", {
    x1: sx(cut),
    y1: pad,
    x2: sx(cut),
    y2: pad + plotH,
    stroke: "var(--line-2)",
    strokeDasharray: "4 4"
  }), /*#__PURE__*/React.createElement("line", {
    x1: pad,
    y1: sy(cut),
    x2: pad + plotW,
    y2: sy(cut),
    stroke: "var(--line-2)",
    strokeDasharray: "4 4"
  }), /*#__PURE__*/React.createElement("text", {
    x: sx(8),
    y: pad + 13,
    textAnchor: "middle",
    fontSize: "9.5",
    fontWeight: "700",
    fill: "#7b2cbf",
    opacity: "0.75"
  }, "GESTIONAR DE CERCA"), /*#__PURE__*/React.createElement("text", {
    x: sx(3),
    y: pad + 13,
    textAnchor: "middle",
    fontSize: "9.5",
    fontWeight: "700",
    fill: "#2A6FDB",
    opacity: "0.7"
  }, "MANTENER SATISFECHO"), /*#__PURE__*/React.createElement("text", {
    x: sx(8),
    y: pad + plotH - 7,
    textAnchor: "middle",
    fontSize: "9.5",
    fontWeight: "700",
    fill: "#1F8A5B",
    opacity: "0.7"
  }, "MANTENER INFORMADO"), /*#__PURE__*/React.createElement("text", {
    x: sx(3),
    y: pad + plotH - 7,
    textAnchor: "middle",
    fontSize: "9.5",
    fontWeight: "700",
    fill: "#8A8E99",
    opacity: "0.7"
  }, "MONITOREAR"), /*#__PURE__*/React.createElement("text", {
    x: pad + plotW / 2,
    y: H - 8,
    textAnchor: "middle",
    fontSize: "11",
    fontWeight: "600",
    fill: "var(--ink-3)"
  }, "Inter\xE9s \u2192"), /*#__PURE__*/React.createElement("text", {
    x: 14,
    y: pad + plotH / 2,
    textAnchor: "middle",
    fontSize: "11",
    fontWeight: "600",
    fill: "var(--ink-3)",
    transform: `rotate(-90 14 ${pad + plotH / 2})`
  }, "Influencia \u2192"), placed.map(({
    m,
    cx,
    cy,
    rBase
  }) => {
    const c = CUAD_COLOR[cuadFor(m.poder, m.interes)] || '#7b2cbf';
    const isSel = selectedId === m.id;
    const isHov = hoverId === m.id;
    const r = rBase + (isSel ? 2.5 : isHov ? 1.5 : 0);
    return /*#__PURE__*/React.createElement("g", {
      key: m.id,
      style: {
        cursor: onPick ? 'pointer' : 'default'
      },
      onClick: () => onPick && onPick(m.id),
      onMouseEnter: () => setHoverId(m.id),
      onMouseLeave: () => setHoverId(h => h === m.id ? null : h)
    }, /*#__PURE__*/React.createElement("circle", {
      cx: cx,
      cy: cy,
      r: r,
      fill: c,
      stroke: isSel ? 'var(--ink)' : '#fff',
      strokeWidth: isSel ? 2 : 1.5,
      opacity: "0.82"
    }));
  }), hovered && (() => {
    const {
      m,
      cx,
      cy
    } = hovered;
    const label = m.nombre + (m.capacidad !== undefined ? ' · cap. ' + m.capacidad : '');
    const w = Math.min(280, 16 + label.length * 6.2);
    let lx = cx - w / 2;
    if (lx < 4) lx = 4;
    if (lx + w > W - 4) lx = W - 4 - w;
    const above = cy > pad + 34;
    const ly = above ? cy - 34 : cy + 14;
    return /*#__PURE__*/React.createElement("g", {
      style: {
        pointerEvents: 'none'
      }
    }, /*#__PURE__*/React.createElement("rect", {
      x: lx,
      y: ly,
      width: w,
      height: 24,
      rx: "6",
      fill: "var(--ink)",
      opacity: "0.95"
    }), /*#__PURE__*/React.createElement("text", {
      x: lx + w / 2,
      y: ly + 15,
      textAnchor: "middle",
      fontSize: "11",
      fontWeight: "600",
      fill: "#fff"
    }, label));
  })()));
}

/* ---- Dashboard ---- */
function AliDashboard({
  D,
  onPickActor
}) {
  const base = D.aliados || [];
  const matriz = (D.matriz || []).filter(m => m.id && m.nombre);
  const vinc = window.ALIADOS_2026 || [];
  const proyectos = window.PROYECTOS_2026 || [];
  const byEstado = {};
  base.forEach(a => {
    byEstado[a.estado] = (byEstado[a.estado] || 0) + 1;
  });
  const byTipo = {};
  base.forEach(a => {
    byTipo[a.tipo] = (byTipo[a.tipo] || 0) + 1;
  });
  const byPrograma = {};
  base.forEach(a => splitProgs(a.programas).forEach(p => {
    byPrograma[p] = (byPrograma[p] || 0) + 1;
  }));
  const byClase = {};
  base.forEach(a => {
    const c = a.clase === 'tecnico' ? 'Técnicos' : 'Estratégicos';
    byClase[c] = (byClase[c] || 0) + 1;
  });
  const activos = base.filter(a => a.estado === 'Activo').length;
  const valorTotal = base.reduce((s, a) => s + (a.valor || 0), 0);
  const montoVinc = proyectos.reduce((s, p) => s + (p.monto || 0), 0);
  const gestionar = matriz.filter(m => cuadFor(m.poder, m.interes) === 'Gestionar de cerca' && (m.poder || m.interes)).length;
  return /*#__PURE__*/React.createElement("div", null, /*#__PURE__*/React.createElement("div", {
    className: "kpi-row",
    style: {
      gridTemplateColumns: 'repeat(auto-fit, minmax(120px, 1fr))',
      marginBottom: 16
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
  }, "Aliados en base"), /*#__PURE__*/React.createElement("div", {
    className: "kpi-value"
  }, base.length), /*#__PURE__*/React.createElement("div", {
    className: "kpi-foot"
  }, activos, " activos")), /*#__PURE__*/React.createElement("div", {
    className: "kpi"
  }, /*#__PURE__*/React.createElement("div", {
    className: "kpi-accent",
    style: {
      background: 'var(--green-deep)'
    }
  }), /*#__PURE__*/React.createElement("div", {
    className: "kpi-label"
  }, "Vinculados (proyectos)"), /*#__PURE__*/React.createElement("div", {
    className: "kpi-value"
  }, vinc.length), /*#__PURE__*/React.createElement("div", {
    className: "kpi-foot"
  }, "materializados en el a\xF1o")), /*#__PURE__*/React.createElement("div", {
    className: "kpi"
  }, /*#__PURE__*/React.createElement("div", {
    className: "kpi-accent",
    style: {
      background: '#7b2cbf'
    }
  }), /*#__PURE__*/React.createElement("div", {
    className: "kpi-label"
  }, "Gestionar de cerca"), /*#__PURE__*/React.createElement("div", {
    className: "kpi-value"
  }, gestionar), /*#__PURE__*/React.createElement("div", {
    className: "kpi-foot"
  }, "alta influencia + inter\xE9s")), /*#__PURE__*/React.createElement("div", {
    className: "kpi"
  }, /*#__PURE__*/React.createElement("div", {
    className: "kpi-accent",
    style: {
      background: '#0A3C63'
    }
  }), /*#__PURE__*/React.createElement("div", {
    className: "kpi-label"
  }, "Valor anual estimado"), /*#__PURE__*/React.createElement("div", {
    className: "kpi-value kpi-money",
    title: aliMoney(valorTotal)
  }, aliMoneyShort(valorTotal)), /*#__PURE__*/React.createElement("div", {
    className: "kpi-foot"
  }, "potencial en base de datos")), /*#__PURE__*/React.createElement("div", {
    className: "kpi"
  }, /*#__PURE__*/React.createElement("div", {
    className: "kpi-accent",
    style: {
      background: 'var(--warn)'
    }
  }), /*#__PURE__*/React.createElement("div", {
    className: "kpi-label"
  }, "Aporte materializado"), /*#__PURE__*/React.createElement("div", {
    className: "kpi-value kpi-money",
    title: aliMoney(montoVinc)
  }, aliMoneyShort(montoVinc)), /*#__PURE__*/React.createElement("div", {
    className: "kpi-foot"
  }, "en proyectos del a\xF1o"))), /*#__PURE__*/React.createElement("div", {
    className: "dash-row",
    style: {
      gridTemplateColumns: '1.3fr 1fr',
      marginBottom: 16
    }
  }, /*#__PURE__*/React.createElement("div", {
    className: "col-card"
  }, /*#__PURE__*/React.createElement("h4", null, "Matriz de influencia e inter\xE9s ", /*#__PURE__*/React.createElement("span", {
    className: "subtle",
    style: {
      fontWeight: 400,
      textTransform: 'none',
      letterSpacing: 0
    }
  }, "\xB7 clic en un aliado para ver su an\xE1lisis")), /*#__PURE__*/React.createElement(PIScatter, {
    matriz: matriz,
    height: 380,
    onPick: onPickActor
  })), /*#__PURE__*/React.createElement(DistBars, {
    title: "Aliados por estado",
    counts: byEstado,
    colorMap: ESTADO_COLOR
  })), /*#__PURE__*/React.createElement("div", {
    className: "dash-row",
    style: {
      gridTemplateColumns: '1fr 1fr'
    }
  }, /*#__PURE__*/React.createElement(DistBars, {
    title: "Aliados por tipo",
    counts: byTipo
  }), /*#__PURE__*/React.createElement(DistBars, {
    title: "Aliados por programa de inter\xE9s",
    counts: byPrograma
  })), /*#__PURE__*/React.createElement("div", {
    className: "dash-row",
    style: {
      gridTemplateColumns: '1fr 1fr',
      marginTop: 16
    }
  }, /*#__PURE__*/React.createElement(DistBars, {
    title: "Aliados por clasificaci\xF3n",
    counts: byClase,
    colorMap: {
      'Estratégicos': '#7b2cbf',
      'Técnicos': '#abd037'
    }
  }), /*#__PURE__*/React.createElement("div", null)));
}
window.AliadosView = AliadosView;
window.__aliHelpers = {
  ESTADO_COLOR,
  CUAD_COLOR,
  COMP_COLOR,
  aliMoney,
  aliMoneyShort,
  aliInitials,
  splitProgs,
  cuadFor,
  CUAD_ESTRATEGIA,
  DistBars,
  PIScatter
};