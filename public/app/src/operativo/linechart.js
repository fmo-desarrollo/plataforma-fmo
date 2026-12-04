// Reusable SVG line chart for weekly attendance series.
// props: labels:[], series:[{name,color,values:[]}], height, showLegend, yLabel
function LineChart({
  labels,
  series,
  height = 280,
  showLegend = true,
  area = false
}) {
  const {
    useState
  } = React;
  const [hover, setHover] = useState(null); // {i, x}
  const W = 900,
    H = height;
  const padL = 46,
    padR = 16,
    padT = 16,
    padB = 42;
  const iw = W - padL - padR,
    ih = H - padT - padB;
  const n = labels.length;
  const allVals = series.flatMap(s => s.values).filter(v => v != null);
  const maxV = Math.max(10, ...allVals);
  // Tope "redondo" proporcional a los datos (1, 2 o 5 × 10^k): las gráficas de un
  // solo profesional no quedan aplastadas por una escala pensada para los totales.
  const paso = (() => {
    const b = Math.pow(10, Math.floor(Math.log10(maxV / 4)));
    return [1, 2, 5, 10].map(m => m * b).find(s => maxV / s <= 5) || b * 10;
  })();
  const niceMax = Math.ceil(maxV / paso) * paso || maxV;
  const x = i => padL + (n <= 1 ? 0 : i / (n - 1) * iw);
  const y = v => padT + ih - v / niceMax * ih;
  const yticks = 4;
  function path(values, close) {
    let d = '';
    values.forEach((v, i) => {
      if (v == null) return;
      d += (d === '' ? 'M' : 'L') + x(i).toFixed(1) + ' ' + y(v).toFixed(1) + ' ';
    });
    if (close && d) d = `M${x(0)} ${y(0)} ` + d.slice(1) + `L${x(n - 1)} ${y(0)} Z`;
    return d;
  }
  return /*#__PURE__*/React.createElement("div", {
    className: "lchart-wrap"
  }, /*#__PURE__*/React.createElement("svg", {
    className: "lchart",
    viewBox: `0 0 ${W} ${H}`,
    preserveAspectRatio: "xMidYMid meet",
    onMouseLeave: () => setHover(null),
    onMouseMove: e => {
      const r = e.currentTarget.getBoundingClientRect();
      const px = (e.clientX - r.left) / r.width * W;
      let best = 0,
        bd = 1e9;
      for (let i = 0; i < n; i++) {
        const d = Math.abs(x(i) - px);
        if (d < bd) {
          bd = d;
          best = i;
        }
      }
      setHover({
        i: best
      });
    }
  }, Array.from({
    length: yticks + 1
  }).map((_, k) => {
    const v = niceMax / yticks * k;
    return /*#__PURE__*/React.createElement("g", {
      key: k
    }, /*#__PURE__*/React.createElement("line", {
      x1: padL,
      y1: y(v),
      x2: W - padR,
      y2: y(v),
      className: "lc-grid"
    }), /*#__PURE__*/React.createElement("text", {
      x: padL - 8,
      y: y(v) + 3,
      className: "lc-ytick"
    }, v >= 1000 ? v / 1000 + 'k' : v));
  }), labels.map((l, i) => /*#__PURE__*/React.createElement("text", {
    key: i,
    x: x(i),
    y: H - padB + 16,
    className: "lc-xtick",
    transform: n > 8 ? `rotate(-30 ${x(i)} ${H - padB + 16})` : ''
  }, l)), area && series.map((s, si) => /*#__PURE__*/React.createElement("path", {
    key: 'a' + si,
    d: path(s.values, true),
    fill: s.color,
    opacity: "0.10"
  })), series.map((s, si) => /*#__PURE__*/React.createElement("path", {
    key: si,
    d: path(s.values),
    fill: "none",
    stroke: s.color,
    strokeWidth: "2.2",
    strokeLinejoin: "round",
    strokeLinecap: "round"
  })), hover && /*#__PURE__*/React.createElement("line", {
    x1: x(hover.i),
    y1: padT,
    x2: x(hover.i),
    y2: padT + ih,
    className: "lc-hoverline"
  }), hover && series.map((s, si) => s.values[hover.i] != null && /*#__PURE__*/React.createElement("circle", {
    key: si,
    cx: x(hover.i),
    cy: y(s.values[hover.i]),
    r: "3.5",
    fill: s.color,
    stroke: "var(--bg-elev)",
    strokeWidth: "1.5"
  }))), hover && /*#__PURE__*/React.createElement("div", {
    className: "lc-tip",
    style: {
      left: `${x(hover.i) / W * 100}%`
    }
  }, /*#__PURE__*/React.createElement("div", {
    className: "lc-tip-h"
  }, "Semana ", labels[hover.i]), series.map((s, si) => /*#__PURE__*/React.createElement("div", {
    key: si,
    className: "lc-tip-row"
  }, /*#__PURE__*/React.createElement("span", {
    className: "lc-tip-sw",
    style: {
      background: s.color
    }
  }), s.name, /*#__PURE__*/React.createElement("strong", null, s.values[hover.i] ?? '—')))), showLegend && /*#__PURE__*/React.createElement("div", {
    className: "lc-legend"
  }, series.map((s, si) => /*#__PURE__*/React.createElement("span", {
    key: si,
    className: "lc-leg-item"
  }, /*#__PURE__*/React.createElement("span", {
    className: "lc-leg-sw",
    style: {
      background: s.color
    }
  }), s.name))));
}
window.LineChart = LineChart;

// ===== Cobertura (coverage) helpers =====
// Direct coverage = Σ over institutions of the institution's MAX weekly attendance.
// (distinct people don't accumulate week to week within the same space)
// 22-10-2026: regla única = máximo semanal de cada actividad (coberturaPorActividad).
function coberturaDirecta() {
  const D = window.asistenciaEfectiva ? window.asistenciaEfectiva() : window.ASISTENCIA_DATA;
  if (!D || !D.records) return {
    total: 0,
    maxByInst: {},
    nInst: 0
  };
  const maxByInst = {};
  D.records.forEach(r => {
    const inst = r.institucion || r.proyecto || r.programa || 'N/D';
    const mx = s => Math.max(0, ...(s || []).map(v => v || 0));
    maxByInst[inst] = (maxByInst[inst] || 0) + (window.asisSumaNiveles && window.asisSumaNiveles(r) ? mx(r.primaria) + mx(r.secundaria) : mx(r.series));
  });
  const c = window.coberturaPorActividad(D.records, 'series');
  return {
    total: c.total,
    maxByInst,
    nInst: c.nInst
  };
}
// Indirect coverage = Σ of "estudiantes a cargo" reported on TeachLabs (docente) rosters.
function coberturaIndirecta(data) {
  const a = data && data.asistencias || {};
  let sum = 0;
  Object.values(a).forEach(g => (g.roster || []).forEach(s => {
    sum += parseInt(s.aCargo) || 0;
  }));
  return sum;
}
window.coberturaDirecta = coberturaDirecta;
window.coberturaIndirecta = coberturaIndirecta;