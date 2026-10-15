// Proyectos module. La pestaña general "Asignaciones operativas" se retiró
// (23-09-2026): las asignaciones se ven y editan en la ficha de cada proyecto
// y en el calendario de cada profesional.
function Proyectos({ data, setData, role }) {
  const formalCount = (data.formalProjects || window.PROYECTOS_2026 || []).length;
  return (
    <>
      <style>{(window.PROYECTO_FORM_STYLE || '') + (window.PROY_ASIG_STYLE || '')}</style>
      <div className="page-header">
        <div>
          <h1 className="page-title">Proyectos</h1>
          <p className="page-subtitle">{formalCount} proyectos formalizados · {data.projects.length} asignaciones operativas</p>
        </div>
        <div className="page-actions" id="proy-actions"></div>
      </div>
      <ProyectosFormalizados data={data} setData={setData} role={role} />
    </>
  );
}

// Formalized projects (with formalizing document) — the 19 from the Excel
function ProyectosFormalizados({ data, setData, role }) {
  const [filter, setFilter] = React.useState('');
  const [tipoFilter, setTipoFilter] = React.useState('all');
  const [showAdd, setShowAdd] = React.useState(false);
  const [editando, setEditando] = React.useState(null); // proyecto en edición
  const [expanded, setExpanded] = React.useState(null);

  const projects = data.formalProjects || window.PROYECTOS_2026 || [];
  const MAP = window.PARRILLA_TO_FORMAL || {};
  function entregasFor(name) {
    return (data.projects || []).filter(p => {
      const f = p.proyectoFormal !== undefined ? p.proyectoFormal : (MAP[p.proyecto] !== undefined ? MAP[p.proyecto] : null);
      return f === name;
    });
  }
  function fmtMoney(n) { return n ? '$' + Number(n).toLocaleString('es-CO') : '—'; }

  const filtered = projects.filter(p =>
    (tipoFilter === 'all' || (tipoFilter === 'interno' ? /interno/i.test(p.tipoProyecto) : !/interno/i.test(p.tipoProyecto))) &&
    (!filter || (p.name + ' ' + (p.aliados || []).join(' ') + ' ' + (p.municipios || []).join(' ')).toLowerCase().includes(filter.toLowerCase()))
  );

  // Escritura de horarios compartida con "Asignar por horario", para que el
  // calendario embebido en el formulario de proyecto guarde en el mismo sitio.
  function setHorario(pn, wk, slots) {
    setData(d => { const h = { ...(d.horarios || {}) }; h[pn] = { ...(h[pn] || {}), [wk]: slots }; return { ...d, horarios: h }; });
  }
  function addRecurringSlots(pn, instances) {
    setData(d => {
      const h = { ...(d.horarios || {}) }; const ph = { ...(h[pn] || {}) };
      instances.forEach(({ wk, slot }) => { const arr = (ph[wk] || []).filter(s => s.id !== slot.id); ph[wk] = [...arr, slot]; });
      h[pn] = ph; return { ...d, horarios: h };
    });
  }
  function deleteSeriesFor(pn, seriesId) {
    setData(d => {
      const h = { ...(d.horarios || {}) }; const ph = { ...(h[pn] || {}) };
      Object.keys(ph).forEach(wk => { ph[wk] = (ph[wk] || []).filter(s => s.seriesId !== seriesId); });
      h[pn] = ph; return { ...d, horarios: h };
    });
  }

  // Al crear un proyecto se guardan dos cosas: el proyecto formalizado y las
  // asignaciones operativas derivadas de su alcance (con el profesional ya
  // vinculado cuando se eligió uno), para no volver a capturarlas a mano.
  function addProject(np, asignaciones) {
    setData(d => {
      const base = d.projects || [];
      const nuevas = (asignaciones || []).map((a, i) => ({ ...a, id: 'P' + (base.length + i + 1) }));
      return {
        ...d,
        formalProjects: [np, ...(d.formalProjects || window.PROYECTOS_2026 || [])],
        projects: [...nuevas, ...base],
      };
    });
    setShowAdd(false);
  }

  return (
    <>
      <div className="filter-bar">
        <button className="btn primary" onClick={() => setShowAdd(true)}><MOIcon.plus/> Nuevo proyecto</button>
        <input className="input" style={{maxWidth:240}} placeholder="Buscar proyecto, aliado…" value={filter} onChange={e => setFilter(e.target.value)} />
        <select className="select" style={{maxWidth:160}} value={tipoFilter} onChange={e => setTipoFilter(e.target.value)}>
          <option value="all">Todos los tipos</option>
          <option value="externo">Externos</option>
          <option value="interno">Internos</option>
        </select>
      </div>

      <div className="card" style={{padding:0, overflowX:'auto'}}>
        <table className="table">
          <thead><tr>
            <th style={{width:28}}></th><th>Proyecto</th><th>Tipo</th><th>Financiación</th>
            <th>Aliados</th><th>Municipios</th><th className="num">Asignaciones</th><th className="num">Aporte del aliado</th>
          </tr></thead>
          <tbody>
            {filtered.map((p, i) => {
              const entregas = entregasFor(p.name);
              return <React.Fragment key={p.name}>
                <tr style={{cursor:'pointer'}} onClick={() => setExpanded(expanded===p.name?null:p.name)}>
                  <td><span className="formal-dot" style={{background:/interno/i.test(p.tipoProyecto)?'#1F8A5B':'#7b2cbf'}}/></td>
                  <td className="name">{p.name}</td>
                  <td><span className={`badge ${/interno/i.test(p.tipoProyecto)?'ok':''}`}>{/interno/i.test(p.tipoProyecto)?'Interno':'Externo'}</span></td>
                  <td className="small muted">{p.financiacion || '—'}</td>
                  <td className="small">{(p.aliados||[]).slice(0,2).join(', ')}{(p.aliados||[]).length>2 && ` +${p.aliados.length-2}`}</td>
                  <td className="small muted">{(p.municipios||[]).join(', ') || '—'}</td>
                  <td className="num">{entregas.length || '—'}</td>
                  <td className="num">{fmtMoney(p.monto)}</td>
                </tr>
                {expanded===p.name && <tr><td className="pa-host" colSpan={8} style={{padding:0}}>
                  <div className="inline-detail">
                    {role === 'admin' && (
                      <div style={{display:'flex',justifyContent:'flex-end',marginBottom:10}}>
                        <button className="btn sm" onClick={e => { e.stopPropagation(); setEditando(p); }}>
                          <Icon name="pencil" size={12} /> Editar información del proyecto
                        </button>
                      </div>
                    )}
                    <div className="grid g-3">
                      <div><div className="card-title">Aliados involucrados</div>
                        <div style={{display:'flex',flexWrap:'wrap',gap:5}}>{(p.aliadosDetalle&&p.aliadosDetalle.length)
                          ? p.aliadosDetalle.map(a=><span key={a.nombre} className="badge">{a.nombre}{a.monto?' · '+fmtMoney(a.monto):''}</span>)
                          : ((p.aliados||[]).length?p.aliados.map(a=><span key={a} className="badge">{a}</span>):<span className="muted small">FMO (interno)</span>)}</div></div>
                      <div><div className="card-title">Municipios</div>
                        <div style={{display:'flex',flexWrap:'wrap',gap:5}}>{(p.municipios||[]).length?(p.municipios||[]).map(m=><span key={m} className="badge">{m}</span>):<span className="muted small">—</span>}</div></div>
                      <div><div className="card-title">Aporte total</div><div style={{fontWeight:600}}>{fmtMoney(p.monto)}</div></div>
                    </div>
                    {((p.programas&&p.programas.length)||(p.modalidades&&p.modalidades.length)||p.inicio||p.fin) && (
                      <div className="grid g-3" style={{marginTop:10}}>
                        <div><div className="card-title">Programas</div>
                          <div style={{display:'flex',flexWrap:'wrap',gap:5}}>{(p.programas||[]).length?(p.programas||[]).map(x=><ProgramTag key={x} programa={x}/>):<span className="muted small">—</span>}</div></div>
                        <div><div className="card-title">Formatos</div>
                          <div style={{display:'flex',flexWrap:'wrap',gap:5}}>{(p.modalidades||[]).length?(p.modalidades||[]).map(x=><span key={x} className="badge">{x}</span>):<span className="muted small">—</span>}</div></div>
                        <div><div className="card-title">Vigencia</div>
                          <div className="small">{p.inicio||p.fin ? ((p.inicio?window.fmtDate(p.inicio,{short:true}):'—')+' → '+(p.fin?window.fmtDate(p.fin,{short:true}):'—')) : <span className="muted">Sin fechas</span>}</div></div>
                      </div>
                    )}
                    <AsignacionesDeProyecto proyecto={p} data={data} setData={setData} role={role}
                      onSetHorario={setHorario} onAddRecurring={addRecurringSlots} onDeleteSeries={deleteSeriesFor} />
                  </div>
                </td></tr>}
              </React.Fragment>;
            })}
          </tbody>
        </table>
      </div>

      {editando && <EditarProyectoModal proyecto={editando} data={data} setData={setData} onClose={() => setEditando(null)} />}
      {showAdd && <AddFormalProjectModal onClose={() => setShowAdd(false)} onAdd={addProject}
        profesionales={data.profesionales} projects={data.projects} horarios={data.horarios || {}}
        onSetHorario={setHorario} onAddRecurring={addRecurringSlots} onDeleteSeries={deleteSeriesFor} />}
    </>
  );
}

function AddFormalProjectModalLegacyRemoved() { return null; }

// Operational assignments (parrilla) — each linked to a formalized project (parent)
function AsignacionesOperativas({ data, setData, role }) {
  const { PROGRAM_META } = window;
  const [filter, setFilter] = React.useState('');
  const [progFilter, setProgFilter] = React.useState('all');
  const [muniFilter, setMuniFilter] = React.useState('all');
  const [formalFilter, setFormalFilter] = React.useState('all');
  const [expanded, setExpanded] = React.useState(null);

  const isAdmin = role === 'admin';
  const FORMAL_PROJECTS = (window.PROYECTOS_2026 || []).map(p => p.name);
  const MAP = window.PARRILLA_TO_FORMAL || {};
  // Resolve parent formalized project for a parrilla item (override wins)
  function formalFor(p) {
    if (p.proyectoFormal !== undefined) return p.proyectoFormal;
    return MAP[p.proyecto] !== undefined ? MAP[p.proyecto] : null;
  }
  function setFormal(id, value) {
    setData(d => ({ ...d, projects: d.projects.map(x => x.id === id ? { ...x, proyectoFormal: value || null } : x) }));
  }

  const programs = Object.keys(PROGRAM_META);
  const munis = [...new Set(data.projects.map(p => p.municipio))];

  const filtered = data.projects.filter(p =>
    (progFilter === 'all' || p.programa === progFilter) &&
    (muniFilter === 'all' || p.municipio === muniFilter) &&
    (formalFilter === 'all' || (formalFilter === '__none' ? !formalFor(p) : formalFor(p) === formalFilter)) &&
    (!filter || (p.institucion+' '+p.persona+' '+p.proyecto).toLowerCase().includes(filter.toLowerCase()))
  );

  const linkedCount = data.projects.filter(p => formalFor(p)).length;

  return (
    <>
      <SchedAssign data={data} setData={setData} />
      <div className="filter-bar">
        <input className="input" style={{maxWidth:240}} placeholder="Buscar institución, profesional…" value={filter} onChange={e => setFilter(e.target.value)} />
        <select className="select" style={{maxWidth:160}} value={progFilter} onChange={e => setProgFilter(e.target.value)}>
          <option value="all">Todos los programas</option>
          {programs.map(p => <option key={p} value={p}>{p}</option>)}
        </select>
        <select className="select" style={{maxWidth:180}} value={muniFilter} onChange={e => setMuniFilter(e.target.value)}>
          <option value="all">Todos los municipios</option>
          {munis.map(m => <option key={m} value={m}>{m}</option>)}
        </select>
        <select className="select" style={{maxWidth:240}} value={formalFilter} onChange={e => setFormalFilter(e.target.value)}>
          <option value="all">Todos los proyectos formalizados</option>
          {FORMAL_PROJECTS.map(p => <option key={p} value={p}>{p}</option>)}
          <option value="__none">— Sin vincular —</option>
        </select>
        <span className="small muted" style={{alignSelf:'center'}}>{linkedCount} vinculadas · {filtered.length} filtradas</span>
      </div>

      <div className="card" style={{padding:0, overflowX:'auto'}}>
        <table className="table">
          <thead>
            <tr>
              <th style={{width:28}}></th>
              <th>Programa</th>
              <th>Proyecto formalizado</th>
              <th>Institución</th>
              <th>Municipio</th>
              <th>Formato</th>
              <th>Modalidad</th>
              <th>Profesional</th>
              <th className="num">Estud.</th>
              <th>Estado</th>
            </tr>
          </thead>
          <tbody>
            {filtered.map(p => {
              const formal = formalFor(p);
              return (
              <React.Fragment key={p.id}>
                <tr onClick={() => setExpanded(expanded===p.id?null:p.id)} style={{cursor:'pointer'}}>
                  <td><ProgramDot programa={p.programa}/></td>
                  <td><ProgramTag programa={p.programa}/></td>
                  <td className="name">
                    {formal
                      ? <span className="formal-tag" title={formal}>{formal}</span>
                      : <span className="formal-tag none">Sin vincular</span>}
                  </td>
                  <td>{p.institucion}<div className="small muted">{p.grupo ? `Grupo ${p.grupo} de ${p.gruposTotal}` : (p.nivel ? p.nivel : (p.espacio !== p.institucion && p.espacio))}</div></td>
                  <td className="small">{p.municipio}</td>
                  <td className="small muted">{p.formato}</td>
                  <td className="small muted">{p.modalidad}</td>
                  <td className="small">{p.persona || <span className="muted">Sin asignar</span>}</td>
                  <td className="num">{p.estudiantes || '—'}</td>
                  <td>
                    <EstadoAsignacion estado={p.estado} />
                  </td>
                </tr>
                {expanded===p.id && (
                  <tr><td colSpan={9} style={{padding:0}}>
                    <div className="inline-detail">
                      <div className="formal-link-row">
                        <div className="card-title" style={{marginBottom:6}}>Proyecto formalizado (padre)</div>
                        {isAdmin ? (
                          <select className="select" style={{maxWidth:360}} value={formal || ''} onClick={e=>e.stopPropagation()} onChange={e => setFormal(p.id, e.target.value)}>
                            <option value="">— Sin vincular —</option>
                            {FORMAL_PROJECTS.map(fp => <option key={fp} value={fp}>{fp}</option>)}
                          </select>
                        ) : (
                          <div>{formal || <span className="muted">Sin vincular</span>}</div>
                        )}
                      </div>
                      <div className="grid g-3">
                        <div><div className="card-title">Frecuencia</div><div>{p.frecuencia}</div></div>
                        <div><div className="card-title">Sesiones</div><div>{p.sesiones}</div></div>
                        <div><div className="card-title">Horario</div><div>{p.horario}</div></div>
                        <div><div className="card-title">Primaria / Secundaria / Docentes</div><div>{p.primaria} / {p.secundaria} / {p.docentes}</div></div>
                        <div><div className="card-title">Aliado / proyecto (parrilla)</div><div>{p.aliado}</div></div>
                        <div><div className="card-title">ID</div><div className="mono">{p.id}</div></div>
                      </div>
                    </div>
                  </td></tr>
                )}
              </React.Fragment>
              );
            })}
          </tbody>
        </table>
      </div>

    </>
  );
}

// Inline weekly-schedule assigner: pick a professional, click a slot to assign
// (reuses WeeklySchedule + its full modal: días, tipo de actividad, periodicidad, inicio/fin).
function SchedAssign({ data, setData }) {
  const docentes = (data.profesionales || []).filter(p => window.esProfesionalMonitoreado(p));
  const [profName, setProfName] = React.useState(() => docentes[0]?.nombre || '');
  const prof = (data.profesionales || []).find(p => p.nombre === profName);
  const horarios = data.horarios || {};
  function setHorario(pn, wk, slots) {
    setData(d => { const h = { ...(d.horarios || {}) }; h[pn] = { ...(h[pn] || {}), [wk]: slots }; return { ...d, horarios: h }; });
  }
  function addRecurringSlots(pn, instances) {
    setData(d => {
      const h = { ...(d.horarios || {}) }; const ph = { ...(h[pn] || {}) };
      instances.forEach(({ wk, slot }) => { const arr = (ph[wk] || []).filter(s => s.id !== slot.id); ph[wk] = [...arr, slot]; });
      h[pn] = ph; return { ...d, horarios: h };
    });
  }
  function notifyAssign(pn, wk, slot) {
    setData(d => {
      const n = { ...(d.notifs || {}) }; const list = (n[pn] || []).slice();
      list.unshift({ id: 'n' + Date.now() + Math.random().toString(36).slice(2, 6), type: 'asignacion', ts: Date.now(), read: false, wk, slot: { day: slot.day, start: slot.start, end: slot.end, programa: slot.programa, label: slot.label, municipio: slot.municipio } });
      n[pn] = list; return { ...d, notifs: n };
    });
  }
  const WSched = window.WeeklySchedule;
  function deleteSeries(pn, seriesId) {
    setData(d => {
      const h = { ...(d.horarios || {}) }; const ph = { ...(h[pn] || {}) };
      Object.keys(ph).forEach(wk => { ph[wk] = (ph[wk] || []).filter(s => s.seriesId !== seriesId); });
      h[pn] = ph; return { ...d, horarios: h };
    });
  }
  return (
    <div className="card" style={{ marginBottom: 14 }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 10, flexWrap: 'wrap' }}>
        <div className="card-title" style={{ margin: 0 }}>Asignar por horario</div>
        <select className="select" style={{ maxWidth: 240 }} value={profName} onChange={e => setProfName(e.target.value)}>
          {docentes.map(p => <option key={p.nombre} value={p.nombre}>{p.nombre}</option>)}
        </select>
        <span className="small muted">Clic en una franja para asignar · define día(s), tipo de actividad, periodicidad y fechas de inicio/fin</span>
      </div>
      {prof && WSched && <WSched prof={prof} projects={data.projects} horarios={horarios} onChange={setHorario} onAssign={notifyAssign} onAddRecurring={addRecurringSlots} onDeleteSeries={deleteSeries} />}
    </div>
  );
}

Object.assign(window, { Proyectos });
