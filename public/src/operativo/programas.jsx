// Programas module
function Programas({ data }) {
  const { PROGRAM_META } = window;
  const [selected, setSelected] = React.useState(data.stats.programs[0]?.nombre);
  const programs = data.stats.programs;
  const sel = programs.find(p => p.nombre === selected) || programs[0];
  const meta = PROGRAM_META[sel?.nombre] || {};

  const intensity = window.programIntensity(data.projects.filter(p => p.programa === sel.nombre));
  // Weekly intensity for this program
  const week = { days: ['Lun','Mar','Mié','Jue','Vie'], hours: [0,0,0,0,0] };
  data.projects.filter(p => p.programa === sel.nombre).forEach((p,i) => {
    const w = (p.frecuencia||'').toLowerCase().includes('seman') ? 2.2 : (p.formato||'').toLowerCase().includes('bootcamp') ? 1.4 : 1.6;
    week.hours[i%5] += w;
  });


  /* Marco de asistencia del programa: cobertura directa = máx. semanal por
     institución (primaria + secundaria, nunca indirectos), con la misma
     metodología del módulo Asistencia. El municipio sale de las asignaciones
     operativas (institución + programa); si no hay, de cualquier asignación de
     esa institución. */
  // Se recalcula cuando llega asistencia nueva (reportes o editor).
  const [asisTick, setAsisTick] = React.useState(0);
  React.useEffect(() => {
    const h = () => setAsisTick(t => t + 1);
    window.addEventListener('fmo-asistencia-changed', h);
    return () => window.removeEventListener('fmo-asistencia-changed', h);
  }, []);
  const asis = React.useMemo(() => {
    const A = window.asistenciaEfectiva ? window.asistenciaEfectiva() : (window.ASISTENCIA_DATA || { weekLabels: [], records: [] });
    const nk = s => String(s || '').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').trim();
    const clave = window.asisClaveRenglon || ((i, p) => nk(i) + '||' + nk(p));
    // Quita horarios pegados al nombre ("Parque educativo Martes 3 a 5").
    const limpiaIE = s => nk(s).replace(/\b(lunes|martes|miercoles|jueves|viernes|sabado|domingo)\b.*$/, '').replace(/\b\d{1,2}(:\d{2})?\s*(am|pm)\b.*$/, '').trim();
    const muniPorClave = {}, muniPorIE = {}, muniPorProy = {};
    const suma = (o, k, m) => { if (!k || !m) return; (o[k] = o[k] || {})[m] = (o[k][m] || 0) + 1; };
    data.projects.forEach(p => {
      if (!p.municipio) return;
      if (p.institucion) {
        muniPorClave[clave(limpiaIE(p.institucion), p.programa)] = p.municipio;
        const ki = clave(limpiaIE(p.institucion), ''); if (!muniPorIE[ki]) muniPorIE[ki] = p.municipio;
      }
      [p.proyecto, p.aliado, p.proyectoFormal].forEach(k => suma(muniPorProy, nk(k), p.municipio));
    });
    // Municipio de la ficha formal, si la trae.
    (window.PROYECTOS_2026 || []).forEach(f => { const m = f.municipio || (f.municipios || [])[0]; if (m) suma(muniPorProy, nk(f.name), m); });
    const MAPF = window.PARRILLA_TO_FORMAL || {};
    const top = o => o ? Object.entries(o).sort((a, b) => b[1] - a[1])[0][0] : null;
    const muniDe = r => {
      const ie = limpiaIE(r.institucion);
      return muniPorClave[clave(ie, r.programa)] || muniPorIE[clave(ie, '')]
        || top(muniPorProy[nk(r.proyectoFormal)]) || top(muniPorProy[nk(r.proyecto)])
        || top(muniPorProy[nk(MAPF[r.proyecto])]) || 'Sin municipio';
    };
    const L = A.weekLabels.length;
    const iC = A.semanaCerrada != null ? Math.min(A.semanaCerrada, L - 1) : L - 1;
    const porIE = {};
    A.records.filter(r => nk(r.programa) === nk(sel.nombre)).forEach(r => {
      const k = r.institucion || '(sin institución)';
      if (!porIE[k]) porIE[k] = { institucion: k, actividades: 0, s: Array(L).fill(0), p: Array(L).fill(0), q: Array(L).fill(0),
        municipio: muniDe(r) };
      const x = porIE[k]; x.actividades++;
      for (let i = 0; i < L; i++) { x.p[i] += r.primaria[i] || 0; x.q[i] += r.secundaria[i] || 0; x.s[i] += (r.primaria[i] || 0) + (r.secundaria[i] || 0); }
    });
    const ies = Object.values(porIE).map(x => ({ ...x, cob: Math.max(0, ...x.s), pri: Math.max(0, ...x.p), sec: Math.max(0, ...x.q),
      ult: x.s[iC] || 0, acum: x.s.reduce((a, b) => a + b, 0) })).sort((a, b) => b.cob - a.cob);
    const mm = {};
    ies.forEach(x => { const m = mm[x.municipio] || (mm[x.municipio] = { nombre: x.municipio, ies: 0, cob: 0, pri: 0, sec: 0 });
      m.ies++; m.cob += x.cob; m.pri += x.pri; m.sec += x.sec; });
    const MAPF2 = window.PARRILLA_TO_FORMAL || {};
    // Orden fijo de municipios pedido por dirección; el resto va detrás por cobertura.
    const ORDEN_MUNI = ['medellin', 'el carmen de viboral', 'el retiro'];
    const rankMuni = m => { const i = ORDEN_MUNI.findIndex(o => nk(m).startsWith(o)); return i < 0 ? 99 : i; };
    const porMuni = (a, b) => rankMuni(a.municipio || a.nombre) - rankMuni(b.municipio || b.nombre)
      || (nk(a.municipio || a.nombre) === 'sin municipio') - (nk(b.municipio || b.nombre) === 'sin municipio');
    // Renglones tal cual la parrilla: institución · actividad, proyecto, modalidad.
    const filas = A.records.filter(r => nk(r.programa) === nk(sel.nombre)).map((r, idx) => {
      const s = r.primaria.map((v, i) => (v || 0) + (r.secundaria[i] || 0));
      return { key: idx, institucion: r.institucion || '(sin institución)', actividad: r.actividad || '—',
        proyecto: r.proyectoFormal || (MAPF2[r.proyecto] !== undefined ? MAPF2[r.proyecto] : r.proyecto) || '—',
        modalidad: r.modalidad || 'Sin clasificar', municipio: muniDe(r),
        cob: Math.max(0, ...s), pri: Math.max(0, ...r.primaria), sec: Math.max(0, ...r.secundaria), ult: s[iC] || 0 };
    }).sort((a, b) => porMuni(a, b) || b.cob - a.cob);
    const munis = Object.values(mm).sort((a, b) => porMuni(a, b) || b.cob - a.cob);
    const sum = k => ies.reduce((s, x) => s + x[k], 0);
    return { ies, filas, munis, semanas: L, ultLabel: A.weekLabels[iC] || '—', totalCob: sum('cob'), totalPri: sum('pri'), totalSec: sum('sec') };
  }, [sel.nombre, data.projects, asisTick]);

  const munisInProg = sel.municipios.map(muName => {
    const m = data.stats.munis.find(mm => mm.nombre === muName) || { nombre: muName, proyectos: 0 };
    const projCount = data.projects.filter(p => p.programa === sel.nombre && p.municipio === muName).length;
    return { ...m, proyectos: projCount, programas: [sel.nombre] };
  });

  return (
    <>
      <div className="page-header">
        <div>
          <h1 className="page-title" style={{display:'flex',alignItems:'center',gap:12}}><ProgramIcon programa={sel.nombre} size={40}/>{sel.nombre}</h1>
          <p className="page-subtitle">Operación por programa · {programs.length} programas activos en 2026</p>
        </div>
      </div>

      <div className="filter-bar">
        {programs.map(p => {
          const c = (PROGRAM_META[p.nombre]||{}).color;
          const active = p.nombre === selected;
          return <button key={p.nombre} className={`chip ${active?'prog-active':''}`} style={active?{background:c}:{}} onClick={()=>setSelected(p.nombre)}>
            <ProgramIcon programa={p.nombre} size={20}/> {p.nombre}
          </button>;
        })}
      </div>

      <div className="kpi-grid" style={{gridTemplateColumns:'repeat(auto-fit, minmax(120px, 1fr))'}}>
        <StatBlock label="Profesionales" value={sel.profesionales.length} color={meta.color} />
        <StatBlock label="Proyectos" value={sel.proyectos} color={meta.color} sub="Formalizados" />
        <StatBlock label="Instituciones" value={sel.instituciones.length} color={meta.color} />
        <StatBlock label="Aliados" value={sel.aliados.length} color={meta.color} />
        <StatBlock label="Estudiantes" value={sel.estudiantes} color={meta.color} />
      </div>

      <div className="grid g-side" style={{marginBottom:16}}>
        <div className="card">
          <div className="card-title">Territorios</div>
          <ColombiaMap munis={munisInProg} activeColor={meta.color} height={300}/>
        </div>
        <div className="card">
          <div className="card-title">Cobertura por municipio · {sel.nombre}</div>
          <div className="small muted" style={{marginBottom:8}}>Máx. semanal por institución, sumado por municipio · {asis.semanas} semanas reportadas</div>
          <table className="table prog-cob">
            <thead><tr><th>Municipio</th><th className="num">IE / espacios</th><th className="num">Cobertura</th><th className="num">Prim.</th><th className="num">Sec.</th></tr></thead>
            <tbody>
              {asis.munis.map(m => (
                <tr key={m.nombre}>
                  <td className="name">{m.nombre}
                    <div className="prog-bar"><span style={{width: (asis.totalCob ? m.cob / asis.totalCob * 100 : 0) + '%', background: meta.color}}></span></div>
                  </td>
                  <td className="num">{m.ies}</td>
                  <td className="num"><strong>{m.cob.toLocaleString('es-CO')}</strong></td>
                  <td className="num">{m.pri.toLocaleString('es-CO')}</td>
                  <td className="num">{m.sec.toLocaleString('es-CO')}</td>
                </tr>
              ))}
              {asis.munis.length === 0 && <tr><td colSpan={5} className="muted small">Sin asistencia reportada para este programa.</td></tr>}
              {asis.munis.length > 0 && <tr className="att-total-row"><td><strong>Total</strong></td><td className="num"><strong>{asis.ies.length}</strong></td><td className="num"><strong>{asis.totalCob.toLocaleString('es-CO')}</strong></td><td className="num"><strong>{asis.totalPri.toLocaleString('es-CO')}</strong></td><td className="num"><strong>{asis.totalSec.toLocaleString('es-CO')}</strong></td></tr>}
            </tbody>
          </table>
        </div>
      </div>

      <div className="card" style={{padding:0, overflow:'auto', marginBottom:16}}>
        <div className="card-title" style={{padding:'14px 16px 0'}}>Asistencia por institución educativa / espacio de formación · {asis.filas.length} {asis.filas.length === 1 ? 'renglón' : 'renglones'}</div>
        <table className="table att-table">
          <thead><tr>
            <th style={{minWidth:230}}>Institución · actividad</th><th style={{minWidth:150}}>Proyecto</th><th style={{minWidth:110}}>Modalidad</th><th>Municipio</th>
            <th className="num">Cobertura</th><th className="num">Primaria</th><th className="num">Secundaria</th>
            <th className="num">Última sem. ({asis.ultLabel})</th>
          </tr></thead>
          <tbody>
            {asis.filas.map(x => (
              <tr key={x.key}>
                <td className="name">{x.institucion}<div className="att-sub">{x.actividad}</div></td>
                <td className="small muted">{x.proyecto}</td>
                <td className="small muted"><span className="att-vdot" style={{background:({Curricular:'#0A3C63',Extracurricular:'#abd037',Mixta:'#E0852C'})[x.modalidad]||'#9aa3ab'}}></span>{x.modalidad}</td>
                <td className="small muted">{x.municipio}</td>
                <td className="num"><strong>{x.cob.toLocaleString('es-CO')}</strong></td>
                <td className="num">{x.pri ? x.pri.toLocaleString('es-CO') : '—'}</td>
                <td className="num">{x.sec ? x.sec.toLocaleString('es-CO') : '—'}</td>
                <td className="num">{x.ult ? x.ult.toLocaleString('es-CO') : '—'}</td>
              </tr>
            ))}
            {asis.filas.length === 0 && <tr><td colSpan={8} className="muted small" style={{padding:'16px'}}>Sin asistencia reportada para este programa.</td></tr>}
          </tbody>
        </table>
      </div>

      <div className="grid g-2">
        <div className="card">
          <div className="card-title">Profesionales del programa</div>
          <div style={{display:'flex', flexDirection:'column', gap:6}}>
            {sel.profesionales.map(p => {
              const prof = data.profesionales.find(x => x.nombre.split(' ')[0] === (p.split(' ')[0]));
              return <div key={p} style={{display:'flex', alignItems:'center', gap:10, padding:'8px 0', borderBottom:'1px solid var(--border)'}}>
                <MOAvatar name={p} size={28}/>
                <div style={{flex:1}}>
                  <div style={{fontSize:12, fontWeight:500}}>{p}</div>
                  <div className="muted small">{prof?.rol || '—'}</div>
                </div>
                <span className="badge">{data.projects.filter(x => x.programa === sel.nombre && x.persona && x.persona.includes(p.split(' ')[0])).length} proy</span>
              </div>;
            })}
          </div>
        </div>
        <div className="card">
          <div className="card-title">Instituciones · {sel.instituciones.length}</div>
          <div style={{display:'flex', flexDirection:'column', gap:4, maxHeight:320, overflowY:'auto'}}>
            {sel.instituciones.map(i => {
              const mu = data.projects.find(p => p.programa === sel.nombre && p.institucion === i)?.municipio;
              return <div key={i} style={{display:'flex', justifyContent:'space-between', padding:'7px 0', borderBottom:'1px solid var(--border)', fontSize:12}}>
                <span style={{fontWeight:500}}>{i}</span>
                <span className="muted small">{mu}</span>
              </div>;
            })}
          </div>
        </div>
      </div>
      <div className="card" style={{marginTop:16}}>
        <div className="card-title">Intensidad semanal · {sel.nombre}</div>
        <VBars rows={week.days.map((d,i) => ({ label: d, value: week.hours[i], color: meta.color }))} height={180}/>
        <div className="small muted" style={{marginTop:8}}>Horas estimadas de ejecución diaria · {week.hours.reduce((s,v)=>s+v,0).toFixed(1)}h / semana</div>
      </div>
    </>
  );
}

Object.assign(window, { Programas });
