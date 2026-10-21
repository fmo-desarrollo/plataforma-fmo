/* Initiatives module — embeddable inside the platform shell.
   Controlled: receives initiatives + setters from Platform. Manages
   its own drill-down (detail) and local filters. No outer shell. */

const {
  useState: useStateIM,
  useMemo: useMemoIM,
  useEffect: useEffectIM
} = React;
function InitiativesModule({
  initiatives,
  updateInitiative,
  resetData,
  section,
  // 'dashboard' | 'list' | 'objetivos'
  horizonFilter,
  setHorizonFilter,
  goToList,
  goSection,
  objetivos,
  updateObjetivos,
  resetObjetivos,
  crossLinks,
  updateCrossLinks,
  resetCrossLinks,
  aliadosData,
  setAliadosData,
  role
}) {
  const [selectedId, setSelectedId] = useStateIM(null);
  const [objectiveFilter, setObjectiveFilter] = useStateIM('all');
  const [query, setQuery] = useStateIM('');
  const [objAreaFilter, setObjAreaFilter] = useStateIM('all');

  // Reset drill-down when the platform switches section
  useEffectIM(() => {
    setSelectedId(null);
  }, [section]);
  const selected = useMemoIM(() => initiatives.find(i => i.id === selectedId), [initiatives, selectedId]);
  function openInitiative(id) {
    setSelectedId(id);
  }
  // Cross-nav: open the Objetivos section filtered to a strategic area
  function openArea(areaId) {
    setObjAreaFilter(areaId);
    setSelectedId(null);
    if (goSection) goSection('objetivos');
  }

  // Detail overrides section
  if (selected) {
    return /*#__PURE__*/React.createElement("div", {
      className: "pf-content mo-none"
    }, /*#__PURE__*/React.createElement(InitiativeDetail, {
      initiative: selected,
      onBack: () => setSelectedId(null),
      updateInitiative: role === 'admin' ? updateInitiative : () => {},
      soloLectura: role !== 'admin',
      onOpenArea: openArea,
      objetivos: objetivos
    }));
  }
  if (section === 'metas') {
    return /*#__PURE__*/React.createElement("div", {
      className: "pf-content"
    }, /*#__PURE__*/React.createElement(window.MetasView, {
      role: role
    }));
  }
  if (section === 'ingresos') {
    return /*#__PURE__*/React.createElement("div", {
      className: "pf-content"
    }, /*#__PURE__*/React.createElement(window.IngresosView, null));
  }
  if (section === 'aliados') {
    return /*#__PURE__*/React.createElement("div", {
      className: "pf-content"
    }, /*#__PURE__*/React.createElement(window.AliadosView, {
      aliadosData: aliadosData,
      setAliadosData: setAliadosData,
      role: role
    }));
  }
  if (section === 'objetivosestrategicos') {
    return /*#__PURE__*/React.createElement("div", {
      className: "pf-content"
    }, /*#__PURE__*/React.createElement(ObjetivosEstrategicosView, {
      initiatives: initiatives,
      crossLinks: crossLinks,
      onOpenInitiative: openInitiative,
      goSection: goSection
    }));
  }
  if (section === 'objetivos') {
    return /*#__PURE__*/React.createElement("div", {
      className: "pf-content"
    }, /*#__PURE__*/React.createElement(ObjetivosView, {
      objetivos: objetivos,
      updateObjetivos: updateObjetivos,
      resetObjetivos: resetObjetivos,
      role: role,
      initiatives: initiatives,
      areaFilter: objAreaFilter,
      setAreaFilter: setObjAreaFilter,
      onOpenInitiative: openInitiative,
      crossLinks: crossLinks,
      updateCrossLinks: updateCrossLinks,
      resetCrossLinks: resetCrossLinks
    }));
  }
  if (section === 'list') {
    return /*#__PURE__*/React.createElement("div", {
      className: "pf-content"
    }, /*#__PURE__*/React.createElement("div", {
      style: {
        display: 'flex',
        alignItems: 'center',
        marginBottom: 14,
        gap: 12
      }
    }, /*#__PURE__*/React.createElement("div", {
      className: "search",
      style: {
        width: 260
      }
    }, /*#__PURE__*/React.createElement(Icon, {
      name: "search",
      size: 14
    }), /*#__PURE__*/React.createElement("input", {
      placeholder: "Buscar iniciativa, l\xEDder\u2026",
      value: query,
      onChange: e => setQuery(e.target.value)
    })), /*#__PURE__*/React.createElement("div", {
      className: "spacer"
    }), role === 'admin' && /*#__PURE__*/React.createElement("button", {
      className: "btn ghost",
      onClick: resetData,
      title: "Restaurar datos iniciales"
    }, "Restaurar datos")), /*#__PURE__*/React.createElement(InitiativeList, {
      initiatives: initiatives,
      onSelect: openInitiative,
      horizonFilter: horizonFilter,
      setHorizonFilter: setHorizonFilter,
      objectiveFilter: objectiveFilter,
      setObjectiveFilter: setObjectiveFilter,
      query: query
    }));
  }

  // dashboard
  return /*#__PURE__*/React.createElement("div", {
    className: "pf-content"
  }, /*#__PURE__*/React.createElement(Dashboard, {
    initiatives: initiatives,
    onSelect: openInitiative,
    horizonFilter: horizonFilter,
    setHorizonFilter: setHorizonFilter,
    setView: v => {
      if (v === 'list' && goToList) goToList();
    }
  }));
}
window.InitiativesModule = InitiativesModule;

/* === Objetivos estratégicos por área (filtro por área + indicadores) === */
function objetivoAvg(o) {
  const inds = o.indicadores || [];
  if (!inds.length) return 0;
  return inds.reduce((s, i) => s + (Number(i.progress) || 0), 0) / inds.length;
}
function areaAvg(ar) {
  const objs = ar.objetivos || [];
  if (!objs.length) return 0;
  return objs.reduce((s, o) => s + objetivoAvg(o), 0) / objs.length;
}
function IndicadorCard({
  ind,
  onPatch
}) {
  function normalizeUrl(u) {
    const s = (u || '').trim();
    if (!s) return '';
    return /^https?:\/\//i.test(s) ? s : 'https://' + s;
  }
  const url = normalizeUrl(ind.evidencia);
  return /*#__PURE__*/React.createElement("div", {
    className: "ind-card"
  }, /*#__PURE__*/React.createElement("div", {
    className: "ind-card-top"
  }, /*#__PURE__*/React.createElement("span", {
    className: `ind-tag ${ind.tipo}`
  }, ind.tipo === 'producto' ? 'Producto' : 'Resultado'), /*#__PURE__*/React.createElement("textarea", {
    className: "ind-name-field",
    rows: 1,
    value: ind.name,
    placeholder: `Indicador de ${ind.tipo}`,
    onChange: e => onPatch({
      name: e.target.value
    })
  })), /*#__PURE__*/React.createElement("div", {
    className: "ind-card-grid"
  }, /*#__PURE__*/React.createElement("div", {
    className: "ind-field"
  }, /*#__PURE__*/React.createElement("label", null, "Meta propuesta"), /*#__PURE__*/React.createElement("textarea", {
    className: "ind-meta-field",
    rows: 1,
    value: ind.meta,
    placeholder: "Ej. 1 documento / 80% / 12 talleres",
    onChange: e => onPatch({
      meta: e.target.value
    })
  })), /*#__PURE__*/React.createElement("div", {
    className: "ind-field"
  }, /*#__PURE__*/React.createElement("label", null, "Avance de la meta"), /*#__PURE__*/React.createElement("div", {
    className: "act-progress-cell",
    style: {
      marginTop: 2
    }
  }, /*#__PURE__*/React.createElement("input", {
    type: "range",
    min: "0",
    max: "100",
    step: "1",
    value: ind.progress || 0,
    onChange: e => onPatch({
      progress: Number(e.target.value)
    }),
    style: {
      flex: 1,
      accentColor: 'var(--purple)'
    }
  }), /*#__PURE__*/React.createElement("span", {
    style: {
      fontSize: 12,
      color: 'var(--ink-2)',
      fontVariantNumeric: 'tabular-nums',
      width: 36,
      textAlign: 'right',
      fontWeight: 600
    }
  }, ind.progress || 0, "%")), /*#__PURE__*/React.createElement("div", {
    style: {
      marginTop: 6
    }
  }, /*#__PURE__*/React.createElement(ProgressBar, {
    value: ind.progress || 0,
    color: "purple",
    height: 5
  }))), /*#__PURE__*/React.createElement("div", {
    className: "ind-field"
  }, /*#__PURE__*/React.createElement("label", null, "Evidencia"), /*#__PURE__*/React.createElement("div", {
    className: "kpi-evidence",
    style: {
      marginTop: 2
    }
  }, /*#__PURE__*/React.createElement(Icon, {
    name: "link",
    size: 13
  }), /*#__PURE__*/React.createElement("input", {
    className: "act-name-input",
    value: ind.evidencia,
    placeholder: "Pegar enlace\u2026",
    onChange: e => onPatch({
      evidencia: e.target.value
    })
  }), url && /*#__PURE__*/React.createElement("a", {
    className: "icon-btn",
    href: url,
    target: "_blank",
    rel: "noopener noreferrer",
    title: "Abrir evidencia",
    onClick: e => e.stopPropagation()
  }, /*#__PURE__*/React.createElement(Icon, {
    name: "external",
    size: 13
  }))))));
}
function ObjetivoItem({
  obj,
  expanded,
  onToggle,
  onPatchInd,
  editMode,
  onPatchObj,
  onRemoveObj,
  contrib,
  onOpenInitiative,
  allInitiatives,
  crossLinks,
  onToggleLink,
  soloLectura
}) {
  const avg = objetivoAvg(obj);
  if (editMode) {
    const links = crossLinks || {};
    const linked = (allInitiatives || []).filter(i => (links[i.id] || []).includes(obj.id));
    const unlinked = (allInitiatives || []).filter(i => !(links[i.id] || []).includes(obj.id));
    return /*#__PURE__*/React.createElement("div", {
      className: `obj-item-wrap ${obj.estado} editing`
    }, /*#__PURE__*/React.createElement("div", {
      className: "obj-item-edit"
    }, /*#__PURE__*/React.createElement("textarea", {
      className: "obj-name-edit",
      rows: 1,
      value: obj.name,
      placeholder: "Escribe el objetivo\u2026",
      onChange: e => onPatchObj({
        name: e.target.value
      })
    }), /*#__PURE__*/React.createElement("div", {
      className: "obj-edit-controls"
    }, /*#__PURE__*/React.createElement("div", {
      className: "obj-estado-switch"
    }, /*#__PURE__*/React.createElement("button", {
      className: `oes ${obj.estado === 'correcto' ? 'active ok' : ''}`,
      onClick: () => onPatchObj({
        estado: 'correcto'
      })
    }, /*#__PURE__*/React.createElement(Icon, {
      name: "check2",
      size: 12
    }), " Correcto"), /*#__PURE__*/React.createElement("button", {
      className: `oes ${obj.estado === 'ajustar' ? 'active warn' : ''}`,
      onClick: () => onPatchObj({
        estado: 'ajustar'
      })
    }, /*#__PURE__*/React.createElement(Icon, {
      name: "wrench",
      size: 12
    }), " Por ajustar")), window.fmoPuedeEliminar && window.fmoPuedeEliminar() && /*#__PURE__*/React.createElement("button", {
      className: "icon-btn danger",
      title: "Eliminar objetivo",
      onClick: onRemoveObj
    }, /*#__PURE__*/React.createElement(Icon, {
      name: "trash",
      size: 14
    })))), /*#__PURE__*/React.createElement("div", {
      className: "link-editor"
    }, /*#__PURE__*/React.createElement("div", {
      className: "link-editor-label"
    }, /*#__PURE__*/React.createElement(Icon, {
      name: "link",
      size: 12
    }), " Iniciativas vinculadas a este objetivo (", linked.length, ")"), /*#__PURE__*/React.createElement("div", {
      className: "link-chips"
    }, linked.length === 0 && /*#__PURE__*/React.createElement("span", {
      className: "subtle"
    }, "Ninguna a\xFAn. Vincula iniciativas abajo."), linked.map(i => /*#__PURE__*/React.createElement("span", {
      key: i.id,
      className: "link-chip linked",
      title: i.name
    }, /*#__PURE__*/React.createElement("span", {
      className: "cross-chip-code"
    }, i.code), /*#__PURE__*/React.createElement("span", {
      className: "link-chip-name"
    }, i.name), /*#__PURE__*/React.createElement("button", {
      className: "link-chip-x",
      title: "Quitar v\xEDnculo",
      onClick: () => onToggleLink(i.id)
    }, "\xD7")))), unlinked.length > 0 && /*#__PURE__*/React.createElement("select", {
      className: "link-add-select",
      value: "",
      onChange: e => {
        if (e.target.value) onToggleLink(e.target.value);
      }
    }, /*#__PURE__*/React.createElement("option", {
      value: ""
    }, "+ Vincular iniciativa\u2026"), unlinked.map(i => /*#__PURE__*/React.createElement("option", {
      key: i.id,
      value: i.id
    }, i.code, " \xB7 ", i.name)))));
  }
  return /*#__PURE__*/React.createElement("div", {
    className: `obj-item-wrap ${obj.estado}`
  }, /*#__PURE__*/React.createElement("button", {
    className: "obj-item-head",
    onClick: onToggle
  }, /*#__PURE__*/React.createElement("span", {
    className: `obj-mark ${obj.estado}`
  }), /*#__PURE__*/React.createElement("span", {
    className: "obj-item-name"
  }, obj.name), obj.propuestaOKR && /*#__PURE__*/React.createElement("span", {
    className: "okr-fuente-chip",
    title: "Indicadores y metas redactados como propuesta inicial: la coordinaci\xF3n del \xE1rea a\xFAn no ha entregado su documento de OKR"
  }, "Meta propuesta"), /*#__PURE__*/React.createElement("span", {
    className: `obj-estado-tag ${obj.estado}`
  }, obj.estado === 'correcto' ? 'Correcto' : 'Por ajustar'), /*#__PURE__*/React.createElement("span", {
    className: "obj-item-pct"
  }, avg.toFixed(0), "%"), /*#__PURE__*/React.createElement("span", {
    className: `obj-chev ${expanded ? 'open' : ''}`
  }, /*#__PURE__*/React.createElement(Icon, {
    name: "chevron",
    size: 14
  }))), expanded && /*#__PURE__*/React.createElement("div", {
    className: "obj-item-body"
  }, contrib && contrib.length > 0 && /*#__PURE__*/React.createElement("div", {
    className: "cross-note"
  }, /*#__PURE__*/React.createElement(Icon, {
    name: "link",
    size: 12
  }), /*#__PURE__*/React.createElement("span", null, "Contribuyen a este objetivo:"), /*#__PURE__*/React.createElement("div", {
    className: "cross-chips"
  }, contrib.map(i => /*#__PURE__*/React.createElement("button", {
    key: i.id,
    className: "cross-chip sm",
    title: `Abrir: ${i.name}`,
    onClick: () => onOpenInitiative && onOpenInitiative(i.id)
  }, /*#__PURE__*/React.createElement("span", {
    className: "cross-chip-code"
  }, i.code), i.name)))), /*#__PURE__*/React.createElement("fieldset", {
    className: "ro-fieldset",
    disabled: !!soloLectura
  }, obj.indicadores.map(ind => /*#__PURE__*/React.createElement(IndicadorCard, {
    key: ind.id,
    ind: ind,
    onPatch: patch => onPatchInd(ind.id, patch)
  })))));
}
function ObjetivosView({
  objetivos,
  updateObjetivos,
  resetObjetivos,
  role,
  initiatives,
  areaFilter,
  setAreaFilter,
  onOpenInitiative,
  crossLinks,
  updateCrossLinks,
  resetCrossLinks
}) {
  const areas = objetivos || [];
  const isAdmin = role === 'admin';
  const [statusFilter, setStatusFilter] = React.useState('all'); // all | correcto | ajustar
  const [openSet, setOpenSet] = React.useState({});
  const [editMode, setEditMode] = React.useState(false);
  function toggleLink(objId, iniId) {
    updateCrossLinks(prev => {
      const cur = prev[iniId] || [];
      const has = cur.includes(objId);
      const nextArr = has ? cur.filter(x => x !== objId) : [...cur, objId];
      return {
        ...prev,
        [iniId]: nextArr
      };
    });
  }
  const totals = React.useMemo(() => {
    let c = 0,
      a = 0,
      inds = 0,
      conMeta = 0;
    areas.forEach(ar => ar.objetivos.forEach(o => {
      if (o.estado === 'correcto') c++;else a++;
      inds += o.indicadores.length;
      conMeta += o.indicadores.filter(i => i.meta && String(i.meta).trim()).length;
    }));
    const pend = areas.filter(ar => ar.objetivos.some(o => o.propuestaOKR)).map(ar => ({
      ...ar,
      _propN: ar.objetivos.filter(o => o.propuestaOKR).length
    }));
    return {
      c,
      a,
      total: c + a,
      areas: areas.length,
      inds,
      conMeta,
      pend
    };
  }, [areas]);
  function patchInd(areaId, objId, indId, patch) {
    const next = areas.map(ar => ar.id !== areaId ? ar : {
      ...ar,
      objetivos: ar.objetivos.map(o => o.id !== objId ? o : {
        ...o,
        indicadores: o.indicadores.map(ind => ind.id !== indId ? ind : {
          ...ind,
          ...patch
        })
      })
    });
    updateObjetivos(next);
  }
  function patchObj(areaId, objId, patch) {
    const next = areas.map(ar => ar.id !== areaId ? ar : {
      ...ar,
      objetivos: ar.objetivos.map(o => o.id !== objId ? o : {
        ...o,
        ...patch
      })
    });
    updateObjetivos(next);
  }
  function addObj(areaId) {
    const base = 'ob-' + Date.now();
    const nuevo = {
      id: base,
      name: '',
      estado: 'ajustar',
      indicadores: [{
        id: base + '-p',
        tipo: 'producto',
        name: '',
        meta: '',
        progress: 0,
        evidencia: ''
      }, {
        id: base + '-r',
        tipo: 'resultado',
        name: '',
        meta: '',
        progress: 0,
        evidencia: ''
      }]
    };
    const next = areas.map(ar => ar.id !== areaId ? ar : {
      ...ar,
      objetivos: [...ar.objetivos, nuevo]
    });
    updateObjetivos(next);
  }
  function removeObj(areaId, objId) {
    if (!confirm('¿Eliminar este objetivo y sus indicadores?')) return;
    const next = areas.map(ar => ar.id !== areaId ? ar : {
      ...ar,
      objetivos: ar.objetivos.filter(o => o.id !== objId)
    });
    updateObjetivos(next);
  }
  function toggle(key) {
    setOpenSet(s => ({
      ...s,
      [key]: !s[key]
    }));
  }
  const visibleAreas = areas.filter(ar => areaFilter === 'all' || ar.id === areaFilter).map(ar => ({
    ...ar,
    _objs: ar.objetivos.filter(o => statusFilter === 'all' || o.estado === statusFilter),
    // Cuántos objetivos del área traen metas propuestas (no validadas por la
    // coordinación). Se cuenta sobre TODOS los objetivos del área, no sobre
    // el filtro, para que el rótulo no cambie al filtrar por estado.
    _propN: ar.objetivos.filter(o => o.propuestaOKR).length
  })).filter(ar => ar._objs.length > 0 || editMode && (areaFilter === 'all' || ar.id === areaFilter));
  return /*#__PURE__*/React.createElement("div", null, /*#__PURE__*/React.createElement("div", {
    className: "detail-head",
    style: {
      marginBottom: 18
    }
  }, /*#__PURE__*/React.createElement("div", {
    style: {
      display: 'flex',
      alignItems: 'flex-start',
      gap: 12
    }
  }, /*#__PURE__*/React.createElement("div", {
    style: {
      flex: 1
    }
  }, /*#__PURE__*/React.createElement("h2", {
    className: "detail-title",
    style: {
      marginBottom: 6
    }
  }, "Objetivos estrat\xE9gicos por \xE1rea"), /*#__PURE__*/React.createElement("p", {
    style: {
      margin: 0,
      color: 'var(--ink-3)',
      fontSize: 13,
      maxWidth: 720
    }
  }, "Objetivos de cada \xE1rea y programa, segmentados entre ", /*#__PURE__*/React.createElement("strong", {
    style: {
      color: 'var(--ok-deep)'
    }
  }, "correctos"), " y", /*#__PURE__*/React.createElement("strong", {
    style: {
      color: 'var(--warn-deep)'
    }
  }, " por ajustar"), ". Cada objetivo tiene uno o varios ", /*#__PURE__*/React.createElement("strong", null, "indicadores de producto"), " y de ", /*#__PURE__*/React.createElement("strong", null, "resultado"), ", cada uno con su meta, % de avance y evidencia.")), isAdmin && /*#__PURE__*/React.createElement("button", {
    className: `btn ${editMode ? 'accent' : ''}`,
    onClick: () => setEditMode(e => !e),
    style: {
      flexShrink: 0
    }
  }, /*#__PURE__*/React.createElement(Icon, {
    name: editMode ? 'check' : 'edit',
    size: 13
  }), editMode ? 'Terminar edición' : 'Editar objetivos')), /*#__PURE__*/React.createElement("div", {
    style: {
      marginTop: 14,
      display: 'flex',
      gap: 22,
      flexWrap: 'wrap'
    }
  }, /*#__PURE__*/React.createElement("div", null, /*#__PURE__*/React.createElement("div", {
    style: {
      fontSize: 24,
      fontWeight: 600
    }
  }, totals.areas), /*#__PURE__*/React.createElement("div", {
    className: "subtle",
    style: {
      textTransform: 'uppercase',
      letterSpacing: '0.05em',
      fontWeight: 600
    }
  }, "\xC1reas")), /*#__PURE__*/React.createElement("div", null, /*#__PURE__*/React.createElement("div", {
    style: {
      fontSize: 24,
      fontWeight: 600
    }
  }, totals.total), /*#__PURE__*/React.createElement("div", {
    className: "subtle",
    style: {
      textTransform: 'uppercase',
      letterSpacing: '0.05em',
      fontWeight: 600
    }
  }, "Objetivos")), /*#__PURE__*/React.createElement("div", null, /*#__PURE__*/React.createElement("div", {
    style: {
      fontSize: 24,
      fontWeight: 600,
      color: 'var(--purple)'
    }
  }, totals.inds), /*#__PURE__*/React.createElement("div", {
    className: "subtle",
    style: {
      textTransform: 'uppercase',
      letterSpacing: '0.05em',
      fontWeight: 600
    }
  }, "Indicadores")), /*#__PURE__*/React.createElement("div", null, /*#__PURE__*/React.createElement("div", {
    style: {
      fontSize: 24,
      fontWeight: 600,
      color: 'var(--ok-deep)'
    }
  }, totals.c), /*#__PURE__*/React.createElement("div", {
    className: "subtle",
    style: {
      textTransform: 'uppercase',
      letterSpacing: '0.05em',
      fontWeight: 600
    }
  }, "Correctos")), /*#__PURE__*/React.createElement("div", null, /*#__PURE__*/React.createElement("div", {
    style: {
      fontSize: 24,
      fontWeight: 600,
      color: 'var(--warn-deep)'
    }
  }, totals.a), /*#__PURE__*/React.createElement("div", {
    className: "subtle",
    style: {
      textTransform: 'uppercase',
      letterSpacing: '0.05em',
      fontWeight: 600
    }
  }, "Por ajustar")), /*#__PURE__*/React.createElement("div", null, /*#__PURE__*/React.createElement("div", {
    style: {
      fontSize: 24,
      fontWeight: 600,
      color: 'var(--ok-deep)'
    }
  }, totals.conMeta, /*#__PURE__*/React.createElement("span", {
    style: {
      fontSize: 14,
      color: 'var(--ink-4)',
      fontWeight: 500
    }
  }, " / ", totals.inds)), /*#__PURE__*/React.createElement("div", {
    className: "subtle",
    style: {
      textTransform: 'uppercase',
      letterSpacing: '0.05em',
      fontWeight: 600
    }
  }, "Con meta definida"))), totals.pend.length > 0 && /*#__PURE__*/React.createElement("div", {
    className: "okr-pend-banner"
  }, /*#__PURE__*/React.createElement(Icon, {
    name: "alert",
    size: 13
  }), /*#__PURE__*/React.createElement("span", null, /*#__PURE__*/React.createElement("b", null, "Metas propuestas, pendientes de validaci\xF3n:"), " ", totals.pend.map(a => a.name + ' (' + a._propN + ' de ' + a.objetivos.length + ')').join(' · '), " \u2014 estas \xE1reas a\xFAn no entregaron documento de OKR, as\xED que los objetivos marcados ", /*#__PURE__*/React.createElement("b", null, "\xABMeta propuesta\xBB"), " llevan indicadores y metas redactados como punto de partida para que la coordinaci\xF3n los valide o ajuste.")), editMode && /*#__PURE__*/React.createElement("div", {
    className: "edit-mode-banner"
  }, /*#__PURE__*/React.createElement(Icon, {
    name: "edit",
    size: 13
  }), " Modo edici\xF3n (Direcci\xF3n): reescribe los objetivos, cambia su estado, elim\xEDnalos, a\xF1ade nuevos y vincula las iniciativas que aportan a cada objetivo. Los cambios se guardan autom\xE1ticamente.")), /*#__PURE__*/React.createElement("div", {
    className: "obj-filter-bar"
  }, /*#__PURE__*/React.createElement("span", {
    className: "subtle",
    style: {
      marginRight: 4,
      fontWeight: 600
    }
  }, "\xC1rea:"), /*#__PURE__*/React.createElement("button", {
    className: `pill ${areaFilter === 'all' ? 'active' : ''}`,
    onClick: () => setAreaFilter('all')
  }, "Todas"), areas.map(ar => /*#__PURE__*/React.createElement("button", {
    key: ar.id,
    className: `pill ${areaFilter === ar.id ? 'active' : ''}`,
    onClick: () => setAreaFilter(ar.id)
  }, /*#__PURE__*/React.createElement("span", {
    className: "dot",
    style: {
      background: ar.color
    }
  }), ar.name))), /*#__PURE__*/React.createElement("div", {
    className: "filter-row",
    style: {
      marginBottom: 16
    }
  }, /*#__PURE__*/React.createElement("span", {
    className: "subtle",
    style: {
      marginRight: 4,
      fontWeight: 600
    }
  }, "Estado:"), /*#__PURE__*/React.createElement("button", {
    className: `pill ${statusFilter === 'all' ? 'active' : ''}`,
    onClick: () => setStatusFilter('all')
  }, "Todos"), /*#__PURE__*/React.createElement("button", {
    className: `pill ${statusFilter === 'correcto' ? 'active' : ''}`,
    onClick: () => setStatusFilter('correcto')
  }, /*#__PURE__*/React.createElement("span", {
    className: "dot",
    style: {
      background: 'var(--ok)'
    }
  }), "Correctos"), /*#__PURE__*/React.createElement("button", {
    className: `pill ${statusFilter === 'ajustar' ? 'active' : ''}`,
    onClick: () => setStatusFilter('ajustar')
  }, /*#__PURE__*/React.createElement("span", {
    className: "dot",
    style: {
      background: 'var(--warn)'
    }
  }), "Por ajustar"), /*#__PURE__*/React.createElement("div", {
    className: "spacer"
  }), isAdmin && editMode && /*#__PURE__*/React.createElement("button", {
    className: "btn ghost",
    onClick: resetCrossLinks,
    title: "Restaurar v\xEDnculos por defecto"
  }, "Restaurar v\xEDnculos"), isAdmin && /*#__PURE__*/React.createElement("button", {
    className: "btn ghost",
    onClick: resetObjetivos,
    title: "Restaurar objetivos e indicadores"
  }, "Restaurar")), /*#__PURE__*/React.createElement("div", {
    style: {
      display: 'flex',
      flexDirection: 'column',
      gap: 16
    }
  }, visibleAreas.map(ar => {
    const areaInis = new Set();
    ar._objs.forEach(o => window.initiativesForObjective(o.id, initiatives || []).forEach(i => areaInis.add(i.id)));
    return /*#__PURE__*/React.createElement("div", {
      key: ar.id,
      className: "col-card",
      style: {
        padding: 0,
        overflow: 'hidden'
      }
    }, /*#__PURE__*/React.createElement("div", {
      style: {
        display: 'flex',
        alignItems: 'center',
        gap: 11,
        padding: '14px 16px',
        borderBottom: '1px solid var(--line-2)'
      }
    }, /*#__PURE__*/React.createElement("div", {
      style: {
        width: 36,
        height: 36,
        borderRadius: 9,
        background: ar.color,
        color: '#fff',
        display: 'grid',
        placeItems: 'center',
        flexShrink: 0
      }
    }, /*#__PURE__*/React.createElement(Icon, {
      name: ar.icon,
      size: 18
    })), /*#__PURE__*/React.createElement("div", {
      style: {
        flex: 1,
        minWidth: 0
      }
    }, /*#__PURE__*/React.createElement("div", {
      style: {
        fontSize: 14.5,
        fontWeight: 600,
        display: 'flex',
        alignItems: 'center',
        gap: 8,
        flexWrap: 'wrap'
      }
    }, ar.name, ar._propN > 0 && /*#__PURE__*/React.createElement("span", {
      className: "okr-area-pend"
    }, ar._propN, " de ", ar._objs.length, " metas por validar")), /*#__PURE__*/React.createElement("div", {
      className: "subtle",
      style: {
        marginTop: 2
      }
    }, ar._objs.length, " objetivo", ar._objs.length !== 1 ? 's' : '', " \xB7 ", ar._objs.reduce((s, o) => s + o.indicadores.length, 0), " indicadores", areaInis.size > 0 && ` · ${areaInis.size} iniciativa${areaInis.size !== 1 ? 's' : ''} vinculada${areaInis.size !== 1 ? 's' : ''}`)), /*#__PURE__*/React.createElement("div", {
      style: {
        textAlign: 'right'
      }
    }, /*#__PURE__*/React.createElement("div", {
      style: {
        fontSize: 18,
        fontWeight: 600,
        fontVariantNumeric: 'tabular-nums'
      }
    }, areaAvg(ar).toFixed(0), "%"), /*#__PURE__*/React.createElement("div", {
      className: "subtle"
    }, "avance"))), /*#__PURE__*/React.createElement("div", {
      style: {
        padding: '8px 12px 12px'
      }
    }, ar._objs.map(o => {
      const key = ar.id + ':' + o.id;
      return /*#__PURE__*/React.createElement(ObjetivoItem, {
        key: o.id,
        obj: o,
        expanded: !!openSet[key],
        onToggle: () => toggle(key),
        onPatchInd: (indId, patch) => patchInd(ar.id, o.id, indId, patch),
        editMode: editMode,
        onPatchObj: patch => patchObj(ar.id, o.id, patch),
        onRemoveObj: () => removeObj(ar.id, o.id),
        contrib: window.initiativesForObjective(o.id, initiatives || []),
        onOpenInitiative: onOpenInitiative,
        allInitiatives: initiatives || [],
        crossLinks: crossLinks,
        onToggleLink: iniId => toggleLink(o.id, iniId),
        soloLectura: !isAdmin
      });
    }), editMode && /*#__PURE__*/React.createElement("button", {
      className: "obj-add-btn",
      onClick: () => addObj(ar.id)
    }, /*#__PURE__*/React.createElement(Icon, {
      name: "plus",
      size: 14
    }), " A\xF1adir objetivo a ", ar.name)));
  })));
}
window.ObjetivosView = ObjetivosView;

/* === Objetivos Estratégicos (los 8 objetivos, con descripción de la presentación) === */
function ObjetivosEstrategicosView({
  initiatives,
  crossLinks,
  onOpenInitiative,
  goSection
}) {
  const objs = window.STRATEGIC_OBJECTIVES;
  const links = crossLinks || window.INITIATIVE_OBJECTIVE_LINKS || {};

  // initiatives linked to each strategic objective (by i.objective field)
  function inisFor(objId) {
    return (initiatives || []).filter(i => i.objective === objId);
  }
  function progressFor(objId) {
    const arr = inisFor(objId);
    if (!arr.length) return 0;
    return arr.reduce((s, i) => s + window.initiativeProgress(i), 0) / arr.length;
  }
  const totalInis = initiatives ? initiatives.length : 0;
  return /*#__PURE__*/React.createElement("div", null, /*#__PURE__*/React.createElement("div", {
    className: "detail-head",
    style: {
      marginBottom: 18
    }
  }, /*#__PURE__*/React.createElement("h2", {
    className: "detail-title",
    style: {
      marginBottom: 12
    }
  }, "Objetivos Estrat\xE9gicos 2026"), /*#__PURE__*/React.createElement("p", {
    className: "obj-estr-intro"
  }, "El presente apartado recoge los ", /*#__PURE__*/React.createElement("strong", null, "8 objetivos estrat\xE9gicos"), " que orientan el despliegue de la estrategia institucional de la Fundaci\xF3n Marina Orth y que transversalizan el cumplimiento de la misi\xF3n organizacional, bajo la cual perseguimos la ", /*#__PURE__*/React.createElement("strong", null, "reducci\xF3n de la inequidad educativa y social existente en Colombia"), " mediante la innovaci\xF3n educativa permanente y la ejecuci\xF3n de programas educativos que desarrollen competencias del siglo XXI en ni\xF1os y j\xF3venes.")), /*#__PURE__*/React.createElement("div", {
    className: "obj-estr-grid"
  }, objs.map((o, idx) => {
    const inis = inisFor(o.id);
    const prog = progressFor(o.id);
    return /*#__PURE__*/React.createElement("div", {
      key: o.id,
      className: "obj-estr-card"
    }, /*#__PURE__*/React.createElement("div", {
      className: "obj-estr-top"
    }, /*#__PURE__*/React.createElement("div", {
      className: "obj-estr-num"
    }, String(idx + 1).padStart(2, '0')), /*#__PURE__*/React.createElement("div", {
      className: "obj-estr-ic"
    }, /*#__PURE__*/React.createElement(Icon, {
      name: o.icon || 'target',
      size: 18
    })), /*#__PURE__*/React.createElement("div", {
      className: "obj-estr-short"
    }, o.short)), /*#__PURE__*/React.createElement("div", {
      className: "obj-estr-name"
    }, o.name), /*#__PURE__*/React.createElement("p", {
      className: "obj-estr-desc"
    }, o.desc), /*#__PURE__*/React.createElement("div", {
      className: "obj-estr-foot"
    }, /*#__PURE__*/React.createElement("div", {
      className: "obj-estr-prog"
    }, /*#__PURE__*/React.createElement("div", {
      style: {
        display: 'flex',
        justifyContent: 'space-between',
        fontSize: 11,
        marginBottom: 4
      }
    }, /*#__PURE__*/React.createElement("span", {
      className: "subtle"
    }, inis.length, " iniciativa", inis.length !== 1 ? 's' : ''), /*#__PURE__*/React.createElement("span", {
      style: {
        fontWeight: 600,
        fontVariantNumeric: 'tabular-nums'
      }
    }, prog.toFixed(0), "%")), /*#__PURE__*/React.createElement(ProgressBar, {
      value: prog,
      color: "purple",
      height: 6
    })), inis.length > 0 && /*#__PURE__*/React.createElement("div", {
      className: "obj-estr-chips"
    }, inis.map(i => /*#__PURE__*/React.createElement("button", {
      key: i.id,
      className: "cross-chip sm",
      title: `Abrir: ${i.name}`,
      onClick: () => onOpenInitiative && onOpenInitiative(i.id)
    }, /*#__PURE__*/React.createElement("span", {
      className: "cross-chip-code"
    }, i.code), i.name)))));
  })));
}
window.ObjetivosEstrategicosView = ObjetivosEstrategicosView;