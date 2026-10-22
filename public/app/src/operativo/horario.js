// Weekly schedule grid for docentes — Lun-Sáb, navigable weeks, click-to-assign
/* soloAgregar (perfil Profesional en Mis asignaciones): agrega actividades en
   espacios libres y edita solo las suyas (porProf); lo asignado no se mueve.
   formales + onVincular (20-10-2026): al crear un bloque se elige «Proyectos» y
   «Asignar a» (una asignación de ese proyecto); al guardar, el profesional queda a
   cargo de esa asignación en Proyectos (y sale el aviso de asignación nueva). */
/* Asignación de un bloque del calendario (22-10-2026): la vinculada (asigId) o,
   en bloques creados antes de «Asignar a», la que corresponde por nombre del grupo
   o por programa + institución + municipio. Entre varias posibles: primero la de
   este profesional, luego las que no tienen responsable. Solo sugiere: no cambia datos. */
window.fmoAsignacionDeBloque = function (slot, prof, projects) {
  if (!slot) return null;
  const P = projects || [];
  if (slot.asigId) return P.find(p => p.id === slot.asigId) || null;
  const nk = s => String(s || '').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/\s+/g, ' ').trim();
  const personas = s => String(s || '').split(/\s+y\s+|\s+-\s+|,|\//i).map(x => x.trim()).filter(Boolean);
  const partes = String(slot.label || '').split(' · ').map(x => x.trim()).filter(Boolean);
  const lugar = partes[0] || '';
  const mismoLugar = p => window.asisMismoLugar ? window.asisMismoLugar(p.institucion, lugar) : nk(p.institucion) === nk(lugar);
  const candidatas = P.filter(p => p.estado !== 'Cerrado' && (p.nombre && nk(p.nombre) === nk(slot.label) || lugar && nk(p.programa) === nk(slot.programa) && mismoLugar(p) && (!slot.municipio || !p.municipio || nk(p.municipio) === nk(slot.municipio))));
  const suya = p => personas(p.persona).some(x => nk(x) === nk(prof && prof.nombre));
  const orden = p => (p.nombre && nk(p.nombre) === nk(slot.label) ? 0 : 3) + (suya(p) ? 0 : !personas(p.persona).length ? 1 : 2);
  return candidatas.sort((a, b) => orden(a) - orden(b))[0] || null;
};
function WeeklySchedule({
  prof,
  projects,
  horarios,
  onChange,
  onAssign,
  onAddRecurring,
  onDeleteSeries,
  slotDefaults,
  readOnly,
  soloAgregar,
  formales,
  onVincular
}) {
  const {
    PROGRAM_META
  } = window;
  const nk2 = s => String(s || '').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').trim();
  const [base, setBase] = React.useState(() => window.mondayOf(new Date()));
  const [editing, setEditing] = React.useState(null); // {slot} or {day,start} for new

  const days = ['Lunes', 'Martes', 'Miércoles', 'Jueves', 'Viernes', 'Sábado'];
  const daysShort = ['Lun', 'Mar', 'Mié', 'Jue', 'Vie', 'Sáb'];
  // Filas de 6:00 a 19:00 (cada fila es una hora con línea a la media hora).
  const HOURS = [];
  for (let h = 6; h <= 18; h++) HOURS.push(h);
  const wk = window.weekKey(base);

  // current week's slots: stored, else seeded from projects (first/current week)
  const stored = horarios && horarios[prof.nombre] && horarios[prof.nombre][wk] || null;
  // Horario armado desde las asignaciones (para semanas sin horario guardado).
  const semilla = sufijo => {
    const out = [];
    window.buildWeekSchedule(prof, projects).forEach((d, di) => d.slots.forEach((s, si) => {
      out.push({
        id: `seed-${di}-${si}${sufijo || ''}`,
        day: di,
        start: s.start,
        end: s.end,
        programa: s.programa,
        label: s.institucion,
        municipio: s.municipio
      });
    }));
    return out;
  };
  const slots = React.useMemo(() => stored || semilla(), [stored, prof, projects, wk]);
  function commit(nextSlots) {
    onChange(prof.nombre, wk, nextSlots);
  }
  // Texto de horario que Proyectos y la carga horaria saben leer (leerHorarioTexto).
  const textoHorario = d => {
    const N = ['Lunes', 'martes', 'miércoles', 'jueves', 'viernes', 'sábado'];
    const sel = (Array.isArray(d.days) && d.days.length ? d.days : [d.day]).slice().sort((a, b) => a - b);
    const h = x => {
      const H = Math.floor(x),
        m = Math.round((x - H) * 60);
      return (H > 12 ? H - 12 : H) + ':' + String(m).padStart(2, '0') + (H >= 12 ? ' pm' : ' am');
    };
    const dias = sel.map((i, k) => k === 0 ? N[i].charAt(0).toUpperCase() + N[i].slice(1) : N[i]).join(' y ');
    return dias + ' ' + h(d.start) + '–' + h(d.end);
  };
  function saveSlot(data) {
    const isNew = !!data._new;
    const vincular = !!(data.asigId && onVincular);
    if (vincular) onVincular(prof.nombre, data.asigId, textoHorario(data));
    const avisar = vincular ? null : onAssign; // vinculado: el aviso sale del cambio de responsable en Proyectos
    const rep = data.repeat || 'none';
    // Selected weekdays (Outlook-style). Fall back to the single day.
    const selDays = Array.isArray(data.days) && data.days.length ? data.days.slice().sort((a, b) => a - b) : [data.day];
    const multiDay = selDays.length > 1;
    if (isNew && (rep !== 'none' || multiDay) && onAddRecurring) {
      const stepDays = rep === 'biweekly' ? 14 : rep === 'monthly' ? 28 : 7;
      const seriesId = 'ser-' + Date.now();
      const baseId = 'slot-' + Date.now();
      const untilD = rep === 'none' ? new Date(base) // single week, just spread across selected days
      : window.parseDate ? window.parseDate(data.until) : new Date(data.until + 'T12:00:00');
      const instances = [];
      let cursor = new Date(base);
      let guard = 0,
        idc = 0;
      while (cursor <= untilD && guard < 70) {
        const k = window.weekKey(cursor);
        selDays.forEach(dy => {
          const isOrigin = k === wk && dy === data.day;
          instances.push({
            wk: k,
            slot: {
              ...data,
              _new: undefined,
              porProf: soloAgregar ? true : data.porProf,
              day: dy,
              id: isOrigin ? baseId : baseId + '-' + idc++,
              seriesId: rep !== 'none' || multiDay ? seriesId : undefined,
              repeat: rep,
              until: data.until
            }
          });
        });
        if (rep === 'none') break;
        cursor.setDate(cursor.getDate() + stepDays);
        guard++;
      }
      // Las semanas que aún no tienen horario guardado conservan lo asignado: si no,
      // al guardar solo la actividad nueva desaparecían los bloques de las asignaciones.
      const guardadas = horarios && horarios[prof.nombre] || {};
      [...new Set(instances.map(x => x.wk))].filter(k => !guardadas[k]).forEach(k => {
        semilla(k === wk ? '' : '-' + k).forEach(sl => instances.unshift({
          wk: k,
          slot: sl
        }));
      });
      onAddRecurring(prof.nombre, instances);
      if (avisar) avisar(prof.nombre, wk, {
        ...data,
        repeat: rep,
        until: data.until,
        occurrences: instances.length
      });
      setEditing(null);
      return;
    }
    if (!isNew) {
      // Editar un bloque existente: se crean todos los días marcados (antes solo
      // quedaba el primero) y, si es de una serie, el cambio aplica a esta semana
      // y a las siguientes de la serie.
      const campos = {
        ...data,
        _new: undefined,
        porProf: soloAgregar ? true : data.porProf,
        days: selDays
      };
      if (data.seriesId) {
        const todas = horarios && horarios[prof.nombre] || {};
        const semanas = Object.keys(todas).filter(k => k >= wk && (todas[k] || []).some(x => x.seriesId === data.seriesId));
        if (!semanas.includes(wk)) semanas.push(wk);
        semanas.forEach(k => {
          const base = k === wk ? slots : todas[k] || [];
          const previos = base.filter(x => x.seriesId === data.seriesId);
          const resto = base.filter(x => x.seriesId !== data.seriesId);
          const nuevos = selDays.map(dy => {
            const p = previos.find(x => x.day === dy);
            return {
              ...campos,
              day: dy,
              id: p ? p.id : data.seriesId + '-' + k + '-' + dy
            };
          });
          onChange(prof.nombre, k, [...resto, ...nuevos]);
        });
      } else {
        const resto = slots.filter(x => x.id !== data.id);
        commit([...resto, ...selDays.map((dy, i) => ({
          ...campos,
          day: dy,
          id: i === 0 ? data.id : data.id + '-d' + dy
        }))]);
      }
      setEditing(null);
      return;
    }
    let next = slots.filter(s => s.id !== data.id);
    next.push({
      ...data,
      _new: undefined,
      porProf: soloAgregar ? true : data.porProf,
      id: data.id || 'slot-' + Date.now(),
      day: selDays[0]
    });
    commit(next);
    if (isNew && avisar) avisar(prof.nombre, wk, data);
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
    const hh0 = Math.floor(h);
    const m = Math.round((h - hh0) * 60);
    const ap = hh0 >= 12 ? 'pm' : 'am';
    const hh = hh0 > 12 ? hh0 - 12 : hh0 === 0 ? 12 : hh0;
    return m ? `${hh}:${String(m).padStart(2, '0')}${ap}` : `${hh}${ap}`;
  }
  return /*#__PURE__*/React.createElement("div", {
    className: "wsch"
  }, /*#__PURE__*/React.createElement("div", {
    className: "wsch-nav"
  }, /*#__PURE__*/React.createElement("button", {
    className: "btn sm",
    onClick: () => {
      const b = new Date(base);
      b.setDate(b.getDate() - 7);
      setBase(b);
    }
  }, "\u2039 Semana anterior"), /*#__PURE__*/React.createElement("div", {
    className: "wsch-range"
  }, window.fmtWeekRange(base)), /*#__PURE__*/React.createElement("button", {
    className: "btn sm",
    onClick: () => {
      const b = new Date(base);
      b.setDate(b.getDate() + 7);
      setBase(b);
    }
  }, "Semana siguiente \u203A"), /*#__PURE__*/React.createElement("button", {
    className: "btn sm ghost",
    onClick: () => setBase(window.mondayOf(new Date()))
  }, "Hoy"), /*#__PURE__*/React.createElement("div", {
    style: {
      flex: 1
    }
  }), /*#__PURE__*/React.createElement("span", {
    className: "small muted"
  }, readOnly ? 'Vista de consulta · la edición está reservada a Operaciones' : soloAgregar ? 'Clic en un espacio libre para agregar una actividad · lo asignado lo programa Operaciones' : 'Clic en una franja para asignar')), /*#__PURE__*/React.createElement("div", {
    className: "wsch-grid",
    style: {
      gridTemplateColumns: `52px repeat(6, 1fr)`
    }
  }, /*#__PURE__*/React.createElement("div", {
    className: "wsch-corner"
  }), days.map((d, i) => /*#__PURE__*/React.createElement("div", {
    key: d,
    className: "wsch-dayhead"
  }, /*#__PURE__*/React.createElement("span", {
    className: "d-long"
  }, d), /*#__PURE__*/React.createElement("span", {
    className: "d-short"
  }, daysShort[i]))), HOURS.map(h => /*#__PURE__*/React.createElement(React.Fragment, {
    key: h
  }, /*#__PURE__*/React.createElement("div", {
    className: "wsch-hour"
  }, fmtHour(h)), days.map((d, di) => {
    const covering = slots.find(s => s.day === di && s.start < h + 1 && s.end > h);
    const isStart = covering && Math.floor(covering.start) === h;
    const fullyOccupied = covering && !isStart && covering.start <= h && covering.end >= h + 1;
    if (fullyOccupied) return /*#__PURE__*/React.createElement("div", {
      key: d,
      className: "wsch-cell occupied"
    });
    if (isStart) {
      const slot = covering;
      const span = slot.end - slot.start;
      const topFrac = slot.start - h; // 0..1 within this hour cell
      const crossings = Math.max(0, Math.floor(slot.end - 1e-6) - Math.floor(slot.start));
      const meta = PROGRAM_META[slot.programa];
      const actMeta = (window.HOUR_CATS || []).find(c => c.label === slot.programa);
      const col = meta ? meta.color : actMeta ? actMeta.color : '#7b2cbf';
      return /*#__PURE__*/React.createElement("div", {
        key: d,
        className: "wsch-cell",
        style: {
          position: 'relative'
        }
      }, /*#__PURE__*/React.createElement("div", {
        className: "wsch-block" + (slot.porProf ? " wsch-propio" : ""),
        style: {
          top: `calc(${topFrac} * 100% + 1px)`,
          bottom: 'auto',
          height: `calc(${span} * 100% + ${crossings}px - 2px)`,
          background: `color-mix(in srgb, ${col} 16%, transparent)`,
          borderLeft: `3px solid ${col}`
        },
        title: slot.porProf ? 'Agregado por el profesional' : soloAgregar ? 'Asignado por Operaciones' : undefined,
        onClick: e => {
          e.stopPropagation();
          if (!readOnly && (!soloAgregar || slot.porProf)) setEditing(slot);
        }
      }, /*#__PURE__*/React.createElement("div", {
        className: "wsch-block-prog",
        style: {
          color: col
        }
      }, slot.programa || 'Actividad', slot.seriesId ? ' ↻' : ''), (() => {
        // Institución siempre visible (de la asignación); debajo, el grupo o el detalle.
        const a = window.fmoAsignacionDeBloque(slot, prof, projects);
        const partes = String(slot.label || '').split(' · ').map(x => x.trim()).filter(Boolean);
        const inst = a && a.institucion || partes[0] || '';
        // Sin repetir la institución si el nombre del grupo ya la trae («Clubes … · IE …»).
        const det = (a ? a.nombre || a.formato || '' : partes.slice(1).join(' · ')).split(' · ').filter(x => nk2(x) !== nk2(inst)).join(' · ');
        return /*#__PURE__*/React.createElement(React.Fragment, null, inst && /*#__PURE__*/React.createElement("div", {
          className: "wsch-block-lbl"
        }, inst), det && nk2(det) !== nk2(inst) && /*#__PURE__*/React.createElement("div", {
          className: "wsch-block-det"
        }, det));
      })(), slot.municipio && /*#__PURE__*/React.createElement("div", {
        className: "wsch-block-muni"
      }, slot.municipio), slot.porProf && /*#__PURE__*/React.createElement("div", {
        className: "wsch-block-propio"
      }, "agregado por el profesional"), /*#__PURE__*/React.createElement("div", {
        className: "wsch-block-time"
      }, fmtHour(slot.start), "\u2013", fmtHour(slot.end))));
    }
    return /*#__PURE__*/React.createElement("div", {
      key: d,
      className: "wsch-cell wsch-free",
      onClick: e => {
        if (readOnly) return;
        const m = e.nativeEvent.offsetY > e.currentTarget.clientHeight / 2 ? 0.5 : 0;
        setEditing({
          _new: true,
          id: 'slot-' + Date.now() + '-' + Math.random().toString(36).slice(2, 5),
          day: di,
          start: h + m,
          end: Math.min(h + m + 2, 19),
          programa: slotDefaults && slotDefaults.programa || prof.programas[0] || '',
          label: slotDefaults && slotDefaults.label || '',
          municipio: slotDefaults && slotDefaults.municipio || prof.residencia || '',
          repeat: 'weekly',
          until: '2026-11-30'
        });
      }
    });
  })))), editing && /*#__PURE__*/React.createElement(SlotModal, {
    slot: editing,
    baseWeek: base,
    days: days,
    programas: Object.keys(PROGRAM_META),
    actividades: (window.HOUR_CATS || []).filter(c => c.id !== 'formacion').map(c => c.label),
    munis: Object.keys(window.MUNI_COORDS),
    asignaciones: (projects || []).filter(p => p.persona === prof.nombre),
    prof: prof,
    proyectos: onVincular && !soloAgregar ? formales || [] : null,
    todas: projects || [],
    onSave: saveSlot,
    esNueva: !!editing._new,
    esActividad: !!soloAgregar,
    onDelete: !editing._new && (window.fmoPuedeEliminar && window.fmoPuedeEliminar() || soloAgregar && editing.porProf) ? () => deleteSlot(editing.id) : null,
    onDeleteSeries: editing.seriesId && window.fmoPuedeEliminar && window.fmoPuedeEliminar() ? () => deleteSeries(editing.seriesId) : null,
    onClose: () => setEditing(null)
  }));
}
function SlotModal({
  slot,
  baseWeek,
  days,
  programas,
  actividades,
  munis,
  asignaciones,
  onSave,
  onDelete,
  onDeleteSeries,
  onClose,
  esNueva,
  esActividad,
  prof,
  proyectos,
  todas
}) {
  const nk = s => String(s || '').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').trim();
  const personas = s => String(s || '').split(/\s+y\s+|\s+-\s+|,|\//i).map(x => x.trim()).filter(Boolean);
  const formalDe = p => (window.asisFormalDeAsignacion ? window.asisFormalDeAsignacion(p) : p.proyectoFormal || p.proyecto) || '';
  // Bloques creados antes de «Asignar a» no traen vínculo: se sugiere la asignación
  // que corresponde (fmoAsignacionDeBloque); al guardar queda vinculada.
  const asigInicial = esNueva ? null : proyectos ? window.fmoAsignacionDeBloque(slot, prof, todas) : null;
  const sugerida = !!(asigInicial && !slot.asigId);
  const [f, setF] = React.useState({
    ...slot,
    days: slot.days || [slot.day],
    asigId: slot.asigId || (asigInicial ? asigInicial.id : undefined),
    proyecto: slot.proyecto || (asigInicial ? formalDe(asigInicial) : '')
  });
  // «Asignar a»: asignaciones del proyecto elegido (no cerradas), primero las más
  // probables: las suyas, las sin responsable y las de sus programas.
  const delProyecto = React.useMemo(() => {
    if (!f.proyecto) return [];
    const mias = p => personas(p.persona).some(x => nk(x) === nk(prof && prof.nombre));
    const puntaje = p => mias(p) ? 0 : !personas(p.persona).length ? 1 : prof && (prof.programas || []).includes(p.programa) ? 2 : 3;
    return (todas || []).filter(p => p.estado !== 'Cerrado' && nk(formalDe(p)) === nk(f.proyecto)).map(p => ({
      p,
      g: puntaje(p)
    })).sort((a, b) => a.g - b.g || String(a.p.institucion).localeCompare(String(b.p.institucion), 'es'));
  }, [f.proyecto, todas, prof]);
  const GRUPO = ['Ya a su cargo', 'Sin responsable', 'De sus programas', 'A cargo de otra persona'];
  const elegirAsig = id => {
    const a = (todas || []).find(x => x.id === id);
    if (!a) {
      setF(p => ({
        ...p,
        asigId: undefined
      }));
      return;
    }
    setF(p => ({
      ...p,
      asigId: a.id,
      programa: a.programa || p.programa,
      label: a.institucion + (a.formato ? ' · ' + a.formato : ''),
      municipio: a.municipio || p.municipio
    }));
  };
  const asigSel = f.asigId ? (todas || []).find(p => p.id === f.asigId) : null;
  const deOtro = asigSel && personas(asigSel.persona).length && !personas(asigSel.persona).some(x => nk(x) === nk(prof && prof.nombre));
  const set = (k, v) => setF(p => ({
    ...p,
    [k]: v
  }));
  const toggleDay = i => setF(p => {
    const cur = p.days || [p.day];
    const has = cur.includes(i);
    const next = has ? cur.filter(d => d !== i) : [...cur, i];
    return {
      ...p,
      days: next.length ? next : [i],
      day: (next.length ? next : [i])[0]
    };
  });
  const HOURS = [];
  for (let h = 6; h <= 19; h++) HOURS.push(h);
  const fmtHour = h => {
    const ap = h >= 12 ? 'pm' : 'am';
    const hh = h > 12 ? h - 12 : h;
    return `${hh}:00 ${ap}`;
  };
  const toHM = dec => {
    const h = Math.floor(dec);
    const m = Math.round((dec - h) * 60);
    return `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}`;
  };
  const fromHM = str => {
    const p = (str || '').split(':');
    const h = +p[0];
    const m = +(p[1] || 0);
    return (isNaN(h) ? 7 : h) + (isNaN(m) ? 0 : m) / 60;
  };
  const isFormacion = (programas || []).includes(f.programa);
  const daysShort = ['L', 'M', 'X', 'J', 'V', 'S'];
  const sel = f.days || [f.day];
  const repeats = f.repeat && f.repeat !== 'none';
  return /*#__PURE__*/React.createElement(Modal, {
    open: true,
    onClose: onClose,
    title: esActividad ? esNueva ? 'Nueva actividad' : 'Editar mi actividad' : esNueva ? 'Nueva asignación' : 'Editar asignación'
  }, /*#__PURE__*/React.createElement("div", {
    className: "field",
    style: {
      marginBottom: 10
    }
  }, /*#__PURE__*/React.createElement("label", null, "D\xEDa(s) de la semana"), /*#__PURE__*/React.createElement("div", {
    className: "day-toggle"
  }, daysShort.map((d, i) => /*#__PURE__*/React.createElement("button", {
    key: i,
    type: "button",
    className: `day-btn ${sel.includes(i) ? 'on' : ''}`,
    title: days[i],
    onClick: () => toggleDay(i)
  }, d))), sel.length > 1 && /*#__PURE__*/React.createElement("span", {
    className: "small muted",
    style: {
      marginTop: 4
    }
  }, sel.length, " d\xEDas por semana")), /*#__PURE__*/React.createElement("div", {
    className: "grid g-2",
    style: {
      marginBottom: 10
    }
  }, /*#__PURE__*/React.createElement("div", {
    className: "field"
  }, /*#__PURE__*/React.createElement("label", null, "Hora inicio"), /*#__PURE__*/React.createElement("input", {
    type: "time",
    step: "300",
    className: "input",
    value: toHM(f.start),
    onChange: e => {
      const v = fromHM(e.target.value);
      set('start', v);
      if (f.end <= v) set('end', Math.min(v + 1, 20));
    }
  })), /*#__PURE__*/React.createElement("div", {
    className: "field"
  }, /*#__PURE__*/React.createElement("label", null, "Hora fin"), /*#__PURE__*/React.createElement("input", {
    type: "time",
    step: "300",
    className: "input",
    value: toHM(f.end),
    onChange: e => {
      const v = fromHM(e.target.value);
      set('end', v > f.start ? v : f.start + 0.25);
    }
  }))), proyectos && /*#__PURE__*/React.createElement("div", {
    className: "grid g-2",
    style: {
      marginBottom: 10
    }
  }, /*#__PURE__*/React.createElement("div", {
    className: "field"
  }, /*#__PURE__*/React.createElement("label", null, "Proyectos"), /*#__PURE__*/React.createElement("select", {
    className: "select",
    value: f.proyecto || '',
    onChange: e => setF(p => ({
      ...p,
      proyecto: e.target.value,
      asigId: undefined
    }))
  }, /*#__PURE__*/React.createElement("option", {
    value: ""
  }, "\u2014 Sin proyecto (otra actividad) \u2014"), [...proyectos].sort((a, b) => String(a.name).localeCompare(String(b.name), 'es')).map(x => /*#__PURE__*/React.createElement("option", {
    key: x.name,
    value: x.name
  }, x.name)))), /*#__PURE__*/React.createElement("div", {
    className: "field"
  }, /*#__PURE__*/React.createElement("label", null, "Asignar a"), /*#__PURE__*/React.createElement("select", {
    className: "select",
    value: f.asigId || '',
    disabled: !f.proyecto,
    onChange: e => elegirAsig(e.target.value)
  }, /*#__PURE__*/React.createElement("option", {
    value: ""
  }, !f.proyecto ? '— Elige primero el proyecto —' : delProyecto.length ? '— Elige la asignación —' : '— Este proyecto no tiene asignaciones abiertas —'), GRUPO.map((g, gi) => delProyecto.some(x => x.g === gi) && /*#__PURE__*/React.createElement("optgroup", {
    key: g,
    label: g
  }, delProyecto.filter(x => x.g === gi).map(({
    p
  }) => /*#__PURE__*/React.createElement("option", {
    key: p.id,
    value: p.id
  }, p.institucion, p.programa ? ' · ' + p.programa : '', p.formato ? ' · ' + p.formato : '', gi === 3 ? ' (' + p.persona + ')' : '')))))), sugerida && f.asigId === asigInicial.id && /*#__PURE__*/React.createElement("div", {
    className: "small muted",
    style: {
      gridColumn: '1 / -1'
    }
  }, "Este bloque no estaba vinculado: se sugiere la asignaci\xF3n que corresponde por programa, instituci\xF3n y municipio. Conf\xEDrmela o elija otra; al guardar quedar\xE1 vinculada."), deOtro && /*#__PURE__*/React.createElement("div", {
    className: "small muted",
    style: {
      gridColumn: '1 / -1'
    }
  }, "Esta asignaci\xF3n ya est\xE1 a cargo de ", asigSel.persona, ": ", prof.nombre, " quedar\xE1 como responsable junto con esa persona."), asigSel && !asigSel.horario && /*#__PURE__*/React.createElement("div", {
    className: "small muted",
    style: {
      gridColumn: '1 / -1'
    }
  }, "Su horario en Proyectos quedar\xE1 con el de este bloque.")), /*#__PURE__*/React.createElement("div", {
    className: "field",
    style: {
      marginBottom: 10
    }
  }, /*#__PURE__*/React.createElement("label", null, "Tipo de actividad"), /*#__PURE__*/React.createElement("select", {
    className: "select",
    value: f.programa,
    onChange: e => set('programa', e.target.value)
  }, /*#__PURE__*/React.createElement("option", {
    value: ""
  }, "\u2014 Sin definir \u2014"), /*#__PURE__*/React.createElement("optgroup", {
    label: "Formaci\xF3n (programas)"
  }, programas.map(p => /*#__PURE__*/React.createElement("option", {
    key: p,
    value: p
  }, p))), /*#__PURE__*/React.createElement("optgroup", {
    label: "Otras actividades"
  }, (actividades || []).map(a => /*#__PURE__*/React.createElement("option", {
    key: a,
    value: a
  }, a))))), !proyectos && isFormacion && (asignaciones || []).length > 0 && /*#__PURE__*/React.createElement("div", {
    className: "field",
    style: {
      marginBottom: 10
    }
  }, /*#__PURE__*/React.createElement("label", null, "Asignaci\xF3n vinculada"), /*#__PURE__*/React.createElement("select", {
    className: "select",
    value: '',
    onChange: e => {
      const a = (asignaciones || []).find(x => x.id === e.target.value);
      if (!a) return;
      setF(p => ({
        ...p,
        programa: a.programa || p.programa,
        label: a.institucion + (a.formato ? ' · ' + a.formato : ''),
        municipio: a.municipio || p.municipio
      }));
    }
  }, /*#__PURE__*/React.createElement("option", {
    value: ""
  }, "\u2014 Traer de una asignaci\xF3n existente \u2014"), (asignaciones || []).map(a => /*#__PURE__*/React.createElement("option", {
    key: a.id,
    value: a.id
  }, a.institucion, " \xB7 ", a.programa, a.formato ? ' · ' + a.formato : '', a.estado === 'En negociación de fechas' ? ' (fechas en negociación)' : '')))), /*#__PURE__*/React.createElement("div", {
    className: "field",
    style: {
      marginBottom: 10
    }
  }, /*#__PURE__*/React.createElement("label", null, isFormacion ? 'Institución / detalle' : 'Detalle'), /*#__PURE__*/React.createElement("input", {
    className: "input",
    value: f.label,
    onChange: e => set('label', e.target.value),
    placeholder: isFormacion ? 'Ej. IE Marina Orth · Club de robótica' : 'Ej. Desplazamiento a El Bagre'
  })), /*#__PURE__*/React.createElement("div", {
    className: "field",
    style: {
      marginBottom: 12
    }
  }, /*#__PURE__*/React.createElement("label", null, "Municipio"), /*#__PURE__*/React.createElement("select", {
    className: "select",
    value: f.municipio,
    onChange: e => set('municipio', e.target.value)
  }, /*#__PURE__*/React.createElement("option", {
    value: ""
  }, "\u2014"), munis.map(m => /*#__PURE__*/React.createElement("option", {
    key: m,
    value: m
  }, m)))), /*#__PURE__*/React.createElement("div", {
    className: "rep-box"
  }, /*#__PURE__*/React.createElement("div", {
    className: "field",
    style: {
      marginBottom: repeats ? 10 : 0
    }
  }, /*#__PURE__*/React.createElement("label", null, "Periodicidad"), /*#__PURE__*/React.createElement("select", {
    className: "select",
    value: f.repeat || 'none',
    onChange: e => set('repeat', e.target.value)
  }, /*#__PURE__*/React.createElement("option", {
    value: "none"
  }, "No se repite (solo esta semana)"), /*#__PURE__*/React.createElement("option", {
    value: "weekly"
  }, "Cada semana"), /*#__PURE__*/React.createElement("option", {
    value: "biweekly"
  }, "Cada dos semanas"), /*#__PURE__*/React.createElement("option", {
    value: "monthly"
  }, "Cada cuatro semanas"))), repeats && /*#__PURE__*/React.createElement("div", {
    className: "field",
    style: {
      marginBottom: 0
    }
  }, /*#__PURE__*/React.createElement("label", null, "Fecha de fin (se repite hasta)"), /*#__PURE__*/React.createElement("input", {
    type: "date",
    className: "input",
    value: f.until || '',
    onChange: e => set('until', e.target.value)
  }), !esNueva && /*#__PURE__*/React.createElement("span", {
    className: "small muted",
    style: {
      marginTop: 4
    }
  }, "La repetici\xF3n se aplica al crear; los cambios aqu\xED solo afectan esta semana."))), /*#__PURE__*/React.createElement("div", {
    className: "rep-summary"
  }, recurrenceSummary(f, days, baseWeek)), /*#__PURE__*/React.createElement("div", {
    style: {
      display: 'flex',
      gap: 8,
      justifyContent: 'space-between',
      marginTop: 12
    }
  }, /*#__PURE__*/React.createElement("div", {
    style: {
      display: 'flex',
      gap: 8
    }
  }, onDelete && /*#__PURE__*/React.createElement("button", {
    className: "btn danger",
    onClick: onDelete
  }, /*#__PURE__*/React.createElement(MOIcon.trash, null), " ", onDeleteSeries ? 'Eliminar (esta semana)' : 'Eliminar'), onDeleteSeries && /*#__PURE__*/React.createElement("button", {
    className: "btn danger",
    onClick: onDeleteSeries
  }, /*#__PURE__*/React.createElement(MOIcon.trash, null), " Eliminar serie")), /*#__PURE__*/React.createElement("div", {
    style: {
      display: 'flex',
      gap: 8
    }
  }, /*#__PURE__*/React.createElement("button", {
    className: "btn",
    onClick: onClose
  }, "Cancelar"), /*#__PURE__*/React.createElement("button", {
    className: "btn primary",
    onClick: () => onSave(f)
  }, /*#__PURE__*/React.createElement(MOIcon.check, null), " Guardar"))));
}

// Human-readable recurrence summary (Outlook-style)
function recurrenceSummary(f, days, baseWeek) {
  const sel = (f.days || [f.day]).slice().sort((a, b) => a - b);
  const dnames = sel.map(i => days[i]);
  const fmtH = h => {
    const H = Math.floor(h);
    const m = Math.round((h - H) * 60);
    const ap = H >= 12 ? 'pm' : 'am';
    const hh = H > 12 ? H - 12 : H === 0 ? 12 : H;
    return m ? `${hh}:${String(m).padStart(2, '0')}${ap}` : `${hh}${ap}`;
  };
  const dlist = dnames.length === 1 ? dnames[0] : dnames.slice(0, -1).join(', ') + ' y ' + dnames.slice(-1);
  const time = `${fmtH(f.start)}–${fmtH(f.end)}`;
  const rep = f.repeat || 'none';
  // First calendar date = the earliest selected weekday in the base week
  let inicioTxt = '';
  if (baseWeek) {
    const d0 = new Date(baseWeek);
    d0.setDate(d0.getDate() + (sel[0] || 0));
    const M = ['ene', 'feb', 'mar', 'abr', 'may', 'jun', 'jul', 'ago', 'sep', 'oct', 'nov', 'dic'];
    inicioTxt = `${d0.getDate()} ${M[d0.getMonth()]} ${d0.getFullYear()}`;
  }
  if (rep === 'none') return `Se asignará el ${dlist} de esta semana, ${time}.` + (inicioTxt ? ` Inicio: ${inicioTxt}.` : '');
  const cada = rep === 'weekly' ? 'cada semana' : rep === 'biweekly' ? 'cada dos semanas' : 'cada cuatro semanas';
  const rango = inicioTxt || f.until ? ` · del ${inicioTxt || '—'} al ${f.until || '—'}` : '';
  return `Se repite ${cada} los ${dlist}, ${time}${rango}.`;
}
Object.assign(window, {
  WeeklySchedule
});