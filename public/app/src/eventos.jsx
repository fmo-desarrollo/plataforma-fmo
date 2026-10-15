/* ===== Registro de eventos — tabla editable dentro de Metas 2026 =====
   Se despliega al hacer clic en las metas de eventos (propios / externos),
   igual que el detalle de una iniciativa.

   Los cambios se guardan en localStorage y las metas se recalculan desde
   aquí: el valor actual es el número de eventos en estado "Realizado". */

const EVENTOS_KEY = 'fmo-eventos-v1';

function loadEventos() {
  try {
    const raw = localStorage.getItem(EVENTOS_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      // Descarta registros sin nombre: una fila en blanco nunca es un evento
      // real, y filtrar al leer permite que datos ya corruptos se auto-sanen.
      if (Array.isArray(parsed)) {
        const limpio = parsed.filter(e => e && e.nombre && String(e.nombre).trim());
        if (limpio.length) return limpio;
      }
    }
  } catch (e) {}
  return (window.EVENTOS_SEED || []).map(e => ({ ...e }));
}
function saveEventos(list) {
  try { localStorage.setItem(EVENTOS_KEY, JSON.stringify(list)); } catch (e) {}
}

/* Conteo que alimenta las metas — solo cuenta los realizados. */
window.eventosCount = function (categoria) {
  return loadEventos().filter(e => e.categoria === categoria && e.estado === 'realizado').length;
};

function EventosTable({ categoria, meta, soloLectura }) {
  const [rows, setRows] = React.useState(() => loadEventos());
  const [editing, setEditing] = React.useState(null);
  const [draft, setDraft] = React.useState(null);
  // Id de la fila recién creada y aún sin guardar: si se cancela, debe salir
  // de la tabla (antes quedaba como fila fantasma "Sin nombre" que inflaba el
  // resumen y desaparecía sola al recargar).
  const [nuevoId, setNuevoId] = React.useState(null);

  const ESTADOS = window.EVENTO_ESTADOS || [];
  const TIPOS = window.EVENTO_TIPOS || [];
  const visible = rows.filter(e => e.categoria === categoria);
  const realizados = visible.filter(e => e.estado === 'realizado').length;
  const planeacion = visible.filter(e => e.estado === 'planeacion').length;
  const sinFecha = visible.filter(e => !e.fecha).length;

  function commit(next) {
    // Nunca persistir filas sin nombre: son borradores a medio crear, no
    // eventos. Filtrar aquí cierra todos los caminos de guardado a la vez.
    const limpio = next.filter(e => e.nombre && String(e.nombre).trim());
    setRows(limpio);
    saveEventos(limpio);
    // Avisa a Metas para que recalcule el % con el nuevo conteo.
    window.dispatchEvent(new CustomEvent('fmo-eventos-changed'));
  }
  // Al pasar a editar otra fila, descarta el borrador en blanco pendiente.
  function startEdit(ev) {
    if (nuevoId && nuevoId !== ev.id) {
      setRows(r => r.filter(x => x.id !== nuevoId));
      setNuevoId(null);
    }
    setEditing(ev.id);
    setDraft({ ...ev });
  }
  function cancelEdit() {
    if (nuevoId) setRows(r => r.filter(x => x.id !== nuevoId));
    setNuevoId(null);
    setEditing(null);
    setDraft(null);
  }
  function saveEdit() {
    if (!draft.nombre || !draft.nombre.trim()) return;
    commit(rows.map(r => r.id === draft.id ? { ...draft, nombre: draft.nombre.trim() } : r));
    setNuevoId(null);
    setEditing(null);
    setDraft(null);
  }
  function addRow() {
    const nuevo = {
      id: 'ev-' + Date.now().toString(36),
      nombre: '', tipo: categoria === 'propio' ? 'Foro' : 'Competencia',
      categoria, fecha: '', estado: 'planeacion', participantes: '', objetivo: '',
    };
    setRows(r => [...r, nuevo]);
    setNuevoId(nuevo.id);
    setEditing(nuevo.id);
    setDraft(nuevo);
  }
  function removeRow(id) {
    const ev = rows.find(r => r.id === id);
    if (ev && ev.nombre && !confirm(`¿Eliminar el evento "${ev.nombre}"?`)) return;
    commit(rows.filter(r => r.id !== id));
    if (editing === id) cancelEdit();
  }

  const D = (k, v) => setDraft(d => ({ ...d, [k]: v }));

  return (
    <div className="ev-wrap">
      <div className="ev-summary">
        <span className="ev-pill ev-pill-ok">{realizados} realizados</span>
        <span className="ev-pill ev-pill-plan">{planeacion} en planeación</span>
        <span className="ev-pill">meta {meta}</span>
        {sinFecha > 0 && <span className="ev-warn" title="Las fechas no venían en el archivo original">{sinFecha} sin fecha</span>}
      </div>

      <div className="ev-table-scroll">
        <table className="ev-table">
          <thead><tr>
            <th className="ev-c-name">Evento</th>
            <th className="ev-c-tipo">Tipo</th>
            <th className="ev-c-fecha">Fecha</th>
            <th className="ev-c-part">Participantes</th>
            <th className="ev-c-obj">Objetivo</th>
            <th className="ev-c-est">Estado</th>
            <th className="ev-c-act"></th>
          </tr></thead>
          <tbody>
            {visible.map(ev => editing === ev.id ? (
              <tr key={ev.id} className="ev-editing">
                <td><input className="ev-in" value={draft.nombre} placeholder="Nombre del evento" autoFocus onChange={e => D('nombre', e.target.value)} /></td>
                <td>
                  <select className="ev-in" value={draft.tipo} onChange={e => D('tipo', e.target.value)}>
                    {TIPOS.map(t => <option key={t} value={t}>{t}</option>)}
                  </select>
                </td>
                <td><input className="ev-in" type="date" value={draft.fecha || ''} onChange={e => D('fecha', e.target.value)} /></td>
                <td><input className="ev-in" value={draft.participantes || ''} placeholder="Quiénes asistieron" onChange={e => D('participantes', e.target.value)} /></td>
                <td><input className="ev-in" value={draft.objetivo || ''} placeholder="Objetivo del evento" onChange={e => D('objetivo', e.target.value)} /></td>
                <td>
                  <select className="ev-in" value={draft.estado} onChange={e => D('estado', e.target.value)}>
                    {ESTADOS.map(s => <option key={s.id} value={s.id}>{s.label}</option>)}
                  </select>
                </td>
                <td className="ev-actions">
                  <button className="ev-btn ev-btn-ok" onClick={saveEdit} title="Guardar"><Icon name="check" size={13} /></button>
                  <button className="ev-btn" onClick={cancelEdit} title="Cancelar">✕</button>
                </td>
              </tr>
            ) : (
              <tr key={ev.id} onDoubleClick={() => startEdit(ev)}>
                <td className="ev-name">{ev.nombre || <span className="ev-empty">Sin nombre</span>}</td>
                <td><span className="ev-tipo">{ev.tipo}</span></td>
                <td className="ev-fecha">{ev.fecha ? (window.fmtDate ? window.fmtDate(ev.fecha, { short: true }) : ev.fecha) : <span className="ev-empty">—</span>}</td>
                <td className="ev-soft">{ev.participantes || <span className="ev-empty">—</span>}</td>
                <td className="ev-soft">{ev.objetivo || <span className="ev-empty">—</span>}</td>
                <td><span className={`ev-estado ev-${ev.estado}`}>{(ESTADOS.find(s => s.id === ev.estado) || {}).label || ev.estado}</span></td>
                <td className="ev-actions">
                  {!soloLectura && <button className="ev-btn" onClick={() => startEdit(ev)} title="Editar"><Icon name="pencil" size={12} /></button>}
                  {window.fmoPuedeEliminar && window.fmoPuedeEliminar() && <button className="ev-btn ev-btn-del" onClick={() => removeRow(ev.id)} title="Eliminar"><Icon name="trash" size={12} /></button>}
                </td>
              </tr>
            ))}
            {visible.length === 0 && (
              <tr><td colSpan={7} className="ev-none">Aún no hay eventos registrados. Usa «Agregar evento» para empezar.</td></tr>
            )}
          </tbody>
        </table>
      </div>

      <div className="ev-foot">
        {!soloLectura && <button className="ev-add" onClick={addRow}><Icon name="plus" size={12} /> Agregar evento</button>}
        <span className="ev-hint">Doble clic en una fila para editarla. Los cambios se guardan automáticamente.</span>
      </div>
    </div>
  );
}

const EVENTOS_STYLE = `
.ev-wrap{margin-top:10px}
.ev-summary{display:flex;flex-wrap:wrap;gap:6px;align-items:center;margin-bottom:10px}
.ev-pill{display:inline-block;padding:2px 9px;border-radius:20px;font-size:10.5px;font-weight:600;background:var(--bg-soft);color:var(--ink-3);border:1px solid var(--line)}
.ev-pill-ok{background:var(--ok-soft);color:var(--ok-deep);border-color:transparent}
.ev-pill-plan{background:var(--warn-soft);color:var(--warn-deep);border-color:transparent}
.ev-warn{font-size:10.5px;color:var(--warn-deep);font-weight:500}

.ev-table-scroll{overflow-x:auto;border:1px solid var(--line);border-radius:9px;background:var(--bg-elev)}
.ev-table{width:100%;border-collapse:collapse;font-size:12px;min-width:760px}
.ev-table th{text-align:left;font-size:9.5px;font-weight:600;letter-spacing:.08em;text-transform:uppercase;color:var(--ink-3);padding:8px 10px;border-bottom:1px solid var(--line);background:var(--bg-soft);white-space:nowrap}
.ev-table td{padding:7px 10px;border-bottom:1px solid var(--line-2);vertical-align:middle}
.ev-table tbody tr:last-child td{border-bottom:none}
.ev-table tbody tr:hover{background:var(--bg-soft)}
.ev-c-name{min-width:180px}.ev-c-tipo{width:120px}.ev-c-fecha{width:110px}
.ev-c-part{min-width:140px}.ev-c-obj{min-width:170px}.ev-c-est{width:120px}.ev-c-act{width:62px}
.ev-name{font-weight:500;color:var(--ink)}
.ev-soft{color:var(--ink-2)}
.ev-fecha{color:var(--ink-2);white-space:nowrap;font-variant-numeric:tabular-nums}
.ev-empty{color:var(--ink-4)}
.ev-tipo{display:inline-block;padding:1px 7px;border-radius:5px;font-size:10.5px;background:var(--bg-soft);color:var(--ink-2);border:1px solid var(--line);white-space:nowrap}
.ev-estado{display:inline-block;padding:2px 8px;border-radius:20px;font-size:10.5px;font-weight:600;white-space:nowrap}
.ev-realizado{background:var(--ok-soft);color:var(--ok-deep)}
.ev-planeacion{background:var(--warn-soft);color:var(--warn-deep)}
.ev-cancelado{background:var(--risk-soft);color:var(--risk)}

.ev-in{width:100%;min-width:0;box-sizing:border-box;height:28px;padding:0 7px;border:1px solid var(--line);border-radius:6px;background:var(--bg);color:var(--ink);font:inherit;font-size:11.5px;outline:none}
.ev-in:focus{border-color:var(--purple)}
.ev-editing{background:var(--purple-soft)!important}

.ev-actions{white-space:nowrap;display:flex;gap:3px;align-items:center}
.ev-btn{width:24px;height:24px;border-radius:6px;border:1px solid var(--line);background:var(--bg-elev);color:var(--ink-3);display:inline-flex;align-items:center;justify-content:center;cursor:pointer;font-size:11px;padding:0;flex-shrink:0}
.ev-btn:hover{border-color:var(--purple);color:var(--purple)}
.ev-btn-del:hover{border-color:var(--risk);color:var(--risk)}
.ev-btn-ok{border-color:var(--ok);color:var(--ok-deep)}
.ev-none{text-align:center;color:var(--ink-3);padding:22px 10px;font-size:12px}

.ev-foot{display:flex;flex-wrap:wrap;gap:10px;align-items:center;margin-top:10px}
.ev-add{display:inline-flex;align-items:center;gap:5px;padding:6px 11px;border-radius:7px;border:1px solid var(--purple);background:var(--purple);color:#fff;font:inherit;font-size:11.5px;font-weight:600;cursor:pointer}
.ev-add:hover{background:var(--purple-deep);border-color:var(--purple-deep)}
.ev-hint{font-size:10.5px;color:var(--ink-3)}
`;

Object.assign(window, { EventosTable, EVENTOS_STYLE, loadEventos });
