/* ===== Aliados — sub-vistas: Vinculados · Base de datos · Matriz · Seguimiento ===== */
const { aliMoney: _m, aliMoneyShort: _ms, aliInitials: _ini, splitProgs: _sp, cuadFor: _cf, CUAD_ESTRATEGIA: _ce, ESTADO_COLOR: _ec, CUAD_COLOR: _cc, COMP_COLOR: _pc } = window.__aliHelpers;

/* ---- Vinculados (aliados con proyectos materializados en el año) ---- */
function AporteDirectoModal({ inicial, onSave, onClose }) {
  const [f, setF] = React.useState({ ...inicial, municipios: inicial.municipios || [] });
  const set = (k, v) => setF(p => ({ ...p, [k]: v }));
  const MUNIS = window.municipiosDisponibles ? window.municipiosDisponibles() : Object.keys(window.MUNI_COORDS || {});
  const ok = f.name.trim() && Number(f.monto) >= 0;
  return (
    <div className="modal-back" onClick={onClose}><div className="modal" style={{ width:560, maxWidth:'94vw' }} onClick={e=>e.stopPropagation()}>
      <h3>{inicial.id ? 'Editar aporte directo' : 'Nuevo aporte directo'}</h3>
      <AliField label="Aliado o donante"><input list="av-aliados" value={f.name} onChange={e=>set('name', e.target.value)} placeholder="Nombre del aliado" autoFocus /></AliField>
      <datalist id="av-aliados">{((window.ALIADOS_MATRIZ || {}).aliados || []).map(x => <option key={x.id} value={x.nombre} />)}</datalist>
      <div className="form-grid">
        <AliField label="Tipo de aporte"><select className="ali-select" value={f.tipoRelacion} onChange={e=>set('tipoRelacion', e.target.value)}>{window.TIPOS_APORTE_DIRECTO.map(x => <option key={x}>{x}</option>)}</select></AliField>
        <AliField label="Monto (COP)"><input type="number" min="0" value={f.monto} onChange={e=>set('monto', e.target.value)} /></AliField>
        <AliField label="Fecha"><input type="date" value={f.fecha || ''} onChange={e=>set('fecha', e.target.value)} /></AliField>
        <AliField label="Municipio (opcional)"><select className="ali-select" value={f.municipios[0] || ''} onChange={e=>set('municipios', e.target.value ? [e.target.value] : [])}><option value="">—</option>{MUNIS.map(m => <option key={m}>{m}</option>)}</select></AliField>
      </div>
      <AliField label="Nota"><textarea rows={2} value={f.nota || ''} onChange={e=>set('nota', e.target.value)} placeholder="Destino del aporte, condiciones…" /></AliField>
      <div style={{ fontSize:11.5, color:'var(--ink-4)', marginTop:6 }}>Los aportes que llegan por un proyecto no se registran aquí: se toman solos de la ficha del proyecto.</div>
      <div style={{ display:'flex', justifyContent:'flex-end', gap:8, marginTop:14 }}><button className="btn" onClick={onClose}>Cancelar</button><button className="btn primary" disabled={!ok} onClick={()=>onSave({ ...f, name: f.name.trim(), monto: Number(f.monto) || 0 })}>Guardar</button></div>
    </div></div>
  );
}

function AliVinculados({ D, patch, isAdmin }) {
  const aliados = window.aliadosVinculadosEfectivos(D);
  const RM = window.recursosMovilizadosDetalle(D);
  const proyectos = ((window.__FMO_OPDATA && window.__FMO_OPDATA.formalProjects) || window.PROYECTOS_2026 || []);
  const [editDir, setEditDir] = React.useState(null);
  const directos = window.aliadosDirectos(D);
  function guardarDirecto(d) {
    const lista = d.id && directos.some(x => x.id === d.id) ? directos.map(x => x.id === d.id ? d : x) : [...directos, { ...d, id: 'dd-' + Date.now().toString(36) }];
    patch('vinculadosManual', lista); setEditDir(null);
  }
  function borrarDirecto(d) {
    if (!(window.fmoPuedeEliminar && window.fmoPuedeEliminar())) return;
    if (!confirm(`¿Eliminar el aporte directo de "${d.name}"?`)) return;
    patch('vinculadosManual', directos.filter(x => x.id !== d.id));
  }
  const [sub, setSub] = React.useState('aliado');
  const [query, setQuery] = React.useState('');
  const projByName = React.useMemo(() => { const m = {}; proyectos.forEach(p => m[p.name] = p); return m; }, [proyectos]);
  const entregasByProject = (() => {
    const counts = {}; const ops = (window.__FMO_OPDATA && window.__FMO_OPDATA.projects) || window.PROJECTS_RAW || []; const MAP = window.PARRILLA_TO_FORMAL || {};
    ops.forEach(p => { const f = p.proyectoFormal !== undefined ? p.proyectoFormal : (MAP[p.proyecto] !== undefined ? MAP[p.proyecto] : null); if (f) counts[f] = (counts[f]||0)+1; });
    return counts;
  })();
  const fAliados = aliados.filter(a => !query || a.name.toLowerCase().includes(query.toLowerCase()) || a.projects.some(p => p.toLowerCase().includes(query.toLowerCase()))).sort((a,b)=>(b.monto||0)-(a.monto||0));
  const fProy = proyectos.filter(p => !query || p.name.toLowerCase().includes(query.toLowerCase()) || (p.aliados||[]).some(a=>a.toLowerCase().includes(query.toLowerCase()))).sort((a,b)=>(b.monto||0)-(a.monto||0));

  return (
    <div>
      <div className="filter-row" style={{ marginBottom: 14 }}>
        <div className="tabs" style={{ border: 'none', margin: 0 }}>
          <button className={`tab ${sub==='aliado'?'active':''}`} onClick={()=>setSub('aliado')}>Por aliado · {aliados.length}</button>
          <button className={`tab ${sub==='proyecto'?'active':''}`} onClick={()=>setSub('proyecto')}>Por proyecto · {proyectos.length}</button>
        </div>
        <div className="spacer"></div>
        {isAdmin && <button className="btn primary sm" onClick={() => setEditDir({ name: '', tipoRelacion: 'Donación directa', monto: '', fecha: '', municipios: [], nota: '' })}><Icon name="plus" size={13} /> Aporte directo</button>}
        <div className="search" style={{ width: 240 }}><Icon name="search" size={14} /><input placeholder="Buscar…" value={query} onChange={e=>setQuery(e.target.value)} /></div>
      </div>

      <div className="av-sum">
        <div className="av-sum-main"><span className="l">Recursos movilizados</span><span className="v">{_m(RM.total)}</span></div>
        <div className="av-sum-part"><span className="sw" style={{background:'var(--purple)'}}></span><span className="l">Proyectos</span><b>{_m(RM.proyectos)}</b></div>
        <div className="av-sum-part"><span className="sw" style={{background:'var(--green)'}}></span><span className="l">Aportes directos</span><b>{_m(RM.directos)}</b></div>
        <div className="av-sum-bar"><span style={{width: (RM.total ? RM.proyectos / RM.total * 100 : 0) + '%', background:'var(--purple)'}}></span><span style={{flex:1, background:'var(--green)'}}></span></div>
      </div>
      {sub === 'aliado' && (
        <div className="aliados-grid">
          {fAliados.map(a => {
            const isDon = a.origen.includes('directo');
            const soloDir = isDon && !a.origen.includes('proyectos');
            return (
              <div key={a.name} className="aliado-card">
                <div className="aliado-head">
                  <div className="aliado-av" style={{ background: soloDir ? 'var(--green-deep)' : isDon ? 'linear-gradient(135deg, var(--purple) 50%, var(--green-deep) 50%)' : 'var(--purple)' }}>{_ini(a.name)}</div>
                  <div style={{ flex: 1, minWidth: 0 }}>
                    <div className="aliado-name">{a.name}</div>
                    <div className="aliado-sub"><span className={`badge ${soloDir?'completed':'progress'}`} style={{ marginRight: 6 }}><span className="dot"></span>{a.tipoRelacion}</span>{a.monto>0 && <span className="aliado-monto">{_m(a.monto)}</span>}</div>
                  </div>
                </div>
                {a.municipios.length > 0 && <div className="aliado-munis"><Icon name="flag" size={11} />{a.municipios.join(' · ')}</div>}
                {a.directos.length > 0 && <div className="aliado-projs">
                  <div className="aliado-projs-label">Aportes directos ({a.directos.length})</div>
                  {a.directos.map(d => (
                    <div key={d.id} className="aliado-proj-row">
                      <span className="aliado-proj-dot" style={{ background: 'var(--green-deep)' }}></span>
                      <span className="aliado-proj-name">{d.tipoRelacion}{d.fecha ? ' · ' + d.fecha : ''}{d.nota ? <span className="subtle"> · {d.nota}</span> : null}</span>
                      {d.monto > 0 && <span className="aliado-proj-monto">{_m(d.monto)}</span>}
                      {isAdmin && <button className="icon-btn" title="Editar aporte" onClick={() => setEditDir(d)}><Icon name="pencil" size={12} /></button>}
                      {isAdmin && window.fmoPuedeEliminar && window.fmoPuedeEliminar() && <button className="icon-btn danger" title="Eliminar aporte" onClick={() => borrarDirecto(d)}><Icon name="trash" size={12} /></button>}
                    </div>))}
                </div>}
                {a.projects.length > 0 && <div className="aliado-projs">
                  <div className="aliado-projs-label">Proyectos ({a.projects.length}) <span className="subtle" style={{textTransform:'none', letterSpacing:0, fontWeight:400}}>· se actualiza desde Proyectos</span></div>
                  {a.projects.map(pn => { const p = projByName[pn]; return (
                    <div key={pn} className="aliado-proj-row">
                      <span className="aliado-proj-dot" style={{ background: p && /interno/i.test(p.tipoProyecto) ? 'var(--green-deep)' : 'var(--purple)' }}></span>
                      <span className="aliado-proj-name">{pn}</span>
                      {p && p.monto>0 && <span className="aliado-proj-monto">{_m(p.monto)}</span>}
                    </div>); })}
                </div>}
              </div>
            );
          })}
        </div>
      )}

      {editDir && <AporteDirectoModal inicial={editDir} onSave={guardarDirecto} onClose={() => setEditDir(null)} />}
      {sub === 'proyecto' && (
        <div className="section">
          <table className="act-table">
            <thead><tr><th style={{width:36}}>#</th><th>Proyecto</th><th style={{width:110}}>Tipo</th><th>Aliados</th><th style={{width:96}}>Asignaciones</th><th style={{width:150}}>Municipios</th><th style={{width:140}}>Aporte</th></tr></thead>
            <tbody>
              {fProy.map((p, i) => (
                <tr key={p.name}>
                  <td style={{ color:'var(--ink-4)', fontVariantNumeric:'tabular-nums' }}>{i+1}</td>
                  <td className="act-name">{p.name}</td>
                  <td><span className={`badge ${/interno/i.test(p.tipoProyecto)?'completed':'progress'}`}><span className="dot"></span>{/interno/i.test(p.tipoProyecto)?'Interno':'Externo'}</span></td>
                  <td><div style={{ display:'flex', flexWrap:'wrap', gap:4 }}>{(p.aliados||[]).length ? p.aliados.map(a=><span key={a} className="cross-chip sm" style={{cursor:'default'}}>{a}</span>) : <span className="subtle">FMO (interno)</span>}</div></td>
                  <td style={{ fontVariantNumeric:'tabular-nums' }}>{entregasByProject[p.name] ? <span className="weight-pill" style={{ background:'var(--purple-soft)', color:'var(--purple-deep)' }}>{entregasByProject[p.name]}</span> : <span className="subtle">—</span>}</td>
                  <td style={{ color:'var(--ink-3)', fontSize:11.5 }}>{p.municipios.join(', ')||'—'}</td>
                  <td style={{ fontWeight:600, fontVariantNumeric:'tabular-nums' }}>{_m(p.monto)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}

/* ---- Base de datos ---- */
function AliBaseDatos({ D, patch, isAdmin }) {
  const base = D.aliados || [];
  const tip = D.tipologias || {};
  const [query, setQuery] = React.useState('');
  const [estadoF, setEstadoF] = React.useState('all');
  const [claseF, setClaseF] = React.useState('all');
  const [editing, setEditing] = React.useState(null);
  const seg = D.seguimiento || [];

  function ultimaInteraccion(id) {
    const rows = seg.filter(s => s.aliadoId === id && s.fecha).sort((a,b)=>b.fecha.localeCompare(a.fecha));
    return rows[0] ? rows[0].fecha : '';
  }
  const filtered = base.filter(a => (estadoF==='all'||a.estado===estadoF) && (claseF==='all'||(a.clase||'estrategico')===claseF) && (!query || (a.nombre+' '+a.tipo+' '+a.sector+' '+(a.responsable||'')).toLowerCase().includes(query.toLowerCase())));

  function saveAliado(rec) {
    if (rec.id) patch('aliados', base.map(a => a.id === rec.id ? rec : a));
    else {
      const n = base.length + 1;
      const newId = 'AL-' + String(n).padStart(3,'0');
      patch('aliados', [...base, { ...rec, id: newId }]);
      // Also seed a matriz (poder-interés) entry so the new ally can be rated
      const mtz = D.matriz || [];
      if (!mtz.some(m => m.id === newId)) {
        patch('matriz', [...mtz, {
          id: newId, nombre: rec.nombre, tipo: rec.tipo || '', programa: _sp(rec.programas)[0] || '',
          estado: rec.estado || '', poder: 5, interes: 5, capacidad: 5, cuadrante: _cf(5,5), score: 25,
          estrategia: _ce[_cf(5,5)], frecuencia: rec.frecuencia || '', notas: ''
        }]);
      }
    }
    setEditing(null);
  }
  function removeAliado(id) { if (confirm('¿Eliminar este aliado de la base de datos? También se quitará de la matriz influencia-interés.')) { patch('aliados', base.filter(a => a.id !== id)); const mtz = D.matriz || []; patch('matriz', mtz.filter(m => m.id !== id)); setEditing(null); } }

  return (
    <div>
      <div className="filter-row" style={{ marginBottom: 12 }}>
        <div className="search" style={{ width: 240 }}><Icon name="search" size={14} /><input placeholder="Buscar aliado…" value={query} onChange={e=>setQuery(e.target.value)} /></div>
        <select className="ali-select" value={estadoF} onChange={e=>setEstadoF(e.target.value)}>
          <option value="all">Todos los estados</option>
          {(tip['Estado del relacionamiento']||[]).map(s => <option key={s} value={s}>{s}</option>)}
        </select>
        <select className="ali-select" value={claseF} onChange={e=>setClaseF(e.target.value)}>
          <option value="all">Toda clasificación</option>
          <option value="estrategico">Estratégicos</option>
          <option value="tecnico">Técnicos</option>
        </select>
        <div className="spacer"></div>
        <span className="subtle">{filtered.length} de {base.length}</span>
        {isAdmin && <button className="btn accent" onClick={()=>setEditing({})}><Icon name="plus" size={12} /> Añadir aliado</button>}
      </div>
      <div className="section" style={{ overflowX: 'auto' }}>
        <table className="act-table ali-db-table">
          <thead><tr>
            <th style={{width:64}}>ID</th><th style={{minWidth:180}}>Aliado</th><th>Clasificación</th><th>Tipo</th><th>Sector</th><th>Estado</th>
            <th>Programas</th><th>Aporte</th><th style={{width:120}}>Valor anual</th><th>Responsable FMO</th><th>Últ. interacción</th><th style={{width:40}}></th>
          </tr></thead>
          <tbody>
            {filtered.map(a => (
              <tr key={a.id} style={{ cursor: isAdmin?'pointer':'default' }} onClick={()=>isAdmin && setEditing(a)}>
                <td style={{ fontVariantNumeric:'tabular-nums', color:'var(--ink-4)' }}>{a.id}</td>
                <td className="act-name">{a.nombre}<div className="subtle" style={{ fontWeight:400 }}>{a.contactoNombre}{a.contactoCargo?` · ${a.contactoCargo}`:''}</div></td>
                <td><span className="badge" style={{ background: a.clase==='tecnico'?'color-mix(in srgb, #abd037 22%, transparent)':'var(--purple-soft)', color: a.clase==='tecnico'?'#5a7a00':'var(--purple-deep)' }}>{a.clase==='tecnico'?'Técnico':'Estratégico'}</span></td>
                <td style={{ fontSize:11.5 }}>{a.tipo}</td>
                <td style={{ fontSize:11.5, color:'var(--ink-3)' }}>{a.sector}</td>
                <td><span className="badge" style={{ background:'color-mix(in srgb, '+(_ec[a.estado]||'#888')+' 15%, transparent)', color:_ec[a.estado]||'#888' }}><span className="dot" style={{ background:_ec[a.estado]||'#888' }}></span>{a.estado}</span></td>
                <td><div style={{ display:'flex', flexWrap:'wrap', gap:3 }}>{_sp(a.programas).map(p=><span key={p} className="weight-pill" style={{ fontSize:10 }}>{p}</span>)}</div></td>
                <td style={{ fontSize:11.5 }}>{a.aporte}</td>
                <td style={{ fontVariantNumeric:'tabular-nums', fontWeight:600 }}>{_ms(a.valor)}</td>
                <td style={{ fontSize:11 }}>{a.responsable}</td>
                <td style={{ fontSize:11, color:'var(--ink-3)' }}>{ultimaInteraccion(a.id) || '—'}</td>
                <td>{isAdmin && window.fmoPuedeEliminar && window.fmoPuedeEliminar() && <button className="icon-btn danger" onClick={e=>{e.stopPropagation(); removeAliado(a.id);}} title="Eliminar"><Icon name="trash" size={13} /></button>}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      {editing && <AliEditModal rec={editing} tip={tip} onSave={saveAliado} onClose={()=>setEditing(null)} />}
    </div>
  );
}

function AliField({ label, children }) { return <div className="form-row"><label>{label}</label>{children}</div>; }
function AliEditModal({ rec, tip, onSave, onClose }) {
  const [f, setF] = React.useState({ estado: 'Prospecto', tipo: '', sector: '', aporte: '', frecuencia: '', responsable: '', programas: '', valor: 0, clase: 'estrategico', ...rec });
  const set = (k,v) => setF(p => ({ ...p, [k]: v }));
  const sel = (key, list) => <select className="ali-select" value={f[key]||''} onChange={e=>set(key, e.target.value)}><option value="">—</option>{(list||[]).map(o=><option key={o} value={o}>{o}</option>)}</select>;
  return (
    <div className="modal-back" onClick={onClose}>
      <div className="modal" style={{ width: 620, maxWidth: '94vw' }} onClick={e=>e.stopPropagation()}>
        <h3>{rec.id ? `Editar ${rec.id}` : 'Nuevo aliado'}</h3>
        <div className="form-grid">
          <AliField label="Nombre del aliado"><input value={f.nombre||''} onChange={e=>set('nombre', e.target.value)} autoFocus /></AliField>
          <AliField label="Estado del relacionamiento">{sel('estado', tip['Estado del relacionamiento'])}</AliField>
          <AliField label="Tipo de aliado">{sel('tipo', tip['Tipo de aliado'])}</AliField>
          <AliField label="Sector">{sel('sector', tip['Sector'])}</AliField>
          <AliField label="Clasificación"><select className="ali-select" value={f.clase||'estrategico'} onChange={e=>set('clase', e.target.value)}><option value="estrategico">Estratégico</option><option value="tecnico">Técnico</option></select></AliField>
          <AliField label="Programa(s) de interés"><input value={f.programas||''} onChange={e=>set('programas', e.target.value)} placeholder="Inglés, Robótica…" /></AliField>
          <AliField label="Tipo de aporte">{sel('aporte', tip['Tipo de aporte'])}</AliField>
          <AliField label="Valor estimado anual (COP)"><input type="number" value={f.valor||0} onChange={e=>set('valor', +e.target.value)} /></AliField>
          <AliField label="Frecuencia de contacto">{sel('frecuencia', tip['Frecuencia de contacto'])}</AliField>
          <AliField label="Responsable interno FMO">{sel('responsable', tip['Responsable interno FMO'])}</AliField>
          <AliField label="Sede (ciudad / país)"><input value={f.sede||''} onChange={e=>set('sede', e.target.value)} /></AliField>
          <AliField label="Contacto principal"><input value={f.contactoNombre||''} onChange={e=>set('contactoNombre', e.target.value)} /></AliField>
          <AliField label="Cargo del contacto"><input value={f.contactoCargo||''} onChange={e=>set('contactoCargo', e.target.value)} /></AliField>
          <AliField label="Email"><input value={f.email||''} onChange={e=>set('email', e.target.value)} /></AliField>
          <AliField label="Teléfono"><input value={f.telefono||''} onChange={e=>set('telefono', e.target.value)} /></AliField>
        </div>
        <AliField label="Notas / observaciones"><textarea rows={2} value={f.notas||''} onChange={e=>set('notas', e.target.value)} /></AliField>
        <div style={{ display:'flex', justifyContent:'flex-end', gap:8, marginTop:14 }}>
          <button className="btn" onClick={onClose}>Cancelar</button>
          <button className="btn primary" disabled={!f.nombre} onClick={()=>onSave(f)}>Guardar</button>
        </div>
      </div>
    </div>
  );
}

/* ---- Interpretaciones por dimensión (influencia, interés, capacidad) ---- */
function aliInterpretaciones(m) {
  const n = m.nombre;
  const nivel = v => v >= 8 ? 'Muy alto' : v >= 6 ? 'Alto' : v >= 4 ? 'Moderado' : 'Bajo';
  const cap = (m.capacidad === undefined ? 5 : m.capacidad);
  const inf = m.poder, intr = m.interes;
  const out = [];
  // Influencia
  let ti;
  if (inf >= 8) ti = `La influencia de ${n} sobre la Fundación la posiciona como un actor estratégico que conviene gestionar de cerca en esta dimensión, asegurando su involucramiento en decisiones clave.`;
  else if (inf >= 6) ti = `${n} tiene una influencia considerable; conviene mantenerlo satisfecho y visible en los hitos relevantes de la Fundación.`;
  else if (inf >= 4) ti = `La influencia de ${n} es moderada: aporta pero no determina; útil como aliado de apoyo en acciones puntuales.`;
  else ti = `La influencia de ${n} es baja por ahora; su peso en la agenda institucional es limitado y no requiere gestión intensiva.`;
  out.push({ dim: 'Influencia', nivel: nivel(inf), color: '#7b2cbf', text: ti });
  // Interés
  let tt;
  if (intr >= 8) tt = `${n} muestra un interés muy alto en la relación, lo que abre la puerta a profundizar la colaboración y co-crear nuevas iniciativas.`;
  else if (intr >= 6) tt = `El interés de ${n} es alto; hay terreno para consolidar acuerdos y ampliar el alcance de la alianza.`;
  else if (intr >= 4) tt = `El interés de ${n} es moderado; conviene nutrir la relación con casos de impacto para elevar su compromiso.`;
  else tt = `El interés actual de ${n} es bajo; activar valor con evidencia de impacto antes de invertir esfuerzo de gestión.`;
  out.push({ dim: 'Interés', nivel: nivel(intr), color: '#2A6FDB', text: tt });
  // Capacidades de gestión
  let tc;
  if (cap >= 8) tc = `La Fundación cuenta con recursos y capacidades sólidas para agenciar esta relación, lo que permite un relacionamiento proactivo y sostenido.`;
  else if (cap >= 6) tc = `Existen capacidades adecuadas para gestionar la relación con ${n}; conviene formalizar responsables y rutinas de seguimiento.`;
  else if (cap >= 4) tc = `Las capacidades para agenciar esta alianza son moderadas; priorizar los momentos de mayor retorno para no dispersar esfuerzos.`;
  else tc = `Las capacidades internas para gestionar esta alianza son limitadas; asignar un responsable claro o apoyarse en aliados técnicos antes de escalar.`;
  out.push({ dim: 'Capacidades', nivel: nivel(cap), color: '#1F8A5B', text: tc });
  return out;
}

/* ---- Matriz influencia-interés (gráfico vivo + calificación) ---- */
function AliMatriz({ D, patch, isAdmin, initialSel }) {
  const matriz = (D.matriz || []).filter(m => m.id && m.nombre);
  const [selId, setSelId] = React.useState(initialSel || (matriz[0] ? matriz[0].id : null));
  React.useEffect(() => { if (initialSel) setSelId(initialSel); }, [initialSel]);
  const sel = matriz.find(m => m.id === selId);
  function setRating(id, k, v) { patch('matriz', matriz.map(m => m.id === id ? { ...m, [k]: v, cuadrante: cuadFromVals(k==='poder'?v:m.poder, k==='interes'?v:m.interes) } : m)); }
  function cuadFromVals(p, i) { return _cf(p, i); }

  return (
    <div className="dash-row" style={{ gridTemplateColumns: '1.4fr 1fr' }}>
      <div className="col-card">
        <h4>Matriz de influencia e interés · gráfico vivo</h4>
        <window.__aliHelpers.PIScatter matriz={matriz} onPick={setSelId} selectedId={selId} height={430} />
        <div className="ali-quad-legend">
          {Object.entries(_cc).map(([k,c]) => <span key={k}><span className="sw" style={{ background:c }}></span>{k}</span>)}
          <span style={{ marginLeft:'auto', color:'var(--ink-4)' }}><span className="sw" style={{ background:'var(--ink-4)', width:14, height:14, borderRadius:'50%' }}></span>Tamaño = capacidades de gestión</span>
        </div>
      </div>
      <div className="col-card">
        <h4>Calificación del aliado</h4>
        {!sel ? <div className="subtle">Selecciona un punto en la matriz.</div> : (
          <div>
            <select className="ali-select" style={{ width:'100%', marginBottom:12 }} value={selId} onChange={e=>setSelId(e.target.value)}>
              {matriz.map(m => <option key={m.id} value={m.id}>{m.nombre}</option>)}
            </select>
            <div style={{ display:'flex', gap:8, marginBottom:10 }}>
              <span className="badge" style={{ background:'color-mix(in srgb, '+(_cc[_cf(sel.poder,sel.interes)]||'#888')+' 15%, transparent)', color:_cc[_cf(sel.poder,sel.interes)]||'#888' }}><span className="dot"></span>{_cf(sel.poder, sel.interes)}</span>
              <span className="weight-pill">Score {sel.poder * sel.interes}</span>
            </div>
            <div className="ali-rate">
              <label>Influencia <strong>{sel.poder}</strong></label>
              <input type="range" min="1" max="10" step="1" value={sel.poder} disabled={!isAdmin} onChange={e=>setRating(sel.id,'poder',+e.target.value)} style={{ accentColor:'var(--purple)' }} />
            </div>
            <div className="ali-rate">
              <label>Interés <strong>{sel.interes}</strong></label>
              <input type="range" min="1" max="10" step="1" value={sel.interes} disabled={!isAdmin} onChange={e=>setRating(sel.id,'interes',+e.target.value)} style={{ accentColor:'var(--purple)' }} />
            </div>
            <div className="ali-rate">
              <label>Capacidades de gestión <strong>{sel.capacidad === undefined ? 5 : sel.capacidad}</strong></label>
              <input type="range" min="1" max="10" step="1" value={sel.capacidad === undefined ? 5 : sel.capacidad} disabled={!isAdmin} onChange={e=>setRating(sel.id,'capacidad',+e.target.value)} style={{ accentColor:'var(--green-deep)' }} />
              <span className="subtle" style={{ marginTop:2 }}>Recursos y capacidades FMO para agenciar la relación · define el tamaño de la burbuja.</span>
            </div>
            <div className="ali-estrategia">
              <div className="ali-estrategia-t">Estrategia recomendada</div>
              {_ce[_cf(sel.poder, sel.interes)]}
            </div>
            <div className="ali-interp">
              <div className="ali-estrategia-t" style={{ marginBottom: 6 }}>Análisis por dimensión</div>
              {aliInterpretaciones(sel).map((it, i) => (
                <div key={i} className="ali-interp-row">
                  <span className="ali-interp-dim" style={{ color: it.color }}>{it.dim}<span className="ali-interp-lvl">{it.nivel}</span></span>
                  <span className="ali-interp-txt">{it.text}</span>
                </div>
              ))}
            </div>
            {sel.notas && <div className="subtle" style={{ marginTop:10 }}><strong>Notas:</strong> {sel.notas}</div>}
            {!isAdmin && <div className="subtle" style={{ marginTop:8 }}>Solo Dirección puede recalificar.</div>}
          </div>
        )}
      </div>
    </div>
  );
}

/* ---- Seguimiento (interacciones + compromisos) ---- */
function AliSeguimiento({ D, patch, isAdmin }) {
  const seg = D.seguimiento || [];
  const com = D.compromisos || [];
  const base = D.aliados || [];
  const [sub, setSub] = React.useState('bitacora');
  const [editInt, setEditInt] = React.useState(null);
  const [editCom, setEditCom] = React.useState(null);

  const today = new Date('2026-07-06');
  function diasRestantes(f) { if (!f) return null; return Math.round((new Date(f+'T12:00:00') - today) / 86400000); }
  const pend = com.filter(c => /pendiente|proceso/i.test(c.estado)).length;
  const vencidos = com.filter(c => { const d = diasRestantes(c.fechaLimite); return d !== null && d < 0 && !/cumplido|cancelado/i.test(c.estado); }).length;

  function saveInt(rec) {
    const ali = base.find(a => a.id === rec.aliadoId);
    rec.aliado = ali ? ali.nombre : rec.aliado || '';
    if (rec.id) patch('seguimiento', seg.map(s => s.id === rec.id ? rec : s));
    else patch('seguimiento', [{ ...rec, id: 'INT-' + String(seg.length+1).padStart(4,'0') }, ...seg]);
    setEditInt(null);
  }
  function saveCom(rec) {
    const ali = base.find(a => a.id === rec.aliadoId);
    rec.aliado = ali ? ali.nombre : rec.aliado || '';
    if (rec.id) patch('compromisos', com.map(c => c.id === rec.id ? rec : c));
    else patch('compromisos', [{ ...rec, id: 'COM-' + String(com.length+1).padStart(4,'0') }, ...com]);
    setEditCom(null);
  }
  function delInt(id) { if (confirm('¿Eliminar interacción?')) patch('seguimiento', seg.filter(s=>s.id!==id)); }
  function delCom(id) { if (confirm('¿Eliminar compromiso?')) patch('compromisos', com.filter(c=>c.id!==id)); }

  return (
    <div>
      <div className="kpi-row" style={{ gridTemplateColumns:'repeat(auto-fit, minmax(120px, 1fr))', marginBottom:14 }}>
        <div className="kpi"><div className="kpi-accent" style={{ background:'var(--purple)' }}></div><div className="kpi-label">Interacciones</div><div className="kpi-value">{seg.length}</div><div className="kpi-foot">registradas en bitácora</div></div>
        <div className="kpi"><div className="kpi-accent" style={{ background:'var(--green-deep)' }}></div><div className="kpi-label">Compromisos</div><div className="kpi-value">{com.length}</div><div className="kpi-foot">{pend} en curso</div></div>
        <div className="kpi warn"><div className="kpi-accent"></div><div className="kpi-label">Vencidos</div><div className="kpi-value">{vencidos}</div><div className="kpi-foot">requieren gestión</div></div>
        <div className="kpi"><div className="kpi-accent" style={{ background:'#0A3C63' }}></div><div className="kpi-label">Aliados con actividad</div><div className="kpi-value">{new Set(seg.map(s=>s.aliadoId)).size}</div><div className="kpi-foot">en seguimiento</div></div>
      </div>

      <div className="filter-row" style={{ marginBottom:14 }}>
        <div className="tabs" style={{ border:'none', margin:0 }}>
          <button className={`tab ${sub==='bitacora'?'active':''}`} onClick={()=>setSub('bitacora')}>Bitácora de interacciones · {seg.length}</button>
          <button className={`tab ${sub==='compromisos'?'active':''}`} onClick={()=>setSub('compromisos')}>Compromisos · {com.length}</button>
        </div>
        <div className="spacer"></div>
        {isAdmin && sub==='bitacora' && <button className="btn accent" onClick={()=>setEditInt({ fecha:'2026-07-06' })}><Icon name="plus" size={12} /> Registrar interacción</button>}
        {isAdmin && sub==='compromisos' && <button className="btn accent" onClick={()=>setEditCom({ estado:'Pendiente' })}><Icon name="plus" size={12} /> Nuevo compromiso</button>}
      </div>

      {sub === 'bitacora' && (
        <div style={{ display:'flex', flexDirection:'column', gap:10 }}>
          {seg.slice().sort((a,b)=>(b.fecha||'').localeCompare(a.fecha||'')).map(s => (
            <div key={s.id} className="ali-int-card" onClick={()=>isAdmin && setEditInt(s)} style={{ cursor:isAdmin?'pointer':'default' }}>
              <div className="ali-int-date"><div className="d">{(s.fecha||'').slice(8,10)||'—'}</div><div className="m">{mesCorto(s.fecha)}</div></div>
              <div style={{ flex:1, minWidth:0 }}>
                <div style={{ display:'flex', alignItems:'center', gap:8, flexWrap:'wrap' }}>
                  <strong style={{ fontSize:13 }}>{s.aliado}</strong>
                  <span className="badge idle"><span className="dot"></span>{s.tipo}</span>
                  <span className="subtle">{s.responsable}</span>
                </div>
                <div style={{ fontSize:12.5, fontWeight:600, margin:'3px 0' }}>{s.tema}</div>
                <div style={{ fontSize:12, color:'var(--ink-2)', lineHeight:1.5 }}>{s.resumen}</div>
                {s.acuerdos && <div className="ali-int-sub"><Icon name="check" size={11} /> <span><strong>Acuerdos:</strong> {s.acuerdos}</span></div>}
                {s.proximos && <div className="ali-int-sub"><Icon name="flag" size={11} /> <span><strong>Próximos pasos:</strong> {s.proximos}</span></div>}
              </div>
              {isAdmin && window.fmoPuedeEliminar && window.fmoPuedeEliminar() && <button className="icon-btn danger" onClick={e=>{e.stopPropagation(); delInt(s.id);}} title="Eliminar"><Icon name="trash" size={13} /></button>}
            </div>
          ))}
          {seg.length===0 && <div className="empty">Sin interacciones registradas.</div>}
        </div>
      )}

      {sub === 'compromisos' && (
        <div className="section" style={{ overflowX:'auto' }}>
          <table className="act-table">
            <thead><tr><th style={{width:80}}>ID</th><th>Compromiso</th><th>Aliado</th><th>Responsable</th><th style={{width:110}}>Fecha límite</th><th style={{width:96}}>Días</th><th style={{width:120}}>Estado</th><th style={{width:40}}></th></tr></thead>
            <tbody>
              {com.slice().sort((a,b)=>(a.fechaLimite||'').localeCompare(b.fechaLimite||'')).map(c => {
                const d = diasRestantes(c.fechaLimite); const done = /cumplido|cancelado/i.test(c.estado);
                return (
                  <tr key={c.id} style={{ cursor:isAdmin?'pointer':'default' }} onClick={()=>isAdmin && setEditCom(c)}>
                    <td style={{ fontVariantNumeric:'tabular-nums', color:'var(--ink-4)' }}>{c.id}</td>
                    <td className="act-name">{c.descripcion}<div className="subtle" style={{ fontWeight:400 }}>{c.origen}</div></td>
                    <td style={{ fontSize:11.5 }}>{c.aliado}</td>
                    <td style={{ fontSize:11 }}>{c.responsable}</td>
                    <td style={{ fontSize:11.5, color:'var(--ink-3)' }}>{c.fechaLimite||'—'}</td>
                    <td>{d===null||done ? <span className="subtle">—</span> : <span className="weight-pill" style={{ background: d<0?'#FCE3E3':(d<7?'#FDEDD3':'var(--surface-2)'), color: d<0?'#E04A4A':(d<7?'#A66100':'var(--ink-3)') }}>{d<0?`${Math.abs(d)}d vencido`:`${d}d`}</span>}</td>
                    <td><span className="badge" style={{ background:'color-mix(in srgb, '+(_pc[c.estado]||'#888')+' 15%, transparent)', color:_pc[c.estado]||'#888' }}><span className="dot" style={{ background:_pc[c.estado]||'#888' }}></span>{c.estado}</span></td>
                    <td>{isAdmin && window.fmoPuedeEliminar && window.fmoPuedeEliminar() && <button className="icon-btn danger" onClick={e=>{e.stopPropagation(); delCom(c.id);}} title="Eliminar"><Icon name="trash" size={13} /></button>}</td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}

      {editInt && <AliIntModal rec={editInt} base={base} tip={D.tipologias||{}} onSave={saveInt} onClose={()=>setEditInt(null)} />}
      {editCom && <AliComModal rec={editCom} base={base} tip={D.tipologias||{}} onSave={saveCom} onClose={()=>setEditCom(null)} />}
    </div>
  );
}
function mesCorto(iso) { if(!iso) return ''; const M=['ene','feb','mar','abr','may','jun','jul','ago','sep','oct','nov','dic']; return M[(+iso.slice(5,7))-1]||''; }

function AliIntModal({ rec, base, tip, onSave, onClose }) {
  const [f, setF] = React.useState({ tipo:'', responsable:'', ...rec });
  const set = (k,v)=>setF(p=>({...p,[k]:v}));
  return (
    <div className="modal-back" onClick={onClose}><div className="modal" style={{ width:560, maxWidth:'94vw' }} onClick={e=>e.stopPropagation()}>
      <h3>{rec.id ? 'Editar interacción' : 'Registrar interacción'}</h3>
      <div className="form-grid">
        <AliField label="Fecha"><input type="date" value={f.fecha||''} onChange={e=>set('fecha',e.target.value)} /></AliField>
        <AliField label="Aliado"><select className="ali-select" value={f.aliadoId||''} onChange={e=>set('aliadoId',e.target.value)}><option value="">—</option>{base.map(a=><option key={a.id} value={a.id}>{a.nombre}</option>)}</select></AliField>
        <AliField label="Tipo de interacción"><select className="ali-select" value={f.tipo||''} onChange={e=>set('tipo',e.target.value)}><option value="">—</option>{(tip['Tipo de interacción']||[]).map(o=><option key={o} value={o}>{o}</option>)}</select></AliField>
        <AliField label="Responsable interno"><select className="ali-select" value={f.responsable||''} onChange={e=>set('responsable',e.target.value)}><option value="">—</option>{(tip['Responsable interno FMO']||[]).map(o=><option key={o} value={o}>{o}</option>)}</select></AliField>
      </div>
      <AliField label="Tema / asunto"><input value={f.tema||''} onChange={e=>set('tema',e.target.value)} /></AliField>
      <AliField label="Resumen"><textarea rows={2} value={f.resumen||''} onChange={e=>set('resumen',e.target.value)} /></AliField>
      <AliField label="Acuerdos / compromisos generados"><textarea rows={2} value={f.acuerdos||''} onChange={e=>set('acuerdos',e.target.value)} /></AliField>
      <AliField label="Próximos pasos"><input value={f.proximos||''} onChange={e=>set('proximos',e.target.value)} /></AliField>
      <div style={{ display:'flex', justifyContent:'flex-end', gap:8, marginTop:14 }}><button className="btn" onClick={onClose}>Cancelar</button><button className="btn primary" disabled={!f.aliadoId||!f.tema} onClick={()=>onSave(f)}>Guardar</button></div>
    </div></div>
  );
}
function AliComModal({ rec, base, tip, onSave, onClose }) {
  const [f, setF] = React.useState({ estado:'Pendiente', ...rec });
  const set = (k,v)=>setF(p=>({...p,[k]:v}));
  return (
    <div className="modal-back" onClick={onClose}><div className="modal" style={{ width:560, maxWidth:'94vw' }} onClick={e=>e.stopPropagation()}>
      <h3>{rec.id ? 'Editar compromiso' : 'Nuevo compromiso'}</h3>
      <AliField label="Descripción del compromiso"><input value={f.descripcion||''} onChange={e=>set('descripcion',e.target.value)} autoFocus /></AliField>
      <div className="form-grid">
        <AliField label="Aliado"><select className="ali-select" value={f.aliadoId||''} onChange={e=>set('aliadoId',e.target.value)}><option value="">—</option>{base.map(a=><option key={a.id} value={a.id}>{a.nombre}</option>)}</select></AliField>
        <AliField label="Origen / responsable del compromiso"><input value={f.origen||''} onChange={e=>set('origen',e.target.value)} placeholder="FMO / Aliado" /></AliField>
        <AliField label="Responsable interno"><select className="ali-select" value={f.responsable||''} onChange={e=>set('responsable',e.target.value)}><option value="">—</option>{(tip['Responsable interno FMO']||[]).map(o=><option key={o} value={o}>{o}</option>)}</select></AliField>
        <AliField label="Fecha límite"><input type="date" value={f.fechaLimite||''} onChange={e=>set('fechaLimite',e.target.value)} /></AliField>
        <AliField label="Estado"><select className="ali-select" value={f.estado||''} onChange={e=>set('estado',e.target.value)}>{(tip['Estado del compromiso']||['Pendiente','En proceso','Cumplido','Vencido','Cancelado']).map(o=><option key={o} value={o}>{o}</option>)}</select></AliField>
      </div>
      <AliField label="Notas"><textarea rows={2} value={f.notas||''} onChange={e=>set('notas',e.target.value)} /></AliField>
      <div style={{ display:'flex', justifyContent:'flex-end', gap:8, marginTop:14 }}><button className="btn" onClick={onClose}>Cancelar</button><button className="btn primary" disabled={!f.descripcion||!f.aliadoId} onClick={()=>onSave(f)}>Guardar</button></div>
    </div></div>
  );
}

Object.assign(window, { AliVinculados, AliBaseDatos, AliMatriz, AliSeguimiento });
