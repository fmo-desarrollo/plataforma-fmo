/* Initiatives module — embeddable inside the platform shell.
   Controlled: receives initiatives + setters from Platform. Manages
   its own drill-down (detail) and local filters. No outer shell. */

const { useState: useStateIM, useMemo: useMemoIM, useEffect: useEffectIM } = React;

function InitiativesModule({
  initiatives, updateInitiative, resetData,
  section,                 // 'dashboard' | 'list' | 'objetivos'
  horizonFilter, setHorizonFilter,
  goToList, goSection,
  objetivos, updateObjetivos, resetObjetivos,
  crossLinks, updateCrossLinks, resetCrossLinks,
  aliadosData, setAliadosData,
  role,
}) {
  const [selectedId, setSelectedId] = useStateIM(null);
  const [objectiveFilter, setObjectiveFilter] = useStateIM('all');
  const [query, setQuery] = useStateIM('');
  const [objAreaFilter, setObjAreaFilter] = useStateIM('all');

  // Reset drill-down when the platform switches section
  useEffectIM(() => { setSelectedId(null); }, [section]);

  const selected = useMemoIM(
    () => initiatives.find(i => i.id === selectedId),
    [initiatives, selectedId]
  );

  function openInitiative(id) { setSelectedId(id); }
  // Cross-nav: open the Objetivos section filtered to a strategic area
  function openArea(areaId) {
    setObjAreaFilter(areaId);
    setSelectedId(null);
    if (goSection) goSection('objetivos');
  }

  // Detail overrides section
  if (selected) {
    return (
      <div className="pf-content mo-none">
        <InitiativeDetail
          initiative={selected}
          onBack={() => setSelectedId(null)}
          updateInitiative={role === 'admin' ? updateInitiative : () => {}}
          soloLectura={role !== 'admin'}
          onOpenArea={openArea}
          objetivos={objetivos}
        />
      </div>
    );
  }

  if (section === 'metas') {
    return (
      <div className="pf-content">
        <window.MetasView role={role} />
      </div>
    );
  }

  if (section === 'ingresos') {
    return (
      <div className="pf-content">
        <window.IngresosView />
      </div>
    );
  }

  if (section === 'aliados') {
    return (
      <div className="pf-content">
        <window.AliadosView aliadosData={aliadosData} setAliadosData={setAliadosData} role={role} />
      </div>
    );
  }

  if (section === 'objetivosestrategicos') {
    return (
      <div className="pf-content">
        <ObjetivosEstrategicosView
          initiatives={initiatives}
          crossLinks={crossLinks}
          onOpenInitiative={openInitiative}
          goSection={goSection}
        />
      </div>
    );
  }

  if (section === 'objetivos') {
    return (
      <div className="pf-content">
        <ObjetivosView
          objetivos={objetivos} updateObjetivos={updateObjetivos} resetObjetivos={resetObjetivos} role={role}
          initiatives={initiatives}
          areaFilter={objAreaFilter} setAreaFilter={setObjAreaFilter}
          onOpenInitiative={openInitiative}
          crossLinks={crossLinks} updateCrossLinks={updateCrossLinks} resetCrossLinks={resetCrossLinks}
        />
      </div>
    );
  }

  if (section === 'list') {
    return (
      <div className="pf-content">
        <div style={{ display: 'flex', alignItems: 'center', marginBottom: 14, gap: 12 }}>
          <div className="search" style={{ width: 260 }}>
            <Icon name="search" size={14} />
            <input placeholder="Buscar iniciativa, líder…" value={query} onChange={e => setQuery(e.target.value)} />
          </div>
          <div className="spacer"></div>
          <button className="btn ghost" onClick={resetData} title="Restaurar datos iniciales">Restaurar datos</button>
        </div>
        <InitiativeList
          initiatives={initiatives}
          onSelect={openInitiative}
          horizonFilter={horizonFilter}
          setHorizonFilter={setHorizonFilter}
          objectiveFilter={objectiveFilter}
          setObjectiveFilter={setObjectiveFilter}
          query={query}
        />
      </div>
    );
  }

  // dashboard
  return (
    <div className="pf-content">
      <Dashboard
        initiatives={initiatives}
        onSelect={openInitiative}
        horizonFilter={horizonFilter}
        setHorizonFilter={setHorizonFilter}
        setView={(v) => { if (v === 'list' && goToList) goToList(); }}
      />
    </div>
  );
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

function IndicadorCard({ ind, onPatch }) {
  function normalizeUrl(u) {
    const s = (u || '').trim();
    if (!s) return '';
    return /^https?:\/\//i.test(s) ? s : 'https://' + s;
  }
  const url = normalizeUrl(ind.evidencia);
  return (
    <div className="ind-card">
      <div className="ind-card-top">
        <span className={`ind-tag ${ind.tipo}`}>{ind.tipo === 'producto' ? 'Producto' : 'Resultado'}</span>
        <textarea
          className="ind-name-field"
          rows={1}
          value={ind.name}
          placeholder={`Indicador de ${ind.tipo}`}
          onChange={e => onPatch({ name: e.target.value })}
        />
      </div>
      <div className="ind-card-grid">
        <div className="ind-field">
          <label>Meta propuesta</label>
          <textarea
            className="ind-meta-field"
            rows={1}
            value={ind.meta}
            placeholder="Ej. 1 documento / 80% / 12 talleres"
            onChange={e => onPatch({ meta: e.target.value })}
          />
        </div>
        <div className="ind-field">
          <label>Avance de la meta</label>
          <div className="act-progress-cell" style={{ marginTop: 2 }}>
            <input type="range" min="0" max="100" step="1" value={ind.progress || 0}
              onChange={e => onPatch({ progress: Number(e.target.value) })} style={{ flex: 1, accentColor: 'var(--purple)' }} />
            <span style={{ fontSize: 12, color: 'var(--ink-2)', fontVariantNumeric: 'tabular-nums', width: 36, textAlign: 'right', fontWeight: 600 }}>{ind.progress || 0}%</span>
          </div>
          <div style={{ marginTop: 6 }}><ProgressBar value={ind.progress || 0} color="purple" height={5} /></div>
        </div>
        <div className="ind-field">
          <label>Evidencia</label>
          <div className="kpi-evidence" style={{ marginTop: 2 }}>
            <Icon name="link" size={13} />
            <input className="act-name-input" value={ind.evidencia} placeholder="Pegar enlace…"
              onChange={e => onPatch({ evidencia: e.target.value })} />
            {url && (
              <a className="icon-btn" href={url} target="_blank" rel="noopener noreferrer" title="Abrir evidencia" onClick={e => e.stopPropagation()}>
                <Icon name="external" size={13} />
              </a>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

function ObjetivoItem({ obj, expanded, onToggle, onPatchInd, editMode, onPatchObj, onRemoveObj, contrib, onOpenInitiative, allInitiatives, crossLinks, onToggleLink }) {
  const avg = objetivoAvg(obj);
  if (editMode) {
    const links = crossLinks || {};
    const linked = (allInitiatives || []).filter(i => (links[i.id] || []).includes(obj.id));
    const unlinked = (allInitiatives || []).filter(i => !(links[i.id] || []).includes(obj.id));
    return (
      <div className={`obj-item-wrap ${obj.estado} editing`}>
        <div className="obj-item-edit">
          <textarea
            className="obj-name-edit"
            rows={1}
            value={obj.name}
            placeholder="Escribe el objetivo…"
            onChange={e => onPatchObj({ name: e.target.value })}
          />
          <div className="obj-edit-controls">
            <div className="obj-estado-switch">
              <button className={`oes ${obj.estado === 'correcto' ? 'active ok' : ''}`} onClick={() => onPatchObj({ estado: 'correcto' })}>
                <Icon name="check2" size={12} /> Correcto
              </button>
              <button className={`oes ${obj.estado === 'ajustar' ? 'active warn' : ''}`} onClick={() => onPatchObj({ estado: 'ajustar' })}>
                <Icon name="wrench" size={12} /> Por ajustar
              </button>
            </div>
            {window.fmoPuedeEliminar && window.fmoPuedeEliminar() && <button className="icon-btn danger" title="Eliminar objetivo" onClick={onRemoveObj}>
              <Icon name="trash" size={14} />
            </button>}
          </div>
        </div>
        <div className="link-editor">
          <div className="link-editor-label">
            <Icon name="link" size={12} /> Iniciativas vinculadas a este objetivo ({linked.length})
          </div>
          <div className="link-chips">
            {linked.length === 0 && <span className="subtle">Ninguna aún. Vincula iniciativas abajo.</span>}
            {linked.map(i => (
              <span key={i.id} className="link-chip linked" title={i.name}>
                <span className="cross-chip-code">{i.code}</span>
                <span className="link-chip-name">{i.name}</span>
                <button className="link-chip-x" title="Quitar vínculo" onClick={() => onToggleLink(i.id)}>×</button>
              </span>
            ))}
          </div>
          {unlinked.length > 0 && (
            <select
              className="link-add-select"
              value=""
              onChange={e => { if (e.target.value) onToggleLink(e.target.value); }}
            >
              <option value="">+ Vincular iniciativa…</option>
              {unlinked.map(i => (
                <option key={i.id} value={i.id}>{i.code} · {i.name}</option>
              ))}
            </select>
          )}
        </div>
      </div>
    );
  }
  return (
    <div className={`obj-item-wrap ${obj.estado}`}>
      <button className="obj-item-head" onClick={onToggle}>
        <span className={`obj-mark ${obj.estado}`}></span>
        <span className="obj-item-name">{obj.name}</span>
        {obj.propuestaOKR && <span className="okr-fuente-chip" title="Indicadores y metas redactados como propuesta inicial: la coordinación del área aún no ha entregado su documento de OKR">Meta propuesta</span>}
        <span className={`obj-estado-tag ${obj.estado}`}>{obj.estado === 'correcto' ? 'Correcto' : 'Por ajustar'}</span>
        <span className="obj-item-pct">{avg.toFixed(0)}%</span>
        <span className={`obj-chev ${expanded ? 'open' : ''}`}><Icon name="chevron" size={14} /></span>
      </button>
      {expanded && (
        <div className="obj-item-body">
          {(contrib && contrib.length > 0) && (
            <div className="cross-note">
              <Icon name="link" size={12} />
              <span>Contribuyen a este objetivo:</span>
              <div className="cross-chips">
                {contrib.map(i => (
                  <button key={i.id} className="cross-chip sm" title={`Abrir: ${i.name}`} onClick={() => onOpenInitiative && onOpenInitiative(i.id)}>
                    <span className="cross-chip-code">{i.code}</span>{i.name}
                  </button>
                ))}
              </div>
            </div>
          )}
          {obj.indicadores.map(ind => (
            <IndicadorCard key={ind.id} ind={ind} onPatch={(patch) => onPatchInd(ind.id, patch)} />
          ))}
        </div>
      )}
    </div>
  );
}

function ObjetivosView({ objetivos, updateObjetivos, resetObjetivos, role, initiatives, areaFilter, setAreaFilter, onOpenInitiative, crossLinks, updateCrossLinks, resetCrossLinks }) {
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
      return { ...prev, [iniId]: nextArr };
    });
  }

  const totals = React.useMemo(() => {
    let c = 0, a = 0, inds = 0, conMeta = 0;
    areas.forEach(ar => ar.objetivos.forEach(o => {
      if (o.estado === 'correcto') c++; else a++;
      inds += o.indicadores.length;
      conMeta += o.indicadores.filter(i => i.meta && String(i.meta).trim()).length;
    }));
    const pend = areas.filter(ar => ar.objetivos.some(o => o.propuestaOKR))
      .map(ar => ({ ...ar, _propN: ar.objetivos.filter(o => o.propuestaOKR).length }));
    return { c, a, total: c + a, areas: areas.length, inds, conMeta, pend };
  }, [areas]);

  function patchInd(areaId, objId, indId, patch) {
    const next = areas.map(ar => ar.id !== areaId ? ar : {
      ...ar,
      objetivos: ar.objetivos.map(o => o.id !== objId ? o : {
        ...o,
        indicadores: o.indicadores.map(ind => ind.id !== indId ? ind : { ...ind, ...patch }),
      }),
    });
    updateObjetivos(next);
  }
  function patchObj(areaId, objId, patch) {
    const next = areas.map(ar => ar.id !== areaId ? ar : {
      ...ar,
      objetivos: ar.objetivos.map(o => o.id !== objId ? o : { ...o, ...patch }),
    });
    updateObjetivos(next);
  }
  function addObj(areaId) {
    const base = 'ob-' + Date.now();
    const nuevo = {
      id: base, name: '', estado: 'ajustar',
      indicadores: [
        { id: base + '-p', tipo: 'producto', name: '', meta: '', progress: 0, evidencia: '' },
        { id: base + '-r', tipo: 'resultado', name: '', meta: '', progress: 0, evidencia: '' },
      ],
    };
    const next = areas.map(ar => ar.id !== areaId ? ar : { ...ar, objetivos: [...ar.objetivos, nuevo] });
    updateObjetivos(next);
  }
  function removeObj(areaId, objId) {
    if (!confirm('¿Eliminar este objetivo y sus indicadores?')) return;
    const next = areas.map(ar => ar.id !== areaId ? ar : { ...ar, objetivos: ar.objetivos.filter(o => o.id !== objId) });
    updateObjetivos(next);
  }
  function toggle(key) { setOpenSet(s => ({ ...s, [key]: !s[key] })); }

  const visibleAreas = areas
    .filter(ar => areaFilter === 'all' || ar.id === areaFilter)
    .map(ar => ({
      ...ar,
      _objs: ar.objetivos.filter(o => statusFilter === 'all' || o.estado === statusFilter),
      // Cuántos objetivos del área traen metas propuestas (no validadas por la
      // coordinación). Se cuenta sobre TODOS los objetivos del área, no sobre
      // el filtro, para que el rótulo no cambie al filtrar por estado.
      _propN: ar.objetivos.filter(o => o.propuestaOKR).length,
    }))
    .filter(ar => ar._objs.length > 0 || (editMode && (areaFilter === 'all' || ar.id === areaFilter)));

  return (
    <div>
      <div className="detail-head" style={{ marginBottom: 18 }}>
        <div style={{ display: 'flex', alignItems: 'flex-start', gap: 12 }}>
          <div style={{ flex: 1 }}>
            <h2 className="detail-title" style={{ marginBottom: 6 }}>Objetivos estratégicos por área</h2>
            <p style={{ margin: 0, color: 'var(--ink-3)', fontSize: 13, maxWidth: 720 }}>
              Objetivos de cada área y programa, segmentados entre <strong style={{ color: 'var(--ok-deep)' }}>correctos</strong> y
              <strong style={{ color: 'var(--warn-deep)' }}> por ajustar</strong>. Cada objetivo tiene uno o varios <strong>indicadores de producto</strong> y
              de <strong>resultado</strong>, cada uno con su meta, % de avance y evidencia.
            </p>
          </div>
          {isAdmin && (
            <button className={`btn ${editMode ? 'accent' : ''}`} onClick={() => setEditMode(e => !e)} style={{ flexShrink: 0 }}>
              <Icon name={editMode ? 'check' : 'edit'} size={13} />
              {editMode ? 'Terminar edición' : 'Editar objetivos'}
            </button>
          )}
        </div>
        <div style={{ marginTop: 14, display: 'flex', gap: 22, flexWrap: 'wrap' }}>
          <div><div style={{ fontSize: 24, fontWeight: 600 }}>{totals.areas}</div><div className="subtle" style={{ textTransform: 'uppercase', letterSpacing: '0.05em', fontWeight: 600 }}>Áreas</div></div>
          <div><div style={{ fontSize: 24, fontWeight: 600 }}>{totals.total}</div><div className="subtle" style={{ textTransform: 'uppercase', letterSpacing: '0.05em', fontWeight: 600 }}>Objetivos</div></div>
          <div><div style={{ fontSize: 24, fontWeight: 600, color: 'var(--purple)' }}>{totals.inds}</div><div className="subtle" style={{ textTransform: 'uppercase', letterSpacing: '0.05em', fontWeight: 600 }}>Indicadores</div></div>
          <div><div style={{ fontSize: 24, fontWeight: 600, color: 'var(--ok-deep)' }}>{totals.c}</div><div className="subtle" style={{ textTransform: 'uppercase', letterSpacing: '0.05em', fontWeight: 600 }}>Correctos</div></div>
          <div><div style={{ fontSize: 24, fontWeight: 600, color: 'var(--warn-deep)' }}>{totals.a}</div><div className="subtle" style={{ textTransform: 'uppercase', letterSpacing: '0.05em', fontWeight: 600 }}>Por ajustar</div></div>
          <div><div style={{ fontSize: 24, fontWeight: 600, color: 'var(--ok-deep)' }}>{totals.conMeta}<span style={{ fontSize: 14, color: 'var(--ink-4)', fontWeight: 500 }}> / {totals.inds}</span></div><div className="subtle" style={{ textTransform: 'uppercase', letterSpacing: '0.05em', fontWeight: 600 }}>Con meta definida</div></div>
        </div>
        {totals.pend.length > 0 && (
          <div className="okr-pend-banner">
            <Icon name="alert" size={13} />
            <span><b>Metas propuestas, pendientes de validación:</b> {totals.pend.map(a => a.name + ' (' + a._propN + ' de ' + a.objetivos.length + ')').join(' · ')} — estas áreas aún no entregaron documento de OKR, así que los objetivos marcados <b>«Meta propuesta»</b> llevan indicadores y metas redactados como punto de partida para que la coordinación los valide o ajuste.</span>
          </div>
        )}
        {editMode && (
          <div className="edit-mode-banner">
            <Icon name="edit" size={13} /> Modo edición (Dirección): reescribe los objetivos, cambia su estado, elimínalos, añade nuevos y vincula las iniciativas que aportan a cada objetivo. Los cambios se guardan automáticamente.
          </div>
        )}
      </div>

      {/* Area filter */}
      <div className="obj-filter-bar">
        <span className="subtle" style={{ marginRight: 4, fontWeight: 600 }}>Área:</span>
        <button className={`pill ${areaFilter === 'all' ? 'active' : ''}`} onClick={() => setAreaFilter('all')}>Todas</button>
        {areas.map(ar => (
          <button key={ar.id} className={`pill ${areaFilter === ar.id ? 'active' : ''}`} onClick={() => setAreaFilter(ar.id)}>
            <span className="dot" style={{ background: ar.color }}></span>{ar.name}
          </button>
        ))}
      </div>
      <div className="filter-row" style={{ marginBottom: 16 }}>
        <span className="subtle" style={{ marginRight: 4, fontWeight: 600 }}>Estado:</span>
        <button className={`pill ${statusFilter === 'all' ? 'active' : ''}`} onClick={() => setStatusFilter('all')}>Todos</button>
        <button className={`pill ${statusFilter === 'correcto' ? 'active' : ''}`} onClick={() => setStatusFilter('correcto')}>
          <span className="dot" style={{ background: 'var(--ok)' }}></span>Correctos
        </button>
        <button className={`pill ${statusFilter === 'ajustar' ? 'active' : ''}`} onClick={() => setStatusFilter('ajustar')}>
          <span className="dot" style={{ background: 'var(--warn)' }}></span>Por ajustar
        </button>
        <div className="spacer"></div>
        {isAdmin && editMode && <button className="btn ghost" onClick={resetCrossLinks} title="Restaurar vínculos por defecto">Restaurar vínculos</button>}
        {isAdmin && <button className="btn ghost" onClick={resetObjetivos} title="Restaurar objetivos e indicadores">Restaurar</button>}
      </div>

      <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
        {visibleAreas.map(ar => {
          const areaInis = new Set();
          ar._objs.forEach(o => window.initiativesForObjective(o.id, initiatives || []).forEach(i => areaInis.add(i.id)));
          return (
          <div key={ar.id} className="col-card" style={{ padding: 0, overflow: 'hidden' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 11, padding: '14px 16px', borderBottom: '1px solid var(--line-2)' }}>
              <div style={{ width: 36, height: 36, borderRadius: 9, background: ar.color, color: '#fff', display: 'grid', placeItems: 'center', flexShrink: 0 }}>
                <Icon name={ar.icon} size={18} />
              </div>
              <div style={{ flex: 1, minWidth: 0 }}>
                <div style={{ fontSize: 14.5, fontWeight: 600, display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
                  {ar.name}
                  {ar._propN > 0 && <span className="okr-area-pend">{ar._propN} de {ar._objs.length} metas por validar</span>}
                </div>
                <div className="subtle" style={{ marginTop: 2 }}>
                  {ar._objs.length} objetivo{ar._objs.length !== 1 ? 's' : ''} · {ar._objs.reduce((s, o) => s + o.indicadores.length, 0)} indicadores
                  {areaInis.size > 0 && ` · ${areaInis.size} iniciativa${areaInis.size !== 1 ? 's' : ''} vinculada${areaInis.size !== 1 ? 's' : ''}`}
                </div>
              </div>
              <div style={{ textAlign: 'right' }}>
                <div style={{ fontSize: 18, fontWeight: 600, fontVariantNumeric: 'tabular-nums' }}>{areaAvg(ar).toFixed(0)}%</div>
                <div className="subtle">avance</div>
              </div>
            </div>
            <div style={{ padding: '8px 12px 12px' }}>
              {ar._objs.map(o => {
                const key = ar.id + ':' + o.id;
                return (
                  <ObjetivoItem
                    key={o.id}
                    obj={o}
                    expanded={!!openSet[key]}
                    onToggle={() => toggle(key)}
                    onPatchInd={(indId, patch) => patchInd(ar.id, o.id, indId, patch)}
                    editMode={editMode}
                    onPatchObj={(patch) => patchObj(ar.id, o.id, patch)}
                    onRemoveObj={() => removeObj(ar.id, o.id)}
                    contrib={window.initiativesForObjective(o.id, initiatives || [])}
                    onOpenInitiative={onOpenInitiative}
                    allInitiatives={initiatives || []}
                    crossLinks={crossLinks}
                    onToggleLink={(iniId) => toggleLink(o.id, iniId)}
                  />
                );
              })}
              {editMode && (
                <button className="obj-add-btn" onClick={() => addObj(ar.id)}>
                  <Icon name="plus" size={14} /> Añadir objetivo a {ar.name}
                </button>
              )}
            </div>
          </div>
          );
        })}
      </div>
    </div>
  );
}

window.ObjetivosView = ObjetivosView;

/* === Objetivos Estratégicos (los 8 objetivos, con descripción de la presentación) === */
function ObjetivosEstrategicosView({ initiatives, crossLinks, onOpenInitiative, goSection }) {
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

  return (
    <div>
      <div className="detail-head" style={{ marginBottom: 18 }}>
        <h2 className="detail-title" style={{ marginBottom: 12 }}>Objetivos Estratégicos 2026</h2>
        <p className="obj-estr-intro">
          El presente apartado recoge los <strong>8 objetivos estratégicos</strong> que orientan el despliegue de la
          estrategia institucional de la Fundación Marina Orth y que transversalizan el cumplimiento de la misión
          organizacional, bajo la cual perseguimos la <strong>reducción de la inequidad educativa y social existente
          en Colombia</strong> mediante la innovación educativa permanente y la ejecución de programas educativos que
          desarrollen competencias del siglo XXI en niños y jóvenes.
        </p>
      </div>

      <div className="obj-estr-grid">
        {objs.map((o, idx) => {
          const inis = inisFor(o.id);
          const prog = progressFor(o.id);
          return (
            <div key={o.id} className="obj-estr-card">
              <div className="obj-estr-top">
                <div className="obj-estr-num">{String(idx + 1).padStart(2, '0')}</div>
                <div className="obj-estr-ic"><Icon name={o.icon || 'target'} size={18} /></div>
                <div className="obj-estr-short">{o.short}</div>
              </div>
              <div className="obj-estr-name">{o.name}</div>
              <p className="obj-estr-desc">{o.desc}</p>
              <div className="obj-estr-foot">
                <div className="obj-estr-prog">
                  <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 11, marginBottom: 4 }}>
                    <span className="subtle">{inis.length} iniciativa{inis.length !== 1 ? 's' : ''}</span>
                    <span style={{ fontWeight: 600, fontVariantNumeric: 'tabular-nums' }}>{prog.toFixed(0)}%</span>
                  </div>
                  <ProgressBar value={prog} color="purple" height={6} />
                </div>
                {inis.length > 0 && (
                  <div className="obj-estr-chips">
                    {inis.map(i => (
                      <button key={i.id} className="cross-chip sm" title={`Abrir: ${i.name}`} onClick={() => onOpenInitiative && onOpenInitiative(i.id)}>
                        <span className="cross-chip-code">{i.code}</span>{i.name}
                      </button>
                    ))}
                  </div>
                )}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
window.ObjetivosEstrategicosView = ObjetivosEstrategicosView;

