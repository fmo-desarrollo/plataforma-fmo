/* Home — consolidated dashboard cruzando Iniciativas + Modelo Operativo */

const {
  useMemo: useMemoHome
} = React;
function normName(s) {
  return (s || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().trim();
}
function nameKey(s) {
  const t = normName(s).split(/\s+/).filter(Boolean);
  return t.slice(0, 2).join(' ');
}
function Home({
  initiatives,
  opData,
  role,
  onGo,
  aliadosData
}) {
  const RM = window.recursosMovilizadosDetalle ? window.recursosMovilizadosDetalle(aliadosData) : null;
  // Solo los perfiles que ven el módulo Ingresos ven la cifra en Inicio.
  const ING = window.INGRESOS_2026 && window.canAccess(role, 'ini', 'ingresos') ? window.INGRESOS_2026 : null;
  // ---- Strategic metrics ----
  const ini = useMemoHome(() => {
    const total = initiatives.length || 1;
    let prog = 0,
      completed = 0,
      risk = 0,
      warn = 0,
      acts = 0;
    initiatives.forEach(i => {
      prog += window.initiativeProgress(i);
      const s = window.initiativeStatus(i);
      if (s === 'completed') completed++;
      if (s === 'risk') risk++;
      if (s === 'warn') warn++;
      acts += i.activities.length;
    });
    const byH = {
      julio: [],
      octubre: [],
      diciembre: []
    };
    initiatives.forEach(i => byH[i.horizon] && byH[i.horizon].push(i));
    const hStat = h => {
      const a = byH[h];
      if (!a.length) return {
        n: 0,
        p: 0
      };
      return {
        n: a.length,
        p: a.reduce((s, i) => s + window.initiativeProgress(i), 0) / a.length
      };
    };
    return {
      progress: prog / total,
      completed,
      risk,
      warn,
      acts,
      horizons: {
        julio: hStat('julio'),
        octubre: hStat('octubre'),
        diciembre: hStat('diciembre')
      }
    };
  }, [initiatives]);

  // ---- Operativo metrics ----
  const op = opData.stats;

  // ---- Combined person load ----
  const people = useMemoHome(() => {
    const map = new Map(); // key -> {name, ini, op, munis}
    initiatives.forEach(i => {
      [i.leader, ...i.team].forEach((p, idx) => {
        const k = nameKey(p);
        if (!k) return;
        if (!map.has(k)) map.set(k, {
          name: p,
          ini: 0,
          lead: 0,
          op: 0,
          munis: new Set()
        });
        const e = map.get(k);
        e.ini++;
        if (idx === 0) e.lead++;
      });
    });
    // match operativo profesionales
    opData.profesionales.forEach(pr => {
      const k = nameKey(pr.nombre);
      if (!map.has(k)) map.set(k, {
        name: pr.nombre,
        ini: 0,
        lead: 0,
        op: 0,
        munis: new Set()
      });
      const e = map.get(k);
      // Asignaciones vigentes (regla única), no la lista guardada en la ficha.
      const ops = opData.projects || [];
      e.op = window.asignacionesDeProfesional ? window.asignacionesDeProfesional(pr, ops).length : (pr.proyectos || []).length;
      (window.municipiosDeProfesional ? window.municipiosDeProfesional(pr, ops) : pr.municipios || []).forEach(m => e.munis.add(m));
      if (e.name.length < pr.nombre.length) e.name = pr.nombre;
    });
    return [...map.values()].map(e => ({
      ...e,
      munis: [...e.munis],
      total: e.ini + e.op
    })).filter(e => e.ini > 0 || e.op > 0).sort((a, b) => b.total - a.total).slice(0, 8);
  }, [initiatives, opData]);

  // ---- Combined alerts ----
  const alerts = useMemoHome(() => {
    const out = [];
    initiatives.forEach(i => {
      const s = window.initiativeStatus(i);
      if (s === 'risk' || s === 'warn') {
        out.push({
          kind: 'Iniciativa',
          label: i.name,
          sub: window.STATUS_LABEL[s],
          color: s === 'risk' ? 'var(--risk)' : 'var(--warn)',
          go: () => onGo('ini', 'list')
        });
      }
    });
    out.sort((a, b) => a.color === 'var(--risk)' ? -1 : 1);
    const pend = opData.projects.filter(p => !p.estado || p.estado === 'En negociación de fechas');
    pend.slice(0, 4).forEach(p => {
      out.push({
        kind: 'Operación',
        label: `${p.institucion} · ${p.programa}`,
        sub: p.estado || 'En negociación de fechas',
        color: 'var(--warn)',
        go: () => onGo('mo', 'proyectos')
      });
    });
    return {
      list: out.slice(0, 8),
      pendCount: pend.length
    };
  }, [initiatives, opData]);
  const fmtN = n => n.toLocaleString('es-CO');
  /* Fuente efectiva de asistencia (archivo + ediciones del editor de
     parrilla), no las constantes horneadas. */
  const asisH = window.asisTotales ? window.asisTotales() : window.ASISTENCIA_TOTALS || {
    directos: 0,
    indirectos: 0,
    docentes: 0,
    impactados: 0
  };
  return /*#__PURE__*/React.createElement("div", {
    className: "pf-content"
  }, /*#__PURE__*/React.createElement("div", {
    className: "pf-hero pf-hero-v2"
  }, /*#__PURE__*/React.createElement("div", {
    className: "pf-hero-top"
  }, /*#__PURE__*/React.createElement("div", null, /*#__PURE__*/React.createElement("div", {
    className: "pf-hero-kicker"
  }, "Panorama general \xB7 2026"), /*#__PURE__*/React.createElement("h1", null, "Fundaci\xF3n Marina Orth"), /*#__PURE__*/React.createElement("p", null, "Estrategia y operaci\xF3n misional en una sola vista")), ING && /*#__PURE__*/React.createElement("button", {
    className: "pf-hero-feat",
    onClick: () => onGo('ini', 'ingresos'),
    title: "Ingresos operacionales de Colombia (proyectos) estimados al cierre 2026: ejecutado + por recibir"
  }, /*#__PURE__*/React.createElement("span", {
    className: "l"
  }, "Ingresos operacionales 2026"), /*#__PURE__*/React.createElement("span", {
    className: "v"
  }, window.fmtMillones(ING.comp.oper.estimado)), /*#__PURE__*/React.createElement("span", {
    className: "s"
  }, ING.comp.oper.estimado >= ING.comp.oper.real2025 ? '+' : '', (Math.round((ING.comp.oper.estimado / ING.comp.oper.real2025 - 1) * 1000) / 10).toLocaleString('es-CO'), " % vs. 2025 \xB7 ", (Math.round(ING.comp.oper.estimado / ING.comp.oper.junta * 1000) / 10).toLocaleString('es-CO'), " % del presupuesto de Junta"), /*#__PURE__*/React.createElement("span", {
    className: "bar"
  }, /*#__PURE__*/React.createElement("i", {
    style: {
      width: Math.min(100, ING.comp.oper.estimado / ING.comp.oper.junta * 100) + '%'
    }
  })))), /*#__PURE__*/React.createElement("div", {
    className: "pf-hero-grid"
  }, /*#__PURE__*/React.createElement("div", {
    className: "pf-hero-metric pur"
  }, /*#__PURE__*/React.createElement("div", {
    className: "v"
  }, ini.progress.toFixed(0), "%"), /*#__PURE__*/React.createElement("div", {
    className: "l"
  }, "Avance estrat\xE9gico"), /*#__PURE__*/React.createElement("div", {
    className: "pf-hero-prog"
  }, /*#__PURE__*/React.createElement("i", {
    style: {
      width: Math.min(100, ini.progress) + '%'
    }
  }))), /*#__PURE__*/React.createElement("div", {
    className: "pf-hero-metric pur"
  }, /*#__PURE__*/React.createElement("div", {
    className: "v"
  }, initiatives.length), /*#__PURE__*/React.createElement("div", {
    className: "l"
  }, "Iniciativas activas")), /*#__PURE__*/React.createElement("div", {
    className: "pf-hero-metric grn"
  }, /*#__PURE__*/React.createElement("div", {
    className: "v"
  }, fmtN(asisH.directos)), /*#__PURE__*/React.createElement("div", {
    className: "l"
  }, "Cobertura directa")), /*#__PURE__*/React.createElement("div", {
    className: "pf-hero-metric grn"
  }, /*#__PURE__*/React.createElement("div", {
    className: "v"
  }, fmtN(asisH.impactados)), /*#__PURE__*/React.createElement("div", {
    className: "l"
  }, "Estudiantes impactados")), /*#__PURE__*/React.createElement("div", {
    className: "pf-hero-metric grn"
  }, /*#__PURE__*/React.createElement("div", {
    className: "v"
  }, fmtN(asisH.docentes)), /*#__PURE__*/React.createElement("div", {
    className: "l"
  }, "Docentes impactados")), /*#__PURE__*/React.createElement("div", {
    className: "pf-hero-metric"
  }, /*#__PURE__*/React.createElement("div", {
    className: "v"
  }, (opData && opData.formalProjects || window.PROYECTOS_2026 || []).length), /*#__PURE__*/React.createElement("div", {
    className: "l"
  }, "Proyectos formalizados")), /*#__PURE__*/React.createElement("div", {
    className: "pf-hero-metric"
  }, /*#__PURE__*/React.createElement("div", {
    className: "v"
  }, op.totalMunicipios), /*#__PURE__*/React.createElement("div", {
    className: "l"
  }, "Municipios")))), /*#__PURE__*/React.createElement("div", {
    className: "pf-module-cards"
  }, /*#__PURE__*/React.createElement("div", {
    className: "pf-mod-card",
    onClick: () => onGo('ini', 'dashboard')
  }, /*#__PURE__*/React.createElement("div", {
    className: "pf-mod-head"
  }, /*#__PURE__*/React.createElement("div", {
    className: "pf-mod-ic",
    style: {
      background: 'var(--purple)'
    }
  }, /*#__PURE__*/React.createElement(Icon, {
    name: "target",
    size: 21
  })), /*#__PURE__*/React.createElement("div", {
    className: "pf-mod-title"
  }, "Monitoreo de la Estrategia", /*#__PURE__*/React.createElement("span", {
    className: "s"
  }, "Seguimiento de la estrategia 2026"))), /*#__PURE__*/React.createElement("div", {
    className: "pf-mod-stats"
  }, /*#__PURE__*/React.createElement("div", {
    className: "pf-mod-stat"
  }, /*#__PURE__*/React.createElement("div", {
    className: "v"
  }, ini.progress.toFixed(0), "%"), /*#__PURE__*/React.createElement("div", {
    className: "l"
  }, "Avance")), /*#__PURE__*/React.createElement("div", {
    className: "pf-mod-stat"
  }, /*#__PURE__*/React.createElement("div", {
    className: "v"
  }, ini.completed), /*#__PURE__*/React.createElement("div", {
    className: "l"
  }, "Completadas")), /*#__PURE__*/React.createElement("div", {
    className: "pf-mod-stat"
  }, /*#__PURE__*/React.createElement("div", {
    className: "v",
    style: {
      color: 'var(--risk)'
    }
  }, ini.risk + ini.warn), /*#__PURE__*/React.createElement("div", {
    className: "l"
  }, "En alerta")), /*#__PURE__*/React.createElement("div", {
    className: "pf-mod-stat"
  }, /*#__PURE__*/React.createElement("div", {
    className: "v"
  }, ini.acts), /*#__PURE__*/React.createElement("div", {
    className: "l"
  }, "Actividades"))), /*#__PURE__*/React.createElement("div", {
    className: "pf-mod-foot"
  }, /*#__PURE__*/React.createElement(ProgressBar, {
    value: ini.progress,
    color: "purple",
    height: 6
  }))), /*#__PURE__*/React.createElement("div", {
    className: "pf-mod-card",
    onClick: () => onGo('mo', 'dashboard')
  }, /*#__PURE__*/React.createElement("div", {
    className: "pf-mod-head"
  }, /*#__PURE__*/React.createElement("div", {
    className: "pf-mod-ic",
    style: {
      background: 'var(--green-deep)'
    }
  }, /*#__PURE__*/React.createElement(Icon, {
    name: "layers",
    size: 21
  })), /*#__PURE__*/React.createElement("div", {
    className: "pf-mod-title"
  }, "Modelo Operativo", /*#__PURE__*/React.createElement("span", {
    className: "s"
  }, "Programas, proyectos y equipo en territorio"))), /*#__PURE__*/React.createElement("div", {
    className: "pf-mod-stats"
  }, /*#__PURE__*/React.createElement("div", {
    className: "pf-mod-stat"
  }, /*#__PURE__*/React.createElement("div", {
    className: "v"
  }, op.totalProgramas), /*#__PURE__*/React.createElement("div", {
    className: "l"
  }, "Programas")), /*#__PURE__*/React.createElement("div", {
    className: "pf-mod-stat"
  }, /*#__PURE__*/React.createElement("div", {
    className: "v"
  }, (window.PROYECTOS_2026 || []).length), /*#__PURE__*/React.createElement("div", {
    className: "l"
  }, "Proyectos")), /*#__PURE__*/React.createElement("div", {
    className: "pf-mod-stat"
  }, /*#__PURE__*/React.createElement("div", {
    className: "v"
  }, window.totalEspaciosFormacion(opData.formalProjects)), /*#__PURE__*/React.createElement("div", {
    className: "l"
  }, "Instituciones")), /*#__PURE__*/React.createElement("div", {
    className: "pf-mod-stat"
  }, /*#__PURE__*/React.createElement("div", {
    className: "v"
  }, op.totalProfesionales), /*#__PURE__*/React.createElement("div", {
    className: "l"
  }, "Profesionales"))), /*#__PURE__*/React.createElement("div", {
    className: "pf-mod-foot"
  }, /*#__PURE__*/React.createElement("span", {
    className: "pf-muted"
  }, op.totalMunicipios, " municipios \xB7 Antioquia + Choc\xF3")))), /*#__PURE__*/React.createElement("div", {
    className: "pf-grid-side"
  }, /*#__PURE__*/React.createElement("div", {
    className: "col-card"
  }, /*#__PURE__*/React.createElement("h4", null, "Cobertura territorial"), /*#__PURE__*/React.createElement("div", {
    className: "mo-scope"
  }, /*#__PURE__*/React.createElement(ColombiaMap, {
    munis: op.munis,
    height: 360
  }))), /*#__PURE__*/React.createElement("div", {
    className: "col-card"
  }, /*#__PURE__*/React.createElement("h4", null, "Alertas \xB7 estrategia + operaci\xF3n"), alerts.list.length === 0 ? /*#__PURE__*/React.createElement("div", {
    className: "empty"
  }, "Sin alertas activas.") : /*#__PURE__*/React.createElement("div", null, alerts.list.map((a, idx) => /*#__PURE__*/React.createElement("div", {
    key: idx,
    className: "pf-alert-row",
    onClick: a.go
  }, /*#__PURE__*/React.createElement("span", {
    className: "pf-alert-dot",
    style: {
      background: a.color
    }
  }), /*#__PURE__*/React.createElement("div", {
    style: {
      flex: 1,
      minWidth: 0
    }
  }, /*#__PURE__*/React.createElement("div", {
    style: {
      fontWeight: 500,
      whiteSpace: 'nowrap',
      overflow: 'hidden',
      textOverflow: 'ellipsis'
    }
  }, a.label), /*#__PURE__*/React.createElement("div", {
    className: "pf-muted"
  }, a.kind, " \xB7 ", a.sub))))), alerts.pendCount > 4 && /*#__PURE__*/React.createElement("div", {
    className: "pf-muted",
    style: {
      marginTop: 10
    }
  }, "+ ", alerts.pendCount - 4, " proyectos m\xE1s sin horario / por definir"))), window.ASISTENCIA_DATA && (() => {
    const D = window.asistenciaEfectiva ? window.asistenciaEfectiva() : window.ASISTENCIA_DATA; // con las ediciones de la app
    const PM = window.PROGRAM_META || {};
    const groups = {};
    D.records.forEach(r => {
      if (!groups[r.programa]) groups[r.programa] = D.weekLabels.map(() => 0);
      r.series.forEach((v, i) => groups[r.programa][i] += v || 0);
    });
    const series = Object.entries(groups).map(([name, values]) => ({
      name,
      values,
      total: values.reduce((a, b) => a + b, 0),
      color: PM[name] && PM[name].color || '#7b2cbf'
    })).sort((a, b) => b.total - a.total);
    const total = D.weekLabels.map((_, i) => D.records.reduce((s, r) => s + (r.series[i] || 0), 0));
    const cobertura = window.coberturaDirecta ? window.coberturaDirecta().total : 0;
    return /*#__PURE__*/React.createElement("div", {
      className: "col-card",
      style: {
        marginBottom: 16,
        cursor: 'pointer'
      },
      onClick: () => onGo('mo', 'asistencia')
    }, /*#__PURE__*/React.createElement("h4", null, "Asistencia semanal por programa ", /*#__PURE__*/React.createElement("span", {
      className: "pf-muted",
      style: {
        fontWeight: 400,
        textTransform: 'none',
        letterSpacing: 0
      }
    }, "\xB7 cobertura directa ", cobertura.toLocaleString('es-CO'))), /*#__PURE__*/React.createElement("div", {
      className: "mo-scope"
    }, /*#__PURE__*/React.createElement(LineChart, {
      labels: D.weekLabels,
      series: series,
      height: 280,
      showLegend: true
    })));
  })(), /*#__PURE__*/React.createElement("div", {
    className: "pf-grid-2"
  }, /*#__PURE__*/React.createElement("div", {
    className: "col-card"
  }, /*#__PURE__*/React.createElement("h4", null, "Carga combinada por persona"), /*#__PURE__*/React.createElement("div", {
    className: "pf-muted",
    style: {
      marginBottom: 10,
      marginTop: -4
    }
  }, "Iniciativas estrat\xE9gicas + asignaciones operativas vigentes"), people.map((p, idx) => /*#__PURE__*/React.createElement("div", {
    key: idx,
    className: "pf-person-row"
  }, /*#__PURE__*/React.createElement("div", {
    style: {
      display: 'flex',
      alignItems: 'center',
      gap: 8,
      minWidth: 0
    }
  }, /*#__PURE__*/React.createElement(Avatar, {
    name: p.name,
    size: 26
  }), /*#__PURE__*/React.createElement("div", {
    style: {
      minWidth: 0
    }
  }, /*#__PURE__*/React.createElement("div", {
    style: {
      fontWeight: 500,
      whiteSpace: 'nowrap',
      overflow: 'hidden',
      textOverflow: 'ellipsis'
    }
  }, p.name), p.munis.length > 0 && /*#__PURE__*/React.createElement("div", {
    className: "pf-muted"
  }, p.munis.slice(0, 3).join(', '), p.munis.length > 3 ? '…' : ''))), /*#__PURE__*/React.createElement("div", {
    className: "pf-load-pills"
  }, p.ini > 0 && /*#__PURE__*/React.createElement("span", {
    className: "pf-load-pill ini",
    title: "Iniciativas (l\xEDder/apoyo)"
  }, p.lead > 0 ? `${p.lead}★ ` : '', p.ini, " estr."), p.op > 0 && /*#__PURE__*/React.createElement("span", {
    className: "pf-load-pill op",
    title: "Asignaciones operativas vigentes"
  }, p.op, " oper.")), /*#__PURE__*/React.createElement("div", {
    style: {
      fontWeight: 600,
      fontVariantNumeric: 'tabular-nums',
      color: 'var(--ink-3)'
    }
  }, p.total)))), /*#__PURE__*/React.createElement("div", {
    className: "col-card"
  }, /*#__PURE__*/React.createElement("h4", null, "Avance por ola de implementaci\xF3n"), /*#__PURE__*/React.createElement("div", {
    style: {
      display: 'flex',
      flexDirection: 'column',
      gap: 14,
      marginTop: 4
    }
  }, [{
    k: 'julio',
    label: 'Ola 1 · Julio',
    color: 'var(--green-deep)'
  }, {
    k: 'octubre',
    label: 'Ola 2 · Octubre',
    color: 'var(--purple)'
  }, {
    k: 'diciembre',
    label: 'Ola 3 · Diciembre',
    color: 'var(--ink-3)'
  }].map(h => {
    const s = ini.horizons[h.k];
    return /*#__PURE__*/React.createElement("div", {
      key: h.k,
      onClick: () => onGo('ini', 'list'),
      style: {
        cursor: 'pointer'
      }
    }, /*#__PURE__*/React.createElement("div", {
      style: {
        display: 'flex',
        justifyContent: 'space-between',
        fontSize: 12,
        marginBottom: 5
      }
    }, /*#__PURE__*/React.createElement("span", {
      style: {
        fontWeight: 500
      }
    }, h.label), /*#__PURE__*/React.createElement("span", {
      className: "pf-muted"
    }, s.n, " iniciativas \xB7 ", s.p.toFixed(0), "%")), /*#__PURE__*/React.createElement("div", {
      className: "progress-bar",
      style: {
        height: 7
      }
    }, /*#__PURE__*/React.createElement("div", {
      style: {
        height: '100%',
        width: `${s.p}%`,
        background: h.color,
        borderRadius: 4
      }
    })));
  })), /*#__PURE__*/React.createElement("div", {
    style: {
      height: 1,
      background: 'var(--line)',
      margin: '18px 0'
    }
  }), /*#__PURE__*/React.createElement("h4", null, "Estado de la operaci\xF3n"), /*#__PURE__*/React.createElement("div", {
    className: "mo-scope",
    style: {
      marginTop: 4
    }
  }, /*#__PURE__*/React.createElement("div", {
    className: "hbar"
  }, opData.estadoData.map((e, idx) => /*#__PURE__*/React.createElement("div", {
    key: idx,
    className: "hbar-row",
    style: {
      gridTemplateColumns: '120px 1fr 34px'
    }
  }, /*#__PURE__*/React.createElement("div", {
    className: "hbar-label",
    style: {
      fontSize: 11.5
    }
  }, e.label), /*#__PURE__*/React.createElement("div", {
    className: "hbar-track"
  }, /*#__PURE__*/React.createElement("div", {
    className: "hbar-fill",
    style: {
      width: `${e.value / opData.projects.length * 100}%`,
      background: e.color
    }
  })), /*#__PURE__*/React.createElement("div", {
    className: "hbar-val"
  }, e.value))))))));
}
window.Home = Home;