/* Initiative detail view — ficha + activities + Gantt */

const {
  useState: useStateDet,
  useMemo: useMemoDet,
  useRef: useRefDet
} = React;
function InitiativeDetail({
  initiative,
  onBack,
  updateInitiative,
  onOpenArea,
  objetivos,
  soloLectura
}) {
  const [tab, setTab] = useStateDet('gantt');
  const [editingAct, setEditingAct] = useStateDet(null); // activity being edited in modal, or 'new'

  const ini = initiative;
  const progress = window.initiativeProgress(ini);
  const status = window.initiativeStatus(ini);
  const totalWeight = ini.activities.reduce((s, a) => s + (Number(a.weight) || 0), 0);
  const obj = window.objectiveById(ini.objective);
  function patchActivity(actId, patch) {
    const newActs = ini.activities.map(a => a.id === actId ? {
      ...a,
      ...patch
    } : a);
    updateInitiative({
      ...ini,
      activities: newActs
    });
  }
  function removeActivity(actId) {
    if (!confirm('¿Eliminar esta actividad?')) return;
    updateInitiative({
      ...ini,
      activities: ini.activities.filter(a => a.id !== actId)
    });
  }
  function addActivity(act) {
    const id = 'a' + Date.now();
    updateInitiative({
      ...ini,
      activities: [...ini.activities, {
        ...act,
        id,
        progress: 0
      }]
    });
  }

  // KPIs (normalized to objects)
  const kpis = useMemoDet(() => window.normalizeKpis(ini.kpis), [ini.kpis]);
  function patchKpi(kid, patch) {
    const next = kpis.map(k => k.id === kid ? {
      ...k,
      ...patch
    } : k);
    updateInitiative({
      ...ini,
      kpis: next
    });
  }
  function removeKpi(kid) {
    if (!confirm('¿Eliminar este indicador?')) return;
    updateInitiative({
      ...ini,
      kpis: kpis.filter(k => k.id !== kid)
    });
  }
  function addKpi() {
    const id = 'k' + Date.now();
    updateInitiative({
      ...ini,
      kpis: [...kpis, {
        id,
        name: '',
        meta: '',
        progress: 0,
        evidencia: ''
      }]
    });
  }
  const kpiProgress = window.kpiAvg(kpis);
  return /*#__PURE__*/React.createElement("div", {
    className: "content"
  }, /*#__PURE__*/React.createElement("div", {
    className: "detail-head"
  }, /*#__PURE__*/React.createElement("button", {
    className: "detail-back",
    onClick: onBack
  }, "\u2190 Volver al tablero"), /*#__PURE__*/React.createElement("div", {
    style: {
      display: 'flex',
      gap: 6,
      marginBottom: 8,
      alignItems: 'center'
    }
  }, /*#__PURE__*/React.createElement("span", {
    className: "weight-pill"
  }, ini.code), /*#__PURE__*/React.createElement(HorizonBadge, {
    horizon: ini.horizon
  }), /*#__PURE__*/React.createElement(StatusBadge, {
    status: status
  }), /*#__PURE__*/React.createElement("span", {
    className: "weight-pill",
    style: {
      background: 'var(--purple-soft)',
      color: 'var(--purple-deep)'
    }
  }, window.INIT_TYPES[ini.type])), /*#__PURE__*/React.createElement("h2", {
    className: "detail-title"
  }, ini.name), /*#__PURE__*/React.createElement("div", {
    className: "detail-grid"
  }, /*#__PURE__*/React.createElement("div", null, /*#__PURE__*/React.createElement("div", {
    className: "label"
  }, "Objetivo estrat\xE9gico"), /*#__PURE__*/React.createElement("div", {
    className: "value"
  }, obj?.name)), /*#__PURE__*/React.createElement("div", null, /*#__PURE__*/React.createElement("div", {
    className: "label"
  }, "L\xEDder"), /*#__PURE__*/React.createElement("div", {
    className: "value",
    style: {
      display: 'flex',
      alignItems: 'center',
      gap: 6
    }
  }, /*#__PURE__*/React.createElement(Avatar, {
    name: ini.leader,
    size: 22
  }), ini.leader)), /*#__PURE__*/React.createElement("div", null, /*#__PURE__*/React.createElement("div", {
    className: "label"
  }, "Equipo de apoyo"), /*#__PURE__*/React.createElement("div", {
    className: "value"
  }, /*#__PURE__*/React.createElement(TeamStack, {
    leader: ini.leader,
    team: ini.team,
    max: 6
  }))), /*#__PURE__*/React.createElement("div", null, /*#__PURE__*/React.createElement("div", {
    className: "label"
  }, "Avance ponderado"), /*#__PURE__*/React.createElement("div", {
    style: {
      display: 'flex',
      alignItems: 'baseline',
      gap: 8
    }
  }, /*#__PURE__*/React.createElement("span", {
    style: {
      fontSize: 26,
      fontWeight: 600,
      letterSpacing: '-0.01em',
      color: 'var(--ink)'
    }
  }, progress.toFixed(0), "%"), /*#__PURE__*/React.createElement("span", {
    className: "subtle"
  }, "de ", ini.activities.length, " actividades")), /*#__PURE__*/React.createElement(ProgressBar, {
    value: progress,
    color: status,
    height: 5
  }))), (() => {
    const areas = objetivos || window.OBJETIVOS_AREAS;
    const pairs = window.objectivesForInitiative(ini.id, areas);
    if (!pairs.length) return null;
    // group by area
    const byArea = [];
    pairs.forEach(({
      area,
      obj
    }) => {
      let g = byArea.find(x => x.area.id === area.id);
      if (!g) {
        g = {
          area,
          objs: []
        };
        byArea.push(g);
      }
      g.objs.push(obj);
    });
    return /*#__PURE__*/React.createElement("div", {
      className: "cross-note head"
    }, /*#__PURE__*/React.createElement(Icon, {
      name: "link",
      size: 13
    }), /*#__PURE__*/React.createElement("span", null, "Contribuye directamente a estos OKRs:"), /*#__PURE__*/React.createElement("div", {
      className: "cross-obj-groups"
    }, byArea.map(g => /*#__PURE__*/React.createElement("div", {
      key: g.area.id,
      className: "cross-obj-group"
    }, /*#__PURE__*/React.createElement("button", {
      className: "cross-area-tag",
      title: `Ver objetivos de ${g.area.name}`,
      style: {
        background: g.area.color
      },
      onClick: () => onOpenArea && onOpenArea(g.area.id)
    }, g.area.name), g.objs.map(o => /*#__PURE__*/React.createElement("button", {
      key: o.id,
      className: "cross-chip sm",
      title: `Ver en ${g.area.name}`,
      onClick: () => onOpenArea && onOpenArea(g.area.id)
    }, /*#__PURE__*/React.createElement("span", {
      className: `cross-estado-dot ${o.estado}`
    }), o.name))))));
  })()), soloLectura && /*#__PURE__*/React.createElement("div", {
    className: "ro-nota"
  }, "Vista de consulta: solo Administraci\xF3n edita las iniciativas."), /*#__PURE__*/React.createElement("div", {
    className: "tabs"
  }, /*#__PURE__*/React.createElement("button", {
    className: `tab ${tab === 'gantt' ? 'active' : ''}`,
    onClick: () => setTab('gantt')
  }, "Roadmap & Gantt"), /*#__PURE__*/React.createElement("button", {
    className: `tab ${tab === 'activities' ? 'active' : ''}`,
    onClick: () => setTab('activities')
  }, "Actividades \xB7 ", ini.activities.length), /*#__PURE__*/React.createElement("button", {
    className: `tab ${tab === 'kpis' ? 'active' : ''}`,
    onClick: () => setTab('kpis')
  }, "Indicadores \xB7 ", kpis.length), /*#__PURE__*/React.createElement("button", {
    className: `tab ${tab === 'ficha' ? 'active' : ''}`,
    onClick: () => setTab('ficha')
  }, "Ficha de la iniciativa")), tab === 'gantt' && /*#__PURE__*/React.createElement(GanttView, {
    initiative: ini,
    onActivityClick: a => {
      if (!soloLectura) setEditingAct(a);
    }
  }), /*#__PURE__*/React.createElement("fieldset", {
    className: "ro-fieldset",
    disabled: !!soloLectura
  }, tab === 'activities' && /*#__PURE__*/React.createElement(ActivitiesTable, {
    initiative: ini,
    totalWeight: totalWeight,
    onPatch: patchActivity,
    onRemove: removeActivity,
    onAdd: () => setEditingAct('new')
  }), tab === 'kpis' && /*#__PURE__*/React.createElement(KpiTable, {
    kpis: kpis,
    kpiProgress: kpiProgress,
    onPatch: patchKpi,
    onRemove: removeKpi,
    onAdd: addKpi
  }), tab === 'ficha' && /*#__PURE__*/React.createElement(FichaView, {
    initiative: ini
  })), editingAct && !soloLectura && /*#__PURE__*/React.createElement(ActivityModal, {
    activity: editingAct === 'new' ? null : editingAct,
    totalWeight: totalWeight,
    onClose: () => setEditingAct(null),
    onSave: data => {
      if (editingAct === 'new') addActivity(data);else patchActivity(editingAct.id, data);
      setEditingAct(null);
    }
  }));
}

/* === Activities table (editable) === */
function ActivitiesTable({
  initiative,
  totalWeight,
  onPatch,
  onRemove,
  onAdd
}) {
  const weightOff = totalWeight - 100;
  const completed = initiative.activities.filter(a => a.progress >= 100).length;
  return /*#__PURE__*/React.createElement("div", {
    className: "section"
  }, /*#__PURE__*/React.createElement("div", {
    className: "section-head"
  }, /*#__PURE__*/React.createElement("span", {
    className: "section-title"
  }, "Actividades clave"), /*#__PURE__*/React.createElement("span", {
    className: "section-sub"
  }, completed, " completadas \xB7 ", initiative.activities.length, " totales"), /*#__PURE__*/React.createElement("span", {
    className: "weight-pill",
    style: {
      marginLeft: 12,
      background: Math.abs(weightOff) < 0.5 ? 'var(--green-soft)' : weightOff < 0 ? '#FDEDD3' : '#FCE3E3',
      color: Math.abs(weightOff) < 0.5 ? 'var(--green-deep)' : weightOff < 0 ? '#A66100' : 'var(--risk)'
    }
  }, "Peso total: ", totalWeight, "% ", weightOff === 0 ? '✓' : weightOff > 0 ? `(+${weightOff})` : `(${weightOff})`), /*#__PURE__*/React.createElement("div", {
    className: "spacer"
  }), /*#__PURE__*/React.createElement("button", {
    className: "btn accent",
    onClick: onAdd
  }, /*#__PURE__*/React.createElement(Icon, {
    name: "plus",
    size: 12
  }), "A\xF1adir actividad")), /*#__PURE__*/React.createElement("div", {
    className: "card-list"
  }, initiative.activities.map((a, idx) => {
    const s = window.activityStatus(a);
    return /*#__PURE__*/React.createElement("div", {
      key: a.id,
      className: "entry-card"
    }, /*#__PURE__*/React.createElement("div", {
      className: "entry-card-top"
    }, /*#__PURE__*/React.createElement("span", {
      className: "entry-num"
    }, idx + 1), /*#__PURE__*/React.createElement("textarea", {
      className: "entry-name-field",
      rows: 1,
      value: a.name,
      placeholder: "Nombre de la actividad",
      onChange: e => onPatch(a.id, {
        name: e.target.value
      })
    }), /*#__PURE__*/React.createElement(StatusBadge, {
      status: s
    }), window.fmoPuedeEliminar && window.fmoPuedeEliminar() && /*#__PURE__*/React.createElement("button", {
      className: "icon-btn danger",
      onClick: () => onRemove(a.id),
      title: "Eliminar"
    }, /*#__PURE__*/React.createElement(Icon, {
      name: "trash",
      size: 13
    }))), /*#__PURE__*/React.createElement("div", {
      className: "entry-grid act-grid"
    }, /*#__PURE__*/React.createElement("div", {
      className: "ind-field",
      style: {
        maxWidth: 100
      }
    }, /*#__PURE__*/React.createElement("label", null, "Peso ponderado"), /*#__PURE__*/React.createElement("div", {
      style: {
        display: 'flex',
        alignItems: 'center',
        gap: 4
      }
    }, /*#__PURE__*/React.createElement("input", {
      className: "entry-weight-input",
      type: "number",
      min: "0",
      max: "100",
      value: a.weight,
      onChange: e => onPatch(a.id, {
        weight: Math.max(0, Number(e.target.value) || 0)
      })
    }), /*#__PURE__*/React.createElement("span", {
      style: {
        color: 'var(--ink-4)',
        fontSize: 12
      }
    }, "%"))), /*#__PURE__*/React.createElement("div", {
      className: "ind-field"
    }, /*#__PURE__*/React.createElement("label", null, "Inicio planeado"), /*#__PURE__*/React.createElement("input", {
      type: "date",
      className: "entry-date-input",
      value: a.plannedStart || '',
      onChange: e => onPatch(a.id, {
        plannedStart: e.target.value
      })
    })), /*#__PURE__*/React.createElement("div", {
      className: "ind-field"
    }, /*#__PURE__*/React.createElement("label", null, "Fin planeado"), /*#__PURE__*/React.createElement("input", {
      type: "date",
      className: "entry-date-input",
      value: a.plannedEnd || '',
      onChange: e => onPatch(a.id, {
        plannedEnd: e.target.value
      })
    })), /*#__PURE__*/React.createElement("div", {
      className: "ind-field"
    }, /*#__PURE__*/React.createElement("label", null, "Avance"), /*#__PURE__*/React.createElement("div", {
      className: "act-progress-cell",
      style: {
        marginTop: 2
      }
    }, /*#__PURE__*/React.createElement("input", {
      type: "range",
      min: "0",
      max: "100",
      step: "1",
      value: a.progress || 0,
      onChange: e => onPatch(a.id, {
        progress: Number(e.target.value)
      }),
      style: {
        flex: 1,
        accentColor: 'var(--purple)'
      }
    }), /*#__PURE__*/React.createElement("span", {
      style: {
        fontSize: 12,
        color: 'var(--ink-2)',
        fontVariantNumeric: 'tabular-nums',
        width: 36,
        textAlign: 'right',
        fontWeight: 600
      }
    }, a.progress, "%")), /*#__PURE__*/React.createElement("div", {
      style: {
        marginTop: 6
      }
    }, /*#__PURE__*/React.createElement(ProgressBar, {
      value: a.progress || 0,
      color: s === 'completed' ? undefined : 'purple',
      height: 5
    })))));
  }), initiative.activities.length === 0 && /*#__PURE__*/React.createElement("div", {
    className: "empty"
  }, "A\xFAn no hay actividades. A\xF1ade la primera.")), /*#__PURE__*/React.createElement("div", {
    style: {
      padding: '12px 18px',
      background: 'var(--surface-2)',
      borderTop: '1px solid var(--line)',
      fontSize: 11.5,
      color: 'var(--ink-3)'
    }
  }, /*#__PURE__*/React.createElement("strong", {
    style: {
      color: 'var(--ink-2)'
    }
  }, "C\xE1lculo del avance:"), " cada actividad se multiplica por su peso ponderado, dividido entre la suma de pesos. Si el peso total \u2260 100%, ajusta los valores para que la suma sea exacta."));
}

/* === Gantt View === */
function GanttView({
  initiative,
  onActivityClick
}) {
  const [labelMode, setLabelMode] = useStateDet('full'); // 'full' | 'compact'
  // Compute date range
  const {
    startDate,
    endDate,
    weeks,
    weekW,
    months
  } = useMemoDet(() => {
    const allDates = [];
    initiative.activities.forEach(a => {
      if (a.plannedStart) allDates.push(window.parseDate(a.plannedStart));
      if (a.plannedEnd) allDates.push(window.parseDate(a.plannedEnd));
      if (a.actualStart) allDates.push(window.parseDate(a.actualStart));
      if (a.actualEnd) allDates.push(window.parseDate(a.actualEnd));
    });
    let minD = allDates.reduce((m, d) => !m || d < m ? d : m, null);
    let maxD = allDates.reduce((m, d) => !m || d > m ? d : m, null);
    if (!minD) minD = new Date('2026-01-01T12:00:00');
    if (!maxD) maxD = new Date('2026-12-31T12:00:00');
    minD = new Date(minD.getFullYear(), minD.getMonth(), 1);
    maxD = new Date(maxD.getFullYear(), maxD.getMonth() + 1, 0);
    const totalDays = Math.max(1, window.daysBetween(minD, maxD));
    const months = window.monthSpan(minD, maxD);
    return {
      startDate: minD,
      endDate: maxD,
      weeks: Math.ceil(totalDays / 7),
      weekW: 28,
      months
    };
  }, [initiative]);
  const trackW = weeks * 28 + 40;
  const trackStyle = {
    '--week-w': '28px'
  };
  function pos(dateStr) {
    if (!dateStr) return null;
    const d = window.parseDate(dateStr);
    const days = window.daysBetween(startDate, d);
    return days / 7 * 28;
  }
  const todayPos = pos(window.TODAY.toISOString().slice(0, 10));
  const labelW = labelMode === 'compact' ? 60 : 300;
  const totalW = labelW + trackW;
  const monthCols = months.map(m => `${Math.max(1, window.daysInMonth(m) / 7) * 28}px`).join(' ');
  return /*#__PURE__*/React.createElement("div", {
    className: "section"
  }, /*#__PURE__*/React.createElement("div", {
    className: "section-head"
  }, /*#__PURE__*/React.createElement("span", {
    className: "section-title"
  }, "Roadmap de implementaci\xF3n"), /*#__PURE__*/React.createElement("span", {
    className: "section-sub"
  }, "Plan vs. ejecuci\xF3n real"), /*#__PURE__*/React.createElement("div", {
    className: "spacer"
  }), /*#__PURE__*/React.createElement("button", {
    className: "btn sm",
    onClick: () => setLabelMode(m => m === 'full' ? 'compact' : 'full'),
    style: {
      marginRight: 12
    }
  }, /*#__PURE__*/React.createElement(Icon, {
    name: labelMode === 'full' ? 'chevronLeft' : 'list',
    size: 12
  }), labelMode === 'full' ? 'Colapsar nombres' : 'Mostrar nombres'), /*#__PURE__*/React.createElement("div", {
    className: "gantt-legend",
    style: {
      margin: 0
    }
  }, /*#__PURE__*/React.createElement("span", null, /*#__PURE__*/React.createElement("span", {
    className: "legend-swatch",
    style: {
      background: 'repeating-linear-gradient(-45deg, var(--line) 0 5px, var(--surface-2) 5px 10px)',
      border: '1px solid var(--line)'
    }
  }), "Plan"), /*#__PURE__*/React.createElement("span", null, /*#__PURE__*/React.createElement("span", {
    className: "legend-swatch",
    style: {
      background: 'var(--purple)'
    }
  }), "En ejecuci\xF3n"), /*#__PURE__*/React.createElement("span", null, /*#__PURE__*/React.createElement("span", {
    className: "legend-swatch",
    style: {
      background: 'var(--green-deep)'
    }
  }), "Completada"), /*#__PURE__*/React.createElement("span", null, /*#__PURE__*/React.createElement("span", {
    className: "legend-swatch",
    style: {
      background: 'var(--risk)'
    }
  }), "Atrasada"))), /*#__PURE__*/React.createElement("div", {
    className: "gantt-wrap",
    style: {
      padding: '0 0 14px'
    }
  }, /*#__PURE__*/React.createElement("div", {
    className: "gantt",
    style: {
      minWidth: totalW
    }
  }, /*#__PURE__*/React.createElement("div", {
    className: "gantt-header",
    style: {
      gridTemplateColumns: `${labelW}px ${trackW}px`
    }
  }, /*#__PURE__*/React.createElement("div", {
    className: "gantt-corner",
    style: {
      width: labelW
    }
  }, labelMode === 'full' ? 'Actividad' : '#'), /*#__PURE__*/React.createElement("div", {
    style: {
      display: 'grid',
      gridTemplateColumns: monthCols,
      position: 'relative'
    }
  }, months.map((m, i) => /*#__PURE__*/React.createElement("div", {
    key: i,
    className: "gantt-month"
  }, ['Ene', 'Feb', 'Mar', 'Abr', 'May', 'Jun', 'Jul', 'Ago', 'Sep', 'Oct', 'Nov', 'Dic'][m.getMonth()], " ", String(m.getFullYear()).slice(2))))), initiative.activities.map((a, idx) => {
    const s = window.activityStatus(a);
    const pStart = pos(a.plannedStart);
    const pEnd = pos(a.plannedEnd);
    const aStart = a.actualStart ? pos(a.actualStart) : null;
    // For in-progress actual bar: actualStart -> today (or actualEnd if set)
    let aEnd;
    if (a.progress >= 100 && a.actualEnd) {
      aEnd = pos(a.actualEnd);
    } else if (a.actualStart) {
      // pretend progress maps to a position along the planned window
      const plannedDays = window.daysBetween(a.plannedStart, a.plannedEnd) || 1;
      const elapsed = window.daysBetween(a.plannedStart, window.TODAY);
      const cutoff = Math.min(elapsed, plannedDays * 1.3);
      aEnd = pStart + cutoff / 7 * 28;
    } else {
      aEnd = null;
    }
    return /*#__PURE__*/React.createElement("div", {
      key: a.id,
      className: "gantt-row",
      style: {
        gridTemplateColumns: `${labelW}px ${trackW}px`
      },
      onClick: () => onActivityClick(a)
    }, /*#__PURE__*/React.createElement("div", {
      className: `gantt-label ${labelMode}`,
      style: {
        width: labelW
      },
      title: a.name
    }, /*#__PURE__*/React.createElement("span", {
      className: "gantt-num"
    }, idx + 1), labelMode === 'full' && /*#__PURE__*/React.createElement("span", {
      className: "gantt-actname"
    }, a.name), labelMode === 'full' && /*#__PURE__*/React.createElement("span", {
      className: "weight-pill gantt-wpill"
    }, a.weight, "%")), /*#__PURE__*/React.createElement("div", {
      className: "gantt-track",
      style: trackStyle
    }, todayPos != null && /*#__PURE__*/React.createElement("div", {
      className: "gantt-today",
      style: {
        left: `${todayPos}px`
      }
    }), pStart != null && pEnd != null && /*#__PURE__*/React.createElement("div", {
      className: "gantt-bar planned",
      style: {
        left: `${pStart}px`,
        width: `${Math.max(8, pEnd - pStart)}px`
      },
      title: `Plan: ${window.fmtDate(a.plannedStart, {
        short: true
      })} – ${window.fmtDate(a.plannedEnd, {
        short: true
      })}`
    }), aStart != null && aEnd != null && /*#__PURE__*/React.createElement("div", {
      className: `gantt-bar actual ${s === 'completed' ? 'completed' : s === 'risk' ? 'risk' : s === 'warn' ? 'warn' : ''}`,
      style: {
        left: `${aStart}px`,
        width: `${Math.max(8, aEnd - aStart)}px`
      },
      title: `Ejecución: ${a.progress}%`
    })));
  }))), labelMode === 'compact' && /*#__PURE__*/React.createElement("div", {
    className: "gantt-index"
  }, initiative.activities.map((a, idx) => /*#__PURE__*/React.createElement("div", {
    key: a.id,
    className: "gantt-index-item",
    onClick: () => onActivityClick(a)
  }, /*#__PURE__*/React.createElement("span", {
    className: "gantt-num"
  }, idx + 1), /*#__PURE__*/React.createElement("span", {
    className: "gantt-index-name"
  }, a.name), /*#__PURE__*/React.createElement("span", {
    className: "weight-pill"
  }, a.weight, "%")))));
}

/* === KPI / Indicadores table (editable) === */
function KpiTable({
  kpis,
  kpiProgress,
  onPatch,
  onRemove,
  onAdd
}) {
  const withMeta = kpis.filter(k => k.meta && k.meta.trim()).length;
  const withEvid = kpis.filter(k => k.evidencia && k.evidencia.trim()).length;
  function normalizeUrl(u) {
    const s = (u || '').trim();
    if (!s) return '';
    if (/^https?:\/\//i.test(s)) return s;
    return 'https://' + s;
  }
  return /*#__PURE__*/React.createElement("div", {
    className: "section"
  }, /*#__PURE__*/React.createElement("div", {
    className: "section-head"
  }, /*#__PURE__*/React.createElement("span", {
    className: "section-title"
  }, "Indicadores (KPIs)"), /*#__PURE__*/React.createElement("span", {
    className: "section-sub"
  }, kpis.length, " indicadores \xB7 ", withMeta, " con meta \xB7 ", withEvid, " con evidencia"), /*#__PURE__*/React.createElement("span", {
    className: "weight-pill",
    style: {
      marginLeft: 12,
      background: 'var(--purple-soft)',
      color: 'var(--purple-deep)'
    }
  }, "Avance promedio: ", kpiProgress.toFixed(0), "%"), /*#__PURE__*/React.createElement("div", {
    className: "spacer"
  }), /*#__PURE__*/React.createElement("button", {
    className: "btn accent",
    onClick: onAdd
  }, /*#__PURE__*/React.createElement(Icon, {
    name: "plus",
    size: 12
  }), "A\xF1adir indicador")), /*#__PURE__*/React.createElement("div", {
    className: "card-list"
  }, kpis.map((k, idx) => {
    const url = normalizeUrl(k.evidencia);
    return /*#__PURE__*/React.createElement("div", {
      key: k.id,
      className: "entry-card"
    }, /*#__PURE__*/React.createElement("div", {
      className: "entry-card-top"
    }, /*#__PURE__*/React.createElement("span", {
      className: "entry-num"
    }, idx + 1), /*#__PURE__*/React.createElement("textarea", {
      className: "entry-name-field",
      rows: 1,
      value: k.name,
      placeholder: "Nombre del indicador",
      onChange: e => onPatch(k.id, {
        name: e.target.value
      })
    }), window.fmoPuedeEliminar && window.fmoPuedeEliminar() && /*#__PURE__*/React.createElement("button", {
      className: "icon-btn danger",
      onClick: () => onRemove(k.id),
      title: "Eliminar"
    }, /*#__PURE__*/React.createElement(Icon, {
      name: "trash",
      size: 13
    }))), /*#__PURE__*/React.createElement("div", {
      className: "entry-grid kpi-grid"
    }, /*#__PURE__*/React.createElement("div", {
      className: "ind-field"
    }, /*#__PURE__*/React.createElement("label", null, "Meta propuesta"), /*#__PURE__*/React.createElement("textarea", {
      className: "ind-meta-field",
      rows: 1,
      value: k.meta,
      placeholder: "Ej. 42 proyectos / 80% / 1 documento",
      onChange: e => onPatch(k.id, {
        meta: e.target.value
      })
    })), /*#__PURE__*/React.createElement("div", {
      className: "ind-field"
    }, /*#__PURE__*/React.createElement("label", null, "Avance de la meta"), /*#__PURE__*/React.createElement("div", {
      className: "act-progress-cell",
      style: {
        marginTop: 2
      }
    }, /*#__PURE__*/React.createElement("input", {
      type: "range",
      min: "0",
      max: "100",
      step: "1",
      value: k.progress || 0,
      onChange: e => onPatch(k.id, {
        progress: Number(e.target.value)
      }),
      style: {
        flex: 1,
        accentColor: 'var(--purple)'
      }
    }), /*#__PURE__*/React.createElement("span", {
      style: {
        fontSize: 12,
        color: 'var(--ink-2)',
        fontVariantNumeric: 'tabular-nums',
        width: 36,
        textAlign: 'right',
        fontWeight: 600
      }
    }, k.progress || 0, "%")), /*#__PURE__*/React.createElement("div", {
      style: {
        marginTop: 6
      }
    }, /*#__PURE__*/React.createElement(ProgressBar, {
      value: k.progress || 0,
      color: k.progress >= 100 ? undefined : 'purple',
      height: 5
    }))), /*#__PURE__*/React.createElement("div", {
      className: "ind-field"
    }, /*#__PURE__*/React.createElement("label", null, "Evidencia"), /*#__PURE__*/React.createElement("div", {
      className: "kpi-evidence",
      style: {
        marginTop: 2
      }
    }, /*#__PURE__*/React.createElement(Icon, {
      name: "link",
      size: 13
    }), /*#__PURE__*/React.createElement("input", {
      className: "act-name-input",
      value: k.evidencia,
      placeholder: "Pegar enlace\u2026",
      onChange: e => onPatch(k.id, {
        evidencia: e.target.value
      })
    }), url && /*#__PURE__*/React.createElement("a", {
      className: "icon-btn",
      href: url,
      target: "_blank",
      rel: "noopener noreferrer",
      title: "Abrir evidencia",
      onClick: e => e.stopPropagation()
    }, /*#__PURE__*/React.createElement(Icon, {
      name: "external",
      size: 13
    }))))));
  }), kpis.length === 0 && /*#__PURE__*/React.createElement("div", {
    className: "empty"
  }, "A\xFAn no hay indicadores. A\xF1ade el primero.")), /*#__PURE__*/React.createElement("div", {
    style: {
      padding: '12px 18px',
      background: 'var(--surface-2)',
      borderTop: '1px solid var(--line)',
      fontSize: 11.5,
      color: 'var(--ink-3)'
    }
  }, /*#__PURE__*/React.createElement("strong", {
    style: {
      color: 'var(--ink-2)'
    }
  }, "Indicadores de la iniciativa:"), " cada indicador tiene una meta propuesta, un % de avance de esa meta y un enlace de evidencia que respalda el avance reportado por el responsable."));
}

/* === Ficha View === */
function FichaView({
  initiative
}) {
  return /*#__PURE__*/React.createElement("div", {
    className: "detail-2col"
  }, /*#__PURE__*/React.createElement("div", null, /*#__PURE__*/React.createElement("div", {
    className: "section"
  }, /*#__PURE__*/React.createElement("div", {
    className: "section-head"
  }, /*#__PURE__*/React.createElement("span", {
    className: "section-title"
  }, "Descripci\xF3n y justificaci\xF3n")), /*#__PURE__*/React.createElement("div", {
    className: "section-body"
  }, /*#__PURE__*/React.createElement("div", {
    className: "text-block"
  }, initiative.description))), /*#__PURE__*/React.createElement("div", {
    className: "section"
  }, /*#__PURE__*/React.createElement("div", {
    className: "section-head"
  }, /*#__PURE__*/React.createElement("span", {
    className: "section-title"
  }, "Capacidades")), /*#__PURE__*/React.createElement("div", {
    className: "section-body"
  }, /*#__PURE__*/React.createElement("div", {
    className: "text-block"
  }, initiative.capabilities))), /*#__PURE__*/React.createElement("div", {
    className: "section"
  }, /*#__PURE__*/React.createElement("div", {
    className: "section-head"
  }, /*#__PURE__*/React.createElement("span", {
    className: "section-title"
  }, "Impacto esperado")), /*#__PURE__*/React.createElement("div", {
    className: "section-body"
  }, /*#__PURE__*/React.createElement("div", {
    className: "text-block"
  }, initiative.impact)))), /*#__PURE__*/React.createElement("div", null, /*#__PURE__*/React.createElement("div", {
    className: "section"
  }, /*#__PURE__*/React.createElement("div", {
    className: "section-head"
  }, /*#__PURE__*/React.createElement("span", {
    className: "section-title"
  }, "Equipo")), /*#__PURE__*/React.createElement("div", {
    className: "section-body",
    style: {
      display: 'flex',
      flexDirection: 'column',
      gap: 10
    }
  }, /*#__PURE__*/React.createElement("div", {
    style: {
      display: 'flex',
      alignItems: 'center',
      gap: 8
    }
  }, /*#__PURE__*/React.createElement(Avatar, {
    name: initiative.leader,
    size: 32
  }), /*#__PURE__*/React.createElement("div", null, /*#__PURE__*/React.createElement("div", {
    style: {
      fontSize: 12.5,
      fontWeight: 600
    }
  }, initiative.leader), /*#__PURE__*/React.createElement("div", {
    className: "subtle"
  }, "L\xEDder de la iniciativa"))), initiative.team.map((p, i) => /*#__PURE__*/React.createElement("div", {
    key: i,
    style: {
      display: 'flex',
      alignItems: 'center',
      gap: 8
    }
  }, /*#__PURE__*/React.createElement(Avatar, {
    name: p,
    size: 28
  }), /*#__PURE__*/React.createElement("div", null, /*#__PURE__*/React.createElement("div", {
    style: {
      fontSize: 12.5,
      color: 'var(--ink-2)'
    }
  }, p), /*#__PURE__*/React.createElement("div", {
    className: "subtle"
  }, "Apoyo"))))))));
}

/* === Activity Modal (add / edit) === */
function ActivityModal({
  activity,
  totalWeight,
  onClose,
  onSave
}) {
  const isNew = !activity;
  const [form, setForm] = useStateDet(activity || {
    name: '',
    weight: 10,
    plannedStart: '2026-05-15',
    plannedEnd: '2026-07-30',
    actualStart: null,
    actualEnd: null,
    progress: 0
  });
  function patch(k, v) {
    setForm(f => ({
      ...f,
      [k]: v
    }));
  }
  function save() {
    if (!form.name.trim()) {
      alert('La actividad necesita un nombre.');
      return;
    }
    onSave(form);
  }
  return /*#__PURE__*/React.createElement("div", {
    className: "modal-back",
    onClick: onClose
  }, /*#__PURE__*/React.createElement("div", {
    className: "modal",
    onClick: e => e.stopPropagation()
  }, /*#__PURE__*/React.createElement("h3", null, isNew ? 'Añadir actividad' : 'Editar actividad'), /*#__PURE__*/React.createElement("div", {
    className: "form-row"
  }, /*#__PURE__*/React.createElement("label", null, "Nombre"), /*#__PURE__*/React.createElement("input", {
    value: form.name,
    onChange: e => patch('name', e.target.value),
    placeholder: "Ej. Pulir entrenamiento de voluntarios",
    autoFocus: true
  })), /*#__PURE__*/React.createElement("div", {
    className: "form-row"
  }, /*#__PURE__*/React.createElement("label", null, "Peso ponderado (%)"), /*#__PURE__*/React.createElement("input", {
    type: "number",
    min: "0",
    max: "100",
    value: form.weight,
    onChange: e => patch('weight', Number(e.target.value) || 0)
  }), /*#__PURE__*/React.createElement("span", {
    className: "subtle",
    style: {
      marginTop: 4
    }
  }, "Peso actual del conjunto: ", totalWeight, "% ", isNew ? `(quedará ${totalWeight + Number(form.weight || 0)}%)` : '')), /*#__PURE__*/React.createElement("div", {
    className: "form-grid"
  }, /*#__PURE__*/React.createElement("div", {
    className: "form-row"
  }, /*#__PURE__*/React.createElement("label", null, "Inicio planeado"), /*#__PURE__*/React.createElement("input", {
    type: "date",
    value: form.plannedStart || '',
    onChange: e => patch('plannedStart', e.target.value)
  })), /*#__PURE__*/React.createElement("div", {
    className: "form-row"
  }, /*#__PURE__*/React.createElement("label", null, "Fin planeado"), /*#__PURE__*/React.createElement("input", {
    type: "date",
    value: form.plannedEnd || '',
    onChange: e => patch('plannedEnd', e.target.value)
  }))), /*#__PURE__*/React.createElement("div", {
    className: "form-row"
  }, /*#__PURE__*/React.createElement("label", null, "Avance: ", form.progress, "%"), /*#__PURE__*/React.createElement("input", {
    type: "range",
    min: "0",
    max: "100",
    step: "1",
    value: form.progress,
    onChange: e => patch('progress', Number(e.target.value)),
    style: {
      accentColor: 'var(--purple)'
    }
  })), /*#__PURE__*/React.createElement("div", {
    style: {
      display: 'flex',
      justifyContent: 'flex-end',
      gap: 8,
      marginTop: 16
    }
  }, /*#__PURE__*/React.createElement("button", {
    className: "btn",
    onClick: onClose
  }, "Cancelar"), /*#__PURE__*/React.createElement("button", {
    className: "btn primary",
    onClick: save
  }, "Guardar"))));
}
Object.assign(window, {
  InitiativeDetail
});