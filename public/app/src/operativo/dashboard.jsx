// Dashboard general — foto operativa REAL del día (o de la semana) elegido.
// Todo sale de window.agendaOperativa (src/operativo/agenda_hoy.js): sesiones
// del calendario de cada profesional o del horario de sus asignaciones en
// implementación, cruzadas con la última asistencia reportada.
function MODashboard({ view, setView, data, onSelectMuni, role }) {
  const { PROGRAM_META } = window;
  const stats = data.stats;
  const [fecha, setFecha] = React.useState(() => new Date());
  const [asisTick, setAsisTick] = React.useState(0);
  const [verSinH, setVerSinH] = React.useState(false);
  React.useEffect(() => {
    const h = () => setAsisTick(t => t + 1);
    window.addEventListener('fmo-asistencia-changed', h);
    // Al cambiar de día con la app abierta, "hoy" se mueve solo.
    const iv = setInterval(() => setFecha(f => { const n = new Date(); return f.toDateString() !== n.toDateString() && Math.abs(n - f) < 36e5 * 30 ? n : f; }), 6e4);
    return () => { window.removeEventListener('fmo-asistencia-changed', h); clearInterval(iv); };
  }, []);
  const semana = view === 'weekly';
  const general = view === 'general';
  const ag = React.useMemo(() => window.agendaOperativa(data, fecha, semana ? 'semana' : 'dia'),
    [data.projects, data.horarios, data.formalProjects, fecha, semana, asisTick]);
  const selectorVista = (
    <div className="seg" style={{margin:0}}>
      <button className={view==='daily'?'active':''} onClick={()=>setView('daily')}>Diario</button>
      <button className={view==='weekly'?'active':''} onClick={()=>setView('weekly')}>Semanal</button>
      <button className={general?'active':''} onClick={()=>setView('general')}>General</button>
    </div>
  );
  if (general) return <MODashboardGeneral data={data} onSelectMuni={onSelectMuni} role={role} selector={selectorVista} />;

  const esHoy = fecha.toDateString() === new Date().toDateString();
  const DIAS = ['Lunes', 'Martes', 'Miércoles', 'Jueves', 'Viernes', 'Sábado', 'Domingo'];
  const MESES = ['enero', 'febrero', 'marzo', 'abril', 'mayo', 'junio', 'julio', 'agosto', 'septiembre', 'octubre', 'noviembre', 'diciembre'];
  const fTxt = d => `${d.getDate()} de ${MESES[d.getMonth()]}`;
  const finSem = new Date(ag.lunes); finSem.setDate(ag.lunes.getDate() + 5);
  const periodo = semana ? `Semana del ${fTxt(ag.lunes)} al ${fTxt(finSem)}` : `${DIAS[(fecha.getDay() + 6) % 7]} ${fTxt(fecha)}${esHoy ? ' · hoy' : ''}`;
  const MES3 = ['ene','feb','mar','abr','may','jun','jul','ago','sep','oct','nov','dic'];
  const corta = x => `${x.getDate()} ${MES3[x.getMonth()]}`;
  const hoyD = new Date();
  const semanaActual = window.weekKey(hoyD) === window.weekKey(fecha);
  const etiquetaFecha = semana
    ? `${semanaActual ? 'Esta semana · ' : ''}${corta(ag.lunes)} – ${corta(finSem)}`
    : `${esHoy ? 'Hoy · ' : ''}${DIAS[(fecha.getDay() + 6) % 7].slice(0, 3)} ${corta(fecha)}${fecha.getFullYear() !== hoyD.getFullYear() ? ' ' + fecha.getFullYear() : ''}`;
  const mover = n => setFecha(f => { const x = new Date(f); x.setDate(x.getDate() + n * (semana ? 7 : 1)); return x; });
  const cuando = semana ? 'esta semana' : (esHoy ? 'hoy' : 'ese día');

  const color = p => (PROGRAM_META[p] || {}).color || '#888';
  const donutData = Object.entries(ag.horasPorProg).map(([label, v]) => ({ label, value: Math.round(v * 10) / 10, color: color(label) })).sort((a, b) => b.value - a.value);
  const totalH = donutData.reduce((s, x) => s + x.value, 0);
  const munisActivos = new Set(ag.municipios.map(m => m.toLowerCase()));
  const munisMapa = (stats.munis || []).filter(m => munisActivos.has(String(m.nombre || '').toLowerCase()));
  const topProf = Object.entries(ag.horasPorPersona).map(([name, h]) => ({ name, h: Math.round(h * 10) / 10,
    prof: data.profesionales.find(p => p.nombre === name) })).sort((a, b) => b.h - a.h).slice(0, 8);
  const progsHeat = Object.keys(ag.matriz);
  const fmtH = h => h == null ? '' : `${Math.floor(h)}:${String(Math.round((h % 1) * 60)).padStart(2, '0')}`;
  const n = v => (v || 0).toLocaleString('es-CO');

  return (
    <>
      <div className="page-header">
        <div>
          <h1 className="page-title">Dashboard general</h1>
          <p className="page-subtitle">Operación {semana ? 'de la semana' : 'del día'} · {periodo}</p>
        </div>
        <div className="page-actions">
          <div className="seg" style={{margin:0}}>
            <button onClick={() => mover(-1)} title={semana ? 'Semana anterior' : 'Día anterior'}>‹</button>
            <button className={'dash-fecha' + (esHoy ? ' active' : '')} onClick={() => setFecha(new Date())} title={esHoy ? 'Mostrando hoy' : 'Volver a hoy'}>{etiquetaFecha}</button>
            <button onClick={() => mover(1)} title={semana ? 'Semana siguiente' : 'Día siguiente'}>›</button>
          </div>
          {selectorVista}
        </div>
      </div>

      <div className="kpi-grid">
        <StatBlock label="Cobertura directa" value={ag.directos} color="#013a52" sub={`Estudiantes en sesión ${cuando}`} />
        <StatBlock label="Estudiantes indirectos" value={ag.indirectos} color="#2CACD0" sub="A cargo de docentes en sesión" />
        <StatBlock label="Estudiantes impactados" value={ag.impactados} color="#abd037" sub="Directos + indirectos" />
        <StatBlock label="Docentes" value={ag.docentes} color="#7b2cbf" sub={`En formación ${cuando}`} />
        <StatBlock label="Profesionales activos" value={ag.profesionales.length} color="#6d6e71" sub={`Con sesión ${cuando}`} />
        <StatBlock label="Programas activos" value={ag.programas.length} color="#E0321C" sub={ag.programas.length ? ag.programas.slice(0, 3).join(' · ') + (ag.programas.length > 3 ? '…' : '') : 'Sin sesiones'} />
        <StatBlock label="Proyectos activos" value={ag.proyectos.length} color="#0A3C63" sub={`De ${(data.formalProjects || window.PROYECTOS_2026 || []).length} formalizados`} />
        <StatBlock label="Instituciones activas" value={ag.instituciones.length} color="#F4C400" sub="IE y espacios con sesión" />
        <StatBlock label="Municipios activos" value={ag.municipios.length} color="#5F7D0C" sub={ag.municipios.slice(0, 3).join(' · ') || 'Sin sesiones'} />
        <StatBlock label="Horas de formación" value={ag.horas} unit="h" color="#8A6D00" sub={`${n(ag.sesiones.length)} sesiones${ag.horasEstimadas ? ' · incluye franjas estimadas' : ''}`} />
      </div>
      <div className="dash-fuente small muted">
        Sesiones leídas del calendario de cada profesional o del horario de sus asignaciones «En implementación». Estudiantes según la última asistencia reportada de cada grupo (sin repetir grupos con varias sesiones).
        {ag.sinHorario > 0 && <> <b>{ag.sinHorario} asignaciones en implementación no tienen un horario legible</b> y no se cuentan{role === 'admin' || role === 'direccion' || role === 'coord' ? <>: <button className="linklike" onClick={() => setVerSinH(v => !v)}>{verSinH ? 'ocultar' : 'ver cuáles'}</button></> : '.'}</>}
        {verSinH && ag.sinHorario > 0 && (
          <ul className="dash-sinh">{ag.sinHorarioLista.map(p => <li key={p.id}><ProgramDot programa={p.programa} size={7}/> {p.institucion} · {p.programa} · {p.persona || 'sin profesional'} <span className="subtle">— horario: «{p.horario || 'vacío'}»</span></li>)}</ul>
        )}
      </div>

      <div className="grid g-side" style={{marginBottom:16}}>
        <div className="card">
          <div className="card-title">Presencia territorial {cuando} <span className="muted" style={{textTransform:'none', fontSize:11, letterSpacing:0}}>{ag.municipios.length} municipios</span></div>
          <ColombiaMap munis={munisMapa} height={360} onSelect={onSelectMuni} />
        </div>
        <div className="card">
          <div className="card-title">Horas de formación por programa</div>
          {donutData.length ? (
            <div style={{display:'flex', gap:18, alignItems:'center'}}>
              <Donut data={donutData} size={180} />
              <div className="legend" style={{flex:1}}>
                {donutData.map(d => (
                  <div key={d.label} className="legend-row">
                    <span className="legend-swatch" style={{background:d.color}} />
                    <span>{d.label}</span>
                    <span className="num">{d.value}h · {Math.round((d.value / totalH) * 100)}%</span>
                  </div>
                ))}
              </div>
            </div>
          ) : <div className="empty" style={{padding:'40px 14px'}}>Sin sesiones de formación {cuando}.</div>}
        </div>
      </div>

      <div className="grid g-side" style={{marginBottom:16}}>
        <div className="card">
          <div className="card-title">Agenda {cuando} <span className="muted" style={{textTransform:'none', fontSize:11, letterSpacing:0}}>{ag.sesiones.length} sesiones</span></div>
          {ag.sesiones.length ? (
            <div className="dash-agenda">
              <table className="table">
                <thead><tr>{semana && <th>Día</th>}<th>Hora</th><th>Programa</th><th>Institución</th><th>Municipio</th><th>Profesional</th></tr></thead>
                <tbody>
                  {ag.sesiones.map((s, i) => (
                    <tr key={i}>
                      {semana && <td className="small">{DIAS[s.day].slice(0, 3)}</td>}
                      <td className="small" style={{whiteSpace:'nowrap'}}>{s.start != null ? `${fmtH(s.start)}–${fmtH(s.end)}` : 'Por confirmar'}{s.estimado && s.start != null ? ' *' : ''}</td>
                      <td><ProgramTag programa={s.programa} /></td>
                      <td className="small">{s.institucion}</td>
                      <td className="small muted">{s.municipio}</td>
                      <td className="small">{s.personas.join(', ') || <span className="subtle">sin asignar</span>}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ) : <div className="empty" style={{padding:'40px 14px'}}>No hay sesiones programadas {cuando}.</div>}
          {ag.horasEstimadas && <div className="small muted" style={{marginTop:8}}>* Franja estimada: el horario dice «mañana», «tarde» o no trae hora.</div>}
        </div>

        {role !== 'prof' && (
        <div className="card">
          <div className="card-title">Profesionales con más horas {cuando}</div>
          {topProf.length ? (
            <div style={{display:'flex', flexDirection:'column', gap:8}}>
              {topProf.map(p => (
                <div key={p.name} style={{display:'flex', alignItems:'center', gap:10, padding:'6px 0', borderBottom:'1px solid var(--border)'}}>
                  <MOAvatar name={p.name} size={28} />
                  <div style={{flex:1, minWidth:0}}>
                    <div style={{fontSize:12, fontWeight:500, whiteSpace:'nowrap', overflow:'hidden', textOverflow:'ellipsis'}}>{p.name}</div>
                    <div style={{display:'flex', gap:4, marginTop:2}}>
                      {((p.prof && p.prof.programas) || []).slice(0,3).map(pr => <ProgramDot key={pr} programa={pr} size={6}/>)}
                      <span className="muted" style={{fontSize:10}}>{p.prof ? p.prof.rol : ''}</span>
                    </div>
                  </div>
                  <div style={{fontFamily:'var(--mono)', fontSize:11, color:'var(--fg-muted)', whiteSpace:'nowrap'}}>{p.h}h</div>
                </div>
              ))}
            </div>
          ) : <div className="empty" style={{padding:'40px 14px'}}>Nadie con sesiones {cuando}.</div>}
        </div>
        )}
      </div>

      <div className="grid g-side">
        <div className="card">
          <div className="card-title">Intensidad de la semana · Programa × Día</div>
          {(() => {
            const agS = semana ? ag : window.agendaOperativa(data, fecha, 'semana');
            const progs = Object.keys(agS.matriz);
            return progs.length ? <>
              <Heatmap rows={progs} cols={['Lun','Mar','Mié','Jue','Vie','Sáb']} matrix={agS.matriz}
                colors={Object.fromEntries(progs.map(p => [p, color(p)]))} />
              <div className="small muted" style={{marginTop:10}}>Horas de formación programadas por día{!semana ? ` · hoy es ${DIAS[ag.diaIdx]}` : ''}</div>
            </> : <div className="empty" style={{padding:'30px 14px'}}>Sin sesiones esta semana.</div>;
          })()}
        </div>
        <div className="card">
          <div className="card-title">Estudiantes en sesión por programa</div>
          {Object.keys(ag.porProgEst).length
            ? <HBar rows={Object.entries(ag.porProgEst).sort((a, b) => b[1] - a[1]).map(([label, value]) => ({ label, value, color: color(label) }))} />
            : <div className="empty" style={{padding:'30px 14px'}}>Sin estudiantes en sesión {cuando}.</div>}
        </div>
      </div>
    </>
  );
}

Object.assign(window, { MODashboard });
