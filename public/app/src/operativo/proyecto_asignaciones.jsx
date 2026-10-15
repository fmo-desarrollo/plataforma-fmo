/* ===== Asignaciones operativas de un proyecto (editables en su ficha) =====
   Se despliega dentro del detalle de un proyecto formalizado, para poder
   ver/crear/editar/eliminar sus asignaciones sin salir de Proyectos.

   Antes esta lista era de solo lectura y estaba truncada a 15 filas, así que
   un proyecto como TCREA Labs mostraba sus clubes pero no permitía tocarlos. */

function AsignacionesDeProyecto({ proyecto, data, setData, role, onSetHorario, onAddRecurring, onDeleteSeries }) {
  const [editId, setEditId] = React.useState(null);
  const [draft, setDraft] = React.useState(null);
  const [nuevoId, setNuevoId] = React.useState(null);
  // Calendario desplegado bajo la fila en edición (mismo gesto que en el
  // formulario de nuevo proyecto).
  const [calAbierto, setCalAbierto] = React.useState(false);

  // Asignaciones (no el proyecto): Administración y Coordinación.
  const isAdmin = role === 'admin' || role === 'coord';
  const MAP = window.PARRILLA_TO_FORMAL || {};
  const PROGRAMAS = Object.keys(window.PROGRAM_META || {});
  const FORMATOS = window.FORMATOS_ASIGNACION || ['Clubes', 'Bootcamps', 'Asesorías'];
  const MODALIDADES = window.MODALIDADES_ASIGNACION || ['Curricular', 'Extracurricular', 'Mixta'];
  const ESTADOS = window.ESTADOS_ASIGNACION || ['En negociación de fechas', 'En implementación', 'En proceso de cierre', 'Cerrado'];
  const MUNIS = (window.municipiosDisponibles ? window.municipiosDisponibles() : Object.keys(window.MUNI_COORDS || {}));
  const EQUIPO = (data.profesionales || []).filter(p => window.esProfesionalMonitoreado ? window.esProfesionalMonitoreado(p) : !window.isCoordinatorRole(p.rol));
  const IES = (Array.isArray(proyecto.instituciones) ? proyecto.instituciones : [])
    .filter(ie => ie && ie.nombre).map(ie => ie.nombre);

  function formalFor(p) {
    if (p.proyectoFormal !== undefined) return p.proyectoFormal;
    return MAP[p.proyecto] !== undefined ? MAP[p.proyecto] : null;
  }
  const filas = (data.projects || []).filter(p => formalFor(p) === proyecto.name);

  function commit(mut) { setData(d => ({ ...d, projects: mut(d.projects || []) })); }
  function startEdit(p) {
    if (nuevoId && nuevoId !== p.id) { commit(list => list.filter(x => x.id !== nuevoId)); setNuevoId(null); }
    setCalAbierto(false);
    setEditId(p.id); setDraft({ ...p });
  }
  function cancelEdit() {
    // Una fila recién creada y no guardada se descarta al cancelar.
    if (nuevoId) commit(list => list.filter(x => x.id !== nuevoId));
    setNuevoId(null); setEditId(null); setDraft(null); setCalAbierto(false);
  }
  function saveEdit() {
    const nom = (draft.nombre || '').trim();
    const inst = (draft.institucion || '').trim();
    if (!inst) return;
    const limpio = {
      ...draft, nombre: nom || `${draft.formato} ${draft.programa} · ${inst}`,
      institucion: inst, espacio: draft.espacio || inst,
      estudiantes: Number(draft.estudiantes) || 0,
      estado: ESTADOS.includes(draft.estado) ? draft.estado : ESTADOS[0],
    };
    commit(list => list.map(x => x.id === draft.id ? limpio : x));
    // Una asignación nueva estrena de una vez su renglón en la parrilla de
    // asistencia (si esa institución + programa aún no lo tiene), para no
    // tener que darla de alta dos veces.
    if (window.asisCrearRenglonDesdeAsignacion) {
      window.asisCrearRenglonDesdeAsignacion({ ...limpio, proyectoFormal: proyecto.name });
    }
    setNuevoId(null); setEditId(null); setDraft(null); setCalAbierto(false);
  }
  function addFila() {
    const id = 'PA' + Date.now().toString(36);
    const nueva = {
      id, nombre: '', programa: (proyecto.programas && proyecto.programas[0]) || PROGRAMAS[0],
      proyecto: proyecto.name, proyectoFormal: proyecto.name,
      aliado: (proyecto.aliados && proyecto.aliados[0]) || proyecto.name,
      institucion: IES[0] || '', espacio: IES[0] || '',
      municipio: (proyecto.municipios && proyecto.municipios[0]) || MUNIS[0],
      formato: FORMATOS[0], modalidad: 'Extracurricular', frecuencia: 'Semanal', sesiones: '',
      primaria: 0, secundaria: 0, docentes: 0, estudiantes: 0,
      horario: '', persona: '', estado: ESTADOS[0],
    };
    commit(list => [nueva, ...list]);
    setCalAbierto(false);
    setNuevoId(id); setEditId(id); setDraft(nueva);
  }
  function delFila(p) {
    if (!(window.fmoPuedeEliminar && window.fmoPuedeEliminar())) return;
    if (p.nombre || p.institucion) {
      if (!confirm(`¿Eliminar la asignación "${p.nombre || p.institucion}"?`)) return;
    }
    commit(list => list.filter(x => x.id !== p.id));
    if (editId === p.id) { setNuevoId(null); setEditId(null); setDraft(null); setCalAbierto(false); }
  }
  const D = (k, v) => setDraft(d => ({ ...d, [k]: v }));

  // Profesional de la fila en edición: habilita el calendario embebido.
  const profEnEdicion = draft && draft.persona ? EQUIPO.find(x => x.nombre === draft.persona) : null;
  const WS = window.WeeklySchedule;

  const enNegociacion = filas.filter(p => p.estado === 'En negociación de fechas').length;
  const sinAsignar = filas.filter(p => !p.persona).length;

  return (
    <div className="pa-wrap">
      <div className="pa-hd">
        <span className="card-title" style={{ margin: 0 }}>Asignaciones operativas · {filas.length}</span>
        <div className="pa-pills">
          {enNegociacion > 0 && <span className="pa-pill warn">{enNegociacion} en negociación de fechas</span>}
          {sinAsignar > 0 && <span className="pa-pill">{sinAsignar} sin profesional</span>}
        </div>
        {isAdmin && <button className="pa-add" onClick={addFila}><MOIcon.plus /> Agregar asignación</button>}
      </div>

      {filas.length === 0 ? (
        <div className="muted small">Este proyecto aún no tiene asignaciones operativas.</div>
      ) : (
        <div className="pa-scroll">
          <table className="pa-table">
            <thead><tr>
              <th>Nombre de la asignación</th><th>Programa</th><th>Institución</th>
              <th>Municipio</th><th>Formato</th><th>Modalidad</th><th>Profesional</th>
              <th className="num">Cob.</th><th>Estado</th><th></th>
            </tr></thead>
            <tbody>
              {filas.map(p => editId === p.id ? (
                <React.Fragment key={p.id}>
                <tr className="pa-editing">
                  <td><input className="input" value={draft.nombre || ''} autoFocus placeholder="Ej. Club Robótica 4to y 5to #1" onChange={e => D('nombre', e.target.value)} /></td>
                  <td><select className="select" value={draft.programa} onChange={e => D('programa', e.target.value)}>
                    {PROGRAMAS.map(x => <option key={x}>{x}</option>)}</select></td>
                  <td>{IES.length
                    ? <select className="select" value={draft.institucion} onChange={e => D('institucion', e.target.value)}>
                        <option value="">— Selecciona —</option>
                        {IES.map(x => <option key={x}>{x}</option>)}
                        {!IES.includes(draft.institucion) && draft.institucion && <option>{draft.institucion}</option>}
                      </select>
                    : <input className="input" value={draft.institucion || ''} onChange={e => D('institucion', e.target.value)} />}</td>
                  <td><select className="select" value={draft.municipio} onChange={e => D('municipio', e.target.value)}>
                    {MUNIS.map(x => <option key={x}>{x}</option>)}</select></td>
                  <td><select className="select" value={draft.formato || ''} onChange={e => D('formato', e.target.value)}>
                    {FORMATOS.map(x => <option key={x}>{x}</option>)}
                    {!FORMATOS.includes(draft.formato) && draft.formato && <option>{draft.formato}</option>}</select></td>
                  <td><select className="select" value={draft.modalidad || ''} onChange={e => D('modalidad', e.target.value)}>
                    {MODALIDADES.map(x => <option key={x}>{x}</option>)}</select></td>
                  <td><select className="select" value={draft.persona || ''} onChange={e => { D('persona', e.target.value); if (!e.target.value) setCalAbierto(false); }}>
                    <option value="">— Sin asignar —</option>
                    {EQUIPO.map(x => <option key={x.nombre} value={x.nombre}>{x.nombre}</option>)}</select></td>
                  <td><input type="number" min="0" className="input" value={draft.estudiantes || 0} onChange={e => D('estudiantes', e.target.value)} /></td>
                  <td><select className="select" value={ESTADOS.includes(draft.estado) ? draft.estado : ESTADOS[0]} onChange={e => D('estado', e.target.value)}>
                    {ESTADOS.map(x => <option key={x}>{x}</option>)}</select></td>
                  <td className="pa-act">
                    <button className="pa-b ok" title="Guardar" onClick={saveEdit}><MOIcon.check /></button>
                    <button className="pa-b" title="Cancelar" onClick={cancelEdit}>✕</button>
                  </td>
                </tr>
                {profEnEdicion && WS && (
                  <tr className="pa-calrow"><td colSpan={10}>
                    <button type="button" className={`pa-calbtn ${calAbierto ? 'on' : ''}`}
                      onClick={() => setCalAbierto(v => !v)}>
                      {calAbierto ? 'Ocultar calendario' : 'Programar en su calendario'}
                    </button>
                    {calAbierto && (
                      <div className="pa-cal">
                        <div className="pa-cal-hint">
                          Calendario de <b>{profEnEdicion.nombre}</b>. Clic en una franja libre para programar
                          <b> {(draft.nombre || draft.institucion || 'esta asignación')}</b>.
                          También puedes guardar sin horario y programarlo después en Profesionales.
                        </div>
                        <WS
                          prof={profEnEdicion}
                          projects={data.projects || []}
                          horarios={data.horarios || {}}
                          slotDefaults={{ programa: draft.programa, label: draft.nombre || (draft.institucion + ' · ' + draft.formato), municipio: draft.municipio }}
                          onChange={onSetHorario}
                          onAddRecurring={onAddRecurring}
                          onDeleteSeries={onDeleteSeries}
                        />
                      </div>
                    )}
                  </td></tr>
                )}
                </React.Fragment>
              ) : (
                <tr key={p.id} onDoubleClick={() => isAdmin && startEdit(p)}>
                  <td className="pa-name">{p.nombre || <span className="muted">{p.institucion} · {p.formato}</span>}
                    {p.grupo && <div className="small muted">Grupo {p.grupo} de {p.gruposTotal}</div>}</td>
                  <td><ProgramTag programa={p.programa} /></td>
                  <td className="small">{p.institucion}</td>
                  <td className="small muted">{p.municipio}</td>
                  <td className="small muted">{p.formato}</td>
                  <td className="small muted">{p.modalidad}</td>
                  <td className="small">{p.persona || <span className="muted">Sin asignar</span>}</td>
                  <td className="num">{p.estudiantes || '—'}</td>
                  <td><EstadoAsignacion estado={p.estado} /></td>
                  <td className="pa-act">
                    {isAdmin && <>
                      <button className="pa-b" title="Editar" onClick={() => startEdit(p)}><Icon name="pencil" size={12} /></button>
                      {window.fmoPuedeEliminar && window.fmoPuedeEliminar() && <button className="pa-b del" title="Eliminar" onClick={() => delFila(p)}><MOIcon.trash /></button>}
                    </>}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
      {isAdmin && filas.length > 0 && <div className="pa-hint">Doble clic en una fila para editarla. El horario se programa en Profesionales o al crear el proyecto.</div>}
    </div>
  );
}

const PROY_ASIG_STYLE = `
.pa-wrap{margin-top:14px;width:100%;min-width:0}
/* La celda del detalle no debe dictar el ancho de la tabla de proyectos. */
.pa-host{max-width:0;width:100%}
.pa-host>.inline-detail{width:100%;min-width:0}
.pa-hd{display:flex;align-items:center;gap:10px;flex-wrap:wrap;margin-bottom:8px}
.pa-pills{display:flex;gap:5px;flex-wrap:wrap;flex:1}
.pa-pill{display:inline-block;padding:2px 8px;border-radius:20px;font-size:10.5px;font-weight:600;background:var(--bg-soft);color:var(--ink-3);border:1px solid var(--border)}
.pa-pill.warn{background:var(--warn-soft);color:var(--warn-deep);border-color:transparent}
.pa-add{display:inline-flex;align-items:center;gap:5px;padding:5px 10px;border-radius:7px;border:1px solid var(--purple);background:var(--purple);color:#fff;font:inherit;font-size:11.5px;font-weight:600;cursor:pointer;flex-shrink:0}
.pa-add:hover{background:var(--purple-deep)}
.pa-scroll{overflow-x:auto;border:1px solid var(--border);border-radius:9px;background:var(--bg-elev)}
.pa-table{width:100%;border-collapse:collapse;font-size:11.5px;min-width:1520px;table-layout:fixed}
/* Anchos mínimos por columna, dimensionados al contenido más largo real:
   "San Pedro de los Milagros" (municipio) y "Andrés Aristizábal" (profesional). */
.pa-table th:nth-child(1),.pa-table td:nth-child(1){width:265px}
.pa-table th:nth-child(2),.pa-table td:nth-child(2){width:132px}
.pa-table th:nth-child(3),.pa-table td:nth-child(3){width:168px}
.pa-table th:nth-child(4),.pa-table td:nth-child(4){width:222px}
.pa-table th:nth-child(5),.pa-table td:nth-child(5){width:126px}
.pa-table th:nth-child(6),.pa-table td:nth-child(6){width:128px}
.pa-table th:nth-child(7),.pa-table td:nth-child(7){width:171px}
.pa-table th:nth-child(8),.pa-table td:nth-child(8){width:74px}
.pa-table th:nth-child(9),.pa-table td:nth-child(9){width:176px}
.pa-table th:nth-child(10),.pa-table td:nth-child(10){width:60px}
.pa-table th{text-align:left;font-size:9.5px;font-weight:600;letter-spacing:.07em;text-transform:uppercase;color:var(--ink-3);padding:8px 9px;border-bottom:1px solid var(--border);background:var(--bg-soft);white-space:nowrap}
.pa-table td{padding:6px 9px;border-bottom:1px solid var(--line-2);vertical-align:middle;overflow-wrap:anywhere}
.pa-table tbody tr:last-child td{border-bottom:none}
.pa-table tbody tr:hover{background:var(--bg-soft)}
.pa-table th.num,.pa-table td.num{text-align:right}
.pa-name{font-weight:500;color:var(--ink);min-width:170px}
.pa-editing{background:var(--purple-soft)!important}
.pa-editing .select,.pa-editing .input{padding:6px 8px;font-size:11.5px;height:auto;min-height:32px;line-height:1.5;min-width:0;width:100%}
.pa-act{white-space:nowrap;display:flex;gap:3px;align-items:center}
.pa-b{width:24px;height:24px;border-radius:6px;border:1px solid var(--border);background:var(--bg-elev);color:var(--ink-3);display:inline-flex;align-items:center;justify-content:center;cursor:pointer;font-size:11px;padding:0;flex-shrink:0}
.pa-b:hover{border-color:var(--purple);color:var(--purple)}
.pa-b.del:hover{border-color:var(--risk);color:var(--risk)}
.pa-b.ok{border-color:var(--ok);color:var(--ok-deep)}
.pa-b svg{width:12px;height:12px}
.pa-hint{font-size:10.5px;color:var(--ink-3);margin-top:6px}
.pa-calrow td{background:var(--purple-soft);padding:8px 9px!important}
.pa-calbtn{display:inline-flex;align-items:center;gap:5px;min-height:30px;padding:5px 11px;border-radius:7px;border:1px solid var(--purple);background:var(--bg-elev);color:var(--purple);font:inherit;font-size:11.5px;font-weight:600;cursor:pointer}
.pa-calbtn:hover{background:var(--purple);color:#fff}
.pa-calbtn.on{background:var(--purple);color:#fff}
.pa-cal{margin-top:9px;border:1px solid var(--purple);border-radius:9px;padding:10px;background:var(--bg-elev);overflow-x:auto}
.pa-cal-hint{font-size:11px;color:var(--ink-2);margin-bottom:8px;line-height:1.45}
.pa-cal-hint b{color:var(--ink)}
`;

Object.assign(window, { AsignacionesDeProyecto, PROY_ASIG_STYLE });
