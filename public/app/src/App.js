/* App — top-level component, state mgmt, routing, tweaks */

const {
  useState: useStateApp,
  useEffect: useEffectApp,
  useMemo: useMemoApp,
  Fragment: FragmentApp
} = React;
const STORAGE_KEY = 'fmo-tablero-v1';
function loadState() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return null;
    return JSON.parse(raw);
  } catch (e) {
    return null;
  }
}
function saveState(state) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch (e) {}
}
const TWEAK_DEFAULTS = /*EDITMODE-BEGIN*/{
  "density": "comfortable",
  "showCodes": true,
  "accent": "purple"
} /*EDITMODE-END*/;
function App() {
  // Load persisted initiatives or fallback to seed data
  const stored = loadState();
  const [initiatives, setInitiatives] = useStateApp(stored?.initiatives || window.INITIATIVES);
  const [view, setView] = useStateApp(stored?.view || 'dashboard'); // 'dashboard' | 'list' | 'detail'
  const [selectedId, setSelectedId] = useStateApp(stored?.selectedId || null);
  const [horizonFilter, setHorizonFilter] = useStateApp(stored?.horizonFilter || 'all');
  const [objectiveFilter, setObjectiveFilter] = useStateApp('all');
  const [query, setQuery] = useStateApp('');

  // Persist
  useEffectApp(() => {
    saveState({
      initiatives,
      view,
      selectedId,
      horizonFilter
    });
  }, [initiatives, view, selectedId, horizonFilter]);
  const selected = useMemoApp(() => initiatives.find(i => i.id === selectedId), [initiatives, selectedId]);
  function openInitiative(id) {
    setSelectedId(id);
    setView('detail');
  }
  function updateInitiative(updated) {
    setInitiatives(arr => arr.map(i => i.id === updated.id ? updated : i));
  }
  function resetData() {
    if (!confirm('Esto restaura los datos iniciales y borra cualquier cambio. ¿Continuar?')) return;
    localStorage.removeItem(STORAGE_KEY);
    setInitiatives(window.INITIATIVES);
    setView('dashboard');
    setSelectedId(null);
  }
  let title = 'Tablero general';
  let crumb = 'Planeación estratégica 2026';
  if (view === 'list') {
    title = 'Iniciativas estratégicas';
    if (horizonFilter !== 'all') {
      title = `${window.HORIZONS[horizonFilter].label}`;
    }
  } else if (view === 'detail' && selected) {
    title = selected.name;
    crumb = `${window.HORIZONS[selected.horizon].label} · ${window.objectiveById(selected.objective)?.short}`;
  }
  return /*#__PURE__*/React.createElement("div", {
    className: "app-shell"
  }, /*#__PURE__*/React.createElement(Sidebar, {
    view: view,
    setView: setView,
    initiatives: initiatives,
    horizonFilter: horizonFilter,
    setHorizonFilter: h => {
      setHorizonFilter(h);
    }
  }), /*#__PURE__*/React.createElement("main", {
    className: "main"
  }, /*#__PURE__*/React.createElement(Topbar, {
    title: title,
    crumb: crumb,
    query: view !== 'detail' ? query : undefined,
    setQuery: setQuery,
    actions: /*#__PURE__*/React.createElement("div", {
      style: {
        display: 'flex',
        gap: 8
      }
    }, view === 'detail' && /*#__PURE__*/React.createElement("button", {
      className: "btn",
      onClick: () => setView('list')
    }, /*#__PURE__*/React.createElement(Icon, {
      name: "chevronLeft",
      size: 12
    }), " Volver"), /*#__PURE__*/React.createElement("button", {
      className: "btn ghost",
      onClick: resetData,
      title: "Restaurar datos iniciales"
    }, "Restaurar"))
  }), view === 'dashboard' && /*#__PURE__*/React.createElement(Dashboard, {
    initiatives: initiatives,
    onSelect: openInitiative,
    horizonFilter: horizonFilter,
    setHorizonFilter: setHorizonFilter,
    setView: setView
  }), view === 'list' && /*#__PURE__*/React.createElement(InitiativeList, {
    initiatives: initiatives,
    onSelect: openInitiative,
    horizonFilter: horizonFilter,
    setHorizonFilter: setHorizonFilter,
    objectiveFilter: objectiveFilter,
    setObjectiveFilter: setObjectiveFilter,
    query: query
  }), view === 'detail' && selected && /*#__PURE__*/React.createElement(InitiativeDetail, {
    initiative: selected,
    onBack: () => setView('list'),
    updateInitiative: updateInitiative
  }), view === 'detail' && !selected && /*#__PURE__*/React.createElement("div", {
    className: "content"
  }, /*#__PURE__*/React.createElement("div", {
    className: "empty"
  }, "Iniciativa no encontrada."))), /*#__PURE__*/React.createElement(TweaksWrapper, null));
}

/* === Tweaks panel === */
function TweaksWrapper() {
  const [tweaks, setTweak] = window.useTweaks(TWEAK_DEFAULTS);
  return /*#__PURE__*/React.createElement(window.TweaksPanel, {
    title: "Tweaks"
  }, /*#__PURE__*/React.createElement(window.TweakSection, {
    label: "Visualizaci\xF3n"
  }, /*#__PURE__*/React.createElement(window.TweakRadio, {
    label: "Color de \xE9nfasis",
    value: tweaks.accent,
    options: [{
      value: 'purple',
      label: 'Púrpura'
    }, {
      value: 'green',
      label: 'Verde'
    }],
    onChange: v => setTweak('accent', v)
  }), /*#__PURE__*/React.createElement(window.TweakToggle, {
    label: "Mostrar c\xF3digos",
    value: tweaks.showCodes,
    onChange: v => setTweak('showCodes', v)
  })), /*#__PURE__*/React.createElement(window.TweakSection, {
    label: "Datos"
  }, /*#__PURE__*/React.createElement("button", {
    className: "btn",
    onClick: () => {
      if (confirm('Restaurar datos iniciales?')) {
        localStorage.removeItem(STORAGE_KEY);
        location.reload();
      }
    }
  }, "Restaurar datos iniciales")));
}

// Apply tweaks via CSS variables
function applyTweaks(t) {
  if (t.accent === 'green') {
    document.documentElement.style.setProperty('--accent-primary', 'var(--green-deep)');
  } else {
    document.documentElement.style.setProperty('--accent-primary', 'var(--purple)');
  }
}
window.App = App;