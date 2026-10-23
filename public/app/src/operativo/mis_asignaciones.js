/* Mis asignaciones (perfil Profesional): su horario, sus asignaciones y el
   comportamiento de la asistencia de sus grupos. El horario se consulta y se
   le pueden AGREGAR actividades (WeeklySchedule soloAgregar); lo asignado lo
   programan Administración y Coordinación. */
function MisAsignaciones({
  data,
  setData,
  identity
}) {
  const nk = s => String(s || '').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').trim();
  const esMia = a => a.persona && String(a.persona).split(/\s+y\s+|\s+-\s+|,|\//i).some(x => nk(x) === nk(identity));
  const prof = (data.profesionales || []).find(p => nk(p.nombre) === nk(identity)) || {
    nombre: identity,
    programas: [],
    municipios: []
  };
  const usuario = (window.FMO_USUARIOS || []).find(u => nk(u.nombre) === nk(identity)) || {};
  const hoy = new Date();
  const mias = (data.projects || []).filter(esMia);
  const vigentes = mias.filter(a => !window.asignacionVigente || window.asignacionVigente(a, hoy, data.formalProjects));
  const [verTodas, setVerTodas] = React.useState(false);
  const lista = (verTodas ? mias : vigentes).slice().sort((a, b) => String(a.programa).localeCompare(String(b.programa)) || String(a.institucion).localeCompare(String(b.institucion)));

  // Horario: misma forma de guardar que Profesionales.
  const horarios = data.horarios || {};
  function setHorario(profName, wk, slots) {
    setData(d => {
      const h = {
        ...(d.horarios || {})
      };
      h[profName] = {
        ...(h[profName] || {}),
        [wk]: slots
      };
      return {
        ...d,
        horarios: h
      };
    });
  }
  function addRecurringSlots(profName, instances) {
    setData(d => {
      const h = {
        ...(d.horarios || {})
      };
      const profH = {
        ...(h[profName] || {})
      };
      instances.forEach(({
        wk,
        slot
      }) => {
        profH[wk] = [...(profH[wk] || []).filter(s => s.id !== slot.id), slot];
      });
      h[profName] = profH;
      return {
        ...d,
        horarios: h
      };
    });
  }
  // Horas de esta semana: horario guardado o, si no hay, el que se arma desde las asignaciones.
  const wkHoy = window.weekKey ? window.weekKey(window.mondayOf(hoy)) : null;
  const slotsSemana = horarios[prof.nombre] && horarios[prof.nombre][wkHoy] || (window.buildWeekSchedule ? window.buildWeekSchedule(prof, data.projects || []).flatMap(d => d.slots) : []);
  const horasSemana = slotsSemana.reduce((s, x) => s + Math.max(0, (x.end || 0) - (x.start || 0)), 0);

  // Asistencia de sus grupos: renglones de la parrilla vinculados a sus asignaciones.
  const D = React.useMemo(() => window.asistenciaEfectiva ? window.asistenciaEfectiva() : window.ASISTENCIA_DATA || {
    weekLabels: [],
    records: []
  }, []);
  const labels = D.weekLabels || [];
  const iCerr = D.semanaCerrada != null ? Math.min(D.semanaCerrada, labels.length - 1) : labels.length - 1;
  const MAP = window.PARRILLA_TO_FORMAL || {};
  const formalDe = r => window.asisFormalDeRegistro ? window.asisFormalDeRegistro(r) : r.proyectoFormal !== undefined ? r.proyectoFormal : MAP[r.proyecto] !== undefined ? MAP[r.proyecto] : r.proyecto;
  const grupos = React.useMemo(() => (D.records || []).map((r, idx) => ({
    r,
    idx
  })).filter(({
    r,
    idx
  }) => (window.asisProfesionalesDe ? window.asisProfesionalesDe(r, idx) : []).some(n => nk(n) === nk(identity))).map(({
    r
  }) => {
    const serie = labels.map((_, i) => (r.series || [])[i] || 0);
    return {
      r,
      serie,
      ultima: serie[iCerr] || 0,
      nivel: window.asisNivelRenglon ? window.asisNivelRenglon(r, iCerr, formalDe(r)) : null
    };
  }).sort((a, b) => b.ultima - a.ultima), [D, identity, data.projects]);
  const desde = Math.max(0, iCerr - 11); // últimas 12 semanas cerradas
  const totalSerie = labels.map((_, i) => grupos.reduce((s, g) => s + g.serie[i], 0));
  const progColor = p => ((window.PROGRAM_META || {})[p] || {}).color || '#7b2cbf';
  const porPrograma = {};
  grupos.forEach(g => {
    const p = g.r.programa || 'Otro';
    porPrograma[p] = porPrograma[p] || labels.map(() => 0);
    g.serie.forEach((v, i) => porPrograma[p][i] += v);
  });
  const series = Object.entries(porPrograma).map(([name, values]) => ({
    name,
    values: values.slice(desde, iCerr + 1),
    color: progColor(name)
  }));
  const fmtH = h => String(Math.round(h * 10) / 10).replace('.', ',');
  return /*#__PURE__*/React.createElement(React.Fragment, null, /*#__PURE__*/React.createElement("div", {
    className: "page-header"
  }, /*#__PURE__*/React.createElement("div", null, /*#__PURE__*/React.createElement("h1", {
    className: "page-title"
  }, "Mis asignaciones"), /*#__PURE__*/React.createElement("p", {
    className: "page-subtitle"
  }, identity, usuario.cargo ? ' · ' + usuario.cargo : ''))), /*#__PURE__*/React.createElement("div", {
    className: "mis-kpis"
  }, /*#__PURE__*/React.createElement("div", {
    className: "card stat"
  }, /*#__PURE__*/React.createElement("div", {
    className: "stat-label"
  }, "Asignaciones vigentes"), /*#__PURE__*/React.createElement("div", {
    className: "stat-value"
  }, vigentes.length), /*#__PURE__*/React.createElement("div", {
    className: "stat-sub"
  }, mias.length - vigentes.length > 0 ? mias.length - vigentes.length + ' cerradas o fuera de fecha' : 'todas activas')), /*#__PURE__*/React.createElement("div", {
    className: "card stat"
  }, /*#__PURE__*/React.createElement("div", {
    className: "stat-label"
  }, "Instituciones"), /*#__PURE__*/React.createElement("div", {
    className: "stat-value"
  }, new Set(vigentes.map(a => a.institucion)).size), /*#__PURE__*/React.createElement("div", {
    className: "stat-sub"
  }, [...new Set(vigentes.map(a => a.programa))].join(' · ') || '—')), /*#__PURE__*/React.createElement("div", {
    className: "card stat"
  }, /*#__PURE__*/React.createElement("div", {
    className: "stat-label"
  }, "Municipios"), /*#__PURE__*/React.createElement("div", {
    className: "stat-value"
  }, new Set(vigentes.map(a => a.municipio).filter(Boolean)).size), /*#__PURE__*/React.createElement("div", {
    className: "stat-sub"
  }, [...new Set(vigentes.map(a => a.municipio).filter(Boolean))].slice(0, 3).join(' · ') || '—')), /*#__PURE__*/React.createElement("div", {
    className: "card stat"
  }, /*#__PURE__*/React.createElement("div", {
    className: "stat-label"
  }, "Horas esta semana"), /*#__PURE__*/React.createElement("div", {
    className: "stat-value"
  }, fmtH(horasSemana), " h"), /*#__PURE__*/React.createElement("div", {
    className: "stat-sub"
  }, "seg\xFAn tu horario"))), /*#__PURE__*/React.createElement("div", {
    className: "card mis-bloque"
  }, /*#__PURE__*/React.createElement("div", {
    className: "card-title"
  }, "Mi horario"), /*#__PURE__*/React.createElement(WeeklySchedule, {
    prof: prof,
    projects: data.projects || [],
    horarios: horarios,
    onChange: setHorario,
    onAddRecurring: addRecurringSlots,
    onAssign: null,
    soloAgregar: true
  })), /*#__PURE__*/React.createElement("div", {
    className: "card mis-bloque",
    style: {
      padding: 0,
      overflowX: 'auto'
    }
  }, /*#__PURE__*/React.createElement("div", {
    className: "mis-bloque-h"
  }, /*#__PURE__*/React.createElement("div", {
    className: "card-title",
    style: {
      margin: 0
    }
  }, "Mis proyectos y asignaciones"), mias.length !== vigentes.length && /*#__PURE__*/React.createElement("button", {
    className: "btn sm ghost",
    onClick: () => setVerTodas(v => !v)
  }, verTodas ? 'Ver solo vigentes' : 'Ver también cerradas (' + (mias.length - vigentes.length) + ')')), /*#__PURE__*/React.createElement("table", {
    className: "table"
  }, /*#__PURE__*/React.createElement("thead", null, /*#__PURE__*/React.createElement("tr", null, /*#__PURE__*/React.createElement("th", null, "Programa"), /*#__PURE__*/React.createElement("th", null, "Instituci\xF3n"), /*#__PURE__*/React.createElement("th", null, "Proyecto"), /*#__PURE__*/React.createElement("th", null, "Formato \xB7 modalidad"), /*#__PURE__*/React.createElement("th", null, "Horario"), /*#__PURE__*/React.createElement("th", null, "Estado"))), /*#__PURE__*/React.createElement("tbody", null, lista.map(a => /*#__PURE__*/React.createElement("tr", {
    key: a.id
  }, /*#__PURE__*/React.createElement("td", null, /*#__PURE__*/React.createElement(ProgramDot, {
    programa: a.programa,
    size: 8
  }), " ", a.programa), /*#__PURE__*/React.createElement("td", {
    className: "name"
  }, a.institucion, a.municipio && /*#__PURE__*/React.createElement("div", {
    className: "att-sub"
  }, a.municipio)), /*#__PURE__*/React.createElement("td", {
    className: "small muted"
  }, window.asisFormalDeAsignacion ? window.asisFormalDeAsignacion(a) : a.proyecto), /*#__PURE__*/React.createElement("td", {
    className: "small"
  }, [a.formato, a.modalidad].filter(Boolean).join(' · ') || '—'), /*#__PURE__*/React.createElement("td", {
    className: "small"
  }, a.horario || /*#__PURE__*/React.createElement("span", {
    className: "subtle"
  }, "por definir")), /*#__PURE__*/React.createElement("td", null, /*#__PURE__*/React.createElement(EstadoAsignacion, {
    estado: a.estado
  })))), !lista.length && /*#__PURE__*/React.createElement("tr", null, /*#__PURE__*/React.createElement("td", {
    colSpan: 6,
    className: "small muted",
    style: {
      padding: 18,
      textAlign: 'center'
    }
  }, "No tienes asignaciones ", verTodas ? '' : 'vigentes ', "en este momento."))))), /*#__PURE__*/React.createElement("div", {
    className: "card mis-bloque"
  }, /*#__PURE__*/React.createElement("div", {
    className: "card-title"
  }, "Mi asistencia"), !grupos.length ? /*#__PURE__*/React.createElement("div", {
    className: "small muted"
  }, "A\xFAn no hay renglones de asistencia vinculados a tus asignaciones.") : /*#__PURE__*/React.createElement(React.Fragment, null, /*#__PURE__*/React.createElement("div", {
    className: "small muted",
    style: {
      marginBottom: 8
    }
  }, "Estudiantes por semana en tus grupos \xB7 \xFAltimas ", iCerr - desde + 1, " semanas cerradas. Lo que reportas en \xABMi reporte semanal\xBB llega aqu\xED cuando se env\xEDa a la parrilla."), /*#__PURE__*/React.createElement(LineChart, {
    labels: labels.slice(desde, iCerr + 1),
    series: series,
    height: 240,
    showLegend: series.length > 1
  }), /*#__PURE__*/React.createElement("table", {
    className: "table",
    style: {
      marginTop: 12
    }
  }, /*#__PURE__*/React.createElement("thead", null, /*#__PURE__*/React.createElement("tr", null, /*#__PURE__*/React.createElement("th", null, "Grupo"), /*#__PURE__*/React.createElement("th", null, "Programa"), /*#__PURE__*/React.createElement("th", {
    className: "num"
  }, "\xDAltima semana (", labels[iCerr], ")"), /*#__PURE__*/React.createElement("th", null, "Nivel de asistencia"), /*#__PURE__*/React.createElement("th", {
    style: {
      width: 150
    }
  }, "Tendencia"))), /*#__PURE__*/React.createElement("tbody", null, grupos.map((g, i) => {
    const tramo = g.serie.slice(desde, iCerr + 1);
    const max = Math.max(1, ...tramo);
    return /*#__PURE__*/React.createElement("tr", {
      key: i
    }, /*#__PURE__*/React.createElement("td", {
      className: "name"
    }, g.r.institucion, /*#__PURE__*/React.createElement("div", {
      className: "att-sub"
    }, g.r.actividad)), /*#__PURE__*/React.createElement("td", {
      className: "small"
    }, /*#__PURE__*/React.createElement(ProgramDot, {
      programa: g.r.programa,
      size: 8
    }), " ", g.r.programa), /*#__PURE__*/React.createElement("td", {
      className: "num"
    }, /*#__PURE__*/React.createElement("strong", null, g.ultima.toLocaleString('es-CO'))), /*#__PURE__*/React.createElement("td", null, g.nivel ? /*#__PURE__*/React.createElement("span", {
      className: "att-nivel",
      style: {
        '--nv': g.nivel.color
      }
    }, g.nivel.label, g.nivel.avg != null && /*#__PURE__*/React.createElement("b", null, g.nivel.avg.toFixed(1).replace('.', ','))) : /*#__PURE__*/React.createElement("span", {
      className: "subtle small"
    }, "\u2014")), /*#__PURE__*/React.createElement("td", null, /*#__PURE__*/React.createElement("div", {
      className: "mis-spark"
    }, tramo.map((v, j) => /*#__PURE__*/React.createElement("span", {
      key: j,
      title: labels[desde + j] + ': ' + v,
      style: {
        height: Math.max(2, Math.round(v / max * 26)) + 'px',
        background: progColor(g.r.programa)
      }
    })))));
  }), /*#__PURE__*/React.createElement("tr", {
    className: "att-total-row"
  }, /*#__PURE__*/React.createElement("td", null, /*#__PURE__*/React.createElement("strong", null, "Total")), /*#__PURE__*/React.createElement("td", null), /*#__PURE__*/React.createElement("td", {
    className: "num"
  }, /*#__PURE__*/React.createElement("strong", null, (totalSerie[iCerr] || 0).toLocaleString('es-CO'))), /*#__PURE__*/React.createElement("td", null), /*#__PURE__*/React.createElement("td", null)))))));
}
Object.assign(window, {
  MisAsignaciones
});