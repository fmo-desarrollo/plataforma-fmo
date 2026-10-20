/* Dashboard — general view */

const {
  useState: useStateDash,
  useMemo: useMemoDash
} = React;
function Dashboard({
  initiatives,
  onSelect,
  horizonFilter,
  setHorizonFilter,
  setView
}) {
  const overall = useMemoDash(() => {
    const total = initiatives.length;
    if (total === 0) return {
      progress: 0,
      completed: 0,
      risk: 0,
      warn: 0,
      progress_n: 0,
      activities: 0
    };
    let progress = 0,
      completed = 0,
      risk = 0,
      warn = 0,
      progressN = 0,
      activities = 0;
    initiatives.forEach(i => {
      const p = window.initiativeProgress(i);
      progress += p;
      const s = window.initiativeStatus(i);
      if (s === 'completed') completed++;
      if (s === 'risk') risk++;
      if (s === 'warn') warn++;
      if (s === 'progress') progressN++;
      activities += i.activities.length;
    });
    return {
      progress: progress / total,
      completed,
      risk,
      warn,
      progressN,
      activities
    };
  }, [initiatives]);

  /* Horizon stats */
  const byHorizon = useMemoDash(() => {
    const map = {
      julio: [],
      octubre: [],
      diciembre: []
    };
    initiatives.forEach(i => map[i.horizon].push(i));
    const stat = h => {
      const arr = map[h];
      if (arr.length === 0) return {
        count: 0,
        progress: 0,
        completed: 0
      };
      const sum = arr.reduce((s, i) => s + window.initiativeProgress(i), 0);
      const completed = arr.filter(i => window.initiativeStatus(i) === 'completed').length;
      return {
        count: arr.length,
        progress: sum / arr.length,
        completed
      };
    };
    return {
      julio: stat('julio'),
      octubre: stat('octubre'),
      diciembre: stat('diciembre')
    };
  }, [initiatives]);

  /* Objective stats */
  const byObjective = useMemoDash(() => {
    return window.STRATEGIC_OBJECTIVES.map(o => {
      const arr = initiatives.filter(i => i.objective === o.id);
      if (arr.length === 0) return {
        ...o,
        count: 0,
        progress: 0
      };
      const p = arr.reduce((s, i) => s + window.initiativeProgress(i), 0) / arr.length;
      return {
        ...o,
        count: arr.length,
        progress: p
      };
    }).filter(o => o.count > 0).sort((a, b) => b.progress - a.progress);
  }, [initiatives]);

  /* Status distribution */
  const statusDist = useMemoDash(() => {
    const dist = {
      completed: 0,
      progress: 0,
      warn: 0,
      risk: 0,
      idle: 0
    };
    initiatives.forEach(i => {
      dist[window.initiativeStatus(i)] = (dist[window.initiativeStatus(i)] || 0) + 1;
    });
    return dist;
  }, [initiatives]);

  /* At-risk initiatives */
  const attentionList = useMemoDash(() => {
    return initiatives.filter(i => ['risk', 'warn'].includes(window.initiativeStatus(i))).sort((a, b) => window.initiativeProgress(a) - window.initiativeProgress(b)).slice(0, 5);
  }, [initiatives]);

  /* Recent completed activities */
  const upcoming = useMemoDash(() => {
    const out = [];
    initiatives.forEach(i => {
      i.activities.forEach(a => {
        const status = window.activityStatus(a);
        if (status === 'risk' || status === 'warn') {
          out.push({
            ini: i,
            act: a,
            status
          });
        }
      });
    });
    return out.sort((a, b) => new Date(a.act.plannedEnd) - new Date(b.act.plannedEnd)).slice(0, 6);
  }, [initiatives]);
  return /*#__PURE__*/React.createElement("div", {
    className: "content"
  }, /*#__PURE__*/React.createElement("div", {
    className: "kpi-row"
  }, /*#__PURE__*/React.createElement("div", {
    className: "kpi"
  }, /*#__PURE__*/React.createElement("div", {
    className: "kpi-accent"
  }), /*#__PURE__*/React.createElement("div", {
    className: "kpi-label"
  }, "Avance estrat\xE9gico"), /*#__PURE__*/React.createElement("div", {
    className: "kpi-value"
  }, overall.progress.toFixed(0), /*#__PURE__*/React.createElement("span", {
    className: "unit"
  }, "%")), /*#__PURE__*/React.createElement("div", {
    style: {
      marginTop: 4
    }
  }, /*#__PURE__*/React.createElement(ProgressBar, {
    value: overall.progress,
    height: 6
  })), /*#__PURE__*/React.createElement("div", {
    className: "kpi-foot"
  }, "Promedio ponderado de todas las iniciativas")), /*#__PURE__*/React.createElement("div", {
    className: "kpi purple"
  }, /*#__PURE__*/React.createElement("div", {
    className: "kpi-accent"
  }), /*#__PURE__*/React.createElement("div", {
    className: "kpi-label"
  }, "Iniciativas activas"), /*#__PURE__*/React.createElement("div", {
    className: "kpi-value"
  }, initiatives.length), /*#__PURE__*/React.createElement("div", {
    className: "kpi-foot"
  }, overall.completed, " completadas \xB7 ", overall.progressN, " en curso")), /*#__PURE__*/React.createElement("div", {
    className: "kpi warn"
  }, /*#__PURE__*/React.createElement("div", {
    className: "kpi-accent"
  }), /*#__PURE__*/React.createElement("div", {
    className: "kpi-label"
  }, "Requieren atenci\xF3n"), /*#__PURE__*/React.createElement("div", {
    className: "kpi-value"
  }, overall.warn + overall.risk), /*#__PURE__*/React.createElement("div", {
    className: "kpi-foot"
  }, overall.risk, " atrasadas \xB7 ", overall.warn, " en alerta")), /*#__PURE__*/React.createElement("div", {
    className: "kpi"
  }, /*#__PURE__*/React.createElement("div", {
    className: "kpi-accent",
    style: {
      background: '#5B5F6A'
    }
  }), /*#__PURE__*/React.createElement("div", {
    className: "kpi-label"
  }, "Actividades totales"), /*#__PURE__*/React.createElement("div", {
    className: "kpi-value"
  }, overall.activities), /*#__PURE__*/React.createElement("div", {
    className: "kpi-foot"
  }, "Distribuidas en 3 olas de implementaci\xF3n"))), /*#__PURE__*/React.createElement("div", {
    className: "dash-row"
  }, /*#__PURE__*/React.createElement("div", {
    className: "horizon-card"
  }, /*#__PURE__*/React.createElement("div", {
    className: "row-flex"
  }, /*#__PURE__*/React.createElement("span", {
    className: "section-title"
  }, "Avance por ola de implementaci\xF3n"), /*#__PURE__*/React.createElement("span", {
    className: "subtle"
  }, "3 horizontes \xB7 Jul \xB7 Oct \xB7 Dic")), /*#__PURE__*/React.createElement("div", {
    className: "horizon-stack"
  }, ['julio', 'octubre', 'diciembre'].map(h => {
    const s = byHorizon[h];
    const lbl = window.HORIZONS[h];
    return /*#__PURE__*/React.createElement("button", {
      key: h,
      className: `horizon-tile ${h}`,
      onClick: () => {
        setHorizonFilter(h);
        setView('list');
      },
      style: {
        border: 'none',
        textAlign: 'left',
        cursor: 'pointer',
        fontFamily: 'inherit'
      }
    }, /*#__PURE__*/React.createElement("div", {
      className: "htitle"
    }, lbl.label), /*#__PURE__*/React.createElement("div", {
      className: "hcount"
    }, s.count), /*#__PURE__*/React.createElement("div", {
      style: {
        marginTop: 2
      }
    }, /*#__PURE__*/React.createElement(ProgressBar, {
      value: s.progress,
      color: h === 'octubre' ? 'purple' : h === 'diciembre' ? 'warn' : undefined,
      height: 6
    })), /*#__PURE__*/React.createElement("div", {
      className: "hsub"
    }, s.progress.toFixed(0), "% avance \xB7 ", s.completed, " completadas"));
  })), /*#__PURE__*/React.createElement("div", {
    className: "subtle",
    style: {
      marginTop: 4
    }
  }, "Click en una ola para ver el detalle")), /*#__PURE__*/React.createElement("div", {
    className: "col-card"
  }, /*#__PURE__*/React.createElement("h4", null, "Estado de las iniciativas"), /*#__PURE__*/React.createElement("div", {
    style: {
      display: 'flex',
      flexDirection: 'column',
      gap: 10
    }
  }, [{
    k: 'completed',
    label: 'Completadas',
    color: '#2BA66B'
  }, {
    k: 'progress',
    label: 'En curso',
    color: '#7b2cbf'
  }, {
    k: 'warn',
    label: 'En alerta',
    color: '#F0A030'
  }, {
    k: 'risk',
    label: 'Atrasadas',
    color: '#E04A4A'
  }, {
    k: 'idle',
    label: 'Sin iniciar',
    color: '#8A8E99'
  }].map(s => {
    const count = statusDist[s.k] || 0;
    const pct = initiatives.length ? count / initiatives.length * 100 : 0;
    return /*#__PURE__*/React.createElement("div", {
      key: s.k
    }, /*#__PURE__*/React.createElement("div", {
      style: {
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'center',
        fontSize: 12,
        marginBottom: 4
      }
    }, /*#__PURE__*/React.createElement("span", {
      style: {
        display: 'inline-flex',
        alignItems: 'center',
        gap: 6
      }
    }, /*#__PURE__*/React.createElement("span", {
      style: {
        width: 8,
        height: 8,
        borderRadius: 4,
        background: s.color
      }
    }), s.label), /*#__PURE__*/React.createElement("span", {
      style: {
        color: 'var(--ink-3)',
        fontWeight: 600
      }
    }, count)), /*#__PURE__*/React.createElement("div", {
      className: "progress-bar",
      style: {
        height: 5
      }
    }, /*#__PURE__*/React.createElement("div", {
      style: {
        height: '100%',
        width: `${pct}%`,
        background: s.color,
        borderRadius: 3
      }
    })));
  })))), /*#__PURE__*/React.createElement("div", {
    className: "dash-row",
    style: {
      gridTemplateColumns: '1fr 1fr'
    }
  }, /*#__PURE__*/React.createElement("div", {
    className: "col-card"
  }, /*#__PURE__*/React.createElement("h4", null, "Avance por objetivo estrat\xE9gico"), /*#__PURE__*/React.createElement("div", {
    className: "obj-list"
  }, byObjective.map(o => /*#__PURE__*/React.createElement("div", {
    key: o.id
  }, /*#__PURE__*/React.createElement("div", {
    className: "obj-item"
  }, /*#__PURE__*/React.createElement("div", {
    className: "obj-name"
  }, o.short, /*#__PURE__*/React.createElement("span", {
    className: "subtle",
    style: {
      marginLeft: 6
    }
  }, "\xB7 ", o.count, " iniciativas")), /*#__PURE__*/React.createElement("div", {
    className: "obj-pct"
  }, o.progress.toFixed(0), "%"), /*#__PURE__*/React.createElement("div", {
    className: "obj-row-bar"
  }, /*#__PURE__*/React.createElement("div", {
    style: {
      height: '100%',
      width: `${o.progress}%`,
      background: 'linear-gradient(90deg, var(--green), var(--purple))',
      borderRadius: 3
    }
  }))))))), /*#__PURE__*/React.createElement("div", {
    className: "col-card"
  }, /*#__PURE__*/React.createElement("h4", null, "Iniciativas que requieren atenci\xF3n"), attentionList.length === 0 ? /*#__PURE__*/React.createElement("div", {
    className: "empty"
  }, "Todas las iniciativas avanzan seg\xFAn lo planeado.") : /*#__PURE__*/React.createElement("div", {
    style: {
      display: 'flex',
      flexDirection: 'column',
      gap: 10
    }
  }, attentionList.map(i => {
    const p = window.initiativeProgress(i);
    const s = window.initiativeStatus(i);
    return /*#__PURE__*/React.createElement("div", {
      key: i.id,
      onClick: () => onSelect(i.id),
      style: {
        cursor: 'pointer',
        padding: '10px 12px',
        borderRadius: 8,
        border: '1px solid var(--line)',
        display: 'flex',
        flexDirection: 'column',
        gap: 6
      }
    }, /*#__PURE__*/React.createElement("div", {
      style: {
        display: 'flex',
        alignItems: 'center',
        gap: 8
      }
    }, /*#__PURE__*/React.createElement("div", {
      style: {
        flex: 1,
        fontSize: 12.5,
        fontWeight: 600,
        color: 'var(--ink)'
      }
    }, i.name), /*#__PURE__*/React.createElement(StatusBadge, {
      status: s
    })), /*#__PURE__*/React.createElement("div", {
      style: {
        display: 'flex',
        alignItems: 'center',
        gap: 10
      }
    }, /*#__PURE__*/React.createElement("div", {
      style: {
        flex: 1
      }
    }, /*#__PURE__*/React.createElement(ProgressBar, {
      value: p,
      color: s,
      height: 5
    })), /*#__PURE__*/React.createElement("div", {
      style: {
        fontSize: 11,
        color: 'var(--ink-3)',
        fontWeight: 600,
        fontVariantNumeric: 'tabular-nums'
      }
    }, p.toFixed(0), "%"), /*#__PURE__*/React.createElement(HorizonBadge, {
      horizon: i.horizon
    })));
  })))), /*#__PURE__*/React.createElement("div", {
    className: "col-card",
    style: {
      marginBottom: 20
    }
  }, /*#__PURE__*/React.createElement("h4", null, "Actividades a vigilar esta semana"), upcoming.length === 0 ? /*#__PURE__*/React.createElement("div", {
    className: "empty"
  }, "No hay actividades en alerta o atraso.") : /*#__PURE__*/React.createElement("table", {
    className: "act-table"
  }, /*#__PURE__*/React.createElement("thead", null, /*#__PURE__*/React.createElement("tr", null, /*#__PURE__*/React.createElement("th", {
    style: {
      width: '40%'
    }
  }, "Actividad"), /*#__PURE__*/React.createElement("th", null, "Iniciativa"), /*#__PURE__*/React.createElement("th", {
    style: {
      width: 110
    }
  }, "Fecha plan"), /*#__PURE__*/React.createElement("th", {
    style: {
      width: 140
    }
  }, "Avance"), /*#__PURE__*/React.createElement("th", {
    style: {
      width: 90
    }
  }, "Estado"))), /*#__PURE__*/React.createElement("tbody", null, upcoming.map(({
    ini,
    act,
    status
  }) => /*#__PURE__*/React.createElement("tr", {
    key: ini.id + act.id,
    onClick: () => onSelect(ini.id),
    style: {
      cursor: 'pointer'
    }
  }, /*#__PURE__*/React.createElement("td", {
    className: "act-name"
  }, act.name), /*#__PURE__*/React.createElement("td", {
    style: {
      color: 'var(--ink-3)'
    }
  }, ini.name), /*#__PURE__*/React.createElement("td", {
    style: {
      color: 'var(--ink-3)'
    }
  }, window.fmtDate(act.plannedEnd, {
    short: true
  })), /*#__PURE__*/React.createElement("td", null, /*#__PURE__*/React.createElement("div", {
    className: "act-progress-cell"
  }, /*#__PURE__*/React.createElement(ProgressBar, {
    value: act.progress,
    color: status,
    height: 5
  }), /*#__PURE__*/React.createElement("span", {
    style: {
      fontSize: 11,
      color: 'var(--ink-3)',
      fontVariantNumeric: 'tabular-nums',
      width: 30,
      textAlign: 'right',
      fontWeight: 600
    }
  }, act.progress, "%"))), /*#__PURE__*/React.createElement("td", null, /*#__PURE__*/React.createElement(StatusBadge, {
    status: status
  }))))))));
}

/* === Initiative list (grid of cards) === */
function InitiativeList({
  initiatives,
  onSelect,
  horizonFilter,
  setHorizonFilter,
  objectiveFilter,
  setObjectiveFilter,
  query
}) {
  const filtered = useMemoDash(() => {
    let arr = initiatives;
    if (horizonFilter !== 'all') arr = arr.filter(i => i.horizon === horizonFilter);
    if (objectiveFilter !== 'all') arr = arr.filter(i => i.objective === objectiveFilter);
    if (query) {
      const q = query.toLowerCase();
      arr = arr.filter(i => i.name.toLowerCase().includes(q) || i.leader.toLowerCase().includes(q) || (i.team || []).some(t => t.toLowerCase().includes(q)));
    }
    return arr;
  }, [initiatives, horizonFilter, objectiveFilter, query]);
  return /*#__PURE__*/React.createElement("div", {
    className: "content"
  }, /*#__PURE__*/React.createElement("div", {
    className: "filter-row"
  }, /*#__PURE__*/React.createElement("span", {
    className: "subtle",
    style: {
      marginRight: 6
    }
  }, "Ola:"), /*#__PURE__*/React.createElement("button", {
    className: `pill ${horizonFilter === 'all' ? 'active' : ''}`,
    onClick: () => setHorizonFilter('all')
  }, "Todas"), /*#__PURE__*/React.createElement("button", {
    className: `pill julio ${horizonFilter === 'julio' ? 'green active' : ''}`,
    onClick: () => setHorizonFilter('julio')
  }, /*#__PURE__*/React.createElement("span", {
    className: "dot"
  }), "Julio"), /*#__PURE__*/React.createElement("button", {
    className: `pill octubre ${horizonFilter === 'octubre' ? 'purple active' : ''}`,
    onClick: () => setHorizonFilter('octubre')
  }, /*#__PURE__*/React.createElement("span", {
    className: "dot"
  }), "Octubre"), /*#__PURE__*/React.createElement("button", {
    className: `pill diciembre ${horizonFilter === 'diciembre' ? 'active' : ''}`,
    onClick: () => setHorizonFilter('diciembre')
  }, /*#__PURE__*/React.createElement("span", {
    className: "dot"
  }), "Diciembre"), /*#__PURE__*/React.createElement("span", {
    style: {
      width: 18
    }
  }), /*#__PURE__*/React.createElement("span", {
    className: "subtle",
    style: {
      marginRight: 6
    }
  }, "Objetivo:"), /*#__PURE__*/React.createElement("select", {
    value: objectiveFilter,
    onChange: e => setObjectiveFilter(e.target.value),
    style: {
      background: 'white',
      border: '1px solid var(--line)',
      borderRadius: 999,
      padding: '5px 28px 5px 12px',
      fontSize: 12,
      color: 'var(--ink-2)',
      fontFamily: 'inherit',
      fontWeight: 500,
      outline: 'none',
      cursor: 'pointer',
      appearance: 'none',
      backgroundImage: 'url("data:image/svg+xml;charset=utf-8,%3Csvg xmlns=\'http://www.w3.org/2000/svg\' width=\'10\' height=\'10\' viewBox=\'0 0 24 24\' fill=\'none\' stroke=\'%235B5F6A\' stroke-width=\'2\'%3E%3Cpolyline points=\'6 9 12 15 18 9\'/%3E%3C/svg%3E")',
      backgroundRepeat: 'no-repeat',
      backgroundPosition: 'right 10px center'
    }
  }, /*#__PURE__*/React.createElement("option", {
    value: "all"
  }, "Todos los objetivos"), window.STRATEGIC_OBJECTIVES.map(o => /*#__PURE__*/React.createElement("option", {
    key: o.id,
    value: o.id
  }, o.short))), /*#__PURE__*/React.createElement("div", {
    className: "spacer"
  }), /*#__PURE__*/React.createElement("span", {
    className: "subtle"
  }, filtered.length, " iniciativa", filtered.length !== 1 ? 's' : '')), /*#__PURE__*/React.createElement("div", {
    className: "grid-initiatives"
  }, filtered.map(i => {
    const p = window.initiativeProgress(i);
    const status = window.initiativeStatus(i);
    const obj = window.objectiveById(i.objective);
    return /*#__PURE__*/React.createElement("div", {
      key: i.id,
      className: "ini-card",
      onClick: () => onSelect(i.id)
    }, /*#__PURE__*/React.createElement("div", {
      className: "ini-card-head"
    }, /*#__PURE__*/React.createElement("div", {
      style: {
        flex: 1
      }
    }, /*#__PURE__*/React.createElement("div", {
      style: {
        display: 'flex',
        gap: 6,
        marginBottom: 6,
        flexWrap: 'wrap'
      }
    }, /*#__PURE__*/React.createElement("span", {
      className: "weight-pill"
    }, i.code), /*#__PURE__*/React.createElement(HorizonBadge, {
      horizon: i.horizon
    })), /*#__PURE__*/React.createElement("div", {
      className: "ini-card-name"
    }, i.name))), /*#__PURE__*/React.createElement("div", {
      className: "progress-wrap"
    }, /*#__PURE__*/React.createElement(ProgressBar, {
      value: p,
      color: status,
      height: 6
    }), /*#__PURE__*/React.createElement("div", {
      className: "progress-meta"
    }, /*#__PURE__*/React.createElement("span", null, /*#__PURE__*/React.createElement(StatusBadge, {
      status: status
    })), /*#__PURE__*/React.createElement("span", {
      className: "pct"
    }, p.toFixed(0), "%"))), /*#__PURE__*/React.createElement("div", {
      className: "ini-meta"
    }, /*#__PURE__*/React.createElement("div", {
      className: "ini-meta-row"
    }, /*#__PURE__*/React.createElement("span", {
      className: "ini-meta-label"
    }, "Objetivo"), /*#__PURE__*/React.createElement("span", {
      style: {
        fontSize: 11.5,
        color: 'var(--ink-2)'
      }
    }, obj?.short)), /*#__PURE__*/React.createElement("div", {
      className: "ini-meta-row"
    }, /*#__PURE__*/React.createElement("span", {
      className: "ini-meta-label"
    }, "L\xEDder"), /*#__PURE__*/React.createElement("span", {
      style: {
        fontSize: 12
      }
    }, i.leader)), /*#__PURE__*/React.createElement("div", {
      className: "ini-meta-row"
    }, /*#__PURE__*/React.createElement("span", {
      className: "ini-meta-label"
    }, "Equipo"), /*#__PURE__*/React.createElement(TeamStack, {
      leader: i.leader,
      team: i.team,
      max: 5
    })), /*#__PURE__*/React.createElement("div", {
      className: "ini-meta-row"
    }, /*#__PURE__*/React.createElement("span", {
      className: "ini-meta-label"
    }, "Actividades"), /*#__PURE__*/React.createElement("span", {
      style: {
        fontSize: 12,
        color: 'var(--ink-2)'
      }
    }, i.activities.filter(a => a.progress >= 100).length, " / ", i.activities.length, " completadas"))));
  })), filtered.length === 0 && /*#__PURE__*/React.createElement("div", {
    className: "empty"
  }, "No hay iniciativas que coincidan con los filtros."));
}
Object.assign(window, {
  Dashboard,
  InitiativeList
});