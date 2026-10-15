// Municipios module
function Municipios({ data, focusMuni, clearFocus }) {
  const [selected, setSelected] = React.useState(focusMuni || data.stats.munis[0]?.nombre);
  // When arriving from the dashboard with a focus, select it and clear the one-shot flag
  React.useEffect(() => {
    if (focusMuni) {
      setSelected(focusMuni);
      if (clearFocus) clearFocus();
    }
    // eslint-disable-next-line
  }, [focusMuni]);
  const sel = data.stats.munis.find(m => m.nombre === selected) || data.stats.munis[0];
  const muProjects = data.projects.filter(p => p.municipio === sel?.nombre);
  const byInstitucion = {};
  muProjects.forEach(p => { (byInstitucion[p.institucion] = byInstitucion[p.institucion] || []).push(p); });

  return (
    <>
      <div className="page-header">
        <div>
          <h1 className="page-title">Operación por municipio</h1>
          <p className="page-subtitle">{data.stats.totalMunicipios} municipios con operación activa</p>
        </div>
      </div>

      <div className="grid g-side" style={{marginBottom:16}}>
        <div className="card">
          <div className="card-title">Mapa · click para seleccionar</div>
          <ColombiaMap munis={data.stats.munis} highlight={selected} onSelect={setSelected} focusMuni={selected} height={380}/>
        </div>
        <div className="card">
          <div className="card-title">Municipios</div>
          <div style={{display:'flex', flexDirection:'column', gap:4, maxHeight:380, overflowY:'auto'}}>
            {data.stats.munis.sort((a,b)=>b.instituciones.length-a.instituciones.length).map(m => (
              <button key={m.nombre} onClick={()=>setSelected(m.nombre)}
                style={{display:'flex', alignItems:'center', gap:8, padding:'9px 12px', borderRadius:6, border:'1px solid '+(m.nombre===selected?'var(--fg)':'var(--border)'), background: m.nombre===selected?'var(--bg-soft)':'var(--bg-elev)', cursor:'pointer', textAlign:'left'}}>
                <div style={{flex:1}}>
                  <div style={{fontSize:12, fontWeight:500}}>{m.nombre}</div>
                  <div className="small muted">{m.instituciones.length} instituciones · {m.programas.length} programas</div>
                </div>
                <div style={{display:'flex', gap:3}}>{m.programas.map(p => <ProgramDot key={p} programa={p} size={7}/>)}</div>
                <span className="badge" title="Instituciones y espacios de formación">{m.instituciones.length}</span>
              </button>
            ))}
          </div>
        </div>
      </div>

      {sel && <>
        <div className="kpi-grid" style={{gridTemplateColumns:'repeat(auto-fit, minmax(120px, 1fr))'}}>
          <StatBlock label="Instituciones" value={sel.instituciones.length} color="#0A3C63"/>
          <StatBlock label="Proyectos" value={sel.proyectos} color="#E0321C" sub={sel.proyectos === 1 ? 'Proyecto formalizado' : 'Proyectos formalizados'}/>
          <StatBlock label="Programas" value={sel.programas.length} color="#7b2cbf"/>
          <StatBlock label="Cobertura" value={sel.estudiantes} unit="est." color="#abd037"/>
        </div>

        <div className="card">
          <div className="card-title">Detalle · {sel.nombre}</div>
          {Object.entries(byInstitucion).map(([inst, projs]) => (
            <div key={inst} style={{padding:'12px 0', borderBottom:'1px solid var(--border)'}}>
              <div style={{display:'flex', alignItems:'center', justifyContent:'space-between', marginBottom:8}}>
                <div style={{fontWeight:600, fontSize:13}}>{inst}</div>
                <div style={{display:'flex', gap:4}}>
                  {[...new Set(projs.map(p=>p.programa))].map(p => <ProgramTag key={p} programa={p}/>)}
                </div>
              </div>
              <table className="table" style={{fontSize:11.5}}>
                <thead><tr><th>Programa</th><th>Modalidad</th><th>Profesional</th><th className="num">Est.</th><th>Estado</th></tr></thead>
                <tbody>
                  {projs.map(p => <tr key={p.id}>
                    <td><ProgramTag programa={p.programa}/></td>
                    <td className="small">{p.formato} · {p.modalidad}</td>
                    <td className="small">{p.persona || '—'}</td>
                    <td className="num">{p.estudiantes || '—'}</td>
                    <td><EstadoAsignacion estado={p.estado} /></td>
                  </tr>)}
                </tbody>
              </table>
            </div>
          ))}
        </div>
      </>}
    </>
  );
}
Object.assign(window, { Municipios });
