// Municipios module
function Municipios({
  data,
  focusMuni,
  clearFocus
}) {
  const [selected, setSelected] = React.useState(focusMuni || data.stats.munis[0]?.nombre);
  // When arriving from the dashboard with a focus, select it and clear the one-shot flag
  React.useEffect(() => {
    if (focusMuni) {
      setSelected(focusMuni);
      if (clearFocus) clearFocus();
    }
    // eslint-disable-next-line
  }, [focusMuni]);
  const sel = data.stats.munis.find(m => m.nombre === selected) || data.stats.munis[0];
  const muProjects = data.projects.filter(p => p.municipio === sel?.nombre);
  const byInstitucion = {};
  muProjects.forEach(p => {
    (byInstitucion[p.institucion] = byInstitucion[p.institucion] || []).push(p);
  });
  return /*#__PURE__*/React.createElement(React.Fragment, null, /*#__PURE__*/React.createElement("div", {
    className: "page-header"
  }, /*#__PURE__*/React.createElement("div", null, /*#__PURE__*/React.createElement("h1", {
    className: "page-title"
  }, "Operaci\xF3n por municipio"), /*#__PURE__*/React.createElement("p", {
    className: "page-subtitle"
  }, data.stats.totalMunicipios, " municipios con operaci\xF3n activa"))), /*#__PURE__*/React.createElement("div", {
    className: "grid g-side",
    style: {
      marginBottom: 16
    }
  }, /*#__PURE__*/React.createElement("div", {
    className: "card"
  }, /*#__PURE__*/React.createElement("div", {
    className: "card-title"
  }, "Mapa \xB7 click para seleccionar"), /*#__PURE__*/React.createElement(ColombiaMap, {
    munis: data.stats.munis,
    highlight: selected,
    onSelect: setSelected,
    focusMuni: selected,
    height: 380
  })), /*#__PURE__*/React.createElement("div", {
    className: "card"
  }, /*#__PURE__*/React.createElement("div", {
    className: "card-title"
  }, "Municipios"), /*#__PURE__*/React.createElement("div", {
    style: {
      display: 'flex',
      flexDirection: 'column',
      gap: 4,
      maxHeight: 380,
      overflowY: 'auto'
    }
  }, data.stats.munis.sort((a, b) => b.instituciones.length - a.instituciones.length).map(m => /*#__PURE__*/React.createElement("button", {
    key: m.nombre,
    onClick: () => setSelected(m.nombre),
    style: {
      display: 'flex',
      alignItems: 'center',
      gap: 8,
      padding: '9px 12px',
      borderRadius: 6,
      border: '1px solid ' + (m.nombre === selected ? 'var(--fg)' : 'var(--border)'),
      background: m.nombre === selected ? 'var(--bg-soft)' : 'var(--bg-elev)',
      cursor: 'pointer',
      textAlign: 'left'
    }
  }, /*#__PURE__*/React.createElement("div", {
    style: {
      flex: 1
    }
  }, /*#__PURE__*/React.createElement("div", {
    style: {
      fontSize: 12,
      fontWeight: 500
    }
  }, m.nombre), /*#__PURE__*/React.createElement("div", {
    className: "small muted"
  }, m.instituciones.length, " instituciones \xB7 ", m.programas.length, " programas")), /*#__PURE__*/React.createElement("div", {
    style: {
      display: 'flex',
      gap: 3
    }
  }, m.programas.map(p => /*#__PURE__*/React.createElement(ProgramDot, {
    key: p,
    programa: p,
    size: 7
  }))), /*#__PURE__*/React.createElement("span", {
    className: "badge",
    title: "Instituciones y espacios de formaci\xF3n"
  }, m.instituciones.length)))))), sel && /*#__PURE__*/React.createElement(React.Fragment, null, /*#__PURE__*/React.createElement("div", {
    className: "kpi-grid",
    style: {
      gridTemplateColumns: 'repeat(auto-fit, minmax(120px, 1fr))'
    }
  }, /*#__PURE__*/React.createElement(StatBlock, {
    label: "Instituciones",
    value: sel.instituciones.length,
    color: "#0A3C63"
  }), /*#__PURE__*/React.createElement(StatBlock, {
    label: "Proyectos",
    value: sel.proyectos,
    color: "#E0321C",
    sub: sel.proyectos === 1 ? 'Proyecto formalizado' : 'Proyectos formalizados'
  }), /*#__PURE__*/React.createElement(StatBlock, {
    label: "Programas",
    value: sel.programas.length,
    color: "#7b2cbf"
  }), /*#__PURE__*/React.createElement(StatBlock, {
    label: "Cobertura",
    value: sel.estudiantes,
    unit: "est.",
    color: "#abd037"
  })), /*#__PURE__*/React.createElement("div", {
    className: "card"
  }, /*#__PURE__*/React.createElement("div", {
    className: "card-title"
  }, "Detalle \xB7 ", sel.nombre), Object.entries(byInstitucion).map(([inst, projs]) => /*#__PURE__*/React.createElement("div", {
    key: inst,
    style: {
      padding: '12px 0',
      borderBottom: '1px solid var(--border)'
    }
  }, /*#__PURE__*/React.createElement("div", {
    style: {
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'space-between',
      marginBottom: 8
    }
  }, /*#__PURE__*/React.createElement("div", {
    style: {
      fontWeight: 600,
      fontSize: 13
    }
  }, inst), /*#__PURE__*/React.createElement("div", {
    style: {
      display: 'flex',
      gap: 4
    }
  }, [...new Set(projs.map(p => p.programa))].map(p => /*#__PURE__*/React.createElement(ProgramTag, {
    key: p,
    programa: p
  })))), /*#__PURE__*/React.createElement("table", {
    className: "table",
    style: {
      fontSize: 11.5
    }
  }, /*#__PURE__*/React.createElement("thead", null, /*#__PURE__*/React.createElement("tr", null, /*#__PURE__*/React.createElement("th", null, "Programa"), /*#__PURE__*/React.createElement("th", null, "Modalidad"), /*#__PURE__*/React.createElement("th", null, "Profesional"), /*#__PURE__*/React.createElement("th", {
    className: "num"
  }, "Est."), /*#__PURE__*/React.createElement("th", null, "Estado"))), /*#__PURE__*/React.createElement("tbody", null, projs.map(p => /*#__PURE__*/React.createElement("tr", {
    key: p.id
  }, /*#__PURE__*/React.createElement("td", null, /*#__PURE__*/React.createElement(ProgramTag, {
    programa: p.programa
  })), /*#__PURE__*/React.createElement("td", {
    className: "small"
  }, p.formato, " \xB7 ", p.modalidad), /*#__PURE__*/React.createElement("td", {
    className: "small"
  }, p.persona || '—'), /*#__PURE__*/React.createElement("td", {
    className: "num"
  }, p.estudiantes || '—'), /*#__PURE__*/React.createElement("td", null, /*#__PURE__*/React.createElement(EstadoAsignacion, {
    estado: p.estado
  })))))))))));
}
Object.assign(window, {
  Municipios
});