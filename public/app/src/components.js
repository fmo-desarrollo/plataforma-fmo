/* Shared UI components for the FMO tablero */

const {
  useState,
  useMemo,
  useEffect,
  useRef,
  Fragment
} = React;

/* === Avatar === */
function Avatar({
  name,
  size
}) {
  const s = size || 24;
  const style = {
    width: s,
    height: s,
    fontSize: s * 0.42,
    background: window.avatarColor(name)
  };
  return /*#__PURE__*/React.createElement("span", {
    className: "avatar",
    style: style,
    title: name
  }, window.initials(name));
}
function TeamStack({
  leader,
  team,
  max
}) {
  const m = max || 4;
  const all = [leader, ...team];
  const shown = all.slice(0, m);
  const rest = all.length - shown.length;
  return /*#__PURE__*/React.createElement("span", {
    className: "team-stack"
  }, shown.map((p, i) => /*#__PURE__*/React.createElement(Avatar, {
    key: i,
    name: p,
    size: 22
  })), rest > 0 && /*#__PURE__*/React.createElement("span", {
    className: "avatar more",
    style: {
      width: 22,
      height: 22,
      fontSize: 9.5
    }
  }, "+", rest));
}

/* === Badges === */
function HorizonBadge({
  horizon
}) {
  const h = window.HORIZONS[horizon];
  return /*#__PURE__*/React.createElement("span", {
    className: `badge ${horizon}`
  }, /*#__PURE__*/React.createElement("span", {
    className: "dot"
  }), h.short, " 2026");
}
function StatusBadge({
  status
}) {
  const label = window.STATUS_LABEL[status] || status;
  return /*#__PURE__*/React.createElement("span", {
    className: `badge ${status}`
  }, /*#__PURE__*/React.createElement("span", {
    className: "dot"
  }), label);
}

/* === Progress bar === */
function ProgressBar({
  value,
  color,
  height
}) {
  const v = Math.max(0, Math.min(100, value || 0));
  const cls = color === 'purple' ? 'progress-fill purple' : color === 'warn' ? 'progress-fill warn' : color === 'risk' ? 'progress-fill risk' : 'progress-fill';
  return /*#__PURE__*/React.createElement("div", {
    className: "progress-bar",
    style: {
      height: height || 7
    }
  }, /*#__PURE__*/React.createElement("div", {
    className: cls,
    style: {
      width: `${v}%`
    }
  }));
}

/* === Icons (inline SVG) === */
function Icon({
  name,
  size
}) {
  const s = size || 14;
  const stroke = 'currentColor';
  const sw = 1.6;
  const paths = {
    dashboard: /*#__PURE__*/React.createElement("g", null, /*#__PURE__*/React.createElement("rect", {
      x: "3",
      y: "3",
      width: "7",
      height: "9",
      rx: "1.5"
    }), /*#__PURE__*/React.createElement("rect", {
      x: "14",
      y: "3",
      width: "7",
      height: "5",
      rx: "1.5"
    }), /*#__PURE__*/React.createElement("rect", {
      x: "14",
      y: "11",
      width: "7",
      height: "10",
      rx: "1.5"
    }), /*#__PURE__*/React.createElement("rect", {
      x: "3",
      y: "15",
      width: "7",
      height: "6",
      rx: "1.5"
    })),
    list: /*#__PURE__*/React.createElement("g", null, /*#__PURE__*/React.createElement("line", {
      x1: "8",
      y1: "6",
      x2: "21",
      y2: "6"
    }), /*#__PURE__*/React.createElement("line", {
      x1: "8",
      y1: "12",
      x2: "21",
      y2: "12"
    }), /*#__PURE__*/React.createElement("line", {
      x1: "8",
      y1: "18",
      x2: "21",
      y2: "18"
    }), /*#__PURE__*/React.createElement("circle", {
      cx: "4",
      cy: "6",
      r: "1",
      fill: stroke,
      stroke: "none"
    }), /*#__PURE__*/React.createElement("circle", {
      cx: "4",
      cy: "12",
      r: "1",
      fill: stroke,
      stroke: "none"
    }), /*#__PURE__*/React.createElement("circle", {
      cx: "4",
      cy: "18",
      r: "1",
      fill: stroke,
      stroke: "none"
    })),
    gantt: /*#__PURE__*/React.createElement("g", null, /*#__PURE__*/React.createElement("rect", {
      x: "3",
      y: "5",
      width: "10",
      height: "3",
      rx: "1"
    }), /*#__PURE__*/React.createElement("rect", {
      x: "7",
      y: "10",
      width: "12",
      height: "3",
      rx: "1"
    }), /*#__PURE__*/React.createElement("rect", {
      x: "5",
      y: "15",
      width: "9",
      height: "3",
      rx: "1"
    })),
    plus: /*#__PURE__*/React.createElement("g", null, /*#__PURE__*/React.createElement("line", {
      x1: "12",
      y1: "5",
      x2: "12",
      y2: "19"
    }), /*#__PURE__*/React.createElement("line", {
      x1: "5",
      y1: "12",
      x2: "19",
      y2: "12"
    })),
    pencil: /*#__PURE__*/React.createElement("g", null, /*#__PURE__*/React.createElement("path", {
      d: "M12 20h9"
    }), /*#__PURE__*/React.createElement("path", {
      d: "M16.5 3.5a2.1 2.1 0 0 1 3 3L7 19l-4 1 1-4 12.5-12.5z"
    })),
    search: /*#__PURE__*/React.createElement("g", null, /*#__PURE__*/React.createElement("circle", {
      cx: "11",
      cy: "11",
      r: "6"
    }), /*#__PURE__*/React.createElement("line", {
      x1: "20",
      y1: "20",
      x2: "16",
      y2: "16"
    })),
    chevron: /*#__PURE__*/React.createElement("g", null, /*#__PURE__*/React.createElement("polyline", {
      points: "9 18 15 12 9 6"
    })),
    chevronLeft: /*#__PURE__*/React.createElement("g", null, /*#__PURE__*/React.createElement("polyline", {
      points: "15 18 9 12 15 6"
    })),
    trash: /*#__PURE__*/React.createElement("g", null, /*#__PURE__*/React.createElement("polyline", {
      points: "3 6 5 6 21 6"
    }), /*#__PURE__*/React.createElement("path", {
      d: "M19 6l-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6"
    }), /*#__PURE__*/React.createElement("path", {
      d: "M10 11v6M14 11v6"
    }), /*#__PURE__*/React.createElement("path", {
      d: "M9 6V4a2 2 0 0 1 2-2h2a2 2 0 0 1 2 2v2"
    })),
    settings: /*#__PURE__*/React.createElement("g", null, /*#__PURE__*/React.createElement("circle", {
      cx: "12",
      cy: "12",
      r: "3"
    }), /*#__PURE__*/React.createElement("path", {
      d: "M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 1 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 1 1-4 0v-.09a1.65 1.65 0 0 0-1-1.51 1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 1 1-2.83-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 1 1 0-4h.09a1.65 1.65 0 0 0 1.51-1 1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 1 1 2.83-2.83l.06.06a1.65 1.65 0 0 0 1.82.33h.01a1.65 1.65 0 0 0 1-1.51V3a2 2 0 0 1 4 0v.09a1.65 1.65 0 0 0 1 1.51h.01a1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 1 1 2.83 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82v.01a1.65 1.65 0 0 0 1.51 1H21a2 2 0 1 1 0 4h-.09a1.65 1.65 0 0 0-1.51 1z"
    })),
    download: /*#__PURE__*/React.createElement("g", null, /*#__PURE__*/React.createElement("path", {
      d: "M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"
    }), /*#__PURE__*/React.createElement("polyline", {
      points: "7 10 12 15 17 10"
    }), /*#__PURE__*/React.createElement("line", {
      x1: "12",
      y1: "15",
      x2: "12",
      y2: "3"
    })),
    target: /*#__PURE__*/React.createElement("g", null, /*#__PURE__*/React.createElement("circle", {
      cx: "12",
      cy: "12",
      r: "9"
    }), /*#__PURE__*/React.createElement("circle", {
      cx: "12",
      cy: "12",
      r: "5"
    }), /*#__PURE__*/React.createElement("circle", {
      cx: "12",
      cy: "12",
      r: "1.5",
      fill: stroke,
      stroke: "none"
    })),
    target2: /*#__PURE__*/React.createElement("g", null, /*#__PURE__*/React.createElement("circle", {
      cx: "12",
      cy: "12",
      r: "9"
    }), /*#__PURE__*/React.createElement("path", {
      d: "M8.5 12.2l2.3 2.3 4.5-4.8"
    })),
    flag: /*#__PURE__*/React.createElement("g", null, /*#__PURE__*/React.createElement("line", {
      x1: "4",
      y1: "22",
      x2: "4",
      y2: "15"
    }), /*#__PURE__*/React.createElement("path", {
      d: "M4 15l5-2 5 2 5-2v-9l-5 2-5-2-5 2v9z"
    })),
    user: /*#__PURE__*/React.createElement("g", null, /*#__PURE__*/React.createElement("circle", {
      cx: "12",
      cy: "8",
      r: "4"
    }), /*#__PURE__*/React.createElement("path", {
      d: "M4 21v-1a6 6 0 0 1 6-6h4a6 6 0 0 1 6 6v1"
    })),
    check: /*#__PURE__*/React.createElement("g", null, /*#__PURE__*/React.createElement("polyline", {
      points: "20 6 9 17 4 12"
    })),
    arrowUp: /*#__PURE__*/React.createElement("g", null, /*#__PURE__*/React.createElement("line", {
      x1: "12",
      y1: "19",
      x2: "12",
      y2: "5"
    }), /*#__PURE__*/React.createElement("polyline", {
      points: "5 12 12 5 19 12"
    })),
    edit: /*#__PURE__*/React.createElement("g", null, /*#__PURE__*/React.createElement("path", {
      d: "M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"
    }), /*#__PURE__*/React.createElement("path", {
      d: "M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"
    })),
    folder: /*#__PURE__*/React.createElement("g", null, /*#__PURE__*/React.createElement("path", {
      d: "M22 19a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h5l2 3h9a2 2 0 0 1 2 2z"
    })),
    layers: /*#__PURE__*/React.createElement("g", null, /*#__PURE__*/React.createElement("polygon", {
      points: "12 2 2 7 12 12 22 7 12 2"
    }), /*#__PURE__*/React.createElement("polyline", {
      points: "2 17 12 22 22 17"
    }), /*#__PURE__*/React.createElement("polyline", {
      points: "2 12 12 17 22 12"
    })),
    sun: /*#__PURE__*/React.createElement("g", null, /*#__PURE__*/React.createElement("circle", {
      cx: "12",
      cy: "12",
      r: "4"
    }), /*#__PURE__*/React.createElement("path", {
      d: "M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"
    })),
    moon: /*#__PURE__*/React.createElement("g", null, /*#__PURE__*/React.createElement("path", {
      d: "M21 12.8A9 9 0 1111.2 3a7 7 0 009.8 9.8z"
    })),
    sliders: /*#__PURE__*/React.createElement("g", null, /*#__PURE__*/React.createElement("line", {
      x1: "4",
      y1: "21",
      x2: "4",
      y2: "14"
    }), /*#__PURE__*/React.createElement("line", {
      x1: "4",
      y1: "10",
      x2: "4",
      y2: "3"
    }), /*#__PURE__*/React.createElement("line", {
      x1: "12",
      y1: "21",
      x2: "12",
      y2: "12"
    }), /*#__PURE__*/React.createElement("line", {
      x1: "12",
      y1: "8",
      x2: "12",
      y2: "3"
    }), /*#__PURE__*/React.createElement("line", {
      x1: "20",
      y1: "21",
      x2: "20",
      y2: "16"
    }), /*#__PURE__*/React.createElement("line", {
      x1: "20",
      y1: "12",
      x2: "20",
      y2: "3"
    }), /*#__PURE__*/React.createElement("line", {
      x1: "1",
      y1: "14",
      x2: "7",
      y2: "14"
    }), /*#__PURE__*/React.createElement("line", {
      x1: "9",
      y1: "8",
      x2: "15",
      y2: "8"
    }), /*#__PURE__*/React.createElement("line", {
      x1: "17",
      y1: "16",
      x2: "23",
      y2: "16"
    })),
    map: /*#__PURE__*/React.createElement("g", null, /*#__PURE__*/React.createElement("path", {
      d: "M12 21s-7-7.5-7-13a7 7 0 0114 0c0 5.5-7 13-7 13z"
    }), /*#__PURE__*/React.createElement("circle", {
      cx: "12",
      cy: "8",
      r: "2.5"
    })),
    people: /*#__PURE__*/React.createElement("g", null, /*#__PURE__*/React.createElement("circle", {
      cx: "9",
      cy: "8",
      r: "3.5"
    }), /*#__PURE__*/React.createElement("path", {
      d: "M3 21v-1a5 5 0 015-5h2a5 5 0 015 5v1"
    }), /*#__PURE__*/React.createElement("path", {
      d: "M16 4.5a3.5 3.5 0 010 7"
    }), /*#__PURE__*/React.createElement("path", {
      d: "M19 21v-1a5 5 0 00-3-4.6"
    })),
    report: /*#__PURE__*/React.createElement("g", null, /*#__PURE__*/React.createElement("path", {
      d: "M9 3h6l3 3v15H6V3z"
    }), /*#__PURE__*/React.createElement("path", {
      d: "M9 9h6M9 13h6M9 17h4"
    })),
    grid: /*#__PURE__*/React.createElement("g", null, /*#__PURE__*/React.createElement("rect", {
      x: "3",
      y: "3",
      width: "7",
      height: "7",
      rx: "1.5"
    }), /*#__PURE__*/React.createElement("rect", {
      x: "14",
      y: "3",
      width: "7",
      height: "7",
      rx: "1.5"
    }), /*#__PURE__*/React.createElement("rect", {
      x: "3",
      y: "14",
      width: "7",
      height: "7",
      rx: "1.5"
    }), /*#__PURE__*/React.createElement("rect", {
      x: "14",
      y: "14",
      width: "7",
      height: "7",
      rx: "1.5"
    })),
    home: /*#__PURE__*/React.createElement("g", null, /*#__PURE__*/React.createElement("path", {
      d: "M3 11l9-8 9 8"
    }), /*#__PURE__*/React.createElement("path", {
      d: "M5 9.5V21h14V9.5"
    })),
    bell: /*#__PURE__*/React.createElement("g", null, /*#__PURE__*/React.createElement("path", {
      d: "M18 8a6 6 0 0 0-12 0c0 7-3 9-3 9h18s-3-2-3-9"
    }), /*#__PURE__*/React.createElement("path", {
      d: "M13.7 21a2 2 0 0 1-3.4 0"
    })),
    link: /*#__PURE__*/React.createElement("g", null, /*#__PURE__*/React.createElement("path", {
      d: "M10 13a5 5 0 0 0 7.54.54l3-3a5 5 0 0 0-7.07-7.07l-1.72 1.71"
    }), /*#__PURE__*/React.createElement("path", {
      d: "M14 11a5 5 0 0 0-7.54-.54l-3 3a5 5 0 0 0 7.07 7.07l1.71-1.71"
    })),
    external: /*#__PURE__*/React.createElement("g", null, /*#__PURE__*/React.createElement("path", {
      d: "M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6"
    }), /*#__PURE__*/React.createElement("polyline", {
      points: "15 3 21 3 21 9"
    }), /*#__PURE__*/React.createElement("line", {
      x1: "10",
      y1: "14",
      x2: "21",
      y2: "3"
    })),
    megaphone: /*#__PURE__*/React.createElement("g", null, /*#__PURE__*/React.createElement("path", {
      d: "M3 11v2a1 1 0 0 0 1 1h2l4 4V6L6 10H4a1 1 0 0 0-1 1z"
    }), /*#__PURE__*/React.createElement("path", {
      d: "M14 7s2 1.5 2 5-2 5-2 5"
    }), /*#__PURE__*/React.createElement("path", {
      d: "M18 4s3 2.5 3 8-3 8-3 8"
    })),
    heart: /*#__PURE__*/React.createElement("g", null, /*#__PURE__*/React.createElement("path", {
      d: "M20.8 5.6a5 5 0 0 0-7.1 0L12 7.3l-1.7-1.7a5 5 0 1 0-7.1 7.1L12 21l8.8-8.3a5 5 0 0 0 0-7.1z"
    })),
    check2: /*#__PURE__*/React.createElement("g", null, /*#__PURE__*/React.createElement("polyline", {
      points: "20 6 9 17 4 12"
    })),
    wrench: /*#__PURE__*/React.createElement("g", null, /*#__PURE__*/React.createElement("path", {
      d: "M14.7 6.3a4 4 0 0 1-5.4 5.4L4 17v3h3l5.3-5.3a4 4 0 0 1 5.4-5.4l-2.6 2.6-2-2 2.6-2.6z"
    })),
    chat: /*#__PURE__*/React.createElement("g", null, /*#__PURE__*/React.createElement("path", {
      d: "M21 11.5a8.38 8.38 0 0 1-4.8 7.6 8.5 8.5 0 0 1-9.4-1.2L3 19l1.1-3.8A8.38 8.38 0 0 1 3 11.5a8.5 8.5 0 0 1 8.5-8.5h.5a8.48 8.48 0 0 1 9 8.5z"
    })),
    send: /*#__PURE__*/React.createElement("g", null, /*#__PURE__*/React.createElement("line", {
      x1: "22",
      y1: "2",
      x2: "11",
      y2: "13"
    }), /*#__PURE__*/React.createElement("polygon", {
      points: "22 2 15 22 11 13 2 9 22 2"
    })),
    alert: /*#__PURE__*/React.createElement("g", null, /*#__PURE__*/React.createElement("path", {
      d: "M10.3 3.9 1.8 18a2 2 0 0 0 1.7 3h17a2 2 0 0 0 1.7-3L13.7 3.9a2 2 0 0 0-3.4 0z"
    }), /*#__PURE__*/React.createElement("line", {
      x1: "12",
      y1: "9",
      x2: "12",
      y2: "13"
    }), /*#__PURE__*/React.createElement("circle", {
      cx: "12",
      cy: "17",
      r: "0.6",
      fill: stroke
    }))
  };
  return /*#__PURE__*/React.createElement("svg", {
    width: s,
    height: s,
    viewBox: "0 0 24 24",
    fill: "none",
    stroke: stroke,
    strokeWidth: sw,
    strokeLinecap: "round",
    strokeLinejoin: "round"
  }, paths[name] || null);
}

/* === Sidebar === */
function Sidebar({
  view,
  setView,
  initiatives,
  horizonFilter,
  setHorizonFilter
}) {
  const horizonCounts = useMemo(() => {
    const c = {
      all: initiatives.length,
      julio: 0,
      octubre: 0,
      diciembre: 0
    };
    initiatives.forEach(i => {
      c[i.horizon] = (c[i.horizon] || 0) + 1;
    });
    return c;
  }, [initiatives]);
  return /*#__PURE__*/React.createElement("aside", {
    className: "sidebar"
  }, /*#__PURE__*/React.createElement("div", {
    className: "brand"
  }, /*#__PURE__*/React.createElement("img", {
    src: window.__resources && window.__resources.logoLegacy || "assets/logo-fmo.png",
    alt: "Fundaci\xF3n Marina Orth"
  }), /*#__PURE__*/React.createElement("div", {
    className: "subline"
  }, "Iniciativas estrat\xE9gicas 2026")), /*#__PURE__*/React.createElement("div", {
    className: "nav-section"
  }, "Navegaci\xF3n"), /*#__PURE__*/React.createElement("button", {
    className: `nav-item ${view === 'dashboard' ? 'active' : ''}`,
    onClick: () => setView('dashboard')
  }, /*#__PURE__*/React.createElement("span", {
    className: "nav-icon"
  }, /*#__PURE__*/React.createElement(Icon, {
    name: "dashboard"
  })), "Tablero general"), /*#__PURE__*/React.createElement("button", {
    className: `nav-item ${view === 'list' ? 'active' : ''}`,
    onClick: () => setView('list')
  }, /*#__PURE__*/React.createElement("span", {
    className: "nav-icon"
  }, /*#__PURE__*/React.createElement(Icon, {
    name: "list"
  })), "Iniciativas", /*#__PURE__*/React.createElement("span", {
    className: "nav-count"
  }, initiatives.length)), /*#__PURE__*/React.createElement("div", {
    className: "nav-section"
  }, "Olas / Horizontes"), /*#__PURE__*/React.createElement("button", {
    className: `nav-item ${horizonFilter === 'all' ? 'active' : ''}`,
    onClick: () => {
      setHorizonFilter('all');
      setView('list');
    }
  }, /*#__PURE__*/React.createElement("span", {
    className: "nav-icon"
  }, /*#__PURE__*/React.createElement(Icon, {
    name: "layers"
  })), "Todas las olas", /*#__PURE__*/React.createElement("span", {
    className: "nav-count"
  }, horizonCounts.all)), /*#__PURE__*/React.createElement("button", {
    className: `nav-item ${horizonFilter === 'julio' ? 'active' : ''}`,
    onClick: () => {
      setHorizonFilter('julio');
      setView('list');
    }
  }, /*#__PURE__*/React.createElement("span", {
    className: "nav-icon",
    style: {
      color: '#abd037'
    }
  }, /*#__PURE__*/React.createElement(Icon, {
    name: "flag"
  })), "Ola 1 \xB7 Julio", /*#__PURE__*/React.createElement("span", {
    className: "nav-count"
  }, horizonCounts.julio)), /*#__PURE__*/React.createElement("button", {
    className: `nav-item ${horizonFilter === 'octubre' ? 'active' : ''}`,
    onClick: () => {
      setHorizonFilter('octubre');
      setView('list');
    }
  }, /*#__PURE__*/React.createElement("span", {
    className: "nav-icon",
    style: {
      color: '#7b2cbf'
    }
  }, /*#__PURE__*/React.createElement(Icon, {
    name: "flag"
  })), "Ola 2 \xB7 Octubre", /*#__PURE__*/React.createElement("span", {
    className: "nav-count"
  }, horizonCounts.octubre)), /*#__PURE__*/React.createElement("button", {
    className: `nav-item ${horizonFilter === 'diciembre' ? 'active' : ''}`,
    onClick: () => {
      setHorizonFilter('diciembre');
      setView('list');
    }
  }, /*#__PURE__*/React.createElement("span", {
    className: "nav-icon"
  }, /*#__PURE__*/React.createElement(Icon, {
    name: "flag"
  })), "Ola 3 \xB7 Diciembre", /*#__PURE__*/React.createElement("span", {
    className: "nav-count"
  }, horizonCounts.diciembre)), /*#__PURE__*/React.createElement("div", {
    className: "sidebar-footer"
  }, "Vista al 14 May 2026", /*#__PURE__*/React.createElement("br", null), "FMO \xB7 Planeaci\xF3n 2026"));
}

/* === Topbar === */
function Topbar({
  title,
  crumb,
  query,
  setQuery,
  actions
}) {
  return /*#__PURE__*/React.createElement("header", {
    className: "topbar"
  }, /*#__PURE__*/React.createElement("div", {
    className: "topbar-title"
  }, crumb && /*#__PURE__*/React.createElement("span", {
    className: "crumb"
  }, crumb), /*#__PURE__*/React.createElement("h1", null, title)), /*#__PURE__*/React.createElement("div", {
    className: "topbar-right"
  }, query !== undefined && /*#__PURE__*/React.createElement("div", {
    className: "search"
  }, /*#__PURE__*/React.createElement(Icon, {
    name: "search",
    size: 14
  }), /*#__PURE__*/React.createElement("input", {
    placeholder: "Buscar iniciativa\u2026",
    value: query,
    onChange: e => setQuery(e.target.value)
  })), actions, /*#__PURE__*/React.createElement(Avatar, {
    name: "FMO",
    size: 28
  })));
}
Object.assign(window, {
  Avatar,
  TeamStack,
  HorizonBadge,
  StatusBadge,
  ProgressBar,
  Icon,
  Sidebar,
  Topbar
});