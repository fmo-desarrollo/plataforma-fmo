// Weekly schedule grid for docentes — Lun-Sáb, navigable weeks, click-to-assign
/* soloAgregar (perfil Profesional en Mis asignaciones): agrega actividades en
   espacios libres y edita solo las suyas (porProf); lo asignado no se mueve. */
function WeeklySchedule({ prof, projects, horarios, onChange, onAssign, onAddRecurring, onDeleteSeries, slotDefaults, readOnly, soloAgregar }) {
  const { PROGRAM_META } = window;
  const [base, setBase] = React.useState(() => window.mondayOf(new Date()));
  const [editing, setEditing] = React.useState(null); // {slot} or {day,start} for new

  const days = ['Lunes', 'Martes', 'Miércoles', 'Jueves', 'Viernes', 'Sábado'];
  const daysShort = ['Lun', 'Mar', 'Mié', 'Jue', 'Vie', 'Sáb'];
  // Filas de 6:00 a 19:00 (cada fila es una hora con línea a la media hora).
  const HOURS = []; for (let h = 6; h <= 18; h++) HOURS.push(h);
  const wk = window.weekKey(base);

  // current week's slots: stored, else seeded from projects (first/current week)
  const stored = (horarios && horarios[prof.nombre] && horarios[prof.nombre][wk]) || null;
  // Horario armado desde las asignaciones (para semanas sin horario guardado).
  const semilla = (sufijo) => {
    const out = [];
    window.buildWeekSchedule(prof, projects).forEach((d, di) => d.slots.forEach((s, si) => {
      out.push({ id: `seed-${di}-${si}${sufijo || ''}`, day: di, start: s.start, end: s.end, programa: s.programa, label: s.institucion, municipio: s.municipio });
    }));
    return out;
  };
  const slots = React.useMemo(() => stored || semilla(), [stored, prof, projects, wk]);

  function commit(nextSlots) {
    onChange(prof.nombre, wk, nextSlots);
  }
  function saveSlot(data) {
    const isNew = !!data._new;
    const rep = data.repeat || 'none';
    // Selected weekdays (Outlook-style). Fall back to the single day.
    const selDays = (Array.isArray(data.days) && data.days.length) ? data.days.slice().sort((a, b) => a - b) : [data.day];
    const multiDay = selDays.length > 1;

    if (isNew && (rep !== 'none' || multiDay) && onAddRecurring) {
      const stepDays = rep === 'biweekly' ? 14 : (rep === 'monthly' ? 28 : 7);
      const seriesId = 'ser-' + Date.now();
      const baseId = 'slot-' + Date.now();
      const untilD = (rep === 'none')
        ? new Date(base) // single week, just spread across selected days
        : (window.parseDate ? window.parseDate(data.until) : new Date(data.until + 'T12:00:00'));
      const instances = [];
      let cursor = new Date(base);
      let guard = 0, idc = 0;
      while (cursor <= untilD && guard < 70) {
        const k = window.weekKey(cursor);
        selDays.forEach(dy => {
          const isOrigin = (k === wk && dy === data.day);
          instances.push({ wk: k, slot: { ...data, _new: undefined, porProf: soloAgregar ? true : data.porProf, day: dy, id: isOrigin ? baseId : baseId + '-' + (idc++), seriesId: (rep !== 'none' || multiDay) ? seriesId : undefined, repeat: rep, until: data.until } });
        });
        if (rep === 'none') break;
        cursor.setDate(cursor.getDate() + stepDays);
        guard++;
      }
      // Las semanas que aún no tienen horario guardado conservan lo asignado: si no,
      // al guardar solo la actividad nueva desaparecían los bloques de las asignaciones.
      const guardadas = (horarios && horarios[prof.nombre]) || {};
      [...new Set(instances.map(x => x.wk))].filter(k => !guardadas[k]).forEach(k => {
        semilla(k === wk ? '' : '-' + k).forEach(sl => instances.unshift({ wk: k, slot: sl }));
      });
      onAddRecurring(prof.nombre, instances);
      if (onAssign) onAssign(prof.nombre, wk, { ...data, repeat: rep, until: data.until, occurrences: instances.length });
      setEditing(null);
      return;
    }
    if (!isNew) {
      // Editar un bloque existente: se crean todos los días marcados (antes solo
      // quedaba el primero) y, si es de una serie, el cambio aplica a esta semana
      // y a las siguientes de la serie.
      const campos = { ...data, _new: undefined, porProf: soloAgregar ? true : data.porProf, days: selDays };
      if (data.seriesId) {
        const todas = (horarios && horarios[prof.nombre]) || {};
        const semanas = Object.keys(todas).filter(k => k >= wk && (todas[k] || []).some(x => x.seriesId === data.seriesId));
        if (!semanas.includes(wk)) semanas.push(wk);
        semanas.forEach(k => {
          const base = k === wk ? slots : (todas[k] || []);
          const previos = base.filter(x => x.seriesId === data.seriesId);
          const resto = base.filter(x => x.seriesId !== data.seriesId);
          const nuevos = selDays.map(dy => { const p = previos.find(x => x.day === dy); return { ...campos, day: dy, id: p ? p.id : data.seriesId + '-' + k + '-' + dy }; });
          onChange(prof.nombre, k, [...resto, ...nuevos]);
        });
      } else {
        const resto = slots.filter(x => x.id !== data.id);
        commit([...resto, ...selDays.map((dy, i) => ({ ...campos, day: dy, id: i === 0 ? data.id : data.id + '-d' + dy }))]);
      }
      setEditing(null);
      return;
    }
    let next = slots.filter(s => s.id !== data.id);
    next.push({ ...data, _new: undefined, porProf: soloAgregar ? true : data.porProf, id: data.id || ('slot-' + Date.now()), day: selDays[0] });
    commit(next);
    if (isNew && onAssign) onAssign(prof.nombre, wk, data);
    setEditing(null);
  }
  function deleteSlot(id) {
    commit(slots.filter(s => s.id !== id));
    setEditing(null);
  }
  function deleteSeries(seriesId) {
    if (onDeleteSeries) onDeleteSeries(prof.nombre, seriesId);
    setEditing(null);
  }
  function fmtHour(h) {
    const hh0 = Math.floor(h); const m = Math.round((h - hh0) * 60);
    const ap = hh0 >= 12 ? 'pm' : 'am';
    const hh = hh0 > 12 ? hh0 - 12 : (hh0 === 0 ? 12 : hh0);
    return m ? `${hh}:${String(m).padStart(2, '0')}${ap}` : `${hh}${ap}`;
  }

  return (
    <div className="wsch">
      <div className="wsch-nav">
        <button className="btn sm" onClick={() => { const b = new Date(base); b.setDate(b.getDate() - 7); setBase(b); }}>‹ Semana anterior</button>
        <div className="wsch-range">{window.fmtWeekRange(base)}</div>
        <button className="btn sm" onClick={() => { const b = new Date(base); b.setDate(b.getDate() + 7); setBase(b); }}>Semana siguiente ›</button>
        <button className="btn sm ghost" onClick={() => setBase(window.mondayOf(new Date()))}>Hoy</button>
        <div style={{ flex: 1 }}></div>
        <span className="small muted">{readOnly ? 'Vista de consulta · la edición está reservada a Operaciones' : soloAgregar ? 'Clic en un espacio libre para agregar una actividad · lo asignado lo programa Operaciones' : 'Clic en una franja para asignar'}</span>
      </div>

      <div className="wsch-grid" style={{ gridTemplateColumns: `52px repeat(6, 1fr)` }}>
        <div className="wsch-corner"></div>
        {days.map((d, i) => <div key={d} className="wsch-dayhead"><span className="d-long">{d}</span><span className="d-short">{daysShort[i]}</span></div>)}

        {HOURS.map(h => (
          <React.Fragment key={h}>
            <div className="wsch-hour">{fmtHour(h)}</div>
            {days.map((d, di) => {
              const covering = slots.find(s => s.day === di && s.start < h + 1 && s.end > h);
              const isStart = covering && Math.floor(covering.start) === h;
              const fullyOccupied = covering && !isStart && covering.start <= h && covering.end >= h + 1;
              if (fullyOccupied) return <div key={d} className="wsch-cell occupied" />;
              if (isStart) {
                const slot = covering;
                const span = slot.end - slot.start;
                const topFrac = slot.start - h;                 // 0..1 within this hour cell
                const crossings = Math.max(0, Math.floor(slot.end - 1e-6) - Math.floor(slot.start));
                const meta = PROGRAM_META[slot.programa];
                const actMeta = (window.HOUR_CATS || []).find(c => c.label === slot.programa);
                const col = meta ? meta.color : (actMeta ? actMeta.color : '#7b2cbf');
                return (
                  <div key={d} className="wsch-cell" style={{ position: 'relative' }}>
                    <div className={"wsch-block" + (slot.porProf ? " wsch-propio" : "")} style={{ top: `calc(${topFrac} * 100% + 1px)`, bottom: 'auto', height: `calc(${span} * 100% + ${crossings}px - 2px)`, background: `color-mix(in srgb, ${col} 16%, transparent)`, borderLeft: `3px solid ${col}` }}
                      title={slot.porProf ? 'Agregado por el profesional' : (soloAgregar ? 'Asignado por Operaciones' : undefined)}
                      onClick={(e) => { e.stopPropagation(); if (!readOnly && (!soloAgregar || slot.porProf)) setEditing(slot); }}>
                      <div className="wsch-block-prog" style={{ color: col }}>{slot.programa || 'Actividad'}{slot.seriesId ? ' ↻' : ''}</div>
                      <div className="wsch-block-lbl">{slot.label}</div>
                      {slot.municipio && <div className="wsch-block-muni">{slot.municipio}</div>}
                      {slot.porProf && <div className="wsch-block-propio">agregado por el profesional</div>}
                      <div className="wsch-block-time">{fmtHour(slot.start)}–{fmtHour(slot.end)}</div>
                    </div>
                  </div>
                );
              }
              return <div key={d} className="wsch-cell wsch-free" onClick={(e) => { if (readOnly) return; const m = e.nativeEvent.offsetY > e.currentTarget.clientHeight / 2 ? 0.5 : 0; setEditing({ _new: true, id: 'slot-' + Date.now() + '-' + Math.random().toString(36).slice(2, 5), day: di, start: h + m, end: Math.min(h + m + 2, 19), programa: (slotDefaults && slotDefaults.programa) || prof.programas[0] || '', label: (slotDefaults && slotDefaults.label) || '', municipio: (slotDefaults && slotDefaults.municipio) || prof.residencia || '', repeat: 'weekly', until: '2026-11-30' }); }} />;
            })}
          </React.Fragment>
        ))}
      </div>

      {editing && (
        <SlotModal
          slot={editing}
          baseWeek={base}
          days={days}
          programas={Object.keys(PROGRAM_META)}
          actividades={(window.HOUR_CATS || []).filter(c => c.id !== 'formacion').map(c => c.label)}
          munis={Object.keys(window.MUNI_COORDS)}
          asignaciones={(projects || []).filter(p => p.persona === prof.nombre)}
          onSave={saveSlot}
          esNueva={!!editing._new}
          esActividad={!!soloAgregar}
          onDelete={!editing._new && ((window.fmoPuedeEliminar && window.fmoPuedeEliminar()) || (soloAgregar && editing.porProf)) ? () => deleteSlot(editing.id) : null}
          onDeleteSeries={editing.seriesId && window.fmoPuedeEliminar && window.fmoPuedeEliminar() ? () => deleteSeries(editing.seriesId) : null}
          onClose={() => setEditing(null)}
        />
      )}
    </div>
  );
}

function SlotModal({ slot, baseWeek, days, programas, actividades, munis, asignaciones, onSave, onDelete, onDeleteSeries, onClose, esNueva, esActividad }) {
  const [f, setF] = React.useState({ ...slot, days: slot.days || [slot.day] });
  const set = (k, v) => setF(p => ({ ...p, [k]: v }));
  const toggleDay = (i) => setF(p => {
    const cur = (p.days || [p.day]);
    const has = cur.includes(i);
    const next = has ? cur.filter(d => d !== i) : [...cur, i];
    return { ...p, days: next.length ? next : [i], day: (next.length ? next : [i])[0] };
  });
  const HOURS = []; for (let h = 6; h <= 19; h++) HOURS.push(h);
  const fmtHour = h => { const ap = h >= 12 ? 'pm' : 'am'; const hh = h > 12 ? h - 12 : h; return `${hh}:00 ${ap}`; };
  const toHM = dec => { const h = Math.floor(dec); const m = Math.round((dec - h) * 60); return `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}`; };
  const fromHM = str => { const p = (str || '').split(':'); const h = +p[0]; const m = +(p[1] || 0); return (isNaN(h) ? 7 : h) + (isNaN(m) ? 0 : m) / 60; };
  const isFormacion = (programas || []).includes(f.programa);
  const daysShort = ['L', 'M', 'X', 'J', 'V', 'S'];
  const sel = f.days || [f.day];
  const repeats = (f.repeat && f.repeat !== 'none');
  return (
    <Modal open={true} onClose={onClose} title={esActividad ? (esNueva ? 'Nueva actividad' : 'Editar mi actividad') : (esNueva ? 'Nueva asignación' : 'Editar asignación')}>
      <div className="field" style={{ marginBottom: 10 }}><label>Día(s) de la semana</label>
        <div className="day-toggle">
          {daysShort.map((d, i) => (
            <button key={i} type="button" className={`day-btn ${sel.includes(i) ? 'on' : ''}`} title={days[i]} onClick={() => toggleDay(i)}>{d}</button>
          ))}
        </div>
        {sel.length > 1 && <span className="small muted" style={{ marginTop: 4 }}>{sel.length} días por semana</span>}
      </div>
      <div className="grid g-2" style={{ marginBottom: 10 }}>
        <div className="field"><label>Hora inicio</label>
          <input type="time" step="300" className="input" value={toHM(f.start)} onChange={e => { const v = fromHM(e.target.value); set('start', v); if (f.end <= v) set('end', Math.min(v + 1, 20)); }} />
        </div>
        <div className="field"><label>Hora fin</label>
          <input type="time" step="300" className="input" value={toHM(f.end)} onChange={e => { const v = fromHM(e.target.value); set('end', v > f.start ? v : f.start + 0.25); }} />
        </div>
      </div>
      <div className="field" style={{ marginBottom: 10 }}><label>Tipo de actividad</label>
        <select className="select" value={f.programa} onChange={e => set('programa', e.target.value)}>
          <option value="">— Sin definir —</option>
          <optgroup label="Formación (programas)">
            {programas.map(p => <option key={p} value={p}>{p}</option>)}
          </optgroup>
          <optgroup label="Otras actividades">
            {(actividades || []).map(a => <option key={a} value={a}>{a}</option>)}
          </optgroup>
        </select>
      </div>
      {/* Asignaciones ya vinculadas a este profesional (p. ej. creadas al
          registrar el proyecto y aún sin horario): se eligen de la lista en
          vez de volver a escribir la institución a mano. */}
      {isFormacion && (asignaciones || []).length > 0 && (
        <div className="field" style={{ marginBottom: 10 }}><label>Asignación vinculada</label>
          <select className="select" value={''} onChange={e => {
            const a = (asignaciones || []).find(x => x.id === e.target.value);
            if (!a) return;
            setF(p => ({ ...p, programa: a.programa || p.programa,
              label: a.institucion + (a.formato ? ' · ' + a.formato : ''),
              municipio: a.municipio || p.municipio }));
          }}>
            <option value="">— Traer de una asignación existente —</option>
            {(asignaciones || []).map(a => (
              <option key={a.id} value={a.id}>
                {a.institucion} · {a.programa}{a.formato ? ' · ' + a.formato : ''}{a.estado === 'En negociación de fechas' ? ' (fechas en negociación)' : ''}
              </option>
            ))}
          </select>
        </div>
      )}
      <div className="field" style={{ marginBottom: 10 }}><label>{isFormacion ? 'Institución / detalle' : 'Detalle'}</label>
        <input className="input" value={f.label} onChange={e => set('label', e.target.value)} placeholder={isFormacion ? 'Ej. IE Marina Orth · Club de robótica' : 'Ej. Desplazamiento a El Bagre'} />
      </div>
      <div className="field" style={{ marginBottom: 12 }}><label>Municipio</label>
        <select className="select" value={f.municipio} onChange={e => set('municipio', e.target.value)}>
          <option value="">—</option>
          {munis.map(m => <option key={m} value={m}>{m}</option>)}
        </select>
      </div>
      <div className="rep-box">
        <div className="field" style={{ marginBottom: repeats ? 10 : 0 }}><label>Periodicidad</label>
          <select className="select" value={f.repeat || 'none'} onChange={e => set('repeat', e.target.value)}>
            <option value="none">No se repite (solo esta semana)</option>
            <option value="weekly">Cada semana</option>
            <option value="biweekly">Cada dos semanas</option>
            <option value="monthly">Cada cuatro semanas</option>
          </select>
        </div>
        {repeats && (
          <div className="field" style={{ marginBottom: 0 }}><label>Fecha de fin (se repite hasta)</label>
            <input type="date" className="input" value={f.until || ''} onChange={e => set('until', e.target.value)} />
            {!esNueva && <span className="small muted" style={{ marginTop: 4 }}>La repetición se aplica al crear; los cambios aquí solo afectan esta semana.</span>}
          </div>
        )}
      </div>
      <div className="rep-summary">{recurrenceSummary(f, days, baseWeek)}</div>
      <div style={{ display: 'flex', gap: 8, justifyContent: 'space-between', marginTop: 12 }}>
        <div style={{ display: 'flex', gap: 8 }}>
          {onDelete && <button className="btn danger" onClick={onDelete}><MOIcon.trash/> {onDeleteSeries ? 'Eliminar (esta semana)' : 'Eliminar'}</button>}
          {onDeleteSeries && <button className="btn danger" onClick={onDeleteSeries}><MOIcon.trash/> Eliminar serie</button>}
        </div>
        <div style={{ display: 'flex', gap: 8 }}>
          <button className="btn" onClick={onClose}>Cancelar</button>
          <button className="btn primary" onClick={() => onSave(f)}><MOIcon.check/> Guardar</button>
        </div>
      </div>
    </Modal>
  );
}

// Human-readable recurrence summary (Outlook-style)
function recurrenceSummary(f, days, baseWeek) {
  const sel = (f.days || [f.day]).slice().sort((a, b) => a - b);
  const dnames = sel.map(i => days[i]);
  const fmtH = h => { const H = Math.floor(h); const m = Math.round((h - H) * 60); const ap = H >= 12 ? 'pm' : 'am'; const hh = H > 12 ? H - 12 : (H === 0 ? 12 : H); return m ? `${hh}:${String(m).padStart(2, '0')}${ap}` : `${hh}${ap}`; };
  const dlist = dnames.length === 1 ? dnames[0] : dnames.slice(0, -1).join(', ') + ' y ' + dnames.slice(-1);
  const time = `${fmtH(f.start)}–${fmtH(f.end)}`;
  const rep = f.repeat || 'none';
  // First calendar date = the earliest selected weekday in the base week
  let inicioTxt = '';
  if (baseWeek) {
    const d0 = new Date(baseWeek); d0.setDate(d0.getDate() + (sel[0] || 0));
    const M = ['ene','feb','mar','abr','may','jun','jul','ago','sep','oct','nov','dic'];
    inicioTxt = `${d0.getDate()} ${M[d0.getMonth()]} ${d0.getFullYear()}`;
  }
  if (rep === 'none') return `Se asignará el ${dlist} de esta semana, ${time}.` + (inicioTxt ? ` Inicio: ${inicioTxt}.` : '');
  const cada = rep === 'weekly' ? 'cada semana' : rep === 'biweekly' ? 'cada dos semanas' : 'cada cuatro semanas';
  const rango = (inicioTxt || f.until) ? ` · del ${inicioTxt || '—'} al ${f.until || '—'}` : '';
  return `Se repite ${cada} los ${dlist}, ${time}${rango}.`;
}

Object.assign(window, { WeeklySchedule });
