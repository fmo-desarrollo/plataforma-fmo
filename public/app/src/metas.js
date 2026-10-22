/* ===== Metas 2026 — vista de monitoreo de metas institucionales ===== */
/* Ediciones de detalle, capacidades e hitos: capa sobre METAS_2026 guardada
   en localStorage (fmo-metas-edits-v1). Antes de publicar hay que pasarla a
   src/data_metas.js (ver Notas de despliegue). */
const METAS_EDIT_KEY = 'fmo-metas-edits-v1';
function metasCargarEdits() {
  try {
    return JSON.parse(localStorage.getItem(METAS_EDIT_KEY)) || {};
  } catch (e) {
    return {};
  }
}
window.metasEfectivas = function () {
  const E = metasCargarEdits();
  return (window.METAS_2026 || []).map(m => E[m.id] ? {
    ...m,
    ...E[m.id]
  } : m);
};
function MetaDetalleEditor({
  meta,
  onSave,
  onCancel
}) {
  // El avance se escribe a mano solo en las metas que no se calculan solas.
  const manual = !meta.fuente || meta.fuente === 'manual';
  const [d, setD] = React.useState({
    indicador: meta.indicador || '',
    metaLabel: meta.metaLabel || '',
    meta: meta.meta || 0,
    unidad: meta.unidad || '',
    responsable: meta.responsable || '',
    monitoreo: meta.monitoreo || '',
    valorActual: meta.valorActual || 0,
    detalle: meta.detalle || '',
    capacidades: meta.capacidades || '',
    hitos: (meta.hitos || []).map(h => ({
      ...h
    }))
  });
  const setH = (i, k, v) => setD(x => ({
    ...x,
    hitos: x.hitos.map((h, j) => j === i ? {
      ...h,
      [k]: v
    } : h)
  }));
  const mover = (i, dir) => setD(x => {
    const h = [...x.hitos];
    const j = i + dir;
    if (j < 0 || j >= h.length) return x;
    [h[i], h[j]] = [h[j], h[i]];
    return {
      ...x,
      hitos: h
    };
  });
  const ok = d.hitos.every(h => h.label.trim()) && d.responsable.trim() && d.indicador.trim() && Number(d.meta) > 0;
  const personas = (window.FMO_USUARIOS || []).filter(u => u.activo !== false).map(u => u.nombre).filter(Boolean).sort((a, b) => a.localeCompare(b, 'es'));
  return /*#__PURE__*/React.createElement("div", {
    className: "meta-edit"
  }, /*#__PURE__*/React.createElement("datalist", {
    id: "meta-personas"
  }, personas.map(n => /*#__PURE__*/React.createElement("option", {
    key: n,
    value: n
  }))), /*#__PURE__*/React.createElement("label", {
    className: "meta-edit-f"
  }, /*#__PURE__*/React.createElement("span", {
    className: "meta-detail-lbl"
  }, "Indicador"), /*#__PURE__*/React.createElement("input", {
    value: d.indicador,
    placeholder: "Nombre de la meta",
    onChange: e => setD(x => ({
      ...x,
      indicador: e.target.value
    }))
  })), /*#__PURE__*/React.createElement("label", {
    className: "meta-edit-f"
  }, /*#__PURE__*/React.createElement("span", {
    className: "meta-detail-lbl"
  }, "Meta (como se lee en la tarjeta)"), /*#__PURE__*/React.createElement("input", {
    value: d.metaLabel,
    placeholder: "Ej.: 13 o m\xE1s podios en competencias de rob\xF3tica",
    onChange: e => setD(x => ({
      ...x,
      metaLabel: e.target.value
    }))
  })), /*#__PURE__*/React.createElement("div", {
    className: "meta-edit-fila"
  }, /*#__PURE__*/React.createElement("label", {
    className: "meta-edit-f"
  }, /*#__PURE__*/React.createElement("span", {
    className: "meta-detail-lbl"
  }, "Valor meta (n\xFAmero)"), /*#__PURE__*/React.createElement("input", {
    type: "number",
    min: "1",
    value: d.meta,
    onChange: e => setD(x => ({
      ...x,
      meta: e.target.value
    }))
  })), /*#__PURE__*/React.createElement("label", {
    className: "meta-edit-f"
  }, /*#__PURE__*/React.createElement("span", {
    className: "meta-detail-lbl"
  }, "Unidad"), /*#__PURE__*/React.createElement("input", {
    value: d.unidad,
    placeholder: "Ej.: podios, pesos, municipios",
    onChange: e => setD(x => ({
      ...x,
      unidad: e.target.value
    }))
  }))), /*#__PURE__*/React.createElement("div", {
    className: "meta-edit-fila"
  }, /*#__PURE__*/React.createElement("label", {
    className: "meta-edit-f"
  }, /*#__PURE__*/React.createElement("span", {
    className: "meta-detail-lbl"
  }, "Responsable"), /*#__PURE__*/React.createElement("input", {
    list: "meta-personas",
    value: d.responsable,
    placeholder: "Persona o \xE1rea",
    onChange: e => setD(x => ({
      ...x,
      responsable: e.target.value
    }))
  })), /*#__PURE__*/React.createElement("label", {
    className: "meta-edit-f"
  }, /*#__PURE__*/React.createElement("span", {
    className: "meta-detail-lbl"
  }, "Monitoreo"), /*#__PURE__*/React.createElement("input", {
    list: "meta-personas",
    value: d.monitoreo,
    placeholder: "Persona o \xE1rea",
    onChange: e => setD(x => ({
      ...x,
      monitoreo: e.target.value
    }))
  })), manual && /*#__PURE__*/React.createElement("label", {
    className: "meta-edit-f"
  }, /*#__PURE__*/React.createElement("span", {
    className: "meta-detail-lbl"
  }, "Avance actual (", meta.unidad, ")"), /*#__PURE__*/React.createElement("input", {
    type: "number",
    min: "0",
    value: d.valorActual,
    onChange: e => setD(x => ({
      ...x,
      valorActual: e.target.value
    }))
  }))), /*#__PURE__*/React.createElement("label", {
    className: "meta-edit-f"
  }, /*#__PURE__*/React.createElement("span", {
    className: "meta-detail-lbl"
  }, "Detalle"), /*#__PURE__*/React.createElement("textarea", {
    rows: 2,
    value: d.detalle,
    onChange: e => setD(x => ({
      ...x,
      detalle: e.target.value
    }))
  })), /*#__PURE__*/React.createElement("label", {
    className: "meta-edit-f"
  }, /*#__PURE__*/React.createElement("span", {
    className: "meta-detail-lbl"
  }, "Capacidades"), /*#__PURE__*/React.createElement("textarea", {
    rows: 3,
    value: d.capacidades,
    onChange: e => setD(x => ({
      ...x,
      capacidades: e.target.value
    }))
  })), /*#__PURE__*/React.createElement("div", {
    className: "meta-detail-lbl",
    style: {
      marginTop: 4
    }
  }, "Hitos"), /*#__PURE__*/React.createElement("div", {
    className: "meta-edit-hitos"
  }, d.hitos.map((h, i) => /*#__PURE__*/React.createElement("div", {
    key: i,
    className: "meta-edit-hito"
  }, /*#__PURE__*/React.createElement("input", {
    type: "checkbox",
    checked: !!h.done,
    onChange: e => setH(i, 'done', e.target.checked),
    title: "Cumplido"
  }), /*#__PURE__*/React.createElement("input", {
    className: "lbl",
    value: h.label,
    placeholder: "Nombre del hito",
    onChange: e => setH(i, 'label', e.target.value)
  }), /*#__PURE__*/React.createElement("input", {
    type: "date",
    value: h.fecha || '',
    onChange: e => setH(i, 'fecha', e.target.value)
  }), /*#__PURE__*/React.createElement("button", {
    className: "icon-btn",
    title: "Subir",
    disabled: i === 0,
    onClick: () => mover(i, -1)
  }, "\u2191"), /*#__PURE__*/React.createElement("button", {
    className: "icon-btn",
    title: "Bajar",
    disabled: i === d.hitos.length - 1,
    onClick: () => mover(i, 1)
  }, "\u2193"), /*#__PURE__*/React.createElement("button", {
    className: "icon-btn",
    title: "Quitar hito",
    onClick: () => setD(x => ({
      ...x,
      hitos: x.hitos.filter((_, j) => j !== i)
    }))
  }, "\xD7"))), /*#__PURE__*/React.createElement("button", {
    className: "btn sm",
    style: {
      alignSelf: 'flex-start'
    },
    onClick: () => setD(x => ({
      ...x,
      hitos: [...x.hitos, {
        label: '',
        fecha: '',
        done: false
      }]
    }))
  }, /*#__PURE__*/React.createElement(Icon, {
    name: "plus",
    size: 12
  }), " Agregar hito")), /*#__PURE__*/React.createElement("div", {
    className: "meta-edit-foot"
  }, /*#__PURE__*/React.createElement("button", {
    className: "btn sm",
    onClick: onCancel
  }, "Cancelar"), /*#__PURE__*/React.createElement("button", {
    className: "btn sm primary",
    disabled: !ok,
    onClick: () => {
      const out = {
        ...d,
        indicador: d.indicador.trim(),
        metaLabel: d.metaLabel.trim(),
        meta: Number(d.meta) || 1,
        unidad: d.unidad.trim(),
        responsable: d.responsable.trim(),
        monitoreo: d.monitoreo.trim(),
        hitos: d.hitos.map(h => ({
          ...h,
          label: h.label.trim()
        }))
      };
      if (manual) out.valorActual = Number(d.valorActual) || 0;else delete out.valorActual;
      onSave(out);
    }
  }, "Guardar")));
}
function MetasView({
  role
}) {
  const puedeEditar = role === 'admin'; // registro de eventos
  // Editar la meta misma: solo la cuenta principal (FMO_ELIMINADOR); el servidor lo exige igual.
  const puedeEditarMetas = puedeEditar && !!(window.fmoEsCuentaPrincipal && window.fmoEsCuentaPrincipal());
  const [edits, setEdits] = React.useState(metasCargarEdits);
  const [editId, setEditId] = React.useState(null);
  const metas = React.useMemo(() => (window.METAS_2026 || []).map(m => edits[m.id] ? {
    ...m,
    ...edits[m.id]
  } : m), [edits]);
  function guardarMeta(id, cambios) {
    const n = {
      ...edits,
      [id]: cambios
    };
    localStorage.setItem(METAS_EDIT_KEY, JSON.stringify(n));
    setEdits(n);
    setEditId(null);
    window.dispatchEvent(new CustomEvent('fmo-metas-changed'));
  }
  const [selId, setSelId] = React.useState(null);
  // El registro de eventos vive en localStorage; este contador fuerza el
  // recalculo del % cuando la tabla editable cambia.
  const [evTick, setEvTick] = React.useState(0);
  React.useEffect(() => {
    const h = () => setEvTick(t => t + 1);
    window.addEventListener('fmo-eventos-changed', h);
    return () => window.removeEventListener('fmo-eventos-changed', h);
  }, []);

  // Live-derived current values
  // Docentes cubiertos: suma del pico por renglón de TeachLabs (las cohortes rotan
  // entre semanas). Lee `docentes`, NO `series`: `series` es cobertura directa de
  // estudiantes y contarla aquí mezclaba dos universos distintos.
  function docentesTL() {
    const A = window.asistenciaEfectiva ? window.asistenciaEfectiva() : window.ASISTENCIA_DATA;
    if (!A) return 0;
    const tl = A.records.filter(r => /teachlabs/i.test(r.programa));
    return tl.reduce((sum, r) => sum + (r.docentes && r.docentes.length ? Math.max(...r.docentes) : 0), 0);
  }
  function institucionesCount() {
    if (window.INSTITUCIONES_TOTAL) return window.INSTITUCIONES_TOTAL;
    const ops = window.__FMO_OPDATA && window.__FMO_OPDATA.projects || window.PROJECTS_RAW || [];
    const set = new Set();
    ops.forEach(p => {
      if (p.institucion) set.add(p.institucion.trim());
    });
    return set.size;
  }
  function proyectosCount() {
    return (window.PROYECTOS_2026 || []).length;
  }
  function coberturaMax() {
    const A = window.asistenciaEfectiva ? window.asistenciaEfectiva() : window.ASISTENCIA_DATA;
    if (!A) return 0;
    let mx = 0;
    A.weekLabels.forEach((_, i) => {
      const s = A.records.reduce((a, r) => a + (r.series[i] || 0), 0);
      if (s > mx) mx = s;
    });
    return mx;
  }
  function currentFor(m) {
    // Fuente efectiva vía window.asisTotales() (archivo + ediciones).
    const T = window.asisTotales ? window.asisTotales() : window.ASISTENCIA_TOTALS || {};
    if (m.fuente === 'total-directos') return T.directos || m.valorActual || 0;
    if (m.fuente === 'total-indirectos') return T.indirectos || m.valorActual || 0;
    if (m.fuente === 'total-docentes') return T.docentes || m.valorActual || 0;
    if (m.fuente === 'auto-docentes') return docentesTL();
    if (m.fuente === 'auto-instituciones') return institucionesCount();
    if (m.fuente === 'auto-proyectos') return proyectosCount();
    if (m.fuente === 'auto-cobertura') return coberturaMax();
    if (m.fuente === 'auto-eventos-externos') return window.eventosCount ? window.eventosCount('externo') : m.valorActual || 0;
    if (m.fuente === 'auto-eventos-propios') return window.eventosCount ? window.eventosCount('propio') : m.valorActual || 0;
    if (m.fuente === 'auto-ingresos') {
      const I = window.ingresosParaMeta && window.ingresosParaMeta();
      return I ? I.cierre : m.valorActual || 0;
    }
    return m.valorActual || 0;
  }
  // Porcentaje exacto (puede pasar de 100 %). El avance global sí topa cada
  // meta en 100 % para que una meta superada no compense las atrasadas.
  function pct(m) {
    const c = currentFor(m);
    return m.meta ? Math.round(c / m.meta * 100) : 0;
  }
  function statusOf(m) {
    const p = pct(m);
    return p >= 100 ? 'completed' : p >= 60 ? 'progress' : p >= 30 ? 'warn' : 'risk';
  }
  const overall = Math.round(metas.reduce((s, m) => s + Math.min(100, pct(m)), 0) / (metas.length || 1));
  const cumplidas = metas.filter(m => pct(m) >= 100).length;
  const enRiesgo = metas.filter(m => statusOf(m) === 'risk').length;
  const docentesMeta = metas.find(m => m.id === 'docentes');
  // Fuente efectiva, igual que currentFor: estos KPI de cabecera leían la
  // constante y quedaban desfasados de las tarjetas de abajo al editar.
  const _asisM = window.asisTotales ? window.asisTotales() : window.ASISTENCIA_TOTALS || {};
  const docentesCubiertos = _asisM.docentes || docentesTL();
  const indirectosMeta = metas.find(m => m.id === 'beneficiarios-indirectos');
  const indirectos = _asisM.indirectos || (indirectosMeta ? indirectosMeta.valorActual || 0 : 0);
  return /*#__PURE__*/React.createElement("div", null, /*#__PURE__*/React.createElement("style", null, window.EVENTOS_STYLE || ''), /*#__PURE__*/React.createElement("div", {
    className: "detail-head",
    style: {
      marginBottom: 16
    }
  }, /*#__PURE__*/React.createElement("h2", {
    className: "detail-title",
    style: {
      marginBottom: 8
    }
  }, "Metas 2026"), /*#__PURE__*/React.createElement("p", {
    className: "obj-estr-intro",
    style: {
      maxWidth: 900
    }
  }, "Monitoreo de las metas institucionales proyectadas para 2026. Cada meta integra su indicador, valor objetivo, responsable, encargado del monitoreo, hitos y capacidades asociadas. Algunas se alimentan autom\xE1ticamente de los datos operativos (docentes desde TeachLabs, instituciones desde la parrilla, proyectos desde los formalizados).")), /*#__PURE__*/React.createElement("div", {
    className: "kpi-row",
    style: {
      gridTemplateColumns: 'repeat(auto-fit, minmax(120px, 1fr))',
      marginBottom: 18
    }
  }, /*#__PURE__*/React.createElement("div", {
    className: "kpi"
  }, /*#__PURE__*/React.createElement("div", {
    className: "kpi-accent"
  }), /*#__PURE__*/React.createElement("div", {
    className: "kpi-label"
  }, "Avance global de metas"), /*#__PURE__*/React.createElement("div", {
    className: "kpi-value"
  }, overall, /*#__PURE__*/React.createElement("span", {
    className: "unit"
  }, "%")), /*#__PURE__*/React.createElement("div", {
    style: {
      marginTop: 4
    }
  }, /*#__PURE__*/React.createElement(ProgressBar, {
    value: overall,
    height: 6
  }))), /*#__PURE__*/React.createElement("div", {
    className: "kpi purple"
  }, /*#__PURE__*/React.createElement("div", {
    className: "kpi-accent"
  }), /*#__PURE__*/React.createElement("div", {
    className: "kpi-label"
  }, "Metas del a\xF1o"), /*#__PURE__*/React.createElement("div", {
    className: "kpi-value"
  }, metas.length), /*#__PURE__*/React.createElement("div", {
    className: "kpi-foot"
  }, "indicadores en seguimiento")), /*#__PURE__*/React.createElement("div", {
    className: "kpi"
  }, /*#__PURE__*/React.createElement("div", {
    className: "kpi-accent",
    style: {
      background: '#013a52'
    }
  }), /*#__PURE__*/React.createElement("div", {
    className: "kpi-label"
  }, "Docentes cubiertos"), /*#__PURE__*/React.createElement("div", {
    className: "kpi-value"
  }, docentesCubiertos.toLocaleString('es-CO')), /*#__PURE__*/React.createElement("div", {
    className: "kpi-foot"
  }, "de ", docentesMeta ? docentesMeta.meta : 195, " \xB7 asistencia")), /*#__PURE__*/React.createElement("div", {
    className: "kpi"
  }, /*#__PURE__*/React.createElement("div", {
    className: "kpi-accent",
    style: {
      background: '#2CACD0'
    }
  }), /*#__PURE__*/React.createElement("div", {
    className: "kpi-label"
  }, "Beneficiarios indirectos"), /*#__PURE__*/React.createElement("div", {
    className: "kpi-value"
  }, indirectos.toLocaleString('es-CO')), /*#__PURE__*/React.createElement("div", {
    className: "kpi-foot"
  }, "de ", indirectosMeta ? indirectosMeta.meta.toLocaleString('es-CO') : '3.200', " \xB7 dato del a\xF1o")), /*#__PURE__*/React.createElement("div", {
    className: "kpi"
  }, /*#__PURE__*/React.createElement("div", {
    className: "kpi-accent",
    style: {
      background: 'var(--ok)'
    }
  }), /*#__PURE__*/React.createElement("div", {
    className: "kpi-label"
  }, "Cumplidas"), /*#__PURE__*/React.createElement("div", {
    className: "kpi-value"
  }, cumplidas), /*#__PURE__*/React.createElement("div", {
    className: "kpi-foot"
  }, "al 100% de la meta")), /*#__PURE__*/React.createElement("div", {
    className: "kpi risk"
  }, /*#__PURE__*/React.createElement("div", {
    className: "kpi-accent"
  }), /*#__PURE__*/React.createElement("div", {
    className: "kpi-label"
  }, "En riesgo"), /*#__PURE__*/React.createElement("div", {
    className: "kpi-value"
  }, enRiesgo), /*#__PURE__*/React.createElement("div", {
    className: "kpi-foot"
  }, "bajo 30% de avance"))), /*#__PURE__*/React.createElement("div", {
    className: "metas-grid"
  }, metas.map(m => {
    const cur = currentFor(m),
      p = pct(m),
      st = statusOf(m);
    const auto = (m.fuente || '').startsWith('auto');
    const esEvento = m.fuente === 'auto-eventos-externos' || m.fuente === 'auto-eventos-propios';
    const evCat = m.fuente === 'auto-eventos-propios' ? 'propio' : 'externo';
    return /*#__PURE__*/React.createElement("div", {
      key: m.id,
      className: `meta-card${esEvento ? ' meta-card-ev' : ''}${esEvento && selId === m.id ? ' ev-open' : ''}`,
      onClick: () => setSelId(selId === m.id ? null : m.id)
    }, /*#__PURE__*/React.createElement("div", {
      className: "meta-card-head"
    }, /*#__PURE__*/React.createElement("div", {
      style: {
        flex: 1
      }
    }, /*#__PURE__*/React.createElement("div", {
      className: "meta-ind"
    }, m.indicador), /*#__PURE__*/React.createElement("div", {
      className: "meta-target"
    }, m.metaLabel)), /*#__PURE__*/React.createElement("div", {
      className: "meta-pct",
      style: {
        color: `var(--${st === 'completed' ? 'ok' : st === 'risk' ? 'risk' : st === 'warn' ? 'warn' : 'purple'})`
      }
    }, p, "%")), /*#__PURE__*/React.createElement(ProgressBar, {
      value: p,
      color: st === 'completed' ? undefined : st === 'risk' ? 'risk' : st === 'warn' ? 'warn' : 'purple',
      height: 7
    }), /*#__PURE__*/React.createElement("div", {
      className: "meta-nums"
    }, /*#__PURE__*/React.createElement("span", null, /*#__PURE__*/React.createElement("strong", null, cur.toLocaleString('es-CO')), " / ", m.meta.toLocaleString('es-CO'), " ", m.unidad), auto && /*#__PURE__*/React.createElement("span", {
      className: "meta-auto",
      title: m.fuente === 'auto-ingresos' ? 'Se alimenta de la hoja Ingresos 2026 (estimado al cierre)' : 'Se alimenta automáticamente de los datos operativos'
    }, /*#__PURE__*/React.createElement(Icon, {
      name: "link",
      size: 10
    }), " autom\xE1tico")), m.fuente === 'auto-ingresos' && (() => {
      const I = window.ingresosParaMeta && window.ingresosParaMeta();
      if (!I) return null;
      const fecha = new Date(I.corte + 'T12:00:00').toLocaleDateString('es-CO', {
        day: 'numeric',
        month: 'short'
      });
      return /*#__PURE__*/React.createElement("div", {
        className: "meta-ing"
      }, "Estimado al cierre seg\xFAn la hoja de Ingresos (corte ", fecha, ") \xB7 Recibido a la fecha: ", /*#__PURE__*/React.createElement("b", null, window.fmtMillones(I.recibido)), " (", Math.round(I.recibido / m.meta * 100), " %)");
    })(), /*#__PURE__*/React.createElement("div", {
      className: "meta-meta-row"
    }, /*#__PURE__*/React.createElement("span", {
      className: "meta-chip"
    }, /*#__PURE__*/React.createElement(Icon, {
      name: "user",
      size: 11
    }), " ", m.responsable), /*#__PURE__*/React.createElement("span", {
      className: "meta-chip subtle-chip"
    }, /*#__PURE__*/React.createElement(Icon, {
      name: "target2",
      size: 11
    }), " Monitoreo: ", m.monitoreo), esEvento && /*#__PURE__*/React.createElement("span", {
      className: "meta-chip subtle-chip"
    }, /*#__PURE__*/React.createElement(Icon, {
      name: "list",
      size: 11
    }), " ", selId === m.id ? 'Ocultar registro' : 'Ver y editar registro')), selId === m.id && /*#__PURE__*/React.createElement("div", {
      className: "meta-detail",
      onClick: e => e.stopPropagation()
    }, editId === m.id ? /*#__PURE__*/React.createElement(MetaDetalleEditor, {
      meta: m,
      onSave: c => guardarMeta(m.id, c),
      onCancel: () => setEditId(null)
    }) : /*#__PURE__*/React.createElement(React.Fragment, null, puedeEditarMetas && /*#__PURE__*/React.createElement("div", {
      style: {
        display: 'flex',
        justifyContent: 'flex-end',
        marginBottom: 6
      }
    }, /*#__PURE__*/React.createElement("button", {
      className: "btn sm",
      onClick: () => setEditId(m.id)
    }, /*#__PURE__*/React.createElement(Icon, {
      name: "pencil",
      size: 12
    }), " Editar meta")), m.detalle && /*#__PURE__*/React.createElement("div", {
      className: "meta-detail-row"
    }, /*#__PURE__*/React.createElement("span", {
      className: "meta-detail-lbl"
    }, "Detalle"), /*#__PURE__*/React.createElement("span", null, m.detalle)), m.capacidades && /*#__PURE__*/React.createElement("div", {
      className: "meta-detail-row"
    }, /*#__PURE__*/React.createElement("span", {
      className: "meta-detail-lbl"
    }, "Capacidades"), /*#__PURE__*/React.createElement("span", null, m.capacidades)), (m.hitos || []).length > 0 && /*#__PURE__*/React.createElement("div", {
      className: "meta-detail-lbl",
      style: {
        marginTop: 10,
        marginBottom: 6
      }
    }, "Hitos"), /*#__PURE__*/React.createElement("div", {
      className: "meta-hitos"
    }, (m.hitos || []).map((h, i) => /*#__PURE__*/React.createElement("div", {
      key: i,
      className: `meta-hito ${h.done ? 'done' : ''}`
    }, /*#__PURE__*/React.createElement("span", {
      className: "meta-hito-dot"
    }, h.done ? /*#__PURE__*/React.createElement(Icon, {
      name: "check",
      size: 10
    }) : ''), /*#__PURE__*/React.createElement("span", {
      className: "meta-hito-lbl"
    }, h.label), /*#__PURE__*/React.createElement("span", {
      className: "meta-hito-fecha"
    }, window.fmtDate ? window.fmtDate(h.fecha, {
      short: true
    }) : h.fecha))))), esEvento && /*#__PURE__*/React.createElement(React.Fragment, null, /*#__PURE__*/React.createElement("div", {
      className: "meta-detail-lbl",
      style: {
        marginTop: 12,
        marginBottom: 2
      }
    }, "Registro de eventos"), /*#__PURE__*/React.createElement(EventosTable, {
      categoria: evCat,
      meta: m.meta,
      soloLectura: !puedeEditar
    }))));
  })));
}
window.MetasView = MetasView;
const METAS_EDIT_STYLE = document.createElement('style');
METAS_EDIT_STYLE.textContent = `.meta-edit{display:flex;flex-direction:column;gap:10px}
.meta-edit-f{display:flex;flex-direction:column;gap:4px}
.meta-edit textarea,.meta-edit input:not([type=checkbox]){font:inherit;font-size:12.5px;padding:6px 8px;border:1px solid var(--line);border-radius:6px;background:var(--card);color:var(--ink)}
.meta-edit textarea{resize:vertical}
.meta-edit-hitos{display:flex;flex-direction:column;gap:6px}
.meta-edit-hito{display:grid;grid-template-columns:auto minmax(0,1fr) 140px auto auto auto;gap:6px;align-items:center}
.meta-edit-hito .icon-btn:disabled{opacity:.3}
.meta-ing{font-size:11.5px;color:var(--ink-3);margin-top:-2px}
.meta-edit-fila{display:grid;grid-template-columns:repeat(auto-fit,minmax(160px,1fr));gap:10px}
.meta-edit-foot{display:flex;justify-content:flex-end;gap:8px}
@media (max-width:640px){.meta-edit-hito{grid-template-columns:auto minmax(0,1fr) auto}.meta-edit-hito input[type=date]{grid-column:2}}`;
document.head.appendChild(METAS_EDIT_STYLE);