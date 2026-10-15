/* Home — consolidated dashboard cruzando Iniciativas + Modelo Operativo */

const { useMemo: useMemoHome } = React;

function normName(s) {
  return (s || '')
    .normalize('NFD').replace(/[\u0300-\u036f]/g, '')
    .toLowerCase().trim();
}
function nameKey(s) {
  const t = normName(s).split(/\s+/).filter(Boolean);
  return t.slice(0, 2).join(' ');
}

function Home({ initiatives, opData, role, onGo, aliadosData }) {
  const RM = window.recursosMovilizadosDetalle ? window.recursosMovilizadosDetalle(aliadosData) : null;
  // Solo los perfiles que ven el módulo Ingresos ven la cifra en Inicio.
  const ING = window.INGRESOS_2026 && window.canAccess(role, 'ini', 'ingresos') ? window.INGRESOS_2026 : null;
  // ---- Strategic metrics ----
  const ini = useMemoHome(() => {
    const total = initiatives.length || 1;
    let prog = 0, completed = 0, risk = 0, warn = 0, acts = 0;
    initiatives.forEach(i => {
      prog += window.initiativeProgress(i);
      const s = window.initiativeStatus(i);
      if (s === 'completed') completed++;
      if (s === 'risk') risk++;
      if (s === 'warn') warn++;
      acts += i.activities.length;
    });
    const byH = { julio: [], octubre: [], diciembre: [] };
    initiatives.forEach(i => byH[i.horizon] && byH[i.horizon].push(i));
    const hStat = h => {
      const a = byH[h]; if (!a.length) return { n: 0, p: 0 };
      return { n: a.length, p: a.reduce((s, i) => s + window.initiativeProgress(i), 0) / a.length };
    };
    return {
      progress: prog / total, completed, risk, warn, acts,
      horizons: { julio: hStat('julio'), octubre: hStat('octubre'), diciembre: hStat('diciembre') },
    };
  }, [initiatives]);

  // ---- Operativo metrics ----
  const op = opData.stats;

  // ---- Combined person load ----
  const people = useMemoHome(() => {
    const map = new Map(); // key -> {name, ini, op, munis}
    initiatives.forEach(i => {
      [i.leader, ...i.team].forEach((p, idx) => {
        const k = nameKey(p);
        if (!k) return;
        if (!map.has(k)) map.set(k, { name: p, ini: 0, lead: 0, op: 0, munis: new Set() });
        const e = map.get(k);
        e.ini++;
        if (idx === 0) e.lead++;
      });
    });
    // match operativo profesionales
    opData.profesionales.forEach(pr => {
      const k = nameKey(pr.nombre);
      if (!map.has(k)) map.set(k, { name: pr.nombre, ini: 0, lead: 0, op: 0, munis: new Set() });
      const e = map.get(k);
      e.op = (pr.proyectos || []).length;
      (pr.municipios || []).forEach(m => e.munis.add(m));
      if (e.name.length < pr.nombre.length) e.name = pr.nombre;
    });
    return [...map.values()]
      .map(e => ({ ...e, munis: [...e.munis], total: e.ini + e.op }))
      .filter(e => e.ini > 0 || e.op > 0)
      .sort((a, b) => b.total - a.total)
      .slice(0, 8);
  }, [initiatives, opData]);

  // ---- Combined alerts ----
  const alerts = useMemoHome(() => {
    const out = [];
    initiatives.forEach(i => {
      const s = window.initiativeStatus(i);
      if (s === 'risk' || s === 'warn') {
        out.push({
          kind: 'Iniciativa', label: i.name,
          sub: window.STATUS_LABEL[s], color: s === 'risk' ? 'var(--risk)' : 'var(--warn)',
          go: () => onGo('ini', 'list'),
        });
      }
    });
    out.sort((a, b) => (a.color === 'var(--risk)' ? -1 : 1));
    const pend = opData.projects.filter(p => !p.estado || p.estado === 'En negociación de fechas');
    pend.slice(0, 4).forEach(p => {
      out.push({
        kind: 'Operación', label: `${p.institucion} · ${p.programa}`,
        sub: p.estado || 'En negociación de fechas', color: 'var(--warn)',
        go: () => onGo('mo', 'proyectos'),
      });
    });
    return { list: out.slice(0, 8), pendCount: pend.length };
  }, [initiatives, opData]);

  const fmtN = n => n.toLocaleString('es-CO');
  /* Fuente efectiva de asistencia (archivo + ediciones del editor de
     parrilla), no las constantes horneadas. */
  const asisH = window.asisTotales ? window.asisTotales() : (window.ASISTENCIA_TOTALS || { directos: 0, indirectos: 0, docentes: 0, impactados: 0 });

  return (
    <div className="pf-content">
      {/* Hero */}
      <div className="pf-hero pf-hero-v2">
        <div className="pf-hero-top">
          <div>
            <div className="pf-hero-kicker">Panorama general · 2026</div>
            <h1>Fundación Marina Orth</h1>
            <p>Estrategia y operación misional en una sola vista</p>
          </div>
          {ING && (
            <button className="pf-hero-feat" onClick={() => onGo('ini', 'ingresos')} title="Ingresos operacionales de Colombia (proyectos) estimados al cierre 2026: ejecutado + por recibir">
              <span className="l">Ingresos operacionales 2026</span>
              <span className="v">{window.fmtMillones(ING.comp.oper.estimado)}</span>
              <span className="s">{ING.comp.oper.estimado >= ING.comp.oper.real2025 ? '+' : ''}{(Math.round((ING.comp.oper.estimado / ING.comp.oper.real2025 - 1) * 1000) / 10).toLocaleString('es-CO')} % vs. 2025 · {(Math.round(ING.comp.oper.estimado / ING.comp.oper.junta * 1000) / 10).toLocaleString('es-CO')} % del presupuesto de Junta</span>
              <span className="bar"><i style={{ width: Math.min(100, ING.comp.oper.estimado / ING.comp.oper.junta * 100) + '%' }}></i></span>
            </button>
          )}
        </div>
        <div className="pf-hero-grid">
          <div className="pf-hero-metric pur"><div className="v">{ini.progress.toFixed(0)}%</div><div className="l">Avance estratégico</div><div className="pf-hero-prog"><i style={{ width: Math.min(100, ini.progress) + '%' }}></i></div></div>
          <div className="pf-hero-metric pur"><div className="v">{initiatives.length}</div><div className="l">Iniciativas activas</div></div>
          <div className="pf-hero-metric grn"><div className="v">{fmtN(asisH.directos)}</div><div className="l">Cobertura directa</div></div>
          <div className="pf-hero-metric grn"><div className="v">{fmtN(asisH.impactados)}</div><div className="l">Estudiantes impactados</div></div>
          <div className="pf-hero-metric grn"><div className="v">{fmtN(asisH.docentes)}</div><div className="l">Docentes impactados</div></div>
          <div className="pf-hero-metric"><div className="v">{((opData && opData.formalProjects) || window.PROYECTOS_2026 || []).length}</div><div className="l">Proyectos formalizados</div></div>
          <div className="pf-hero-metric"><div className="v">{op.totalMunicipios}</div><div className="l">Municipios</div></div>
        </div>
      </div>

      {/* Module cards */}
      <div className="pf-module-cards">
        <div className="pf-mod-card" onClick={() => onGo('ini', 'dashboard')}>
          <div className="pf-mod-head">
            <div className="pf-mod-ic" style={{ background: 'var(--purple)' }}><Icon name="target" size={21} /></div>
            <div className="pf-mod-title">Monitoreo de la Estrategia
              <span className="s">Seguimiento de la estrategia 2026</span>
            </div>
          </div>
          <div className="pf-mod-stats">
            <div className="pf-mod-stat"><div className="v">{ini.progress.toFixed(0)}%</div><div className="l">Avance</div></div>
            <div className="pf-mod-stat"><div className="v">{ini.completed}</div><div className="l">Completadas</div></div>
            <div className="pf-mod-stat"><div className="v" style={{ color: 'var(--risk)' }}>{ini.risk + ini.warn}</div><div className="l">En alerta</div></div>
            <div className="pf-mod-stat"><div className="v">{ini.acts}</div><div className="l">Actividades</div></div>
          </div>
          <div className="pf-mod-foot">
            <ProgressBar value={ini.progress} color="purple" height={6} />
          </div>
        </div>

        <div className="pf-mod-card" onClick={() => onGo('mo', 'dashboard')}>
          <div className="pf-mod-head">
            <div className="pf-mod-ic" style={{ background: 'var(--green-deep)' }}><Icon name="layers" size={21} /></div>
            <div className="pf-mod-title">Modelo Operativo
              <span className="s">Programas, proyectos y equipo en territorio</span>
            </div>
          </div>
          <div className="pf-mod-stats">
            <div className="pf-mod-stat"><div className="v">{op.totalProgramas}</div><div className="l">Programas</div></div>
            <div className="pf-mod-stat"><div className="v">{(window.PROYECTOS_2026 || []).length}</div><div className="l">Proyectos</div></div>
            <div className="pf-mod-stat"><div className="v">{window.INSTITUCIONES_TOTAL || op.totalInstituciones}</div><div className="l">Instituciones</div></div>
            <div className="pf-mod-stat"><div className="v">{op.totalProfesionales}</div><div className="l">Profesionales</div></div>
          </div>
          <div className="pf-mod-foot">
            <span className="pf-muted">{op.totalMunicipios} municipios · Antioquia + Chocó</span>
          </div>
        </div>
      </div>

      {/* Map + alerts */}
      <div className="pf-grid-side">
        <div className="col-card">
          <h4>Cobertura territorial</h4>
          <div className="mo-scope">
            <ColombiaMap munis={op.munis} height={360} />
          </div>
        </div>
        <div className="col-card">
          <h4>Alertas · estrategia + operación</h4>
          {alerts.list.length === 0 ? (
            <div className="empty">Sin alertas activas.</div>
          ) : (
            <div>
              {alerts.list.map((a, idx) => (
                <div key={idx} className="pf-alert-row" onClick={a.go}>
                  <span className="pf-alert-dot" style={{ background: a.color }}></span>
                  <div style={{ flex: 1, minWidth: 0 }}>
                    <div style={{ fontWeight: 500, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{a.label}</div>
                    <div className="pf-muted">{a.kind} · {a.sub}</div>
                  </div>
                </div>
              ))}
            </div>
          )}
          {alerts.pendCount > 4 && (
            <div className="pf-muted" style={{ marginTop: 10 }}>
              + {alerts.pendCount - 4} proyectos más sin horario / por definir
            </div>
          )}
        </div>
      </div>

      {/* Attendance trend by program — after the map */}
      {window.ASISTENCIA_DATA && (() => {
        const D = window.ASISTENCIA_DATA;
        const PM = window.PROGRAM_META || {};
        const groups = {};
        D.records.forEach(r => {
          if (!groups[r.programa]) groups[r.programa] = D.weekLabels.map(() => 0);
          r.series.forEach((v, i) => groups[r.programa][i] += (v || 0));
        });
        const series = Object.entries(groups)
          .map(([name, values]) => ({ name, values, total: values.reduce((a, b) => a + b, 0), color: (PM[name] && PM[name].color) || '#7b2cbf' }))
          .sort((a, b) => b.total - a.total);
        const total = D.weekLabels.map((_, i) => D.records.reduce((s, r) => s + (r.series[i] || 0), 0));
        const cobertura = window.coberturaDirecta ? window.coberturaDirecta().total : 0;
        return (
          <div className="col-card" style={{ marginBottom: 16, cursor: 'pointer' }} onClick={() => onGo('mo', 'asistencia')}>
            <h4>Asistencia semanal por programa <span className="pf-muted" style={{ fontWeight: 400, textTransform: 'none', letterSpacing: 0 }}>· cobertura directa {cobertura.toLocaleString('es-CO')}</span></h4>
            <div className="mo-scope">
              <LineChart labels={D.weekLabels} series={series} height={280} showLegend={true} />
            </div>
          </div>
        );
      })()}

      {/* Person load + horizons */}
      <div className="pf-grid-2">
        <div className="col-card">
          <h4>Carga combinada por persona</h4>
          <div className="pf-muted" style={{ marginBottom: 10, marginTop: -4 }}>
            Iniciativas estratégicas + proyectos operativos asignados
          </div>
          {people.map((p, idx) => (
            <div key={idx} className="pf-person-row">
              <div style={{ display: 'flex', alignItems: 'center', gap: 8, minWidth: 0 }}>
                <Avatar name={p.name} size={26} />
                <div style={{ minWidth: 0 }}>
                  <div style={{ fontWeight: 500, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{p.name}</div>
                  {p.munis.length > 0 && <div className="pf-muted">{p.munis.slice(0, 3).join(', ')}{p.munis.length > 3 ? '…' : ''}</div>}
                </div>
              </div>
              <div className="pf-load-pills">
                {p.ini > 0 && <span className="pf-load-pill ini" title="Iniciativas (líder/apoyo)">{p.lead > 0 ? `${p.lead}★ ` : ''}{p.ini} estr.</span>}
                {p.op > 0 && <span className="pf-load-pill op" title="Proyectos operativos">{p.op} oper.</span>}
              </div>
              <div style={{ fontWeight: 600, fontVariantNumeric: 'tabular-nums', color: 'var(--ink-3)' }}>{p.total}</div>
            </div>
          ))}
        </div>

        <div className="col-card">
          <h4>Avance por ola de implementación</h4>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 14, marginTop: 4 }}>
            {[
              { k: 'julio', label: 'Ola 1 · Julio', color: 'var(--green-deep)' },
              { k: 'octubre', label: 'Ola 2 · Octubre', color: 'var(--purple)' },
              { k: 'diciembre', label: 'Ola 3 · Diciembre', color: 'var(--ink-3)' },
            ].map(h => {
              const s = ini.horizons[h.k];
              return (
                <div key={h.k} onClick={() => onGo('ini', 'list')} style={{ cursor: 'pointer' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 12, marginBottom: 5 }}>
                    <span style={{ fontWeight: 500 }}>{h.label}</span>
                    <span className="pf-muted">{s.n} iniciativas · {s.p.toFixed(0)}%</span>
                  </div>
                  <div className="progress-bar" style={{ height: 7 }}>
                    <div style={{ height: '100%', width: `${s.p}%`, background: h.color, borderRadius: 4 }}></div>
                  </div>
                </div>
              );
            })}
          </div>

          <div style={{ height: 1, background: 'var(--line)', margin: '18px 0' }}></div>

          <h4>Estado de la operación</h4>
          <div className="mo-scope" style={{ marginTop: 4 }}>
            <div className="hbar">
              {opData.estadoData.map((e, idx) => (
                <div key={idx} className="hbar-row" style={{ gridTemplateColumns: '120px 1fr 34px' }}>
                  <div className="hbar-label" style={{ fontSize: 11.5 }}>{e.label}</div>
                  <div className="hbar-track"><div className="hbar-fill" style={{ width: `${(e.value / opData.projects.length) * 100}%`, background: e.color }}></div></div>
                  <div className="hbar-val">{e.value}</div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

window.Home = Home;
