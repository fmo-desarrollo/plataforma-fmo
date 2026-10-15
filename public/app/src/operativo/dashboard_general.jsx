// Dashboard general — vista GENERAL (acumulado del año). Es la vista que
// existía antes de la foto diaria/semanal; se conserva tal cual.
function MODashboardGeneral({ data, onSelectMuni, role, selector }) {
  const { PROGRAM_META } = window;
  const stats = data.stats;
  const hoursByProgram = data.hoursByProgram;
  const donutData = Object.entries(hoursByProgram).map(([name,v]) => ({
    label: name, value: v, color: (PROGRAM_META[name]||{}).color || '#888'
  })).sort((a,b) => b.value - a.value);
  const intensity = window.programIntensity(data.projects);
  const asis = window.asisTotales ? window.asisTotales() : (window.ASISTENCIA_TOTALS || {});
  // Cobertura directa por programa: misma regla que el KPI (máximo semanal
  // por institución de primaria+secundaria; TeachLabs no cuenta).
  const estProg = (() => {
    const D = window.asistenciaEfectiva ? window.asistenciaEfectiva() : (window.ASISTENCIA_DATA || { records: [] });
    const por = {};
    D.records.forEach(r => {
      if (/teachlabs/i.test(r.programa || '')) return;
      const k = r.programa, inst = r.institucion;
      por[k] = por[k] || {};
      const s = por[k][inst] || (por[k][inst] = []);
      (r.series || []).forEach((v, i) => { s[i] = (s[i] || 0) + (v || 0); });
    });
    const rows = Object.entries(por).map(([label, insts]) => ({ label, color: (PROGRAM_META[label] || {}).color || '#888',
      value: Object.values(insts).reduce((a, s) => a + Math.max(0, ...s), 0) })).filter(x => x.value > 0).sort((a, b) => b.value - a.value);
    const tot = rows.reduce((a, x) => a + x.value, 0) || 1;
    return rows.map(x => ({ ...x, pct: (x.value / tot * 100).toLocaleString('es-CO', { maximumFractionDigits: 1 }) }));
  })();
  const estTotal = asis.directos || estProg.reduce((a, x) => a + x.value, 0);
  const estMax = Math.max(1, ...estProg.map(x => x.value));
  const JORNADA = window.JORNADA_SEMANAL || 42;
  const profHours = data.profesionales.map(p => {
    const base = Object.values(window.defaultHoursFor(p.rol)).reduce((s,v)=>s+v,0);
    const extra = (p.proyectos||[]).length * 0.4;
    const demanda = base + extra;
    return {
      name: p.nombre, rol: p.rol, programas: p.programas || [],
      hours: Math.min(JORNADA, demanda),
      demanda: Math.round(demanda * 10) / 10,
      exceso: Math.max(0, Math.round((demanda - JORNADA) * 10) / 10),
    };
  }).sort((a,b) => b.demanda - a.demanda).slice(0, 8);

  return (
    <>
      <div className="page-header">
        <div>
          <h1 className="page-title">Dashboard general</h1>
          <p className="page-subtitle">Resumen operativo · Vista general 2026</p>
        </div>
        <div className="page-actions">{selector}</div>
      </div>

      <div className="kpi-grid">
        <StatBlock label="Cobertura directa" value={asis.directos} color="#013a52" sub="Estudiantes directos" />
        <StatBlock label="Estudiantes indirectos" value={asis.indirectos} color="#2CACD0" sub="Vía docentes formados" />
        <StatBlock label="Estudiantes impactados" value={asis.impactados} color="#abd037" sub="Directos + indirectos" />
        <StatBlock label="Docentes impactados" value={asis.docentes} color="#7b2cbf" sub="Formación docente" />
        <StatBlock label="Profesionales" value={stats.totalProfesionales} color="#6d6e71" sub="Equipo vinculado" />
        <StatBlock label="Programas" value={stats.totalProgramas} color="#E0321C" sub="Áreas de acción" />
        <StatBlock label="Proyectos" value={(data.formalProjects || window.PROYECTOS_2026 || []).length} color="#0A3C63" sub="Formalizados 2026" />
        <StatBlock label="Instituciones" value={window.INSTITUCIONES_TOTAL || stats.totalInstituciones} color="#F4C400" sub="IE y espacios" />
        <StatBlock label="Municipios" value={stats.totalMunicipios} color="#5F7D0C" sub="Antioquia + Chocó" />
        <StatBlock label="Horas semana" value={data.totalWeekly} unit="h" color="#8A6D00" sub={JORNADA+'h × profesional (Ley 2101)'} />
      </div>

      <div className="grid g-side" style={{marginBottom:16}}>
        <div className="card">
          <div className="card-title">Presencia territorial <span className="muted" style={{textTransform:'none', fontSize:11, letterSpacing:0}}>{stats.totalMunicipios} municipios</span></div>
          <ColombiaMap munis={stats.munis} height={360} onSelect={onSelectMuni} />
        </div>
        <div className="card">
          <div className="card-title">Distribución de horas por programa</div>
          <div style={{display:'flex', gap:18, alignItems:'center'}}>
            <Donut data={donutData} size={180} />
            <div className="legend" style={{flex:1}}>
              {donutData.map(d => (
                <div key={d.label} className="legend-row">
                  <span className="legend-swatch" style={{background:d.color}} />
                  <span>{d.label}</span>
                  <span className="num">{d.value}h · {Math.round((d.value/donutData.reduce((s,x)=>s+x.value,0))*100)}%</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      <div style={{marginBottom:16}}>
        <div className="card">
          <div className="card-title">Intensidad operativa · Programa × Día <span className="muted" style={{textTransform:'none', fontSize:11, letterSpacing:0}}>horas promedio por día</span></div>
          <Heatmap rows={intensity.progs} cols={intensity.days} matrix={intensity.matrix}
            colors={Object.fromEntries(intensity.progs.map(p => [p, (PROGRAM_META[p]||{}).color]))} />
          <div className="small muted" style={{marginTop:10}}>Horas promedio por día de una semana típica, estimadas a partir del formato y la frecuencia de las asignaciones.</div>
        </div>
      </div>

      <div className="card">
        <div className="card-title">Distribución de estudiantes por programa <span className="muted" style={{textTransform:'none', fontSize:11, letterSpacing:0}}>cobertura directa · {estTotal.toLocaleString('es-CO')} estudiantes</span></div>
        <div className="dg-bars">
          {estProg.map(x => (
            <div key={x.label} className="dg-bar" title={`${x.label}: ${x.value.toLocaleString('es-CO')} estudiantes (${x.pct} %)`}>
              <div className="dg-bar-val"><b>{x.value.toLocaleString('es-CO')}</b><span>{x.pct} %</span></div>
              <div className="dg-bar-track"><div className="dg-bar-fill" style={{height: (x.value / estMax * 100) + '%', background: x.color}}></div></div>
              <div className="dg-bar-lbl"><ProgramIcon programa={x.label} size={16} />{x.label}</div>
            </div>
          ))}
        </div>
        <div className="small muted" style={{marginTop:10}}>Máximo semanal por institución según la parrilla de asistencia. TeachLabs no suma: forma docentes. Una institución con dos programas cuenta en cada uno, por eso la suma de barras puede superar levemente el total.</div>
      </div>
    </>
  );
}

Object.assign(window, { MODashboardGeneral });
