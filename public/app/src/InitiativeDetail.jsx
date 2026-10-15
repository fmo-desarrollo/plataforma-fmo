/* Initiative detail view — ficha + activities + Gantt */

const { useState: useStateDet, useMemo: useMemoDet, useRef: useRefDet } = React;

function InitiativeDetail({ initiative, onBack, updateInitiative, onOpenArea, objetivos, soloLectura }) {
  const [tab, setTab] = useStateDet('gantt');
  const [editingAct, setEditingAct] = useStateDet(null); // activity being edited in modal, or 'new'

  const ini = initiative;
  const progress = window.initiativeProgress(ini);
  const status = window.initiativeStatus(ini);
  const totalWeight = ini.activities.reduce((s, a) => s + (Number(a.weight) || 0), 0);
  const obj = window.objectiveById(ini.objective);

  function patchActivity(actId, patch) {
    const newActs = ini.activities.map(a => a.id === actId ? { ...a, ...patch } : a);
    updateInitiative({ ...ini, activities: newActs });
  }

  function removeActivity(actId) {
    if (!confirm('¿Eliminar esta actividad?')) return;
    updateInitiative({ ...ini, activities: ini.activities.filter(a => a.id !== actId) });
  }

  function addActivity(act) {
    const id = 'a' + Date.now();
    updateInitiative({ ...ini, activities: [...ini.activities, { ...act, id, progress: 0 }] });
  }

  // KPIs (normalized to objects)
  const kpis = useMemoDet(() => window.normalizeKpis(ini.kpis), [ini.kpis]);
  function patchKpi(kid, patch) {
    const next = kpis.map(k => k.id === kid ? { ...k, ...patch } : k);
    updateInitiative({ ...ini, kpis: next });
  }
  function removeKpi(kid) {
    if (!confirm('¿Eliminar este indicador?')) return;
    updateInitiative({ ...ini, kpis: kpis.filter(k => k.id !== kid) });
  }
  function addKpi() {
    const id = 'k' + Date.now();
    updateInitiative({ ...ini, kpis: [...kpis, { id, name: '', meta: '', progress: 0, evidencia: '' }] });
  }
  const kpiProgress = window.kpiAvg(kpis);

  return (
    <div className="content">
      {/* Header */}
      <div className="detail-head">
        <button className="detail-back" onClick={onBack}>
          ← Volver al tablero
        </button>
        <div style={{ display: 'flex', gap: 6, marginBottom: 8, alignItems: 'center' }}>
          <span className="weight-pill">{ini.code}</span>
          <HorizonBadge horizon={ini.horizon} />
          <StatusBadge status={status} />
          <span className="weight-pill" style={{ background: 'var(--purple-soft)', color: 'var(--purple-deep)' }}>
            {window.INIT_TYPES[ini.type]}
          </span>
        </div>
        <h2 className="detail-title">{ini.name}</h2>

        <div className="detail-grid">
          <div>
            <div className="label">Objetivo estratégico</div>
            <div className="value">{obj?.name}</div>
          </div>
          <div>
            <div className="label">Líder</div>
            <div className="value" style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
              <Avatar name={ini.leader} size={22} />
              {ini.leader}
            </div>
          </div>
          <div>
            <div className="label">Equipo de apoyo</div>
            <div className="value"><TeamStack leader={ini.leader} team={ini.team} max={6} /></div>
          </div>
          <div>
            <div className="label">Avance ponderado</div>
            <div style={{ display: 'flex', alignItems: 'baseline', gap: 8 }}>
              <span style={{ fontSize: 26, fontWeight: 600, letterSpacing: '-0.01em', color: 'var(--ink)' }}>{progress.toFixed(0)}%</span>
              <span className="subtle">de {ini.activities.length} actividades</span>
            </div>
            <ProgressBar value={progress} color={status} height={5} />
          </div>
        </div>

        {(() => {
          const areas = objetivos || window.OBJETIVOS_AREAS;
          const pairs = window.objectivesForInitiative(ini.id, areas);
          if (!pairs.length) return null;
          // group by area
          const byArea = [];
          pairs.forEach(({ area, obj }) => {
            let g = byArea.find(x => x.area.id === area.id);
            if (!g) { g = { area, objs: [] }; byArea.push(g); }
            g.objs.push(obj);
          });
          return (
            <div className="cross-note head">
              <Icon name="link" size={13} />
              <span>Contribuye directamente a estos OKRs:</span>
              <div className="cross-obj-groups">
                {byArea.map(g => (
                  <div key={g.area.id} className="cross-obj-group">
                    <button className="cross-area-tag" title={`Ver objetivos de ${g.area.name}`}
                      style={{ background: g.area.color }}
                      onClick={() => onOpenArea && onOpenArea(g.area.id)}>
                      {g.area.name}
                    </button>
                    {g.objs.map(o => (
                      <button key={o.id} className="cross-chip sm" title={`Ver en ${g.area.name}`}
                        onClick={() => onOpenArea && onOpenArea(g.area.id)}>
                        <span className={`cross-estado-dot ${o.estado}`}></span>{o.name}
                      </button>
                    ))}
                  </div>
                ))}
              </div>
            </div>
          );
        })()}
      </div>

      {soloLectura && <div className="ro-nota">Vista de consulta: solo Administración edita las iniciativas.</div>}

      {/* Tabs */}
      <div className="tabs">
        <button className={`tab ${tab === 'gantt' ? 'active' : ''}`} onClick={() => setTab('gantt')}>
          Roadmap & Gantt
        </button>
        <button className={`tab ${tab === 'activities' ? 'active' : ''}`} onClick={() => setTab('activities')}>
          Actividades · {ini.activities.length}
        </button>
        <button className={`tab ${tab === 'kpis' ? 'active' : ''}`} onClick={() => setTab('kpis')}>
          Indicadores · {kpis.length}
        </button>
        <button className={`tab ${tab === 'ficha' ? 'active' : ''}`} onClick={() => setTab('ficha')}>
          Ficha de la iniciativa
        </button>
      </div>

      {tab === 'gantt' && (
        <GanttView
          initiative={ini}
          onActivityClick={(a) => { if (!soloLectura) setEditingAct(a); }}
        />
      )}

      <fieldset className="ro-fieldset" disabled={!!soloLectura}>
      {tab === 'activities' && (
        <ActivitiesTable
          initiative={ini}
          totalWeight={totalWeight}
          onPatch={patchActivity}
          onRemove={removeActivity}
          onAdd={() => setEditingAct('new')}
        />
      )}

      {tab === 'kpis' && (
        <KpiTable
          kpis={kpis}
          kpiProgress={kpiProgress}
          onPatch={patchKpi}
          onRemove={removeKpi}
          onAdd={addKpi}
        />
      )}

      {tab === 'ficha' && (
        <FichaView initiative={ini} />
      )}
      </fieldset>

      {editingAct && !soloLectura && (
        <ActivityModal
          activity={editingAct === 'new' ? null : editingAct}
          totalWeight={totalWeight}
          onClose={() => setEditingAct(null)}
          onSave={(data) => {
            if (editingAct === 'new') addActivity(data);
            else patchActivity(editingAct.id, data);
            setEditingAct(null);
          }}
        />
      )}
    </div>
  );
}

/* === Activities table (editable) === */
function ActivitiesTable({ initiative, totalWeight, onPatch, onRemove, onAdd }) {
  const weightOff = totalWeight - 100;
  const completed = initiative.activities.filter(a => a.progress >= 100).length;

  return (
    <div className="section">
      <div className="section-head">
        <span className="section-title">Actividades clave</span>
        <span className="section-sub">{completed} completadas · {initiative.activities.length} totales</span>
        <span className="weight-pill" style={{
          marginLeft: 12,
          background: Math.abs(weightOff) < 0.5 ? 'var(--green-soft)' : (weightOff < 0 ? '#FDEDD3' : '#FCE3E3'),
          color: Math.abs(weightOff) < 0.5 ? 'var(--green-deep)' : (weightOff < 0 ? '#A66100' : 'var(--risk)'),
        }}>
          Peso total: {totalWeight}% {weightOff === 0 ? '✓' : (weightOff > 0 ? `(+${weightOff})` : `(${weightOff})`)}
        </span>
        <div className="spacer"></div>
        <button className="btn accent" onClick={onAdd}>
          <Icon name="plus" size={12} />
          Añadir actividad
        </button>
      </div>

      <div className="card-list">
        {initiative.activities.map((a, idx) => {
          const s = window.activityStatus(a);
          return (
            <div key={a.id} className="entry-card">
              <div className="entry-card-top">
                <span className="entry-num">{idx + 1}</span>
                <textarea
                  className="entry-name-field"
                  rows={1}
                  value={a.name}
                  placeholder="Nombre de la actividad"
                  onChange={e => onPatch(a.id, { name: e.target.value })}
                />
                <StatusBadge status={s} />
                {window.fmoPuedeEliminar && window.fmoPuedeEliminar() && <button className="icon-btn danger" onClick={() => onRemove(a.id)} title="Eliminar">
                  <Icon name="trash" size={13} />
                </button>}
              </div>
              <div className="entry-grid act-grid">
                <div className="ind-field" style={{ maxWidth: 100 }}>
                  <label>Peso ponderado</label>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 4 }}>
                    <input
                      className="entry-weight-input"
                      type="number" min="0" max="100"
                      value={a.weight}
                      onChange={e => onPatch(a.id, { weight: Math.max(0, Number(e.target.value) || 0) })}
                    />
                    <span style={{ color: 'var(--ink-4)', fontSize: 12 }}>%</span>
                  </div>
                </div>
                <div className="ind-field">
                  <label>Inicio planeado</label>
                  <input type="date" className="entry-date-input" value={a.plannedStart || ''}
                    onChange={e => onPatch(a.id, { plannedStart: e.target.value })} />
                </div>
                <div className="ind-field">
                  <label>Fin planeado</label>
                  <input type="date" className="entry-date-input" value={a.plannedEnd || ''}
                    onChange={e => onPatch(a.id, { plannedEnd: e.target.value })} />
                </div>
                <div className="ind-field">
                  <label>Avance</label>
                  <div className="act-progress-cell" style={{ marginTop: 2 }}>
                    <input type="range" min="0" max="100" step="1" value={a.progress || 0}
                      onChange={e => onPatch(a.id, { progress: Number(e.target.value) })}
                      style={{ flex: 1, accentColor: 'var(--purple)' }} />
                    <span style={{ fontSize: 12, color: 'var(--ink-2)', fontVariantNumeric: 'tabular-nums', width: 36, textAlign: 'right', fontWeight: 600 }}>{a.progress}%</span>
                  </div>
                  <div style={{ marginTop: 6 }}><ProgressBar value={a.progress || 0} color={s === 'completed' ? undefined : 'purple'} height={5} /></div>
                </div>
              </div>
            </div>
          );
        })}
        {initiative.activities.length === 0 && (
          <div className="empty">Aún no hay actividades. Añade la primera.</div>
        )}
      </div>

      <div style={{ padding: '12px 18px', background: 'var(--surface-2)', borderTop: '1px solid var(--line)', fontSize: 11.5, color: 'var(--ink-3)' }}>
        <strong style={{ color: 'var(--ink-2)' }}>Cálculo del avance:</strong> cada actividad se multiplica por su peso ponderado, dividido entre la suma de pesos. Si el peso total ≠ 100%, ajusta los valores para que la suma sea exacta.
      </div>
    </div>
  );
}

/* === Gantt View === */
function GanttView({ initiative, onActivityClick }) {
  const [labelMode, setLabelMode] = useStateDet('full'); // 'full' | 'compact'
  // Compute date range
  const { startDate, endDate, weeks, weekW, months } = useMemoDet(() => {
    const allDates = [];
    initiative.activities.forEach(a => {
      if (a.plannedStart) allDates.push(window.parseDate(a.plannedStart));
      if (a.plannedEnd)   allDates.push(window.parseDate(a.plannedEnd));
      if (a.actualStart)  allDates.push(window.parseDate(a.actualStart));
      if (a.actualEnd)    allDates.push(window.parseDate(a.actualEnd));
    });
    let minD = allDates.reduce((m, d) => (!m || d < m) ? d : m, null);
    let maxD = allDates.reduce((m, d) => (!m || d > m) ? d : m, null);
    if (!minD) minD = new Date('2026-01-01T12:00:00');
    if (!maxD) maxD = new Date('2026-12-31T12:00:00');
    minD = new Date(minD.getFullYear(), minD.getMonth(), 1);
    maxD = new Date(maxD.getFullYear(), maxD.getMonth() + 1, 0);

    const totalDays = Math.max(1, window.daysBetween(minD, maxD));
    const months = window.monthSpan(minD, maxD);
    return { startDate: minD, endDate: maxD, weeks: Math.ceil(totalDays / 7), weekW: 28, months };
  }, [initiative]);

  const trackW = weeks * 28 + 40;
  const trackStyle = { '--week-w': '28px' };

  function pos(dateStr) {
    if (!dateStr) return null;
    const d = window.parseDate(dateStr);
    const days = window.daysBetween(startDate, d);
    return (days / 7) * 28;
  }

  const todayPos = pos(window.TODAY.toISOString().slice(0, 10));

  const labelW = labelMode === 'compact' ? 60 : 300;
  const totalW = labelW + trackW;
  const monthCols = months.map(m => `${Math.max(1, window.daysInMonth(m) / 7) * 28}px`).join(' ');

  return (
    <div className="section">
      <div className="section-head">
        <span className="section-title">Roadmap de implementación</span>
        <span className="section-sub">Plan vs. ejecución real</span>
        <div className="spacer"></div>
        <button className="btn sm" onClick={() => setLabelMode(m => m === 'full' ? 'compact' : 'full')} style={{ marginRight: 12 }}>
          <Icon name={labelMode === 'full' ? 'chevronLeft' : 'list'} size={12} />
          {labelMode === 'full' ? 'Colapsar nombres' : 'Mostrar nombres'}
        </button>
        <div className="gantt-legend" style={{ margin: 0 }}>
          <span><span className="legend-swatch" style={{ background: 'repeating-linear-gradient(-45deg, var(--line) 0 5px, var(--surface-2) 5px 10px)', border: '1px solid var(--line)' }}></span>Plan</span>
          <span><span className="legend-swatch" style={{ background: 'var(--purple)' }}></span>En ejecución</span>
          <span><span className="legend-swatch" style={{ background: 'var(--green-deep)' }}></span>Completada</span>
          <span><span className="legend-swatch" style={{ background: 'var(--risk)' }}></span>Atrasada</span>
        </div>
      </div>
      <div className="gantt-wrap" style={{ padding: '0 0 14px' }}>
        <div className="gantt" style={{ minWidth: totalW }}>
          {/* Header */}
          <div className="gantt-header" style={{ gridTemplateColumns: `${labelW}px ${trackW}px` }}>
            <div className="gantt-corner" style={{ width: labelW }}>
              {labelMode === 'full' ? 'Actividad' : '#'}
            </div>
            <div style={{ display: 'grid', gridTemplateColumns: monthCols, position: 'relative' }}>
              {months.map((m, i) => (
                <div key={i} className="gantt-month">
                  {['Ene','Feb','Mar','Abr','May','Jun','Jul','Ago','Sep','Oct','Nov','Dic'][m.getMonth()]} {String(m.getFullYear()).slice(2)}
                </div>
              ))}
            </div>
          </div>

          {/* Rows */}
          {initiative.activities.map((a, idx) => {
            const s = window.activityStatus(a);
            const pStart = pos(a.plannedStart);
            const pEnd = pos(a.plannedEnd);
            const aStart = a.actualStart ? pos(a.actualStart) : null;
            // For in-progress actual bar: actualStart -> today (or actualEnd if set)
            let aEnd;
            if (a.progress >= 100 && a.actualEnd) {
              aEnd = pos(a.actualEnd);
            } else if (a.actualStart) {
              // pretend progress maps to a position along the planned window
              const plannedDays = window.daysBetween(a.plannedStart, a.plannedEnd) || 1;
              const elapsed = window.daysBetween(a.plannedStart, window.TODAY);
              const cutoff = Math.min(elapsed, plannedDays * 1.3);
              aEnd = pStart + (cutoff / 7) * 28;
            } else {
              aEnd = null;
            }

            return (
              <div
                key={a.id}
                className="gantt-row"
                style={{ gridTemplateColumns: `${labelW}px ${trackW}px` }}
                onClick={() => onActivityClick(a)}
              >
                <div className={`gantt-label ${labelMode}`} style={{ width: labelW }} title={a.name}>
                  <span className="gantt-num">{idx + 1}</span>
                  {labelMode === 'full' && <span className="gantt-actname">{a.name}</span>}
                  {labelMode === 'full' && <span className="weight-pill gantt-wpill">{a.weight}%</span>}
                </div>
                <div className="gantt-track" style={trackStyle}>
                  {/* Today line */}
                  {todayPos != null && (
                    <div className="gantt-today" style={{ left: `${todayPos}px` }}></div>
                  )}
                  {/* Planned bar */}
                  {pStart != null && pEnd != null && (
                    <div
                      className="gantt-bar planned"
                      style={{ left: `${pStart}px`, width: `${Math.max(8, pEnd - pStart)}px` }}
                      title={`Plan: ${window.fmtDate(a.plannedStart, { short: true })} – ${window.fmtDate(a.plannedEnd, { short: true })}`}
                    ></div>
                  )}
                  {/* Actual bar */}
                  {aStart != null && aEnd != null && (
                    <div
                      className={`gantt-bar actual ${s === 'completed' ? 'completed' : s === 'risk' ? 'risk' : s === 'warn' ? 'warn' : ''}`}
                      style={{ left: `${aStart}px`, width: `${Math.max(8, aEnd - aStart)}px` }}
                      title={`Ejecución: ${a.progress}%`}
                    >
                    </div>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </div>
      {labelMode === 'compact' && (
        <div className="gantt-index">
          {initiative.activities.map((a, idx) => (
            <div key={a.id} className="gantt-index-item" onClick={() => onActivityClick(a)}>
              <span className="gantt-num">{idx + 1}</span>
              <span className="gantt-index-name">{a.name}</span>
              <span className="weight-pill">{a.weight}%</span>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

/* === KPI / Indicadores table (editable) === */
function KpiTable({ kpis, kpiProgress, onPatch, onRemove, onAdd }) {
  const withMeta = kpis.filter(k => k.meta && k.meta.trim()).length;
  const withEvid = kpis.filter(k => k.evidencia && k.evidencia.trim()).length;

  function normalizeUrl(u) {
    const s = (u || '').trim();
    if (!s) return '';
    if (/^https?:\/\//i.test(s)) return s;
    return 'https://' + s;
  }

  return (
    <div className="section">
      <div className="section-head">
        <span className="section-title">Indicadores (KPIs)</span>
        <span className="section-sub">{kpis.length} indicadores · {withMeta} con meta · {withEvid} con evidencia</span>
        <span className="weight-pill" style={{ marginLeft: 12, background: 'var(--purple-soft)', color: 'var(--purple-deep)' }}>
          Avance promedio: {kpiProgress.toFixed(0)}%
        </span>
        <div className="spacer"></div>
        <button className="btn accent" onClick={onAdd}>
          <Icon name="plus" size={12} />
          Añadir indicador
        </button>
      </div>

      <div className="card-list">
        {kpis.map((k, idx) => {
          const url = normalizeUrl(k.evidencia);
          return (
            <div key={k.id} className="entry-card">
              <div className="entry-card-top">
                <span className="entry-num">{idx + 1}</span>
                <textarea
                  className="entry-name-field"
                  rows={1}
                  value={k.name}
                  placeholder="Nombre del indicador"
                  onChange={e => onPatch(k.id, { name: e.target.value })}
                />
                {window.fmoPuedeEliminar && window.fmoPuedeEliminar() && <button className="icon-btn danger" onClick={() => onRemove(k.id)} title="Eliminar">
                  <Icon name="trash" size={13} />
                </button>}
              </div>
              <div className="entry-grid kpi-grid">
                <div className="ind-field">
                  <label>Meta propuesta</label>
                  <textarea
                    className="ind-meta-field"
                    rows={1}
                    value={k.meta}
                    placeholder="Ej. 42 proyectos / 80% / 1 documento"
                    onChange={e => onPatch(k.id, { meta: e.target.value })}
                  />
                </div>
                <div className="ind-field">
                  <label>Avance de la meta</label>
                  <div className="act-progress-cell" style={{ marginTop: 2 }}>
                    <input type="range" min="0" max="100" step="1" value={k.progress || 0}
                      onChange={e => onPatch(k.id, { progress: Number(e.target.value) })}
                      style={{ flex: 1, accentColor: 'var(--purple)' }} />
                    <span style={{ fontSize: 12, color: 'var(--ink-2)', fontVariantNumeric: 'tabular-nums', width: 36, textAlign: 'right', fontWeight: 600 }}>{k.progress || 0}%</span>
                  </div>
                  <div style={{ marginTop: 6 }}><ProgressBar value={k.progress || 0} color={k.progress >= 100 ? undefined : 'purple'} height={5} /></div>
                </div>
                <div className="ind-field">
                  <label>Evidencia</label>
                  <div className="kpi-evidence" style={{ marginTop: 2 }}>
                    <Icon name="link" size={13} />
                    <input className="act-name-input" value={k.evidencia} placeholder="Pegar enlace…"
                      onChange={e => onPatch(k.id, { evidencia: e.target.value })} />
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
        })}
        {kpis.length === 0 && (
          <div className="empty">Aún no hay indicadores. Añade el primero.</div>
        )}
      </div>

      <div style={{ padding: '12px 18px', background: 'var(--surface-2)', borderTop: '1px solid var(--line)', fontSize: 11.5, color: 'var(--ink-3)' }}>
        <strong style={{ color: 'var(--ink-2)' }}>Indicadores de la iniciativa:</strong> cada indicador tiene una meta propuesta, un % de avance de esa meta y un enlace de evidencia que respalda el avance reportado por el responsable.
      </div>
    </div>
  );
}

/* === Ficha View === */
function FichaView({ initiative }) {
  return (
    <div className="detail-2col">
      <div>
        <div className="section">
          <div className="section-head"><span className="section-title">Descripción y justificación</span></div>
          <div className="section-body">
            <div className="text-block">{initiative.description}</div>
          </div>
        </div>

        <div className="section">
          <div className="section-head"><span className="section-title">Capacidades</span></div>
          <div className="section-body">
            <div className="text-block">{initiative.capabilities}</div>
          </div>
        </div>

        <div className="section">
          <div className="section-head"><span className="section-title">Impacto esperado</span></div>
          <div className="section-body">
            <div className="text-block">{initiative.impact}</div>
          </div>
        </div>
      </div>

      <div>
        <div className="section">
          <div className="section-head"><span className="section-title">Equipo</span></div>
          <div className="section-body" style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
              <Avatar name={initiative.leader} size={32} />
              <div>
                <div style={{ fontSize: 12.5, fontWeight: 600 }}>{initiative.leader}</div>
                <div className="subtle">Líder de la iniciativa</div>
              </div>
            </div>
            {initiative.team.map((p, i) => (
              <div key={i} style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                <Avatar name={p} size={28} />
                <div>
                  <div style={{ fontSize: 12.5, color: 'var(--ink-2)' }}>{p}</div>
                  <div className="subtle">Apoyo</div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

/* === Activity Modal (add / edit) === */
function ActivityModal({ activity, totalWeight, onClose, onSave }) {
  const isNew = !activity;
  const [form, setForm] = useStateDet(activity || {
    name: '',
    weight: 10,
    plannedStart: '2026-05-15',
    plannedEnd: '2026-07-30',
    actualStart: null,
    actualEnd: null,
    progress: 0,
  });

  function patch(k, v) { setForm(f => ({ ...f, [k]: v })); }

  function save() {
    if (!form.name.trim()) { alert('La actividad necesita un nombre.'); return; }
    onSave(form);
  }

  return (
    <div className="modal-back" onClick={onClose}>
      <div className="modal" onClick={e => e.stopPropagation()}>
        <h3>{isNew ? 'Añadir actividad' : 'Editar actividad'}</h3>
        <div className="form-row">
          <label>Nombre</label>
          <input value={form.name} onChange={e => patch('name', e.target.value)} placeholder="Ej. Pulir entrenamiento de voluntarios" autoFocus />
        </div>
        <div className="form-row">
          <label>Peso ponderado (%)</label>
          <input type="number" min="0" max="100" value={form.weight} onChange={e => patch('weight', Number(e.target.value) || 0)} />
          <span className="subtle" style={{ marginTop: 4 }}>
            Peso actual del conjunto: {totalWeight}% {isNew ? `(quedará ${totalWeight + Number(form.weight || 0)}%)` : ''}
          </span>
        </div>
        <div className="form-grid">
          <div className="form-row">
            <label>Inicio planeado</label>
            <input type="date" value={form.plannedStart || ''} onChange={e => patch('plannedStart', e.target.value)} />
          </div>
          <div className="form-row">
            <label>Fin planeado</label>
            <input type="date" value={form.plannedEnd || ''} onChange={e => patch('plannedEnd', e.target.value)} />
          </div>
        </div>
        <div className="form-row">
          <label>Avance: {form.progress}%</label>
          <input type="range" min="0" max="100" step="1" value={form.progress} onChange={e => patch('progress', Number(e.target.value))} style={{ accentColor: 'var(--purple)' }} />
        </div>
        <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 8, marginTop: 16 }}>
          <button className="btn" onClick={onClose}>Cancelar</button>
          <button className="btn primary" onClick={save}>Guardar</button>
        </div>
      </div>
    </div>
  );
}

Object.assign(window, { InitiativeDetail });
