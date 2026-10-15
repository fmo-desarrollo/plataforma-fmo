/* Dashboard — general view */

const { useState: useStateDash, useMemo: useMemoDash } = React;

function Dashboard({ initiatives, onSelect, horizonFilter, setHorizonFilter, setView }) {
  const overall = useMemoDash(() => {
    const total = initiatives.length;
    if (total === 0) return { progress: 0, completed: 0, risk: 0, warn: 0, progress_n: 0, activities: 0 };
    let progress = 0, completed = 0, risk = 0, warn = 0, progressN = 0, activities = 0;
    initiatives.forEach(i => {
      const p = window.initiativeProgress(i);
      progress += p;
      const s = window.initiativeStatus(i);
      if (s === 'completed') completed++;
      if (s === 'risk') risk++;
      if (s === 'warn') warn++;
      if (s === 'progress') progressN++;
      activities += i.activities.length;
    });
    return {
      progress: progress / total,
      completed, risk, warn,
      progressN,
      activities,
    };
  }, [initiatives]);

  /* Horizon stats */
  const byHorizon = useMemoDash(() => {
    const map = { julio: [], octubre: [], diciembre: [] };
    initiatives.forEach(i => map[i.horizon].push(i));
    const stat = h => {
      const arr = map[h];
      if (arr.length === 0) return { count: 0, progress: 0, completed: 0 };
      const sum = arr.reduce((s, i) => s + window.initiativeProgress(i), 0);
      const completed = arr.filter(i => window.initiativeStatus(i) === 'completed').length;
      return { count: arr.length, progress: sum / arr.length, completed };
    };
    return { julio: stat('julio'), octubre: stat('octubre'), diciembre: stat('diciembre') };
  }, [initiatives]);

  /* Objective stats */
  const byObjective = useMemoDash(() => {
    return window.STRATEGIC_OBJECTIVES.map(o => {
      const arr = initiatives.filter(i => i.objective === o.id);
      if (arr.length === 0) return { ...o, count: 0, progress: 0 };
      const p = arr.reduce((s, i) => s + window.initiativeProgress(i), 0) / arr.length;
      return { ...o, count: arr.length, progress: p };
    }).filter(o => o.count > 0).sort((a, b) => b.progress - a.progress);
  }, [initiatives]);

  /* Status distribution */
  const statusDist = useMemoDash(() => {
    const dist = { completed: 0, progress: 0, warn: 0, risk: 0, idle: 0 };
    initiatives.forEach(i => { dist[window.initiativeStatus(i)] = (dist[window.initiativeStatus(i)] || 0) + 1; });
    return dist;
  }, [initiatives]);

  /* At-risk initiatives */
  const attentionList = useMemoDash(() => {
    return initiatives
      .filter(i => ['risk', 'warn'].includes(window.initiativeStatus(i)))
      .sort((a, b) => window.initiativeProgress(a) - window.initiativeProgress(b))
      .slice(0, 5);
  }, [initiatives]);

  /* Recent completed activities */
  const upcoming = useMemoDash(() => {
    const out = [];
    initiatives.forEach(i => {
      i.activities.forEach(a => {
        const status = window.activityStatus(a);
        if (status === 'risk' || status === 'warn') {
          out.push({ ini: i, act: a, status });
        }
      });
    });
    return out.sort((a, b) => new Date(a.act.plannedEnd) - new Date(b.act.plannedEnd)).slice(0, 6);
  }, [initiatives]);

  return (
    <div className="content">
      {/* KPIs */}
      <div className="kpi-row">
        <div className="kpi">
          <div className="kpi-accent"></div>
          <div className="kpi-label">Avance estratégico</div>
          <div className="kpi-value">
            {overall.progress.toFixed(0)}<span className="unit">%</span>
          </div>
          <div style={{ marginTop: 4 }}>
            <ProgressBar value={overall.progress} height={6} />
          </div>
          <div className="kpi-foot">Promedio ponderado de todas las iniciativas</div>
        </div>

        <div className="kpi purple">
          <div className="kpi-accent"></div>
          <div className="kpi-label">Iniciativas activas</div>
          <div className="kpi-value">{initiatives.length}</div>
          <div className="kpi-foot">
            {overall.completed} completadas · {overall.progressN} en curso
          </div>
        </div>

        <div className="kpi warn">
          <div className="kpi-accent"></div>
          <div className="kpi-label">Requieren atención</div>
          <div className="kpi-value">{overall.warn + overall.risk}</div>
          <div className="kpi-foot">
            {overall.risk} atrasadas · {overall.warn} en alerta
          </div>
        </div>

        <div className="kpi">
          <div className="kpi-accent" style={{ background: '#5B5F6A' }}></div>
          <div className="kpi-label">Actividades totales</div>
          <div className="kpi-value">{overall.activities}</div>
          <div className="kpi-foot">Distribuidas en 3 olas de implementación</div>
        </div>
      </div>

      {/* Horizon row */}
      <div className="dash-row">
        <div className="horizon-card">
          <div className="row-flex">
            <span className="section-title">Avance por ola de implementación</span>
            <span className="subtle">3 horizontes · Jul · Oct · Dic</span>
          </div>
          <div className="horizon-stack">
            {['julio', 'octubre', 'diciembre'].map(h => {
              const s = byHorizon[h];
              const lbl = window.HORIZONS[h];
              return (
                <button
                  key={h}
                  className={`horizon-tile ${h}`}
                  onClick={() => { setHorizonFilter(h); setView('list'); }}
                  style={{ border: 'none', textAlign: 'left', cursor: 'pointer', fontFamily: 'inherit' }}
                >
                  <div className="htitle">{lbl.label}</div>
                  <div className="hcount">{s.count}</div>
                  <div style={{ marginTop: 2 }}>
                    <ProgressBar value={s.progress} color={h === 'octubre' ? 'purple' : (h === 'diciembre' ? 'warn' : undefined)} height={6} />
                  </div>
                  <div className="hsub">
                    {s.progress.toFixed(0)}% avance · {s.completed} completadas
                  </div>
                </button>
              );
            })}
          </div>
          <div className="subtle" style={{ marginTop: 4 }}>
            Click en una ola para ver el detalle
          </div>
        </div>

        <div className="col-card">
          <h4>Estado de las iniciativas</h4>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
            {[
              { k: 'completed', label: 'Completadas', color: '#2BA66B' },
              { k: 'progress',  label: 'En curso',    color: '#7b2cbf' },
              { k: 'warn',      label: 'En alerta',   color: '#F0A030' },
              { k: 'risk',      label: 'Atrasadas',   color: '#E04A4A' },
              { k: 'idle',      label: 'Sin iniciar', color: '#8A8E99' },
            ].map(s => {
              const count = statusDist[s.k] || 0;
              const pct = initiatives.length ? (count / initiatives.length) * 100 : 0;
              return (
                <div key={s.k}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', fontSize: 12, marginBottom: 4 }}>
                    <span style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}>
                      <span style={{ width: 8, height: 8, borderRadius: 4, background: s.color }}></span>
                      {s.label}
                    </span>
                    <span style={{ color: 'var(--ink-3)', fontWeight: 600 }}>{count}</span>
                  </div>
                  <div className="progress-bar" style={{ height: 5 }}>
                    <div style={{ height: '100%', width: `${pct}%`, background: s.color, borderRadius: 3 }}></div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>

      {/* Objective + attention row */}
      <div className="dash-row" style={{ gridTemplateColumns: '1fr 1fr' }}>
        <div className="col-card">
          <h4>Avance por objetivo estratégico</h4>
          <div className="obj-list">
            {byObjective.map(o => (
              <div key={o.id}>
                <div className="obj-item">
                  <div className="obj-name">
                    {o.short}
                    <span className="subtle" style={{ marginLeft: 6 }}>· {o.count} iniciativas</span>
                  </div>
                  <div className="obj-pct">{o.progress.toFixed(0)}%</div>
                  <div className="obj-row-bar">
                    <div style={{ height: '100%', width: `${o.progress}%`, background: 'linear-gradient(90deg, var(--green), var(--purple))', borderRadius: 3 }}></div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="col-card">
          <h4>Iniciativas que requieren atención</h4>
          {attentionList.length === 0 ? (
            <div className="empty">Todas las iniciativas avanzan según lo planeado.</div>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
              {attentionList.map(i => {
                const p = window.initiativeProgress(i);
                const s = window.initiativeStatus(i);
                return (
                  <div key={i.id} onClick={() => onSelect(i.id)} style={{
                    cursor: 'pointer', padding: '10px 12px', borderRadius: 8,
                    border: '1px solid var(--line)', display: 'flex', flexDirection: 'column', gap: 6,
                  }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                      <div style={{ flex: 1, fontSize: 12.5, fontWeight: 600, color: 'var(--ink)' }}>{i.name}</div>
                      <StatusBadge status={s} />
                    </div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                      <div style={{ flex: 1 }}><ProgressBar value={p} color={s} height={5} /></div>
                      <div style={{ fontSize: 11, color: 'var(--ink-3)', fontWeight: 600, fontVariantNumeric: 'tabular-nums' }}>{p.toFixed(0)}%</div>
                      <HorizonBadge horizon={i.horizon} />
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>

      {/* Activities needing attention */}
      <div className="col-card" style={{ marginBottom: 20 }}>
        <h4>Actividades a vigilar esta semana</h4>
        {upcoming.length === 0 ? (
          <div className="empty">No hay actividades en alerta o atraso.</div>
        ) : (
          <table className="act-table">
            <thead>
              <tr>
                <th style={{ width: '40%' }}>Actividad</th>
                <th>Iniciativa</th>
                <th style={{ width: 110 }}>Fecha plan</th>
                <th style={{ width: 140 }}>Avance</th>
                <th style={{ width: 90 }}>Estado</th>
              </tr>
            </thead>
            <tbody>
              {upcoming.map(({ ini, act, status }) => (
                <tr key={ini.id + act.id} onClick={() => onSelect(ini.id)} style={{ cursor: 'pointer' }}>
                  <td className="act-name">{act.name}</td>
                  <td style={{ color: 'var(--ink-3)' }}>{ini.name}</td>
                  <td style={{ color: 'var(--ink-3)' }}>{window.fmtDate(act.plannedEnd, { short: true })}</td>
                  <td>
                    <div className="act-progress-cell">
                      <ProgressBar value={act.progress} color={status} height={5} />
                      <span style={{ fontSize: 11, color: 'var(--ink-3)', fontVariantNumeric: 'tabular-nums', width: 30, textAlign: 'right', fontWeight: 600 }}>{act.progress}%</span>
                    </div>
                  </td>
                  <td><StatusBadge status={status} /></td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
}

/* === Initiative list (grid of cards) === */
function InitiativeList({ initiatives, onSelect, horizonFilter, setHorizonFilter, objectiveFilter, setObjectiveFilter, query }) {
  const filtered = useMemoDash(() => {
    let arr = initiatives;
    if (horizonFilter !== 'all') arr = arr.filter(i => i.horizon === horizonFilter);
    if (objectiveFilter !== 'all') arr = arr.filter(i => i.objective === objectiveFilter);
    if (query) {
      const q = query.toLowerCase();
      arr = arr.filter(i =>
        i.name.toLowerCase().includes(q) ||
        i.leader.toLowerCase().includes(q) ||
        (i.team || []).some(t => t.toLowerCase().includes(q))
      );
    }
    return arr;
  }, [initiatives, horizonFilter, objectiveFilter, query]);

  return (
    <div className="content">
      <div className="filter-row">
        <span className="subtle" style={{ marginRight: 6 }}>Ola:</span>
        <button className={`pill ${horizonFilter === 'all' ? 'active' : ''}`} onClick={() => setHorizonFilter('all')}>Todas</button>
        <button className={`pill julio ${horizonFilter === 'julio' ? 'green active' : ''}`} onClick={() => setHorizonFilter('julio')}>
          <span className="dot"></span>Julio
        </button>
        <button className={`pill octubre ${horizonFilter === 'octubre' ? 'purple active' : ''}`} onClick={() => setHorizonFilter('octubre')}>
          <span className="dot"></span>Octubre
        </button>
        <button className={`pill diciembre ${horizonFilter === 'diciembre' ? 'active' : ''}`} onClick={() => setHorizonFilter('diciembre')}>
          <span className="dot"></span>Diciembre
        </button>

        <span style={{ width: 18 }}></span>
        <span className="subtle" style={{ marginRight: 6 }}>Objetivo:</span>
        <select
          value={objectiveFilter}
          onChange={e => setObjectiveFilter(e.target.value)}
          style={{
            background: 'white', border: '1px solid var(--line)', borderRadius: 999,
            padding: '5px 28px 5px 12px', fontSize: 12, color: 'var(--ink-2)',
            fontFamily: 'inherit', fontWeight: 500, outline: 'none', cursor: 'pointer',
            appearance: 'none', backgroundImage: 'url("data:image/svg+xml;charset=utf-8,%3Csvg xmlns=\'http://www.w3.org/2000/svg\' width=\'10\' height=\'10\' viewBox=\'0 0 24 24\' fill=\'none\' stroke=\'%235B5F6A\' stroke-width=\'2\'%3E%3Cpolyline points=\'6 9 12 15 18 9\'/%3E%3C/svg%3E")',
            backgroundRepeat: 'no-repeat', backgroundPosition: 'right 10px center',
          }}
        >
          <option value="all">Todos los objetivos</option>
          {window.STRATEGIC_OBJECTIVES.map(o => (
            <option key={o.id} value={o.id}>{o.short}</option>
          ))}
        </select>
        <div className="spacer"></div>
        <span className="subtle">{filtered.length} iniciativa{filtered.length !== 1 ? 's' : ''}</span>
      </div>

      <div className="grid-initiatives">
        {filtered.map(i => {
          const p = window.initiativeProgress(i);
          const status = window.initiativeStatus(i);
          const obj = window.objectiveById(i.objective);
          return (
            <div key={i.id} className="ini-card" onClick={() => onSelect(i.id)}>
              <div className="ini-card-head">
                <div style={{ flex: 1 }}>
                  <div style={{ display: 'flex', gap: 6, marginBottom: 6, flexWrap: 'wrap' }}>
                    <span className="weight-pill">{i.code}</span>
                    <HorizonBadge horizon={i.horizon} />
                  </div>
                  <div className="ini-card-name">{i.name}</div>
                </div>
              </div>

              <div className="progress-wrap">
                <ProgressBar value={p} color={status} height={6} />
                <div className="progress-meta">
                  <span><StatusBadge status={status} /></span>
                  <span className="pct">{p.toFixed(0)}%</span>
                </div>
              </div>

              <div className="ini-meta">
                <div className="ini-meta-row">
                  <span className="ini-meta-label">Objetivo</span>
                  <span style={{ fontSize: 11.5, color: 'var(--ink-2)' }}>{obj?.short}</span>
                </div>
                <div className="ini-meta-row">
                  <span className="ini-meta-label">Líder</span>
                  <span style={{ fontSize: 12 }}>{i.leader}</span>
                </div>
                <div className="ini-meta-row">
                  <span className="ini-meta-label">Equipo</span>
                  <TeamStack leader={i.leader} team={i.team} max={5} />
                </div>
                <div className="ini-meta-row">
                  <span className="ini-meta-label">Actividades</span>
                  <span style={{ fontSize: 12, color: 'var(--ink-2)' }}>
                    {i.activities.filter(a => a.progress >= 100).length} / {i.activities.length} completadas
                  </span>
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {filtered.length === 0 && (
        <div className="empty">No hay iniciativas que coincidan con los filtros.</div>
      )}
    </div>
  );
}

Object.assign(window, { Dashboard, InitiativeList });
