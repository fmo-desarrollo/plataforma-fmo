// Asistencia module — weekly attendance across programs, projects, formación spaces.
// Los cuatro bloques (agregado, nivel, modalidad, desagregado) comparten UN solo
// juego de filtros: nivel × modalidad × programa/proyecto. Cualquier selección
// —hecha desde la leyenda de cualquier gráfico— filtra toda la página.
function Asistencia({ data, role }) {
  const [editTick, setEditTick] = React.useState(0);
  React.useEffect(() => {
    const h = () => setEditTick(t => t + 1);
    window.addEventListener('fmo-asistencia-changed', h);
    return () => window.removeEventListener('fmo-asistencia-changed', h);
  }, []);
  const D = React.useMemo(() => (window.asistenciaEfectiva ? window.asistenciaEfectiva()
    : (window.ASISTENCIA_DATA || { weekLabels: [], records: [] })), [editTick]);
  const { PROGRAM_META } = window;
  const labels = D.weekLabels;
  const [dim, setDim] = React.useState('programa'); // 'programa' | 'proyecto'
  const [nivel, setNivel] = React.useState('todos'); // 'todos' | 'primaria' | 'secundaria'
  const [modalidad, setModalidad] = React.useState(null); // null = todas
  const [focused, setFocused] = React.useState(null); // programa o proyecto
  const [showEditor, setShowEditor] = React.useState(false);
  const [exportando, setExportando] = React.useState(false);
  const campoNivelBase = nivel === 'primaria' ? 'primaria' : nivel === 'secundaria' ? 'secundaria' : 'series';
  const NIVEL_LBL = { todos: 'Primaria + secundaria', primaria: 'Primaria', secundaria: 'Secundaria' };
  const MOD_COLOR = { 'Curricular': '#0A3C63', 'Extracurricular': '#abd037', 'Mixta': '#E0852C', 'Sin clasificar': '#9aa3ab' };
  const MOD_ORDEN = ['Curricular', 'Extracurricular', 'Mixta', 'Sin clasificar'];

  const MAP = window.PARRILLA_TO_FORMAL || {};
  const formalFor = (proy) => MAP[proy] !== undefined ? MAP[proy] : proy;
  // La fila manda sobre el mapa: un mismo nombre de parrilla puede agrupar
  // proyectos formalizados distintos (ver `proyectoFormal` en data_asistencia).
  const formalDe = (r) => r.proyectoFormal !== undefined ? r.proyectoFormal : formalFor(r.proyecto);
  const progColor = (p) => (PROGRAM_META[p] && PROGRAM_META[p].color) || '#7b2cbf';
  const PALETTE = ['#7b2cbf','#abd037','#0A3C63','#E0852C','#1F8A5B','#C0392B','#2A6FDB','#9B59B6','#16A085','#D4A017','#8E44AD','#27AE60'];
  const modDe = r => r.modalidad || 'Sin clasificar';
  const nombreDim = r => dim === 'programa' ? r.programa : formalDe(r);

  // Predicados de filtro, aplicables por separado para que cada gráfico pueda
  // excluir su propia dimensión (si no, su leyenda se quedaría con una línea).
  const pasaMod = r => !modalidad || modDe(r) === modalidad;
  const pasaFoco = r => !focused || nombreDim(r) === focused;
  const recsTodo = D.records.filter(r => pasaMod(r) && pasaFoco(r));       // todos los filtros
  const recsSinMod = D.records.filter(pasaFoco);                            // para el gráfico de modalidad
  const recsSinFoco = D.records.filter(pasaMod);                            // para el gráfico desagregado
  // TeachLabs forma docentes: su cifra directa es "docentes" y sus
  // beneficiarios indirectos son los estudiantes a cargo. Nunca suman a la
  // cobertura directa de estudiantes, así que solo se muestran en docentes
  // cuando el filtro deja únicamente TeachLabs.
  const esTL = r => /teachlabs/i.test(r.programa || '');
  const soloTL = recsTodo.length > 0 && recsTodo.every(esTL);
  const campoNivel = soloTL ? 'docentes' : campoNivelBase;

  const sumaDe = (recs, campo) => labels.map((_, i) => recs.reduce((s, r) => s + ((r[campo] || r.series)[i] || 0), 0));
  const totalSeries = sumaDe(recsTodo, campoNivel);
  const priSeries = sumaDe(recsTodo, 'primaria');
  const secSeries = sumaDe(recsTodo, 'secundaria');

  // Series por modalidad (no filtradas por modalidad, sí por nivel y foco).
  const modSeries = MOD_ORDEN
    .map(m => ({ name: m, color: MOD_COLOR[m],
      values: sumaDe(recsSinMod.filter(r => modDe(r) === m), campoNivel) }))
    .filter(s => s.values.some(v => v > 0))
    .map(s => ({ ...s, total: s.values.reduce((a, b) => a + b, 0) }));

  // Series por programa / proyecto (no filtradas por foco).
  const groups = {};
  recsSinFoco.forEach(r => {
    const k = nombreDim(r); if (!k) return;
    if (!groups[k]) groups[k] = labels.map(() => 0);
    (r[campoNivel] || r.series).forEach((v, i) => groups[k][i] += (v || 0));
  });
  const seriesAll = Object.entries(groups)
    .map(([name, values], i) => ({ name, values, total: values.reduce((a, b) => a + b, 0),
      color: dim === 'programa' ? progColor(name) : PALETTE[i % PALETTE.length] }))
    .sort((a, b) => b.total - a.total);
  const visible = focused ? seriesAll.filter(s => s.name === focused) : seriesAll;

  const byProg = {};
  recsTodo.forEach(r => { if (r.programa) byProg[r.programa] = 1; });
  const nombresFormalesTodos = (window.__FMO_OPDATA && window.__FMO_OPDATA.formalProjects || window.PROYECTOS_2026 || []).map(p => p.name);
  // Los proyectos que por naturaleza no reportan asistencia (competencias,
  // innovación en el mercado) salen del denominador: no son vacíos por llenar.
  const sinAsisEsperada = window.PROYECTOS_SIN_ASISTENCIA || [];
  const nombresFormales = nombresFormalesTodos.filter(n => !sinAsisEsperada.includes(n));
  const proyConAsis = [...new Set(recsTodo.map(r => formalDe(r)).filter(Boolean))];
  const conFicha = proyConAsis.filter(n => nombresFormales.includes(n)).length;
  const sinFicha = proyConAsis.filter(n => !nombresFormalesTodos.includes(n)).length;

  const iCerr = D.semanaCerrada != null ? Math.min(D.semanaCerrada, labels.length - 1) : labels.length - 1;
  const iUlt = labels.length - 1;
  /* Nivel de asistencia (solo clubes y bootcamps de Robótica, Nuevas
     Tecnologías y HSE): promedio de estudiantes de las 3 últimas semanas
     CERRADAS, sin contar semanas en 0 (receso o sin sesión). */
  const NIVELES = [
    { max: 17,  label: 'Crítico',       color: '#C0392B' },
    { max: 20,  label: 'Regular',       color: '#E0852C' },
    { max: 24,  label: 'Estable',       color: '#9DBF1E' },
    { max: 25,  label: 'Positivo',      color: '#1F8A5B', incl: true },
    { max: Infinity, label: 'Sobresaliente', color: '#7b2cbf' },
  ];
  const aplicaNivel = r => /^(rob[oó]tica|nuevas tecnolog[ií]as|hse|ingl[eé]s)$/i.test((r.programa || '').trim()) && /club|bootcamp/i.test((r.actividad || '') + ' ' + (r.actividad ? '' : (formalDe(r) || '')));
  const nivelDe = (r) => {
    if (!aplicaNivel(r)) return null;
    const vals = [iCerr, iCerr - 1, iCerr - 2].filter(i => i >= 0).map(i => (r.series || [])[i] || 0).filter(v => v > 0);
    if (!vals.length) return { label: 'Sin datos', color: '#9aa3ab', avg: null };
    const avg = vals.reduce((a, b) => a + b, 0) / vals.length;
    const n = NIVELES.find(x => x.incl ? avg <= x.max : avg < x.max);
    return { ...n, avg };
  };
  /* Renglones que componen el elemento aislado: cada uno es una fila real de la
     parrilla (institución × actividad) con su serie del nivel activo. */
  const detalle = React.useMemo(() => {
    if (!focused) return null;
    return D.records
      .map((r, idx) => ({ r, idx }))
      .filter(x => nombreDim(x.r) === focused && pasaMod(x.r))
      .map(({ r, idx }) => {
        const vals = labels.map((_, i) => ((r[campoNivel] || r.series)[i] || 0));
        return { key: idx, institucion: r.institucion || '(sin institución)', actividad: r.actividad || '—',
          modalidad: modDe(r), nivel: nivelDe(r),
          profesionales: window.asisProfesionalesDe ? window.asisProfesionalesDe(r, idx) : [],
          tl: esTL(r) ? { doc: Math.max(0, ...(r.docentes || [0])), ind: Math.max(0, ...(r.indirectos || [0])) } : null,
          contexto: dim === 'programa' ? (formalDe(r) || r.proyecto || '—') : (r.programa || '—'),
          values: vals, total: vals.reduce((a, b) => a + b, 0) };
      })
      .sort((a, b) => b.total - a.total);
  }, [focused, dim, modalidad, D.records, labels, campoNivel, iCerr, data.projects]);
  const hayTL = !!(detalle && detalle.some(x => x.tl));

  const filaTotal = focused && detalle
    ? labels.map((_, i) => detalle.reduce((s, x) => s + x.values[i], 0))
    : totalSeries;
  const filaTotalSuma = filaTotal.reduce((a, b) => a + b, 0);

  // KPIs — todos sobre el conjunto filtrado.
  const coberturaDe = (campo) => {
    const m = {};
    recsTodo.forEach(r => {
      if (!m[r.institucion]) m[r.institucion] = labels.map(() => 0);
      (r[campo] || r.series).forEach((v, i) => m[r.institucion][i] += (v || 0));
    });
    const vals = Object.values(m);
    return { total: vals.reduce((s, a) => s + Math.max(...a), 0), nInst: vals.length };
  };
  const cobertura = coberturaDe(campoNivel);
  const cobPri = coberturaDe('primaria').total;
  const cobSec = coberturaDe('secundaria').total;
  const nEdits = window.asistenciaTieneEdiciones ? window.asistenciaTieneEdiciones() : 0;
  const hayFiltro = nivel !== 'todos' || !!modalidad || !!focused;
  const indirectosGlobal = (window.asisTotales ? window.asisTotales().indirectos : 0) || (window.coberturaIndirecta ? window.coberturaIndirecta(data) : 0);
  const indirectosFiltro = Math.max(...labels.map((_, i) => recsTodo.reduce((s, r) => s + ((r.indirectos || [])[i] || 0), 0)), 0);
  const indirectos = hayFiltro ? indirectosFiltro : indirectosGlobal;
  // "Última semana" = última semana CERRADA (≥80 % de renglones activos
  // reportados). Si hay una más reciente aún en carga, se informa aparte.
  const enCarga = iUlt > iCerr ? (D.avance || [])[iUlt] : null;
  const lastWk = totalSeries[iCerr] || 0;
  const prevWk = totalSeries[iCerr - 1] || 0;
  const delta = prevWk ? Math.round(((lastWk - prevWk) / prevWk) * 100) : 0;
  const peak = Math.max(...totalSeries, 0);
  const sufijo = [nivel !== 'todos' ? NIVEL_LBL[nivel] : null, modalidad, focused].filter(Boolean).join(' · ');

  const limpiar = () => { setNivel('todos'); setModalidad(null); setFocused(null); };

  /* Semanas que restan del año: se muestran SOLO en la tabla (no en las gráficas)
     como columnas vacías, para que la parrilla sirva de plan de reporte hasta
     diciembre. Se generan a partir del último lunes reportado. */
  const semanasPendientes = React.useMemo(() => {
    const ult = labels[labels.length - 1]; if (!ult) return [];
    const [d, m] = ult.split('-').map(Number); if (!d || !m) return [];
    const cur = new Date(2026, m - 1, d); const out = [];
    for (;;) {
      cur.setDate(cur.getDate() + 7);
      if (cur.getFullYear() !== 2026) break;
      out.push(String(cur.getDate()).padStart(2, '0') + '-' + String(cur.getMonth() + 1).padStart(2, '0'));
    }
    return out;
  }, [labels]);

  // Leyenda-filtro reutilizable: cada botón activa/desactiva un valor.
  const LegendFilter = ({ items, activo, onPick }) => (
    <div className="lc-legend toggleable">
      {items.map(s => (
        <button key={s.name}
          className={`lc-leg-item btn-leg ${activo && activo !== s.name ? 'off' : ''} ${activo === s.name ? 'solo' : ''}`}
          title={activo === s.name ? 'Quitar filtro' : `Filtrar por ${s.name}`}
          onClick={() => onPick(activo === s.name ? null : s.name)}>
          <span className="lc-leg-sw" style={{ background: s.color }}></span>{s.name}
          <span className="lc-leg-total">{s.total.toLocaleString('es-CO')}</span>
        </button>
      ))}
    </div>
  );

  const nivelItems = [
    { name: 'Primaria', color: '#2CACD0', total: priSeries.reduce((a, b) => a + b, 0), key: 'primaria' },
    { name: 'Secundaria', color: '#7b2cbf', total: secSeries.reduce((a, b) => a + b, 0), key: 'secundaria' },
  ];

  return (
    <>
      <div className="page-header">
        <div>
          <h1 className="page-title">Asistencia</h1>
          <p className="page-subtitle">
            Beneficiarios directos atendidos por semana · {labels.length} semanas reportadas
            {nEdits > 0 && <> · <span className="asis-edit-flag">{nEdits} celda{nEdits !== 1 ? 's' : ''} corregida{nEdits !== 1 ? 's' : ''} manualmente</span></>}
          </p>
        </div>
        <div style={{display:'flex', gap:8, flexWrap:'wrap', flexShrink:0, justifyContent:'flex-end'}}>
          <button className="btn" style={{whiteSpace:'nowrap'}} disabled={exportando} title={hayFiltro ? 'Exporta solo los renglones del filtro activo' : 'Exporta toda la parrilla con las correcciones'} onClick={async () => {
            setExportando(true);
            try { await window.exportarAsistenciaExcel({ filtro: r => pasaMod(r) && pasaFoco(r), sufijo: [focused, modalidad].filter(Boolean).join('_').replace(/[^\wÁÉÍÓÚáéíóúñÑ]+/g, '-') }); }
            catch (e) { alert(e.message || 'No se pudo exportar.'); }
            setExportando(false);
          }}><Icon name="download" size={12} /> {exportando ? 'Generando…' : hayFiltro ? 'Exportar filtro a Excel' : 'Exportar a Excel'}</button>
          {role === 'admin' && (
            <button className="btn" style={{whiteSpace:'nowrap'}} onClick={() => setShowEditor(true)}>
              <Icon name="pencil" size={12} /> Editar asistencia
            </button>
          )}
        </div>
      </div>

      {/* Barra de filtros activos — el estado de toda la página en una línea */}
      <div className="asis-filtros">
        <span className="asis-filtros-lbl">Filtros</span>
        {hayFiltro ? (
          <>
            {nivel !== 'todos' && <button className="asis-chip" onClick={() => setNivel('todos')}>{NIVEL_LBL[nivel]} <span>✕</span></button>}
            {modalidad && <button className="asis-chip" onClick={() => setModalidad(null)}>{modalidad} <span>✕</span></button>}
            {focused && <button className="asis-chip" onClick={() => setFocused(null)}>{focused} <span>✕</span></button>}
            <button className="asis-chip clear" onClick={limpiar}>Limpiar todo</button>
          </>
        ) : <span className="asis-filtros-vacio">Sin filtros · toda la operación. Selecciona en las leyendas de abajo para filtrar la página.</span>}
      </div>

      <div className="grid g-4 g-asis-kpi" style={{marginBottom:16}}>
        <div className="card stat"><div className="stat-label">{soloTL ? 'Docentes formados' : 'Cobertura directa'}{sufijo ? ' · ' + sufijo : ''}</div><div className="stat-value">{cobertura.total.toLocaleString('es-CO')}</div><div className="stat-sub">{soloTL ? 'TeachLabs · máx. semanal por institución' : nivel === 'todos' ? `primaria ${cobPri.toLocaleString('es-CO')} · secundaria ${cobSec.toLocaleString('es-CO')}` : `máx. semanal por institución (${cobertura.nInst} IE)`}</div></div>
        <div className="card stat"><div className="stat-label">Beneficiarios indirectos</div><div className="stat-value">{indirectos.toLocaleString('es-CO')}</div><div className="stat-sub">{hayFiltro ? 'máx. semanal dentro del filtro' : 'estudiantes a cargo de docentes formados'}</div></div>
        <div className="card stat"><div className="stat-label">Última semana cerrada ({labels[iCerr]})</div><div className="stat-value">{lastWk.toLocaleString('es-CO')}</div><div className="stat-sub" style={{color: delta>=0?'#1F8A5B':'#C0392B'}}>{delta>=0?'▲':'▼'} {Math.abs(delta)}% vs. anterior{enCarga ? <span className="asis-carga"> · {labels[iUlt]} en carga: {enCarga.reportados} de {enCarga.esperados} renglones</span> : null}</div></div>
        <div className="card stat"><div className="stat-label">Pico semanal</div><div className="stat-value">{peak.toLocaleString('es-CO')}</div><div className="stat-sub">máximo en una semana</div></div>
        <div className="card stat"><div className="stat-label">Programas activos</div><div className="stat-value">{Object.keys(byProg).length}</div><div className="stat-sub" title={sinFicha > 0 ? proyConAsis.filter(n => !nombresFormalesTodos.includes(n)).join(' · ') : ''}>{conFicha} de {nombresFormales.length} proyectos con asistencia{sinFicha > 0 ? ` · ${sinFicha} alianza${sinFicha !== 1 ? 's' : ''} sin ficha` : ''}</div></div>
      </div>

      {/* 1 · Comportamiento agregado */}
      <div className="card" style={{marginBottom:16}}>
        <div className="card-title">Comportamiento agregado de la asistencia{sufijo ? ' · ' + sufijo : ''}</div>
        <LineChart labels={labels} area
          series={[{ name: 'Asistencia total', color: '#7b2cbf', values: totalSeries }]}
          showLegend={false} height={220} />
        <div className="asis-foot">Cobertura directa de estudiantes (primaria + secundaria) dentro del filtro activo · no incluye beneficiarios indirectos ni docentes formados · pico {peak.toLocaleString('es-CO')} · última semana cerrada ({labels[iCerr]}) {lastWk.toLocaleString('es-CO')}{enCarga ? ` · la semana ${labels[iUlt]} sigue en carga (${Math.round(enCarga.pct*100)} % de renglones reportados); se cierra al llegar al ${Math.round((D.umbralCierre||0.8)*100)} %` : ''}</div>
      </div>

      {/* 2 · Primaria vs. secundaria — con su leyenda-filtro abajo */}
      <div className="card" style={{marginBottom:16}}>
        <div className="card-title">Primaria vs. secundaria{modalidad ? ' · ' + modalidad : ''}{focused ? ' · ' + focused : ''}</div>
        <LineChart labels={labels}
          series={(nivel === 'todos' ? nivelItems : nivelItems.filter(n => n.key === nivel))
            .map(n => ({ name: n.name, color: n.color, values: n.key === 'primaria' ? priSeries : secSeries }))}
          showLegend={false} height={260} />
        <LegendFilter items={nivelItems} activo={nivel === 'todos' ? null : NIVEL_LBL[nivel]}
          onPick={n => setNivel(n === 'Primaria' ? 'primaria' : n === 'Secundaria' ? 'secundaria' : 'todos')} />
      </div>

      {/* 3 · Curricular vs. extracurricular vs. mixta */}
      <div className="card" style={{marginBottom:16}}>
        <div className="card-title">Modalidad de la actividad{nivel !== 'todos' ? ' · ' + NIVEL_LBL[nivel] : ''}{focused ? ' · ' + focused : ''}</div>
        <LineChart labels={labels}
          series={modalidad ? modSeries.filter(s => s.name === modalidad) : modSeries}
          showLegend={false} height={260} />
        <LegendFilter items={modSeries} activo={modalidad} onPick={setModalidad} />
      </div>

      {/* 4 · Desagregado por programa / proyecto */}
      <div className="card">
        <div style={{display:'flex', alignItems:'center', gap:12, marginBottom:6, flexWrap:'wrap'}}>
          <div className="card-title" style={{margin:0}}>
            Asistencia desagregada{focused ? ' · ' + focused : ''}
            {focused && detalle && <span className="att-filtro"> {detalle.length === 1 ? '1 renglón' : detalle.length + ' renglones'}</span>}
          </div>
          <div className="seg">
            <button className={`seg-b ${dim==='programa'?'active':''}`} onClick={()=>{setDim('programa');setFocused(null);}}>Por programa</button>
            <button className={`seg-b ${dim==='proyecto'?'active':''}`} onClick={()=>{setDim('proyecto');setFocused(null);}}>Por proyecto</button>
          </div>
        </div>
        <LineChart labels={labels} series={visible} showLegend={false} height={300} />
        <LegendFilter items={seriesAll} activo={focused} onPick={setFocused} />
      </div>

      {/* Tabla */}
      {/* Encabezado (semanas) y columnas descriptivas fijas: el recuadro se desplaza solo. */}
      <div className="card att-scroll" style={{padding:0, marginTop:16}}>
        <table className="table att-table">
          <thead><tr>
            <th className={'att-fija c1' + (focused ? '' : ' ultima')} style={focused ? null : {minWidth:150}}>
              {focused ? 'Institución · actividad' : (dim==='programa'?'Programa':'Proyecto')}
            </th>
            {focused && <th className="att-fija c2">{dim==='programa'?'Proyecto':'Programa'}</th>}
            {focused && <th className="att-fija c3">Modalidad</th>}
            {focused && <th className="att-fija c4">Profesional asignado</th>}
            {focused && <th className="att-fija c5 ultima" title={'Promedio de estudiantes de las 3 últimas semanas cerradas (' + labels.slice(Math.max(0, iCerr - 2), iCerr + 1).join(', ') + '). Solo clubes y bootcamps de Robótica, Nuevas Tecnologías y HSE. Crítico < 17 · Regular 17–20 · Estable 20–24 · Positivo 24–25 · Sobresaliente > 25'}>Nivel de asistencia</th>}
            {focused && hayTL && <th className="num" style={{minWidth:120}} title="TeachLabs: docentes formados · estudiantes a cargo de esos docentes (beneficiarios indirectos). Máximo semanal.">Docentes · indirectos</th>}
            {labels.map(l => <th key={l} className="num" style={{whiteSpace:'nowrap'}}>{l}</th>)}
            {semanasPendientes.map(l => <th key={l} className="num att-pend" style={{whiteSpace:'nowrap'}} title="Semana aún no reportada">{l}</th>)}
            <th className="num">Total</th>
          </tr></thead>
          <tbody>
            {focused ? detalle.map(x => (
              <tr key={x.key}>
                <td className="name att-fija c1">
                  <span className="att-vdot" style={{background:(seriesAll.find(s=>s.name===focused)||{}).color}}></span>
                  {x.institucion}
                  <div className="att-sub">{x.actividad}</div>
                </td>
                <td className="small muted att-fija c2">{x.contexto}</td>
                <td className="small muted att-fija c3"><span className="att-vdot" style={{background:MOD_COLOR[x.modalidad]}}></span>{x.modalidad}</td>
                <td className="small att-fija c4">{x.profesionales.length ? x.profesionales.join(', ') : <span className="subtle">sin asignar</span>}</td>
                <td className="att-fija c5 ultima">{x.nivel ? <span className="att-nivel" style={{'--nv': x.nivel.color}} title={x.nivel.avg != null ? 'Promedio ' + x.nivel.avg.toFixed(1).replace('.', ',') + ' estudiantes' : 'Sin asistencia en las 3 últimas semanas cerradas'}>{x.nivel.label}{x.nivel.avg != null && <b>{x.nivel.avg.toFixed(1).replace('.', ',')}</b>}</span> : <span className="subtle small">—</span>}</td>
                {hayTL && <td className="num small">{x.tl ? <>{x.tl.doc.toLocaleString('es-CO')} · {x.tl.ind.toLocaleString('es-CO')}</> : <span className="subtle">—</span>}</td>}
                {x.values.map((v,i)=><td key={i} className="num">{v?v.toLocaleString('es-CO'):'—'}</td>)}
                {semanasPendientes.map(l=><td key={l} className="num att-pend"></td>)}
                <td className="num"><strong>{x.total.toLocaleString('es-CO')}</strong></td>
              </tr>
            )) : seriesAll.map(s => (
              <tr key={s.name}>
                <td className="name att-fija c1 ultima">
                  <span className="att-vdot" style={{background:s.color}}></span>{s.name}
                </td>
                {s.values.map((v,i)=><td key={i} className="num">{v?v.toLocaleString('es-CO'):'—'}</td>)}
                {semanasPendientes.map(l=><td key={l} className="num att-pend"></td>)}
                <td className="num"><strong>{s.total.toLocaleString('es-CO')}</strong></td>
              </tr>
            ))}
            {focused && detalle.length === 0 && (
              <tr><td colSpan={labels.length+semanasPendientes.length+6+(hayTL?1:0)}><div className="empty" style={{padding:'24px 14px'}}>
                Sin renglones de asistencia para «{focused}»{modalidad ? ` en modalidad ${modalidad}` : ''}.
              </div></td></tr>
            )}
            <tr className="att-total-row">
              <td className={'att-fija c1' + (focused ? '' : ' ultima')}><strong>Total{sufijo?' · '+sufijo:''}</strong></td>
              {focused && <td className="att-fija c2"></td>}
              {focused && <td className="att-fija c3"></td>}
              {focused && <td className="att-fija c4"></td>}
              {focused && <td className="att-fija c5 ultima"></td>}
              {focused && hayTL && <td className="num small"><strong>{detalle.reduce((s, x) => s + (x.tl ? x.tl.doc : 0), 0).toLocaleString('es-CO')} · {detalle.reduce((s, x) => s + (x.tl ? x.tl.ind : 0), 0).toLocaleString('es-CO')}</strong></td>}
              {filaTotal.map((v,i)=><td key={i} className="num"><strong>{v.toLocaleString('es-CO')}</strong></td>)}
              {semanasPendientes.map(l=><td key={l} className="num att-pend"></td>)}
              <td className="num"><strong>{filaTotalSuma.toLocaleString('es-CO')}</strong></td>
            </tr>
          </tbody>
        </table>
      </div>

      <style>{window.ASIS_EDITOR_STYLE || ''}</style>
      {showEditor && <AsistenciaEditor onClose={() => setShowEditor(false)} />}
    </>
  );
}

window.Asistencia = Asistencia;
