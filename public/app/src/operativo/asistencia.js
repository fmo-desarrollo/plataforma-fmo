// Asistencia module — weekly attendance across programs, projects, formación spaces.
// Los cuatro bloques (agregado, nivel, modalidad, desagregado) comparten UN solo
// juego de filtros: nivel × modalidad × programa/proyecto. Cualquier selección
// —hecha desde la leyenda de cualquier gráfico— filtra toda la página.
// Filtro por profesional (20-10-2026): renglones vinculados a sus asignaciones
// (asisProfesionalesDe). profesionalInicial llega desde Profesionales → «Mejores
// niveles de asistencia».
function Asistencia({
  data,
  role,
  profesionalInicial
}) {
  const [editTick, setEditTick] = React.useState(0);
  React.useEffect(() => {
    const h = () => setEditTick(t => t + 1);
    window.addEventListener('fmo-asistencia-changed', h);
    return () => window.removeEventListener('fmo-asistencia-changed', h);
  }, []);
  const D = React.useMemo(() => window.asistenciaEfectiva ? window.asistenciaEfectiva() : window.ASISTENCIA_DATA || {
    weekLabels: [],
    records: []
  }, [editTick]);
  const {
    PROGRAM_META
  } = window;
  const labels = D.weekLabels;
  const [dim, setDim] = React.useState('programa'); // 'programa' | 'proyecto'
  const [nivel, setNivel] = React.useState('todos'); // 'todos' | 'primaria' | 'secundaria'
  const [modalidad, setModalidad] = React.useState(null); // null = todas
  const [focused, setFocused] = React.useState(null); // programa o proyecto
  const [profesional, setProfesional] = React.useState(profesionalInicial || null); // null = todos
  const [showEditor, setShowEditor] = React.useState(false);
  const [exportando, setExportando] = React.useState(false);
  const campoNivelBase = nivel === 'primaria' ? 'primaria' : nivel === 'secundaria' ? 'secundaria' : 'series';
  const NIVEL_LBL = {
    todos: 'Primaria + secundaria',
    primaria: 'Primaria',
    secundaria: 'Secundaria'
  };
  const MOD_COLOR = {
    'Curricular': '#0A3C63',
    'Extracurricular': '#abd037',
    'Mixta': '#E0852C',
    'Sin clasificar': '#9aa3ab'
  };
  const MOD_ORDEN = ['Curricular', 'Extracurricular', 'Mixta', 'Sin clasificar'];
  const MAP = window.PARRILLA_TO_FORMAL || {};
  const formalFor = proy => MAP[proy] !== undefined ? MAP[proy] : proy;
  // La fila manda sobre el mapa: un mismo nombre de parrilla puede agrupar
  // proyectos formalizados distintos (ver `proyectoFormal` en data_asistencia).
  const formalDe = r => r.proyectoFormal !== undefined ? r.proyectoFormal : formalFor(r.proyecto);
  const progColor = p => PROGRAM_META[p] && PROGRAM_META[p].color || '#7b2cbf';
  const PALETTE = ['#7b2cbf', '#abd037', '#0A3C63', '#E0852C', '#1F8A5B', '#C0392B', '#2A6FDB', '#9B59B6', '#16A085', '#D4A017', '#8E44AD', '#27AE60'];
  const modDe = r => r.modalidad || 'Sin clasificar';
  const nombreDim = r => dim === 'programa' ? r.programa : formalDe(r);

  // Predicados de filtro, aplicables por separado para que cada gráfico pueda
  // excluir su propia dimensión (si no, su leyenda se quedaría con una línea).
  const pasaMod = r => !modalidad || modDe(r) === modalidad;
  const pasaFoco = r => !focused || nombreDim(r) === focused;
  // Profesionales de cada renglón (vínculo renglón ↔ asignación), una sola vez.
  const profsDe = React.useMemo(() => new Map(D.records.map((r, i) => [r, window.asisProfesionalesDe ? window.asisProfesionalesDe(r, i) : []])), [D.records, data.projects]);
  const listaProfs = React.useMemo(() => [...new Set([].concat(...profsDe.values()))].sort((a, b) => a.localeCompare(b, 'es')), [profsDe]);
  const pasaProf = r => !profesional || (profsDe.get(r) || []).includes(profesional);
  const recsTodo = D.records.filter(r => pasaMod(r) && pasaFoco(r) && pasaProf(r)); // todos los filtros
  const recsSinMod = D.records.filter(r => pasaFoco(r) && pasaProf(r)); // para el gráfico de modalidad
  const recsSinFoco = D.records.filter(r => pasaMod(r) && pasaProf(r)); // para el gráfico desagregado
  // Tabla en detalle (institución × actividad) al aislar un programa/proyecto o un profesional.
  const enDetalle = !!(focused || profesional);
  const colProyecto = !(dim === 'proyecto' && focused);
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
  const modSeries = MOD_ORDEN.map(m => ({
    name: m,
    color: MOD_COLOR[m],
    values: sumaDe(recsSinMod.filter(r => modDe(r) === m), campoNivel)
  })).filter(s => s.values.some(v => v > 0)).map(s => ({
    ...s,
    total: s.values.reduce((a, b) => a + b, 0)
  }));

  // Series por programa / proyecto (no filtradas por foco).
  const groups = {};
  recsSinFoco.forEach(r => {
    const k = nombreDim(r);
    if (!k) return;
    if (!groups[k]) groups[k] = labels.map(() => 0);
    (r[campoNivel] || r.series).forEach((v, i) => groups[k][i] += v || 0);
  });
  const seriesAll = Object.entries(groups).map(([name, values], i) => ({
    name,
    values,
    total: values.reduce((a, b) => a + b, 0),
    color: dim === 'programa' ? progColor(name) : PALETTE[i % PALETTE.length]
  })).sort((a, b) => b.total - a.total);
  const visible = focused ? seriesAll.filter(s => s.name === focused) : seriesAll;
  const byProg = {};
  recsTodo.forEach(r => {
    if (r.programa) byProg[r.programa] = 1;
  });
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
  const nivelDe = r => window.asisNivelRenglon(r, iCerr, formalDe(r));
  /* Renglones que componen el elemento aislado: cada uno es una fila real de la
     parrilla (institución × actividad) con su serie del nivel activo. */
  const detalle = React.useMemo(() => {
    if (!enDetalle) return null;
    return D.records.map((r, idx) => ({
      r,
      idx
    })).filter(x => (!focused || nombreDim(x.r) === focused) && pasaMod(x.r) && pasaProf(x.r)).map(({
      r,
      idx
    }) => {
      const vals = labels.map((_, i) => (r[campoNivel] || r.series)[i] || 0);
      return {
        key: idx,
        programa: r.programa,
        institucion: r.institucion || '(sin institución)',
        actividad: r.actividad || '—',
        modalidad: modDe(r),
        nivel: nivelDe(r),
        profesionales: profsDe.get(r) || [],
        tl: esTL(r) ? {
          doc: Math.max(0, ...(r.docentes || [0])),
          ind: Math.max(0, ...(r.indirectos || [0]))
        } : null,
        // Columna 2: Proyecto, salvo con un proyecto aislado (ahí todos son del mismo y va Programa).
        contexto: colProyecto ? formalDe(r) || r.proyecto || '—' : r.programa || '—',
        subPrograma: colProyecto && !(dim === 'programa' && focused) ? r.programa || '' : '',
        values: vals,
        total: vals.reduce((a, b) => a + b, 0)
      };
    }).sort((a, b) => b.total - a.total);
  }, [focused, profesional, profsDe, colProyecto, dim, modalidad, D.records, labels, campoNivel, iCerr, data.projects]);
  const hayTL = !!(detalle && detalle.some(x => x.tl));
  const filaTotal = enDetalle && detalle ? labels.map((_, i) => detalle.reduce((s, x) => s + x.values[i], 0)) : totalSeries;
  const filaTotalSuma = filaTotal.reduce((a, b) => a + b, 0);

  // KPIs — todos sobre el conjunto filtrado.
  const coberturaDe = campo => {
    const m = {};
    recsTodo.forEach(r => {
      if (!m[r.institucion]) m[r.institucion] = labels.map(() => 0);
      (r[campo] || r.series).forEach((v, i) => m[r.institucion][i] += v || 0);
    });
    const vals = Object.values(m);
    return {
      total: vals.reduce((s, a) => s + Math.max(...a), 0),
      nInst: vals.length
    };
  };
  const cobertura = coberturaDe(campoNivel);
  const cobPri = coberturaDe('primaria').total;
  const cobSec = coberturaDe('secundaria').total;
  const nEdits = window.asistenciaTieneEdiciones ? window.asistenciaTieneEdiciones() : 0;
  const hayFiltro = nivel !== 'todos' || !!modalidad || !!focused || !!profesional;
  const indirectosGlobal = (window.asisTotales ? window.asisTotales().indirectos : 0) || (window.coberturaIndirecta ? window.coberturaIndirecta(data) : 0);
  const indirectosFiltro = Math.max(...labels.map((_, i) => recsTodo.reduce((s, r) => s + ((r.indirectos || [])[i] || 0), 0)), 0);
  const indirectos = hayFiltro ? indirectosFiltro : indirectosGlobal;
  // "Última semana" = última semana CERRADA (≥80 % de renglones activos
  // reportados). Si hay una más reciente aún en carga, se informa aparte.
  const enCarga = iUlt > iCerr ? (D.avance || [])[iUlt] : null;
  const lastWk = totalSeries[iCerr] || 0;
  const prevWk = totalSeries[iCerr - 1] || 0;
  const delta = prevWk ? Math.round((lastWk - prevWk) / prevWk * 100) : 0;
  const peak = Math.max(...totalSeries, 0);
  const sufijo = [nivel !== 'todos' ? NIVEL_LBL[nivel] : null, modalidad, focused, profesional].filter(Boolean).join(' · ');
  const limpiar = () => {
    setNivel('todos');
    setModalidad(null);
    setFocused(null);
    setProfesional(null);
  };

  /* Semanas que restan del año: se muestran SOLO en la tabla (no en las gráficas)
     como columnas vacías, para que la parrilla sirva de plan de reporte hasta
     diciembre. Se generan a partir del último lunes reportado. */
  const semanasPendientes = React.useMemo(() => {
    const ult = labels[labels.length - 1];
    if (!ult) return [];
    const [d, m] = ult.split('-').map(Number);
    if (!d || !m) return [];
    const cur = new Date(2026, m - 1, d);
    const out = [];
    for (;;) {
      cur.setDate(cur.getDate() + 7);
      if (cur.getFullYear() !== 2026) break;
      out.push(String(cur.getDate()).padStart(2, '0') + '-' + String(cur.getMonth() + 1).padStart(2, '0'));
    }
    return out;
  }, [labels]);

  // Leyenda-filtro reutilizable: cada botón activa/desactiva un valor.
  const LegendFilter = ({
    items,
    activo,
    onPick
  }) => /*#__PURE__*/React.createElement("div", {
    className: "lc-legend toggleable"
  }, items.map(s => /*#__PURE__*/React.createElement("button", {
    key: s.name,
    className: `lc-leg-item btn-leg ${activo && activo !== s.name ? 'off' : ''} ${activo === s.name ? 'solo' : ''}`,
    title: activo === s.name ? 'Quitar filtro' : `Filtrar por ${s.name}`,
    onClick: () => onPick(activo === s.name ? null : s.name)
  }, /*#__PURE__*/React.createElement("span", {
    className: "lc-leg-sw",
    style: {
      background: s.color
    }
  }), s.name, /*#__PURE__*/React.createElement("span", {
    className: "lc-leg-total"
  }, s.total.toLocaleString('es-CO')))));
  const nivelItems = [{
    name: 'Primaria',
    color: '#2CACD0',
    total: priSeries.reduce((a, b) => a + b, 0),
    key: 'primaria'
  }, {
    name: 'Secundaria',
    color: '#7b2cbf',
    total: secSeries.reduce((a, b) => a + b, 0),
    key: 'secundaria'
  }];
  return /*#__PURE__*/React.createElement(React.Fragment, null, /*#__PURE__*/React.createElement("div", {
    className: "page-header"
  }, /*#__PURE__*/React.createElement("div", null, /*#__PURE__*/React.createElement("h1", {
    className: "page-title"
  }, "Asistencia"), /*#__PURE__*/React.createElement("p", {
    className: "page-subtitle"
  }, "Beneficiarios directos atendidos por semana \xB7 ", labels.length, " semanas reportadas", nEdits > 0 && /*#__PURE__*/React.createElement(React.Fragment, null, " \xB7 ", /*#__PURE__*/React.createElement("span", {
    className: "asis-edit-flag"
  }, nEdits, " celda", nEdits !== 1 ? 's' : '', " corregida", nEdits !== 1 ? 's' : '', " manualmente")))), /*#__PURE__*/React.createElement("div", {
    style: {
      display: 'flex',
      gap: 8,
      flexWrap: 'wrap',
      flexShrink: 0,
      justifyContent: 'flex-end'
    }
  }, /*#__PURE__*/React.createElement("button", {
    className: "btn",
    style: {
      whiteSpace: 'nowrap'
    },
    disabled: exportando,
    title: hayFiltro ? 'Exporta solo los renglones del filtro activo' : 'Exporta toda la parrilla con las correcciones',
    onClick: async () => {
      setExportando(true);
      try {
        await window.exportarAsistenciaExcel({
          filtro: r => pasaMod(r) && pasaFoco(r) && pasaProf(r),
          sufijo: [focused, modalidad, profesional].filter(Boolean).join('_').replace(/[^\wÁÉÍÓÚáéíóúñÑ]+/g, '-')
        });
      } catch (e) {
        alert(e.message || 'No se pudo exportar.');
      }
      setExportando(false);
    }
  }, /*#__PURE__*/React.createElement(Icon, {
    name: "download",
    size: 12
  }), " ", exportando ? 'Generando…' : hayFiltro ? 'Exportar filtro a Excel' : 'Exportar a Excel'), role === 'admin' && /*#__PURE__*/React.createElement("button", {
    className: "btn",
    style: {
      whiteSpace: 'nowrap'
    },
    onClick: () => setShowEditor(true)
  }, /*#__PURE__*/React.createElement(Icon, {
    name: "pencil",
    size: 12
  }), " Editar asistencia"))), /*#__PURE__*/React.createElement("div", {
    className: "asis-filtros"
  }, /*#__PURE__*/React.createElement("span", {
    className: "asis-filtros-lbl"
  }, "Filtros"), /*#__PURE__*/React.createElement("select", {
    className: "select asis-prof",
    value: profesional || '',
    onChange: e => setProfesional(e.target.value || null),
    title: "Ver solo los grupos vinculados a las asignaciones de un profesional"
  }, /*#__PURE__*/React.createElement("option", {
    value: ""
  }, "Profesional: todos"), listaProfs.map(n => /*#__PURE__*/React.createElement("option", {
    key: n,
    value: n
  }, n))), hayFiltro ? /*#__PURE__*/React.createElement(React.Fragment, null, nivel !== 'todos' && /*#__PURE__*/React.createElement("button", {
    className: "asis-chip",
    onClick: () => setNivel('todos')
  }, NIVEL_LBL[nivel], " ", /*#__PURE__*/React.createElement("span", null, "\u2715")), modalidad && /*#__PURE__*/React.createElement("button", {
    className: "asis-chip",
    onClick: () => setModalidad(null)
  }, modalidad, " ", /*#__PURE__*/React.createElement("span", null, "\u2715")), focused && /*#__PURE__*/React.createElement("button", {
    className: "asis-chip",
    onClick: () => setFocused(null)
  }, focused, " ", /*#__PURE__*/React.createElement("span", null, "\u2715")), profesional && /*#__PURE__*/React.createElement("button", {
    className: "asis-chip",
    onClick: () => setProfesional(null)
  }, profesional, " ", /*#__PURE__*/React.createElement("span", null, "\u2715")), /*#__PURE__*/React.createElement("button", {
    className: "asis-chip clear",
    onClick: limpiar
  }, "Limpiar todo")) : /*#__PURE__*/React.createElement("span", {
    className: "asis-filtros-vacio"
  }, "Sin filtros \xB7 toda la operaci\xF3n. Selecciona en las leyendas de abajo para filtrar la p\xE1gina.")), /*#__PURE__*/React.createElement("div", {
    className: "grid g-4 g-asis-kpi",
    style: {
      marginBottom: 16
    }
  }, /*#__PURE__*/React.createElement("div", {
    className: "card stat"
  }, /*#__PURE__*/React.createElement("div", {
    className: "stat-label"
  }, soloTL ? 'Docentes formados' : 'Cobertura directa', sufijo ? ' · ' + sufijo : ''), /*#__PURE__*/React.createElement("div", {
    className: "stat-value"
  }, cobertura.total.toLocaleString('es-CO')), /*#__PURE__*/React.createElement("div", {
    className: "stat-sub"
  }, soloTL ? 'TeachLabs · máx. semanal por institución' : nivel === 'todos' ? `primaria ${cobPri.toLocaleString('es-CO')} · secundaria ${cobSec.toLocaleString('es-CO')}` : `máx. semanal por institución (${cobertura.nInst} IE)`)), /*#__PURE__*/React.createElement("div", {
    className: "card stat"
  }, /*#__PURE__*/React.createElement("div", {
    className: "stat-label"
  }, "Beneficiarios indirectos"), /*#__PURE__*/React.createElement("div", {
    className: "stat-value"
  }, indirectos.toLocaleString('es-CO')), /*#__PURE__*/React.createElement("div", {
    className: "stat-sub"
  }, hayFiltro ? 'máx. semanal dentro del filtro' : 'estudiantes a cargo de docentes formados')), /*#__PURE__*/React.createElement("div", {
    className: "card stat"
  }, /*#__PURE__*/React.createElement("div", {
    className: "stat-label"
  }, "\xDAltima semana cerrada (", labels[iCerr], ")"), /*#__PURE__*/React.createElement("div", {
    className: "stat-value"
  }, lastWk.toLocaleString('es-CO')), /*#__PURE__*/React.createElement("div", {
    className: "stat-sub",
    style: {
      color: delta >= 0 ? '#1F8A5B' : '#C0392B'
    }
  }, delta >= 0 ? '▲' : '▼', " ", Math.abs(delta), "% vs. anterior", enCarga ? /*#__PURE__*/React.createElement("span", {
    className: "asis-carga"
  }, " \xB7 ", labels[iUlt], " en carga: ", enCarga.reportados, " de ", enCarga.esperados, " renglones") : null)), /*#__PURE__*/React.createElement("div", {
    className: "card stat"
  }, /*#__PURE__*/React.createElement("div", {
    className: "stat-label"
  }, "Pico semanal"), /*#__PURE__*/React.createElement("div", {
    className: "stat-value"
  }, peak.toLocaleString('es-CO')), /*#__PURE__*/React.createElement("div", {
    className: "stat-sub"
  }, "m\xE1ximo en una semana")), /*#__PURE__*/React.createElement("div", {
    className: "card stat"
  }, /*#__PURE__*/React.createElement("div", {
    className: "stat-label"
  }, "Programas activos"), /*#__PURE__*/React.createElement("div", {
    className: "stat-value"
  }, Object.keys(byProg).length), /*#__PURE__*/React.createElement("div", {
    className: "stat-sub",
    title: sinFicha > 0 ? proyConAsis.filter(n => !nombresFormalesTodos.includes(n)).join(' · ') : ''
  }, conFicha, " de ", nombresFormales.length, " proyectos con asistencia", sinFicha > 0 ? ` · ${sinFicha} alianza${sinFicha !== 1 ? 's' : ''} sin ficha` : ''))), /*#__PURE__*/React.createElement("div", {
    className: "card",
    style: {
      marginBottom: 16
    }
  }, /*#__PURE__*/React.createElement("div", {
    className: "card-title"
  }, "Comportamiento agregado de la asistencia", sufijo ? ' · ' + sufijo : ''), /*#__PURE__*/React.createElement(LineChart, {
    labels: labels,
    area: true,
    series: [{
      name: 'Asistencia total',
      color: '#7b2cbf',
      values: totalSeries
    }],
    showLegend: false,
    height: 220
  }), /*#__PURE__*/React.createElement("div", {
    className: "asis-foot"
  }, "Cobertura directa de estudiantes (primaria + secundaria) dentro del filtro activo \xB7 no incluye beneficiarios indirectos ni docentes formados \xB7 pico ", peak.toLocaleString('es-CO'), " \xB7 \xFAltima semana cerrada (", labels[iCerr], ") ", lastWk.toLocaleString('es-CO'), enCarga ? ` · la semana ${labels[iUlt]} sigue en carga (${Math.round(enCarga.pct * 100)} % de renglones reportados); se cierra al llegar al ${Math.round((D.umbralCierre || 0.8) * 100)} %` : '')), /*#__PURE__*/React.createElement("div", {
    className: "card",
    style: {
      marginBottom: 16
    }
  }, /*#__PURE__*/React.createElement("div", {
    className: "card-title"
  }, "Primaria vs. secundaria", modalidad ? ' · ' + modalidad : '', focused ? ' · ' + focused : ''), /*#__PURE__*/React.createElement(LineChart, {
    labels: labels,
    series: (nivel === 'todos' ? nivelItems : nivelItems.filter(n => n.key === nivel)).map(n => ({
      name: n.name,
      color: n.color,
      values: n.key === 'primaria' ? priSeries : secSeries
    })),
    showLegend: false,
    height: 260
  }), /*#__PURE__*/React.createElement(LegendFilter, {
    items: nivelItems,
    activo: nivel === 'todos' ? null : NIVEL_LBL[nivel],
    onPick: n => setNivel(n === 'Primaria' ? 'primaria' : n === 'Secundaria' ? 'secundaria' : 'todos')
  })), /*#__PURE__*/React.createElement("div", {
    className: "card",
    style: {
      marginBottom: 16
    }
  }, /*#__PURE__*/React.createElement("div", {
    className: "card-title"
  }, "Modalidad de la actividad", nivel !== 'todos' ? ' · ' + NIVEL_LBL[nivel] : '', focused ? ' · ' + focused : ''), /*#__PURE__*/React.createElement(LineChart, {
    labels: labels,
    series: modalidad ? modSeries.filter(s => s.name === modalidad) : modSeries,
    showLegend: false,
    height: 260
  }), /*#__PURE__*/React.createElement(LegendFilter, {
    items: modSeries,
    activo: modalidad,
    onPick: setModalidad
  })), /*#__PURE__*/React.createElement("div", {
    className: "card"
  }, /*#__PURE__*/React.createElement("div", {
    style: {
      display: 'flex',
      alignItems: 'center',
      gap: 12,
      marginBottom: 6,
      flexWrap: 'wrap'
    }
  }, /*#__PURE__*/React.createElement("div", {
    className: "card-title",
    style: {
      margin: 0
    }
  }, "Asistencia desagregada", focused ? ' · ' + focused : '', enDetalle && detalle && /*#__PURE__*/React.createElement("span", {
    className: "att-filtro"
  }, " ", detalle.length === 1 ? '1 renglón' : detalle.length + ' renglones')), /*#__PURE__*/React.createElement("div", {
    className: "seg"
  }, /*#__PURE__*/React.createElement("button", {
    className: `seg-b ${dim === 'programa' ? 'active' : ''}`,
    onClick: () => {
      setDim('programa');
      setFocused(null);
    }
  }, "Por programa"), /*#__PURE__*/React.createElement("button", {
    className: `seg-b ${dim === 'proyecto' ? 'active' : ''}`,
    onClick: () => {
      setDim('proyecto');
      setFocused(null);
    }
  }, "Por proyecto"))), /*#__PURE__*/React.createElement(LineChart, {
    labels: labels,
    series: visible,
    showLegend: false,
    height: 300
  }), /*#__PURE__*/React.createElement(LegendFilter, {
    items: seriesAll,
    activo: focused,
    onPick: setFocused
  })), /*#__PURE__*/React.createElement("div", {
    className: "card att-scroll",
    style: {
      padding: 0,
      marginTop: 16
    }
  }, /*#__PURE__*/React.createElement("table", {
    className: "table att-table"
  }, /*#__PURE__*/React.createElement("thead", null, /*#__PURE__*/React.createElement("tr", null, /*#__PURE__*/React.createElement("th", {
    className: 'att-fija c1' + (enDetalle ? '' : ' ultima'),
    style: enDetalle ? null : {
      minWidth: 150
    }
  }, enDetalle ? 'Institución · actividad' : dim === 'programa' ? 'Programa' : 'Proyecto'), enDetalle && /*#__PURE__*/React.createElement("th", {
    className: "att-fija c2"
  }, colProyecto ? 'Proyecto' : 'Programa'), enDetalle && /*#__PURE__*/React.createElement("th", {
    className: "att-fija c3"
  }, "Modalidad"), enDetalle && /*#__PURE__*/React.createElement("th", {
    className: "att-fija c4"
  }, "Profesional asignado"), enDetalle && /*#__PURE__*/React.createElement("th", {
    className: "att-fija c5 ultima",
    title: 'Promedio de estudiantes de las 3 últimas semanas cerradas (' + labels.slice(Math.max(0, iCerr - 2), iCerr + 1).join(', ') + '). Solo clubes y bootcamps de Robótica, Nuevas Tecnologías y HSE. ' + window.FMO_NIVELES_TEXTO
  }, "Nivel de asistencia"), enDetalle && hayTL && /*#__PURE__*/React.createElement("th", {
    className: "num",
    style: {
      minWidth: 120
    },
    title: "TeachLabs: docentes formados \xB7 estudiantes a cargo de esos docentes (beneficiarios indirectos). M\xE1ximo semanal."
  }, "Docentes \xB7 indirectos"), labels.map(l => /*#__PURE__*/React.createElement("th", {
    key: l,
    className: "num",
    style: {
      whiteSpace: 'nowrap'
    }
  }, l)), semanasPendientes.map(l => /*#__PURE__*/React.createElement("th", {
    key: l,
    className: "num att-pend",
    style: {
      whiteSpace: 'nowrap'
    },
    title: "Semana a\xFAn no reportada"
  }, l)), /*#__PURE__*/React.createElement("th", {
    className: "num"
  }, "Total"))), /*#__PURE__*/React.createElement("tbody", null, enDetalle ? detalle.map(x => /*#__PURE__*/React.createElement("tr", {
    key: x.key
  }, /*#__PURE__*/React.createElement("td", {
    className: "name att-fija c1"
  }, /*#__PURE__*/React.createElement("span", {
    className: "att-vdot",
    style: {
      background: focused ? (seriesAll.find(s => s.name === focused) || {}).color : progColor(x.programa)
    }
  }), x.institucion, /*#__PURE__*/React.createElement("div", {
    className: "att-sub"
  }, x.actividad)), /*#__PURE__*/React.createElement("td", {
    className: "small muted att-fija c2"
  }, x.contexto, x.subPrograma && /*#__PURE__*/React.createElement("div", {
    className: "att-sub"
  }, x.subPrograma)), /*#__PURE__*/React.createElement("td", {
    className: "small muted att-fija c3"
  }, /*#__PURE__*/React.createElement("span", {
    className: "att-vdot",
    style: {
      background: MOD_COLOR[x.modalidad]
    }
  }), x.modalidad), /*#__PURE__*/React.createElement("td", {
    className: "small att-fija c4"
  }, x.profesionales.length ? x.profesionales.join(', ') : /*#__PURE__*/React.createElement("span", {
    className: "subtle"
  }, "sin asignar")), /*#__PURE__*/React.createElement("td", {
    className: "att-fija c5 ultima"
  }, x.nivel ? /*#__PURE__*/React.createElement("span", {
    className: "att-nivel",
    style: {
      '--nv': x.nivel.color
    },
    title: x.nivel.avg != null ? 'Promedio ' + x.nivel.avg.toFixed(1).replace('.', ',') + ' estudiantes' : 'Sin asistencia en las 3 últimas semanas cerradas'
  }, x.nivel.label, x.nivel.avg != null && /*#__PURE__*/React.createElement("b", null, x.nivel.avg.toFixed(1).replace('.', ','))) : /*#__PURE__*/React.createElement("span", {
    className: "subtle small"
  }, "\u2014")), hayTL && /*#__PURE__*/React.createElement("td", {
    className: "num small"
  }, x.tl ? /*#__PURE__*/React.createElement(React.Fragment, null, x.tl.doc.toLocaleString('es-CO'), " \xB7 ", x.tl.ind.toLocaleString('es-CO')) : /*#__PURE__*/React.createElement("span", {
    className: "subtle"
  }, "\u2014")), x.values.map((v, i) => /*#__PURE__*/React.createElement("td", {
    key: i,
    className: "num"
  }, v ? v.toLocaleString('es-CO') : '—')), semanasPendientes.map(l => /*#__PURE__*/React.createElement("td", {
    key: l,
    className: "num att-pend"
  })), /*#__PURE__*/React.createElement("td", {
    className: "num"
  }, /*#__PURE__*/React.createElement("strong", null, x.total.toLocaleString('es-CO'))))) : seriesAll.map(s => /*#__PURE__*/React.createElement("tr", {
    key: s.name
  }, /*#__PURE__*/React.createElement("td", {
    className: "name att-fija c1 ultima"
  }, /*#__PURE__*/React.createElement("span", {
    className: "att-vdot",
    style: {
      background: s.color
    }
  }), s.name), s.values.map((v, i) => /*#__PURE__*/React.createElement("td", {
    key: i,
    className: "num"
  }, v ? v.toLocaleString('es-CO') : '—')), semanasPendientes.map(l => /*#__PURE__*/React.createElement("td", {
    key: l,
    className: "num att-pend"
  })), /*#__PURE__*/React.createElement("td", {
    className: "num"
  }, /*#__PURE__*/React.createElement("strong", null, s.total.toLocaleString('es-CO'))))), enDetalle && detalle.length === 0 && /*#__PURE__*/React.createElement("tr", null, /*#__PURE__*/React.createElement("td", {
    colSpan: labels.length + semanasPendientes.length + 6 + (hayTL ? 1 : 0)
  }, /*#__PURE__*/React.createElement("div", {
    className: "empty",
    style: {
      padding: '24px 14px'
    }
  }, "Sin renglones de asistencia para \xAB", [focused, profesional].filter(Boolean).join(' · '), "\xBB", modalidad ? ` en modalidad ${modalidad}` : '', ".", profesional ? ' Revisa que sus asignaciones estén vinculadas a renglones de la parrilla.' : ''))), /*#__PURE__*/React.createElement("tr", {
    className: "att-total-row"
  }, /*#__PURE__*/React.createElement("td", {
    className: 'att-fija c1' + (enDetalle ? '' : ' ultima')
  }, /*#__PURE__*/React.createElement("strong", null, "Total", sufijo ? ' · ' + sufijo : '')), enDetalle && /*#__PURE__*/React.createElement("td", {
    className: "att-fija c2"
  }), enDetalle && /*#__PURE__*/React.createElement("td", {
    className: "att-fija c3"
  }), enDetalle && /*#__PURE__*/React.createElement("td", {
    className: "att-fija c4"
  }), enDetalle && /*#__PURE__*/React.createElement("td", {
    className: "att-fija c5 ultima"
  }), enDetalle && hayTL && /*#__PURE__*/React.createElement("td", {
    className: "num small"
  }, /*#__PURE__*/React.createElement("strong", null, detalle.reduce((s, x) => s + (x.tl ? x.tl.doc : 0), 0).toLocaleString('es-CO'), " \xB7 ", detalle.reduce((s, x) => s + (x.tl ? x.tl.ind : 0), 0).toLocaleString('es-CO'))), filaTotal.map((v, i) => /*#__PURE__*/React.createElement("td", {
    key: i,
    className: "num"
  }, /*#__PURE__*/React.createElement("strong", null, v.toLocaleString('es-CO')))), semanasPendientes.map(l => /*#__PURE__*/React.createElement("td", {
    key: l,
    className: "num att-pend"
  })), /*#__PURE__*/React.createElement("td", {
    className: "num"
  }, /*#__PURE__*/React.createElement("strong", null, filaTotalSuma.toLocaleString('es-CO'))))))), /*#__PURE__*/React.createElement("style", null, window.ASIS_EDITOR_STYLE || ''), showEditor && /*#__PURE__*/React.createElement(AsistenciaEditor, {
    onClose: () => setShowEditor(false)
  }));
}
window.Asistencia = Asistencia;