/* Mis asignaciones (perfil Profesional): su horario, sus asignaciones y el
   comportamiento de la asistencia de sus grupos. El horario se consulta y se
   le pueden AGREGAR actividades (WeeklySchedule soloAgregar); lo asignado lo
   programan Administración y Coordinación. */
function MisAsignaciones({ data, setData, identity }) {
  const nk = s => String(s || '').toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').trim();
  const esMia = a => a.persona && String(a.persona).split(/\s+y\s+|\s+-\s+|,|\//i).some(x => nk(x) === nk(identity));
  const prof = (data.profesionales || []).find(p => nk(p.nombre) === nk(identity)) || { nombre: identity, programas: [], municipios: [] };
  const usuario = (window.FMO_USUARIOS || []).find(u => nk(u.nombre) === nk(identity)) || {};
  const hoy = new Date();
  const mias = (data.projects || []).filter(esMia);
  const vigentes = mias.filter(a => !window.asignacionVigente || window.asignacionVigente(a, hoy, data.formalProjects));
  const [verTodas, setVerTodas] = React.useState(false);
  const lista = (verTodas ? mias : vigentes).slice().sort((a, b) => String(a.programa).localeCompare(String(b.programa)) || String(a.institucion).localeCompare(String(b.institucion)));

  // Horario: misma forma de guardar que Profesionales.
  const horarios = data.horarios || {};
  function setHorario(profName, wk, slots) {
    setData(d => { const h = { ...(d.horarios || {}) }; h[profName] = { ...(h[profName] || {}), [wk]: slots }; return { ...d, horarios: h }; });
  }
  function addRecurringSlots(profName, instances) {
    setData(d => {
      const h = { ...(d.horarios || {}) }; const profH = { ...(h[profName] || {}) };
      instances.forEach(({ wk, slot }) => { profH[wk] = [...(profH[wk] || []).filter(s => s.id !== slot.id), slot]; });
      h[profName] = profH; return { ...d, horarios: h };
    });
  }
  // Horas de esta semana: horario guardado o, si no hay, el que se arma desde las asignaciones.
  const wkHoy = window.weekKey ? window.weekKey(window.mondayOf(hoy)) : null;
  const slotsSemana = (horarios[prof.nombre] && horarios[prof.nombre][wkHoy])
    || (window.buildWeekSchedule ? window.buildWeekSchedule(prof, data.projects || []).flatMap(d => d.slots) : []);
  const horasSemana = slotsSemana.reduce((s, x) => s + Math.max(0, (x.end || 0) - (x.start || 0)), 0);

  // Asistencia de sus grupos: renglones de la parrilla vinculados a sus asignaciones.
  const D = React.useMemo(() => (window.asistenciaEfectiva ? window.asistenciaEfectiva() : (window.ASISTENCIA_DATA || { weekLabels: [], records: [] })), []);
  const labels = D.weekLabels || [];
  const iCerr = D.semanaCerrada != null ? Math.min(D.semanaCerrada, labels.length - 1) : labels.length - 1;
  const MAP = window.PARRILLA_TO_FORMAL || {};
  const formalDe = r => r.proyectoFormal !== undefined ? r.proyectoFormal : (MAP[r.proyecto] !== undefined ? MAP[r.proyecto] : r.proyecto);
  const grupos = React.useMemo(() => (D.records || [])
    .map((r, idx) => ({ r, idx }))
    .filter(({ r, idx }) => (window.asisProfesionalesDe ? window.asisProfesionalesDe(r, idx) : []).some(n => nk(n) === nk(identity)))
    .map(({ r }) => {
      const serie = labels.map((_, i) => (r.series || [])[i] || 0);
      return { r, serie, ultima: serie[iCerr] || 0, nivel: window.asisNivelRenglon ? window.asisNivelRenglon(r, iCerr, formalDe(r)) : null };
    })
    .sort((a, b) => b.ultima - a.ultima), [D, identity, data.projects]);
  const desde = Math.max(0, iCerr - 11); // últimas 12 semanas cerradas
  const totalSerie = labels.map((_, i) => grupos.reduce((s, g) => s + g.serie[i], 0));
  const progColor = p => ((window.PROGRAM_META || {})[p] || {}).color || '#7b2cbf';
  const porPrograma = {};
  grupos.forEach(g => { const p = g.r.programa || 'Otro'; porPrograma[p] = porPrograma[p] || labels.map(() => 0); g.serie.forEach((v, i) => porPrograma[p][i] += v); });
  const series = Object.entries(porPrograma).map(([name, values]) => ({ name, values: values.slice(desde, iCerr + 1), color: progColor(name) }));
  const fmtH = h => String(Math.round(h * 10) / 10).replace('.', ',');

  return (
    <>
      <div className="page-header">
        <div>
          <h1 className="page-title">Mis asignaciones</h1>
          <p className="page-subtitle">{identity}{usuario.cargo ? ' · ' + usuario.cargo : ''}</p>
        </div>
      </div>

      <div className="mis-kpis">
        <div className="card stat"><div className="stat-label">Asignaciones vigentes</div><div className="stat-value">{vigentes.length}</div><div className="stat-sub">{mias.length - vigentes.length > 0 ? (mias.length - vigentes.length) + ' cerradas o fuera de fecha' : 'todas activas'}</div></div>
        <div className="card stat"><div className="stat-label">Instituciones</div><div className="stat-value">{new Set(vigentes.map(a => a.institucion)).size}</div><div className="stat-sub">{[...new Set(vigentes.map(a => a.programa))].join(' · ') || '—'}</div></div>
        <div className="card stat"><div className="stat-label">Municipios</div><div className="stat-value">{new Set(vigentes.map(a => a.municipio).filter(Boolean)).size}</div><div className="stat-sub">{[...new Set(vigentes.map(a => a.municipio).filter(Boolean))].slice(0, 3).join(' · ') || '—'}</div></div>
        <div className="card stat"><div className="stat-label">Horas esta semana</div><div className="stat-value">{fmtH(horasSemana)} h</div><div className="stat-sub">según tu horario</div></div>
      </div>

      <div className="card mis-bloque">
        <div className="card-title">Mi horario</div>
        <WeeklySchedule prof={prof} projects={data.projects || []} horarios={horarios}
          onChange={setHorario} onAddRecurring={addRecurringSlots} onAssign={null} soloAgregar={true} />
      </div>

      <div className="card mis-bloque" style={{ padding: 0, overflowX: 'auto' }}>
        <div className="mis-bloque-h">
          <div className="card-title" style={{ margin: 0 }}>Mis proyectos y asignaciones</div>
          {mias.length !== vigentes.length && <button className="btn sm ghost" onClick={() => setVerTodas(v => !v)}>{verTodas ? 'Ver solo vigentes' : 'Ver también cerradas (' + (mias.length - vigentes.length) + ')'}</button>}
        </div>
        <table className="table">
          <thead><tr><th>Programa</th><th>Institución</th><th>Proyecto</th><th>Formato · modalidad</th><th>Horario</th><th>Estado</th></tr></thead>
          <tbody>
            {lista.map(a => (
              <tr key={a.id}>
                <td><ProgramDot programa={a.programa} size={8} /> {a.programa}</td>
                <td className="name">{a.institucion}{a.municipio && <div className="att-sub">{a.municipio}</div>}</td>
                <td className="small muted">{window.asisFormalDeAsignacion ? window.asisFormalDeAsignacion(a) : a.proyecto}</td>
                <td className="small">{[a.formato, a.modalidad].filter(Boolean).join(' · ') || '—'}</td>
                <td className="small">{a.horario || <span className="subtle">por definir</span>}</td>
                <td><EstadoAsignacion estado={a.estado} /></td>
              </tr>
            ))}
            {!lista.length && <tr><td colSpan={6} className="small muted" style={{ padding: 18, textAlign: 'center' }}>No tienes asignaciones {verTodas ? '' : 'vigentes '}en este momento.</td></tr>}
          </tbody>
        </table>
      </div>

      <div className="card mis-bloque">
        <div className="card-title">Mi asistencia</div>
        {!grupos.length ? <div className="small muted">Aún no hay renglones de asistencia vinculados a tus asignaciones.</div> : <>
          <div className="small muted" style={{ marginBottom: 8 }}>Estudiantes por semana en tus grupos · últimas {iCerr - desde + 1} semanas cerradas. Lo que reportas en «Mi reporte semanal» llega aquí cuando se envía a la parrilla.</div>
          <LineChart labels={labels.slice(desde, iCerr + 1)} series={series} height={240} showLegend={series.length > 1} />
          <table className="table" style={{ marginTop: 12 }}>
            <thead><tr><th>Grupo</th><th>Programa</th><th className="num">Última semana ({labels[iCerr]})</th><th>Nivel de asistencia</th><th style={{ width: 150 }}>Tendencia</th></tr></thead>
            <tbody>
              {grupos.map((g, i) => {
                const tramo = g.serie.slice(desde, iCerr + 1); const max = Math.max(1, ...tramo);
                return (
                  <tr key={i}>
                    <td className="name">{g.r.institucion}<div className="att-sub">{g.r.actividad}</div></td>
                    <td className="small"><ProgramDot programa={g.r.programa} size={8} /> {g.r.programa}</td>
                    <td className="num"><strong>{g.ultima.toLocaleString('es-CO')}</strong></td>
                    <td>{g.nivel ? <span className="att-nivel" style={{ '--nv': g.nivel.color }}>{g.nivel.label}{g.nivel.avg != null && <b>{g.nivel.avg.toFixed(1).replace('.', ',')}</b>}</span> : <span className="subtle small">—</span>}</td>
                    <td><div className="mis-spark">{tramo.map((v, j) => <span key={j} title={labels[desde + j] + ': ' + v} style={{ height: Math.max(2, Math.round(v / max * 26)) + 'px', background: progColor(g.r.programa) }} />)}</div></td>
                  </tr>
                );
              })}
              <tr className="att-total-row"><td><strong>Total</strong></td><td></td><td className="num"><strong>{(totalSerie[iCerr] || 0).toLocaleString('es-CO')}</strong></td><td></td><td></td></tr>
            </tbody>
          </table>
        </>}
      </div>
    </>
  );
}

Object.assign(window, { MisAsignaciones });
