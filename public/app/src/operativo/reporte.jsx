// Reporte semanal — dos sub-reportes: asignaciones (grilla horaria) y asistencias.
function Reporte({ data, setData, role, identity }) {
  const [tab, setTab] = React.useState('asignaciones');
  // 'direccion' (Dirección Ejecutiva) ve el reporte de TODO el equipo, igual que
  // Operaciones, pero sin acciones de envío ni edición.
  const vistaEquipo = role === 'admin' || role === 'direccion' || role === 'coord';
  const profName = !vistaEquipo ? identity : null;
  return (
    <>
      <div className="page-header">
        <div>
          <h1 className="page-title">{vistaEquipo ? 'Reporte semanal' : 'Mi reporte semanal'}</h1>
          <p className="page-subtitle">Asignaciones realizadas y asistencia de estudiantes por formación</p>
        </div>
      </div>
      <div className="mo-tabs">
        <button className={`mo-tab ${tab === 'asignaciones' ? 'active' : ''}`} onClick={() => setTab('asignaciones')}>Reporte semanal de asignaciones</button>
        <button className={`mo-tab ${tab === 'asistencias' ? 'active' : ''}`} onClick={() => setTab('asistencias')}>Reporte de asistencias</button>
      </div>
      {tab === 'asignaciones'
        ? <ReporteAsignaciones data={data} setData={setData} role={role} identity={identity} />
        : <ReporteAsistencias data={data} setData={setData} role={role} identity={identity} />}
    </>
  );
}

// Reporte semanal de asignaciones — grilla tipo horario (Lun-Sáb).
function ReporteAsignaciones({ data, setData, role, identity }) {
  const { HOUR_CATS, PROGRAM_META } = window;
  const docentes = data.profesionales;
  const [prof, setProf] = React.useState(() => identity || docentes[0]?.nombre || '');
  const [base, setBase] = React.useState(() => window.mondayOf(new Date()));
  const [editing, setEditing] = React.useState(null);

  const days = ['Lunes', 'Martes', 'Miércoles', 'Jueves', 'Viernes', 'Sábado'];
  const daysShort = ['Lun', 'Mar', 'Mié', 'Jue', 'Vie', 'Sáb'];
  // Filas de 6:00 a 19:00, con línea a la media hora.
  const HOURS = []; for (let h = 6; h <= 18; h++) HOURS.push(h);
  const wk = window.weekKey(base);
  const fmtHour = h => { const h0 = Math.floor(h), mi = Math.round((h - h0) * 60); const ap = h0 >= 12 ? 'pm' : 'am'; const hh = h0 > 12 ? h0 - 12 : h0; return mi ? `${hh}:${String(mi).padStart(2, '0')}${ap}` : `${hh}${ap}`; };

  const reportes = data.reportes || {};
  const slots = (reportes[prof] && reportes[prof][wk]) || [];

  function commit(next) {
    setData(d => {
      const r = { ...(d.reportes || {}) };
      r[prof] = { ...(r[prof] || {}), [wk]: next };
      return { ...d, reportes: r };
    });
  }
  function saveSlot(s) { commit([...slots.filter(x => x.id !== s.id), s]); setEditing(null); }
  function deleteSlot(id) { commit(slots.filter(x => x.id !== id)); setEditing(null); }

  // Totals
  const reportedH = slots.reduce((s, x) => s + (x.end - x.start), 0);
  const gridCells = HOURS.length * 6;
  const filledCells = slots.reduce((s, x) => s + (x.end - x.start), 0);
  const dispH = gridCells - filledCells;
  const catTotals = {};
  HOUR_CATS.forEach(c => catTotals[c.id] = 0);
  slots.forEach(s => { catTotals[s.cat] = (catTotals[s.cat] || 0) + (s.end - s.start); });

  return (
    <>
      <div className="filter-bar">
        {role === 'admin' || role === 'direccion' || role === 'coord' ? (
          <select className="select" style={{maxWidth:240}} value={prof} onChange={e => setProf(e.target.value)}>
            {docentes.map(p => <option key={p.nombre} value={p.nombre}>{p.nombre}</option>)}
          </select>
        ) : (
          <div className="rep-whoami"><MOAvatar name={prof} size={24}/> <strong>{prof}</strong></div>
        )}
        <div className="wsch-nav" style={{flex:1}}>
          <button className="btn sm" onClick={() => { const b = new Date(base); b.setDate(b.getDate()-7); setBase(b); }}>‹ Semana anterior</button>
          <div className="wsch-range">{window.fmtWeekRange(base)}</div>
          <button className="btn sm" onClick={() => { const b = new Date(base); b.setDate(b.getDate()+7); setBase(b); }}>Semana siguiente ›</button>
          <button className="btn sm ghost" onClick={() => setBase(window.mondayOf(new Date()))}>Esta semana</button>
        </div>
        {role !== 'direccion' && <button className="btn primary"><MOIcon.check/> Enviar</button>}
      </div>

      <div className="grid g-side">
        <div>
          <div className="wsch-grid" style={{gridTemplateColumns:`52px repeat(6, 1fr)`}}>
            <div className="wsch-corner"></div>
            {days.map((d, i) => <div key={d} className="wsch-dayhead"><span className="d-long">{d}</span><span className="d-short">{daysShort[i]}</span></div>)}
            {HOURS.map(h => (
              <React.Fragment key={h}>
                <div className="wsch-hour">{fmtHour(h)}</div>
                {days.map((d, di) => {
                  // Bloques que empiezan a la media hora (p. ej. 6:30) se dibujan desde su fila.
                  const slot = slots.find(s => s.day === di && s.start < h + 1 && s.end > h);
                  const isStart = slot && Math.floor(slot.start) === h;
                  if (slot && !isStart) return <div key={d} className="wsch-cell occupied" />;
                  if (slot && isStart) {
                    const span = slot.end - slot.start;
                    const topFrac = slot.start - h;
                    const crossings = Math.max(0, Math.floor(slot.end - 1e-6) - Math.floor(slot.start));
                    const cat = HOUR_CATS.find(c => c.id === slot.cat);
                    const col = cat ? cat.color : '#7b2cbf';
                    return (
                      <div key={d} className="wsch-cell" style={{position:'relative'}}>
                        <div className="wsch-block" style={{top:`calc(${topFrac} * 100% + 1px)`, bottom:'auto', height:`calc(${span} * 100% + ${crossings}px - 2px)`, background:`color-mix(in srgb, ${col} 18%, transparent)`, borderLeft:`3px solid ${col}`}}
                          onClick={(e)=>{e.stopPropagation(); if (role !== 'direccion') setEditing(slot);}}>
                          <div className="wsch-block-prog" style={{color:col}}>{cat ? cat.label : 'Actividad'}</div>
                          {slot.label && <div className="wsch-block-lbl">{slot.label}</div>}
                          {slot.municipio && <div className="wsch-block-muni">{slot.municipio}</div>}
                          <div className="wsch-block-time">{fmtHour(slot.start)}–{fmtHour(slot.end)}{slot.asistentes?` · ${slot.asistentes}`:''}</div>
                        </div>
                      </div>
                    );
                  }
                  return <div key={d} className="wsch-cell wsch-free disp" title={role === 'direccion' ? 'Disponible' : 'Disponible — clic para reportar'}
                    onClick={(e) => { if (role === 'direccion') return; const m = e.nativeEvent.offsetY > e.currentTarget.clientHeight / 2 ? 0.5 : 0; setEditing({ id:'new-'+Date.now(), day:di, start:h+m, end:Math.min(h+m+1,19), cat:'formacion', label:'', municipio:'', asistentes:0 }); }} />;
                })}
              </React.Fragment>
            ))}
          </div>
          <div className="rep-hint"><span className="rep-hint-sw"/> Las franjas en blanco se reportan como <strong>Disponibles</strong></div>
        </div>

        <div>
          <div className="card" style={{marginBottom:12}}>
            <div className="card-title">Resumen de la semana</div>
            <div style={{display:'flex', gap:14, marginBottom:12}}>
              <div><div style={{fontSize:28, fontWeight:700}}>{reportedH}</div><div className="muted small">horas reportadas</div></div>
              <div style={{borderLeft:'1px solid var(--border)', paddingLeft:14}}><div style={{fontSize:28, fontWeight:700, color:'var(--fg-subtle)'}}>{dispH}</div><div className="muted small">franjas disponibles</div></div>
            </div>
            <div className="hbar">
              {HOUR_CATS.map(c => (catTotals[c.id]||0) > 0 ? <div key={c.id} className="hbar-row" style={{gridTemplateColumns:'130px 1fr 34px'}}>
                <div className="hbar-label small" style={{fontSize:11}}>{c.label}</div>
                <div className="hbar-track"><div className="hbar-fill" style={{width:`${(catTotals[c.id]/Math.max(reportedH,1))*100}%`, background:c.color}}/></div>
                <div className="hbar-val">{catTotals[c.id]}h</div>
              </div> : null)}
              {reportedH === 0 && <div className="muted small">Aún no has reportado franjas esta semana.</div>}
            </div>
          </div>
          <div className="card">
            <div className="card-title">Tipos de actividad</div>
            <div className="tl-legend" style={{gridTemplateColumns:'1fr 1fr'}}>
              {HOUR_CATS.map(c => <div key={c.id} className="tl-legend-item">
                <span className="sw" style={{background:c.color}}/>{c.label}
              </div>)}
            </div>
          </div>
        </div>
      </div>

      {editing && <ReportSlotModal slot={editing} days={days} cats={HOUR_CATS}
        munis={Object.keys(window.MUNI_COORDS)}
        onSave={saveSlot}
        onDelete={editing.id && !String(editing.id).startsWith('new-') && window.fmoPuedeEliminar && window.fmoPuedeEliminar() ? () => deleteSlot(editing.id) : null}
        onClose={() => setEditing(null)} />}
    </>
  );
}

function ReportSlotModal({ slot, days, cats, munis, onSave, onDelete, onClose }) {
  const [f, setF] = React.useState({ ...slot });
  const [soporte, setSoporte] = React.useState(slot.soporte || false);
  const set = (k, v) => setF(p => ({ ...p, [k]: v }));
  // Opciones cada 30 minutos, de 6:00 a 19:00.
  const HOURS = []; for (let h = 6; h <= 19; h += 0.5) HOURS.push(h);
  const fmtHour = h => { const h0 = Math.floor(h), mi = Math.round((h - h0) * 60); const ap = h0 >= 12 ? 'pm' : 'am'; const hh = h0 > 12 ? h0 - 12 : h0; return `${hh}:${String(mi).padStart(2, '0')} ${ap}`; };
  const isForm = f.cat === 'formacion';
  return (
    <Modal open={true} onClose={onClose} title={String(slot.id).startsWith('new-') ? 'Reportar franja' : 'Editar reporte'}>
      <div className="field" style={{marginBottom:10}}><label>Día</label>
        <select className="select" value={f.day} onChange={e => set('day', +e.target.value)}>
          {days.map((d, i) => <option key={d} value={i}>{d}</option>)}
        </select>
      </div>
      <div className="grid g-2" style={{marginBottom:10}}>
        <div className="field"><label>Desde</label>
          <select className="select" value={f.start} onChange={e => { const v=+e.target.value; set('start', v); if (f.end<=v) set('end', Math.min(v+1,19)); }}>
            {HOURS.map(h => <option key={h} value={h}>{fmtHour(h)}</option>)}
          </select></div>
        <div className="field"><label>Hasta</label>
          <select className="select" value={f.end} onChange={e => set('end', +e.target.value)}>
            {HOURS.filter(h => h > f.start).map(h => <option key={h} value={h}>{fmtHour(h)}</option>)}
          </select></div>
      </div>
      <div className="field" style={{marginBottom:10}}><label>¿Qué hiciste? (tipo de actividad)</label>
        <select className="select" value={f.cat} onChange={e => set('cat', e.target.value)}>
          {cats.map(c => <option key={c.id} value={c.id}>{c.label}</option>)}
        </select>
      </div>
      <div className="field" style={{marginBottom:10}}><label>Detalle / institución</label>
        <input className="input" value={f.label} onChange={e => set('label', e.target.value)} placeholder="Ej. IE Marina Orth · Club de robótica"/>
      </div>
      <div className="grid g-2" style={{marginBottom: isForm ? 10 : 14}}>
        <div className="field"><label>Municipio</label>
          <select className="select" value={f.municipio} onChange={e => set('municipio', e.target.value)}>
            <option value="">—</option>
            {munis.map(m => <option key={m} value={m}>{m}</option>)}
          </select></div>
        {isForm && <div className="field"><label>N° asistentes</label>
          <input type="number" className="input" value={f.asistentes||0} onChange={e => set('asistentes', +e.target.value)}/></div>}
      </div>
      {isForm && <div className="field" style={{marginBottom:14}}><label>Soporte de asistencia</label>
        <button className="btn" style={{width:'fit-content'}} onClick={() => setSoporte(true)}><MOIcon.upload/> {soporte ? '✓ soporte-asistencia.pdf' : 'Cargar archivo'}</button>
      </div>}
      <div style={{display:'flex', gap:8, justifyContent:'space-between'}}>
        <div>{onDelete && <button className="btn danger" onClick={onDelete}><MOIcon.trash/> Eliminar</button>}</div>
        <div style={{display:'flex', gap:8}}>
          <button className="btn" onClick={onClose}>Cancelar</button>
          <button className="btn primary" onClick={() => onSave({ ...f, soporte })}><MOIcon.check/> Guardar</button>
        </div>
      </div>
    </Modal>
  );
}

function ReporteAsistencias({ data, setData, role, identity }) {
  const { PROGRAM_META } = window;
  const docentes = data.profesionales;
  const [prof, setProf] = React.useState(() => identity || docentes[0]?.nombre || '');

  // Asignaciones de este profesional. Se compara el nombre COMPLETO: filtrar
  // por nombre de pila mezclaba las asignaciones de personas que lo comparten
  // (p. ej. dos "Jorge"), y además dejaba fuera las creadas desde el formulario
  // de proyecto si el nombre venía con otro espaciado.
  const norm = x => (x || '').toString().trim().toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '');
  const asignaciones = (data.projects || []).filter(p => p.persona && norm(p.persona) === norm(prof));
  const [selId, setSelId] = React.useState('');
  const sel = asignaciones.find(a => a.id === selId) || asignaciones[0];
  const grupoId = sel ? sel.id : '';
  const isTeach = /teachlabs/i.test((sel && sel.programa) || '');
  const unidad = isTeach ? 'Profesor' : 'Estudiante';

  // Attendance store: data.asistencias[grupoId] = { roster:[{id,nombre,estado,vinculacion}], fechas:[ISO], marks:{studentId:{fecha:bool}} }
  const asis = data.asistencias || {};
  const grupo = asis[grupoId] || { roster: [], fechas: [], marks: {} };

  /* Modo de registro. "nominal" (el listado general) es el privilegiado y el
     default; "grueso" es la alternativa para quien solo puede reportar la
     cifra total de asistentes por sesión. El puente lee ambos. */
  const [modo, setModo] = React.useState('nominal');
  const [showAddStudent, setShowAddStudent] = React.useState(false);
  const [showAddFecha, setShowAddFecha] = React.useState(false);

  function mutate(fn) {
    setData(d => {
      const a = { ...(d.asistencias || {}) };
      const g = a[grupoId] ? JSON.parse(JSON.stringify(a[grupoId])) : { roster: [], fechas: [], marks: {} };
      fn(g);
      a[grupoId] = g;
      return { ...d, asistencias: a };
    });
  }
  /* Genera la lista base con los cupos previstos de la asignación. Se invoca
     SOLO desde el botón: antes corría al abrir el reporte y fabricaba
     10-12 "Estudiante N" que luego se horneaban como si fueran datos reales. */
  function generarListaBase() {
    if (!sel) return;
    const n = sel.estudiantes || 12;
    if (grupo.roster.length > 0 && !confirm(`Ya hay ${grupo.roster.length} registros. ¿Reemplazarlos por una lista nueva de ${n}?`)) return;
    mutate(g => {
      g.roster = [];
      g.marks = {};
      for (let i = 1; i <= n; i++) g.roster.push({ id: 'e' + i, nombre: `${isTeach ? 'Profesor' : 'Estudiante'} ${i}`, estado: 'activo', vinculacion: 'matricula', aCargo: 0 });
    });
  }

  function toggleMark(sid, fecha) {
    mutate(g => { g.marks[sid] = g.marks[sid] || {}; g.marks[sid][fecha] = !g.marks[sid][fecha]; });
  }
  function addStudent(nombre, vinculacion) {
    mutate(g => { g.roster.push({ id: 'e' + Date.now(), nombre, estado: 'activo', vinculacion }); });
    setShowAddStudent(false);
  }
  /* Total grueso por sesión: se guarda aparte del listado nominal para no
     destruirlo; el puente privilegia las marcas y solo cae al total cuando
     no hay ninguna. */
  function setTotalSesion(fecha, raw) {
    const n = raw === '' ? null : Math.max(0, parseInt(raw, 10) || 0);
    mutate(g => {
      if (!g.totales) g.totales = {};
      if (n === null) delete g.totales[fecha]; else g.totales[fecha] = n;
    });
  }
  const totalDe = f => {
    const t = grupo.totales && grupo.totales[f];
    if (typeof t === 'number') return t;
    const activos = grupo.roster.filter(s => s.estado === 'activo');
    return activos.filter(s => grupo.marks[s.id] && grupo.marks[s.id][f]).length;
  };
  const esTotalManual = f => typeof (grupo.totales && grupo.totales[f]) === 'number';

  function setStudentField(sid, k, v) { mutate(g => { const s = g.roster.find(x => x.id === sid); if (s) s[k] = v; }); }
  function removeStudent(sid) { mutate(g => { g.roster = g.roster.filter(x => x.id !== sid); delete g.marks[sid]; }); }
  function addFecha(fecha) { if (!fecha) return; mutate(g => { if (!g.fechas.includes(fecha)) { g.fechas.push(fecha); g.fechas.sort(); } }); setShowAddFecha(false); }
  function removeFecha(fecha) { mutate(g => { g.fechas = g.fechas.filter(f => f !== fecha); g.roster.forEach(s => { if (g.marks[s.id]) delete g.marks[s.id][fecha]; }); }); }

  // Vuelca el conteo de presentes a la parrilla general de asistencia. Lo que
  // no se puede emparejar automáticamente se informa en vez de silenciarse.
  const [volcado, setVolcado] = React.useState(null);
  React.useEffect(() => { setVolcado(null); }, [grupoId]);
  function elegirFila(op) {
    window.fijarMapeoAsistencia(grupoId, op.registroId, op.nivel || 'primaria');
    enviarAParrilla(false);
  }
  function enviarAParrilla(forzar) {
    if (forzar === true) {} else forzar = false;
    const an = window.analizarReportesAsistencia(data);
    const miManual = an.manuales.find(x => x.grupoId === grupoId);
    if (miManual) { setVolcado({ ok: false, motivo: miManual.motivo, opciones: miManual.opciones || [] }); return; }
    const misCeldas = (an.celdas || []).filter(c => c.grupos.includes(grupoId));
    if (!misCeldas.length) { setVolcado({ ok: false, motivo: 'Aún no hay fechas con asistencia marcada que caigan en una semana de la parrilla.' }); return; }
    const r = window.volcarReportesAParrilla(data, { forzar, grupoId });
    setVolcado({
      ok: true, n: r.aplicados, detalle: r.detalle,
      // Celdas que NO se escribieron por quedar incompletas o por bajar una
      // cifra de cohorte ya registrada: se piden confirmar, no se aplican solas.
      pendientes: (r.pendientes || []).filter(c => c.grupos.includes(grupoId)),
    });
  }

  const fmtF = iso => { const d = new Date(iso + 'T12:00:00'); const M = ['ene','feb','mar','abr','may','jun','jul','ago','sep','oct','nov','dic']; return `${d.getDate()} ${M[d.getMonth()]}`; };
  function pct(fecha) {
    const activos = grupo.roster.filter(s => s.estado === 'activo');
    if (!activos.length) return 0;
    const present = activos.filter(s => grupo.marks[s.id] && grupo.marks[s.id][fecha]).length;
    return Math.round((present / activos.length) * 100);
  }

  return (
    <>
      <div className="filter-bar">
        {role === 'admin' || role === 'direccion' || role === 'coord' ? (
          <select className="select" style={{maxWidth:220}} value={prof} onChange={e => { setProf(e.target.value); setSelId(''); }}>
            {docentes.map(p => <option key={p.nombre} value={p.nombre}>{p.nombre}</option>)}
          </select>
        ) : (
          <div className="rep-whoami"><MOAvatar name={prof} size={24}/> <strong>{prof}</strong></div>
        )}
        <select className="select" style={{maxWidth:340}} value={grupoId} onChange={e => setSelId(e.target.value)}>
          {asignaciones.length === 0 && <option value="">Sin asignaciones</option>}
          {asignaciones.map(a => <option key={a.id} value={a.id}>{a.nombre ? a.nombre + ' · ' : ''}{a.programa} · {a.institucion} ({a.municipio})</option>)}
        </select>
        <div className="spacer" style={{flex:1}}></div>
        {sel && (role !== 'direccion' && role !== 'coord') && <button className="btn primary" style={{whiteSpace:'nowrap', flexShrink:0}} onClick={() => enviarAParrilla(false)}><MOIcon.check/> Enviar asistencia a la parrilla</button>}
      </div>
      {volcado && (
        <div className={'rep-volcado ' + (volcado.ok && volcado.n > 0 ? 'ok' : volcado.ok && !(volcado.pendientes || []).length ? 'info' : 'warn')}>
          <div className="rep-volcado-h">
            <b>{volcado.ok
              ? (volcado.n > 0 ? `Enviado a la parrilla: ${volcado.n} ${volcado.n === 1 ? 'celda actualizada' : 'celdas actualizadas'}`
                 : (volcado.pendientes || []).length ? 'No se envió: hay cifras por confirmar' : 'La parrilla ya tiene estas cifras; no había cambios por enviar')
              : 'No se pudo enviar'}</b>
            <button className="icon-btn" title="Cerrar" onClick={() => setVolcado(null)}>×</button>
          </div>
          {!volcado.ok && <div className="small">{volcado.motivo}</div>}
          {!volcado.ok && (volcado.opciones || []).length > 0 && (
            <div className="rep-volcado-ops">
              {volcado.opciones.map((op, i) => <button key={i} className="btn sm" onClick={() => elegirFila(op)}>{op.actividad}{op.nivel && !/primaria|secundaria/i.test(op.actividad) ? ' · ' + op.nivel : ''}</button>)}
            </div>
          )}
          {volcado.ok && (volcado.detalle || []).length > 0 && <ul className="small">{volcado.detalle.map((d, i) => <li key={i}>{d}</li>)}</ul>}
          {volcado.ok && (volcado.pendientes || []).length > 0 && (
            <>
              <ul className="small">{volcado.pendientes.map((c, i) => <li key={i}>{c.motivoConfirmacion}</li>)}</ul>
              <button className="btn sm primary" onClick={() => enviarAParrilla(true)}>Enviar de todas formas</button>
            </>
          )}
        </div>
      )}

      {!sel ? (
        <div className="card"><div className="empty" style={{padding:'40px'}}>Este profesional no tiene espacios de formación asignados en la parrilla.</div></div>
      ) : (
        <>
          <div className="card" style={{marginBottom:12, display:'flex', alignItems:'center', gap:14, flexWrap:'wrap'}}>
            <ProgramDot programa={sel.programa} size={10}/>
            <div style={{flex:1, minWidth:180}}>
              <div style={{fontWeight:600}}>{sel.nombre || sel.institucion}</div>
              <div className="small muted">{sel.nombre ? sel.institucion + ' · ' : ''}{sel.programa} · {sel.municipio} · {sel.formato || 'Formación'}{sel.modalidad ? ' · ' + sel.modalidad : ''}</div>
            </div>
            <div className="att-legend">
              <span><span className="att-sw activo"></span>Activo</span>
              <span><span className="att-sw inasistente"></span>Inasistente</span>
              <span><span className="att-sw nuevo"></span>Nuevo estudiante</span>
            </div>
          </div>

          <div className="rep-modo">
            <div className="seg" style={{margin:0}}>
              <button className={modo==='nominal'?'active':''} onClick={()=>setModo('nominal')}>Listado nominal</button>
              <button className={modo==='grueso'?'active':''} onClick={()=>setModo('grueso')}>Solo total por sesión</button>
            </div>
            <span className="small muted">
              {modo==='nominal'
                ? 'Forma recomendada: marca la asistencia persona por persona y el total se calcula solo.'
                : 'Alternativa rápida: escribe únicamente cuántos asistieron en cada sesión. El total que escribas manda sobre las marcas del listado — útil cuando asisten personas que no están en la lista.'}
            </span>
          </div>

          {/* Dirección y Coordinación consultan la asistencia sin editarla. */}
          <fieldset className="ro-fieldset" disabled={role === 'direccion' || role === 'coord'}>
          {modo==='grueso' ? (
            <div className="card" style={{padding:0, overflow:'auto'}}>
              <table className="table att-table">
                <thead><tr>
                  <th style={{minWidth:150, position:'sticky', left:0}}>Sesión</th>
                  <th style={{width:150}}>Asistentes</th>
                  <th>Origen del dato</th>
                  <th style={{width:40}}></th>
                </tr></thead>
                <tbody>
                  {grupo.fechas.map(f => (
                    <tr key={f}>
                      <td className="name" style={{position:'sticky', left:0, background:'var(--bg-elev)'}}>{fmtF(f)}</td>
                      <td>
                        <input type="number" min="0" className="input" style={{width:110, height:28, textAlign:'right'}}
                          value={totalDe(f)} onChange={e => setTotalSesion(f, e.target.value)} />
                      </td>
                      <td className="small muted">
                        {esTotalManual(f)
                          ? <>Total cargado a mano{(() => {
                              const marcadas = grupo.roster.filter(x => x.estado === 'activo' && grupo.marks[x.id] && grupo.marks[x.id][f]).length;
                              return marcadas > 0 && marcadas !== grupo.totales[f]
                                ? <span className="rep-ovr"> · reemplaza las {marcadas} marcas del listado</span> : null;
                            })()}</>
                          : (grupo.roster.length ? 'Calculado del listado nominal' : 'Sin listado: escribe el total')}
                      </td>
                      <td>
                        {esTotalManual(f) && (role !== 'direccion' && role !== 'coord') && (
                          <button className="icon-btn" title="Volver al cálculo del listado" onClick={() => setTotalSesion(f, '')}>↺</button>
                        )}
                      </td>
                    </tr>
                  ))}
                  {grupo.fechas.length === 0 && (
                    <tr><td colSpan={4}><div className="empty" style={{padding:'26px 14px'}}>Añade una sesión con el botón «+» para registrar su total.</div></td></tr>
                  )}
                </tbody>
              </table>
              <div style={{padding:'10px 14px', borderTop:'1px solid var(--border)', display:'flex', gap:10, alignItems:'center', flexWrap:'wrap'}}>
                {(role !== 'direccion' && role !== 'coord') && <button className="btn sm" onClick={() => setShowAddFecha(true)}><MOIcon.plus/> Añadir sesión</button>}
                <span className="small muted">
                  {grupo.fechas.length} sesión{grupo.fechas.length!==1?'es':''} · el mayor total de cada semana es el que se envía a la parrilla
                </span>
              </div>
            </div>
          ) : (
          <div className="card" style={{padding:0, overflow:'auto'}}>
            <table className="table att-table">
              <thead>
                <tr>
                  <th style={{minWidth:180, position:'sticky', left:0}}>{unidad}</th>
                  <th style={{width:130}}>Estado</th>
                  <th style={{width:150}}>Tipo de ingreso</th>
                  {isTeach && <th style={{width:120}}>Estudiantes a cargo</th>}
                  {grupo.fechas.map(f => (
                    <th key={f} className="att-date">
                      <div>{fmtF(f)}</div>
                      <div className="att-pct">{pct(f)}%</div>
                      <button className="att-delf" title="Quitar fecha" onClick={() => removeFecha(f)}>×</button>
                    </th>
                  ))}
                  <th style={{width:40}}>
                    {(role !== 'direccion' && role !== 'coord') && <button className="icon-btn" title="Añadir fecha" onClick={() => setShowAddFecha(true)}><MOIcon.plus/></button>}
                  </th>
                </tr>
              </thead>
              <tbody>
                {grupo.roster.map(s => (
                  <tr key={s.id} className={s.estado === 'inasistente' ? 'att-row-out' : ''}>
                    <td className="name" style={{position:'sticky', left:0, background:'var(--bg-elev)'}}>
                      <span className={`att-vdot ${s.vinculacion}`} title={s.vinculacion === 'nuevo' ? 'Nuevo estudiante' : 'Matrícula original'}></span>
                      <input className="att-name-input" value={s.nombre} onChange={e => setStudentField(s.id, 'nombre', e.target.value)} />
                    </td>
                    <td>
                      <select className="select att-mini" value={s.estado} onChange={e => setStudentField(s.id, 'estado', e.target.value)}>
                        <option value="activo">Activo</option>
                        <option value="inasistente">Inasistente</option>
                      </select>
                    </td>
                    <td>
                      <select className="select att-mini" value={s.vinculacion} onChange={e => setStudentField(s.id, 'vinculacion', e.target.value)}>
                        <option value="matricula">Matrícula original</option>
                        <option value="nuevo">Nuevo estudiante</option>
                      </select>
                    </td>
                    {isTeach && <td>
                      <input type="number" min="0" className="input att-mini" style={{width:78}} value={s.aCargo || 0} onChange={e => setStudentField(s.id, 'aCargo', Math.max(0, +e.target.value || 0))} />
                    </td>}
                    {grupo.fechas.map(f => {
                      const on = grupo.marks[s.id] && grupo.marks[s.id][f];
                      return <td key={f} className="att-cell">
                        <button className={`att-check ${on ? 'on' : ''}`} onClick={() => toggleMark(s.id, f)} title={on ? 'Asistió' : 'Marcar asistencia'}>
                          {on ? <MOIcon.check/> : ''}
                        </button>
                      </td>;
                    })}
                    <td>
                      <button className="icon-btn danger" title="Quitar estudiante" onClick={() => removeStudent(s.id)}><MOIcon.trash/></button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
            <div style={{padding:'10px 14px', borderTop:'1px solid var(--border)'}}>
              {(role !== 'direccion' && role !== 'coord') && <button className="btn sm" onClick={() => setShowAddStudent(true)}><MOIcon.plus/> Añadir {unidad.toLowerCase()}</button>}
              {grupo.roster.length === 0 && (role !== 'direccion' && role !== 'coord') && (
                <button className="btn sm" style={{marginLeft:8}} onClick={generarListaBase}>
                  Generar lista de {sel && sel.estudiantes ? sel.estudiantes : 12} cupos
                </button>
              )}
              <span className="small muted" style={{marginLeft:12}}>{grupo.roster.length} {isTeach ? 'profesores' : 'estudiantes'} · {grupo.roster.filter(s=>s.estado==='activo').length} activos · {grupo.roster.filter(s=>s.vinculacion==='nuevo').length} nuevos{isTeach ? ` · ${grupo.roster.reduce((a,s)=>a+(parseInt(s.aCargo)||0),0)} estudiantes a cargo (indirectos)` : ''}</span>
            </div>
          </div>
          )}
          </fieldset>
        </>
      )}

      {showAddStudent && <AddStudentModal esProfesor={isTeach} onClose={() => setShowAddStudent(false)} onAdd={addStudent} />}
      {showAddFecha && <AddFechaModal onClose={() => setShowAddFecha(false)} onAdd={addFecha} />}
    </>
  );
}

function AddStudentModal({ onClose, onAdd, esProfesor }) {
  const [nombre, setNombre] = React.useState('');
  const [vinc, setVinc] = React.useState('nuevo');
  const unidad = esProfesor ? 'profesor' : 'estudiante';
  return (
    <Modal open={true} onClose={onClose} title={`Añadir ${unidad}`}>
      <div className="field" style={{marginBottom:10}}><label>Nombre del {unidad}</label>
        <input className="input" value={nombre} onChange={e => setNombre(e.target.value)} placeholder="Nombre y apellido" autoFocus/></div>
      <div className="field" style={{marginBottom:14}}><label>Tipo de ingreso</label>
        <select className="select" value={vinc} onChange={e => setVinc(e.target.value)}>
          <option value="matricula">Matrícula original</option>
          <option value="nuevo">Nuevo estudiante</option>
        </select></div>
      <div style={{display:'flex', gap:8, justifyContent:'flex-end'}}>
        <button className="btn" onClick={onClose}>Cancelar</button>
        <button className="btn primary" disabled={!nombre.trim()} onClick={() => onAdd(nombre.trim(), vinc)}><MOIcon.check/> Añadir</button>
      </div>
    </Modal>
  );
}

function AddFechaModal({ onClose, onAdd }) {
  const [fecha, setFecha] = React.useState('');
  return (
    <Modal open={true} onClose={onClose} title="Añadir fecha de formación">
      <div className="field" style={{marginBottom:14}}><label>Fecha</label>
        <input type="date" className="input" value={fecha} onChange={e => setFecha(e.target.value)} autoFocus/></div>
      <div style={{display:'flex', gap:8, justifyContent:'flex-end'}}>
        <button className="btn" onClick={onClose}>Cancelar</button>
        <button className="btn primary" disabled={!fecha} onClick={() => onAdd(fecha)}><MOIcon.check/> Añadir</button>
      </div>
    </Modal>
  );
}

Object.assign(window, { Reporte });
