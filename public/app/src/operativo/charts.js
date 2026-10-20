// Charts: donut, bars, heatmap, horizontal bars
function Donut({
  data,
  size = 160,
  thickness = 24
}) {
  const total = data.reduce((s, d) => s + d.value, 0) || 1;
  const r = (size - thickness) / 2;
  const cx = size / 2,
    cy = size / 2;
  let a0 = -Math.PI / 2;
  const segs = data.map(d => {
    const frac = d.value / total;
    const a1 = a0 + frac * 2 * Math.PI;
    const x0 = cx + r * Math.cos(a0),
      y0 = cy + r * Math.sin(a0);
    const x1 = cx + r * Math.cos(a1),
      y1 = cy + r * Math.sin(a1);
    const large = frac > 0.5 ? 1 : 0;
    const path = `M ${x0} ${y0} A ${r} ${r} 0 ${large} 1 ${x1} ${y1}`;
    const seg = {
      path,
      color: d.color,
      label: d.label,
      value: d.value,
      frac
    };
    a0 = a1;
    return seg;
  });
  return /*#__PURE__*/React.createElement("svg", {
    width: size,
    height: size,
    style: {
      display: 'block'
    }
  }, /*#__PURE__*/React.createElement("circle", {
    cx: cx,
    cy: cy,
    r: r,
    fill: "none",
    stroke: "var(--bg-soft)",
    strokeWidth: thickness
  }), segs.map((s, i) => /*#__PURE__*/React.createElement("path", {
    key: i,
    d: s.path,
    fill: "none",
    stroke: s.color,
    strokeWidth: thickness,
    strokeLinecap: "butt"
  })), /*#__PURE__*/React.createElement("text", {
    x: cx,
    y: cy - 4,
    textAnchor: "middle",
    fontSize: "20",
    fontWeight: "700",
    fill: "currentColor"
  }, total), /*#__PURE__*/React.createElement("text", {
    x: cx,
    y: cy + 14,
    textAnchor: "middle",
    fontSize: "10",
    fill: "var(--fg-muted)"
  }, "TOTAL"));
}
function HBar({
  rows,
  maxWidth,
  colorKey
}) {
  const max = Math.max(...rows.map(r => r.value), 1);
  return /*#__PURE__*/React.createElement("div", {
    className: "hbar"
  }, rows.map((r, i) => /*#__PURE__*/React.createElement("div", {
    key: i,
    className: "hbar-row"
  }, /*#__PURE__*/React.createElement("div", {
    className: "hbar-label",
    title: r.label
  }, r.label), /*#__PURE__*/React.createElement("div", {
    className: "hbar-track"
  }, /*#__PURE__*/React.createElement("div", {
    className: "hbar-fill",
    style: {
      width: `${r.value / max * 100}%`,
      background: r.color || 'var(--fg)'
    }
  })), /*#__PURE__*/React.createElement("div", {
    className: "hbar-val"
  }, r.value))));
}

// Heatmap - rows are programs, cols are days, value is hours
function Heatmap({
  rows,
  cols,
  matrix,
  colors
}) {
  // colors is { rowName: baseColor }
  const max = Math.max(...rows.flatMap(r => matrix[r] || [0]), 1);
  return /*#__PURE__*/React.createElement("div", {
    className: "heat",
    style: {
      gridTemplateColumns: `auto repeat(${cols.length}, 1fr)`
    }
  }, /*#__PURE__*/React.createElement("div", null), cols.map(c => /*#__PURE__*/React.createElement("div", {
    key: c,
    style: {
      fontSize: 10,
      fontWeight: 600,
      color: 'var(--fg-muted)',
      textAlign: 'center',
      padding: '4px 0'
    }
  }, c)), rows.map(row => /*#__PURE__*/React.createElement(React.Fragment, {
    key: row
  }, /*#__PURE__*/React.createElement("div", {
    style: {
      fontSize: 11,
      fontWeight: 500,
      padding: '6px 10px 6px 0',
      color: 'var(--fg)',
      display: 'flex',
      alignItems: 'center',
      gap: 6
    }
  }, /*#__PURE__*/React.createElement("span", {
    style: {
      width: 8,
      height: 8,
      borderRadius: 2,
      background: colors && colors[row] || 'var(--fg)'
    }
  }), row), (matrix[row] || []).map((v, i) => {
    const intensity = v / max;
    const base = colors && colors[row] || '#0A3C63';
    return /*#__PURE__*/React.createElement("div", {
      key: i,
      className: "heat-cell",
      style: {
        background: intensity < 0.01 ? 'var(--bg-soft)' : `${base}${Math.round(intensity * 255).toString(16).padStart(2, '0')}`,
        color: intensity > 0.6 ? 'white' : 'var(--fg-muted)'
      },
      title: `${row} · ${cols[i]}: ${v.toFixed(1)}h`
    }, v > 0.1 ? v.toFixed(1) : '');
  }))));
}

// Vertical bar chart — value by category
function VBars({
  rows,
  height = 180,
  showValues = true
}) {
  const max = Math.max(...rows.map(r => r.value), 1);
  return /*#__PURE__*/React.createElement("div", {
    style: {
      display: 'flex',
      alignItems: 'flex-end',
      gap: 8,
      height,
      paddingTop: 16,
      paddingBottom: 20,
      position: 'relative'
    }
  }, rows.map((r, i) => /*#__PURE__*/React.createElement("div", {
    key: i,
    style: {
      flex: 1,
      display: 'flex',
      flexDirection: 'column',
      alignItems: 'center',
      gap: 4,
      height: '100%'
    }
  }, /*#__PURE__*/React.createElement("div", {
    style: {
      flex: 1,
      width: '100%',
      display: 'flex',
      alignItems: 'flex-end',
      position: 'relative'
    }
  }, showValues && /*#__PURE__*/React.createElement("div", {
    style: {
      position: 'absolute',
      top: -14,
      left: 0,
      right: 0,
      textAlign: 'center',
      fontSize: 10,
      fontFamily: 'var(--mono)',
      color: 'var(--fg-muted)'
    }
  }, r.value.toFixed(0)), /*#__PURE__*/React.createElement("div", {
    style: {
      width: '100%',
      height: `${r.value / max * 100}%`,
      background: r.color || 'var(--fg)',
      borderRadius: '3px 3px 0 0',
      minHeight: 2
    }
  })), /*#__PURE__*/React.createElement("div", {
    style: {
      fontSize: 10,
      color: 'var(--fg-muted)',
      fontWeight: 500
    }
  }, r.label))));
}
Object.assign(window, {
  Donut,
  HBar,
  Heatmap,
  VBars
});