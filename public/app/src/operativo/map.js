// Mapa real Antioquia + Chocó con polígonos municipales (GeoJSON DANE/DIVIPOLA).
// Departamentos en verde claro; los 11 municipios con presencia FMO resaltados en púrpura.
// Hover → realce + tooltip; clic en municipio activo → navega a su detalle.

function ColombiaMap({
  munis,
  highlight,
  onSelect,
  focusMuni,
  activeColor,
  height = 420
}) {
  const geo = window.GEO_AC;
  const {
    useState,
    useMemo,
    useRef,
    useEffect
  } = React;
  const [hover, setHover] = useState(null); // cod_mpio hovered
  const [tip, setTip] = useState(null); // {x,y,html}
  const [view, setView] = useState({
    s: 1,
    tx: 0,
    ty: 0
  }); // zoom scale + translate
  const wrapRef = useRef(null);
  const panRef = useRef(null);

  // Stats per active municipio (by display name) from the live data
  const statByName = useMemo(() => {
    const m = {};
    (munis || []).forEach(x => {
      m[x.nombre] = x;
    });
    return m;
  }, [munis]);
  // The set of municipios to highlight is driven by the `munis` prop
  const activeNames = useMemo(() => new Set((munis || []).map(x => x.nombre)), [munis]);
  const W = 700,
    H = height,
    PAD = 16;

  // --- Mercator projection fitted to Antioquia + Chocó bounds ---
  const proj = useMemo(() => {
    if (!geo) return null;
    const mercY = lat => Math.log(Math.tan(Math.PI / 4 + lat * Math.PI / 180 / 2));
    let minX = Infinity,
      maxX = -Infinity,
      minY = Infinity,
      maxY = -Infinity;
    const scan = g => {
      const polys = g.type === 'Polygon' ? [g.coordinates] : g.coordinates;
      for (const poly of polys) {
        for (const ring of poly) {
          for (const pt of ring) {
            const x = pt[0] * Math.PI / 180,
              y = mercY(pt[1]);
            if (x < minX) minX = x;
            if (x > maxX) maxX = x;
            if (y < minY) minY = y;
            if (y > maxY) maxY = y;
          }
        }
      }
    };
    geo.features.forEach(f => scan(f.g));
    const spanX = maxX - minX,
      spanY = maxY - minY;
    const scale = Math.min((W - 2 * PAD) / spanX, (H - 2 * PAD) / spanY);
    const offX = PAD + (W - 2 * PAD - spanX * scale) / 2;
    const offY = PAD + (H - 2 * PAD - spanY * scale) / 2;
    const project = (lon, lat) => {
      const x = lon * Math.PI / 180,
        y = mercY(lat);
      return [offX + (x - minX) * scale, offY + (maxY - y) * scale];
    };
    return {
      project
    };
  }, [geo, H]);
  const built = useMemo(() => {
    if (!geo || !proj) return null;
    const pathFor = g => {
      const polys = g.type === 'Polygon' ? [g.coordinates] : g.coordinates;
      let d = '';
      for (const poly of polys) {
        for (const ring of poly) {
          for (let i = 0; i < ring.length; i++) {
            const [x, y] = proj.project(ring[i][0], ring[i][1]);
            d += (i === 0 ? 'M' : 'L') + x.toFixed(1) + ' ' + y.toFixed(1) + ' ';
          }
          d += 'Z ';
        }
      }
      return d;
    };
    const centroid = g => {
      const polys = g.type === 'Polygon' ? [g.coordinates] : g.coordinates;
      let best = null,
        bestLen = -1;
      for (const poly of polys) {
        const r = poly[0];
        if (r.length > bestLen) {
          bestLen = r.length;
          best = r;
        }
      }
      let sx = 0,
        sy = 0;
      for (const p of best) {
        const [x, y] = proj.project(p[0], p[1]);
        sx += x;
        sy += y;
      }
      return [sx / best.length, sy / best.length];
    };
    // `a` (alias de presentación) solo viene precargado en los 11 municipios
    // con operación inicial. Se deriva del nombre para los 155 restantes, de
    // modo que un proyecto en un municipio nuevo también se resalte.
    const dn = window.muniDisplayName || (x => x.a || titleCase(x.n));
    const feats = geo.features.map(f => ({
      ...f,
      a: dn(f),
      d: pathFor(f.g),
      c2: centroid(f.g)
    }));
    const deps = (geo.deps || []).map(f => ({
      ...f,
      d: pathFor(f.g)
    }));
    // bounding box (in projected px) per active municipio, for focus-zoom
    const bbox = {};
    geo.features.forEach(f => {
      const fa = (window.muniDisplayName || (x => x.a || titleCase(x.n)))(f);
      const polys = f.g.type === 'Polygon' ? [f.g.coordinates] : f.g.coordinates;
      let x0 = Infinity,
        y0 = Infinity,
        x1 = -Infinity,
        y1 = -Infinity;
      for (const poly of polys) for (const ring of poly) for (const p of ring) {
        const [x, y] = proj.project(p[0], p[1]);
        if (x < x0) x0 = x;
        if (x > x1) x1 = x;
        if (y < y0) y0 = y;
        if (y > y1) y1 = y;
      }
      bbox[fa] = {
        x0,
        y0,
        x1,
        y1
      };
    });
    return {
      feats,
      deps,
      bbox
    };
  }, [geo, proj]);
  const W2 = W,
    H2 = H;
  // Compute zoom transform to focus a municipio bbox
  function focusOn(name, factor = 1) {
    if (!built || !built.bbox[name]) return;
    const b = built.bbox[name];
    const bw = Math.max(20, b.x1 - b.x0),
      bh = Math.max(20, b.y1 - b.y0);
    const cx = (b.x0 + b.x1) / 2,
      cy = (b.y0 + b.y1) / 2;
    const margin = 2.4; // surrounding context
    const s = Math.min(6, Math.max(1.6, Math.min(W / (bw * margin), H / (bh * margin))));
    setView({
      s,
      tx: W / 2 - cx * s,
      ty: H / 2 - cy * s
    });
  }

  // Auto-focus when arriving with a focusMuni
  useEffect(() => {
    if (focusMuni && built && built.bbox[focusMuni]) {
      focusOn(focusMuni);
    }
    // eslint-disable-next-line
  }, [focusMuni, built]);
  function clampView(v) {
    const s = Math.max(1, Math.min(7, v.s));
    if (s === 1) return {
      s: 1,
      tx: 0,
      ty: 0
    };
    const maxX = 0,
      minX = W - W * s;
    const maxY = 0,
      minY = H - H * s;
    return {
      s,
      tx: Math.max(minX, Math.min(maxX, v.tx)),
      ty: Math.max(minY, Math.min(maxY, v.ty))
    };
  }
  function zoomBy(mult) {
    setView(v => {
      const s = Math.max(1, Math.min(7, v.s * mult));
      // zoom toward center
      const cx = W / 2,
        cy = H / 2;
      const k = s / v.s;
      return clampView({
        s,
        tx: cx - (cx - v.tx) * k,
        ty: cy - (cy - v.ty) * k
      });
    });
  }
  function resetView() {
    setView({
      s: 1,
      tx: 0,
      ty: 0
    });
  }
  function onWheel(e) {
    e.preventDefault();
    const rect = wrapRef.current.getBoundingClientRect();
    const px = (e.clientX - rect.left) / rect.width * W;
    const py = (e.clientY - rect.top) / rect.height * H;
    setView(v => {
      const mult = e.deltaY < 0 ? 1.18 : 1 / 1.18;
      const s = Math.max(1, Math.min(7, v.s * mult));
      const k = s / v.s;
      return clampView({
        s,
        tx: px - (px - v.tx) * k,
        ty: py - (py - v.ty) * k
      });
    });
  }
  // drag to pan
  function onDown(e) {
    if (view.s <= 1) return;
    panRef.current = {
      x: e.clientX,
      y: e.clientY,
      tx: view.tx,
      ty: view.ty
    };
  }
  function onMove(e) {
    if (!panRef.current) return;
    const rect = wrapRef.current.getBoundingClientRect();
    const dx = (e.clientX - panRef.current.x) / rect.width * W;
    const dy = (e.clientY - panRef.current.y) / rect.height * H;
    setView(v => clampView({
      s: v.s,
      tx: panRef.current.tx + dx,
      ty: panRef.current.ty + dy
    }));
  }
  function onUp() {
    panRef.current = null;
  }

  // La intensidad del polígono escala con el número de INSTITUCIONES, no de
  // proyectos: un municipio puede tener un solo proyecto formalizado y aun así
  // ser donde más presencia operativa hay.
  const maxInst = useMemo(() => {
    let mx = 1;
    (munis || []).forEach(m => {
      const n = (m.instituciones || []).length;
      if (n > mx) mx = n;
    });
    return mx;
  }, [munis]);
  if (!geo || !built) {
    return /*#__PURE__*/React.createElement("div", {
      className: "map-wrap",
      style: {
        height,
        display: 'grid',
        placeItems: 'center',
        color: 'var(--fg-subtle)'
      }
    }, "Cargando mapa\u2026");
  }
  function activeFill(stat) {
    // Program/area color override (flat with slight intensity), else default purple scale
    const n = stat ? (stat.instituciones || []).length : 0;
    if (activeColor) {
      const t = Math.max(0.6, Math.min(1, 0.6 + n / maxInst * 0.4));
      return `color-mix(in srgb, ${activeColor} ${Math.round(t * 100)}%, var(--bg-elev))`;
    }
    const t = Math.max(0.45, Math.min(1, 0.45 + n / maxInst * 0.55));
    return `color-mix(in srgb, var(--map-active) ${Math.round(t * 100)}%, var(--map-active-lo))`;
  }
  function showTip(e, f) {
    const rect = wrapRef.current.getBoundingClientRect();
    const stat = statByName[f.a];
    const lines = [];
    lines.push(`<b>${f.a}</b>`);
    if (stat) {
      const nInst = (stat.instituciones || []).length;
      if (nInst) lines.push(`${nInst} ${nInst === 1 ? 'institución' : 'instituciones'}`);
      if (stat.programas && stat.programas.length) lines.push(`${stat.programas.length} ${stat.programas.length === 1 ? 'programa' : 'programas'}`);
      lines.push('Clic para ver el detalle');
    }
    setTip({
      x: e.clientX - rect.left,
      y: e.clientY - rect.top,
      html: lines.join('<br>')
    });
  }
  function titleCase(s) {
    return (s || '').toLowerCase().replace(/(^|\s|-)\p{L}/gu, c => c.toUpperCase());
  }
  return /*#__PURE__*/React.createElement("div", {
    className: "map-wrap",
    ref: wrapRef,
    style: {
      height
    }
  }, /*#__PURE__*/React.createElement("svg", {
    className: "map-svg geo",
    viewBox: `0 0 ${W} ${H}`,
    preserveAspectRatio: "xMidYMid meet",
    onWheel: onWheel,
    onMouseDown: onDown,
    onMouseMove: onMove,
    onMouseUp: onUp,
    onMouseLeave: onUp,
    style: {
      cursor: view.s > 1 ? panRef.current ? 'grabbing' : 'grab' : 'default'
    }
  }, /*#__PURE__*/React.createElement("g", {
    transform: `translate(${view.tx} ${view.ty}) scale(${view.s})`
  }, built.feats.map(f => {
    const isActive = !!f.a && activeNames.has(f.a);
    const isSelected = !!f.a && highlight && f.a === highlight;
    const isHover = hover === f.c;
    const stat = isActive ? statByName[f.a] : null;
    const fill = isSelected ? 'var(--map-selected)' : isActive ? activeFill(stat) : undefined;
    return /*#__PURE__*/React.createElement("path", {
      key: f.c,
      className: `muni ${isActive ? 'active' : 'base'} ${isSelected ? 'selected' : ''} ${isHover ? 'hover' : ''}`,
      d: f.d,
      fill: fill,
      vectorEffect: "non-scaling-stroke",
      onMouseEnter: e => {
        setHover(f.c);
        showTip(e, f);
      },
      onMouseMove: e => showTip(e, f),
      onMouseLeave: () => {
        setHover(null);
        setTip(null);
      },
      onClick: () => {
        if (isActive && onSelect) onSelect(f.a);
      },
      style: {
        cursor: isActive && onSelect ? 'pointer' : 'inherit'
      }
    });
  }), built.deps.map((f, i) => /*#__PURE__*/React.createElement("path", {
    key: 'dep' + i,
    className: "dep-outline",
    d: f.d,
    vectorEffect: "non-scaling-stroke"
  })), built.feats.filter(f => f.c2 && activeNames.has(f.a)).map(f => {
    const [cx, cy] = f.c2;
    const isHover = hover === f.c;
    const isSelected = highlight && f.a === highlight;
    return /*#__PURE__*/React.createElement("g", {
      key: 'c' + f.c,
      style: {
        pointerEvents: 'none'
      }
    }, /*#__PURE__*/React.createElement("circle", {
      cx: cx,
      cy: cy,
      r: (isHover ? 4.5 : 3.5) / view.s,
      className: `muni-dot ${isSelected ? 'sel' : ''}`,
      vectorEffect: "non-scaling-stroke"
    }), isHover && /*#__PURE__*/React.createElement("circle", {
      cx: cx,
      cy: cy,
      r: 9 / view.s,
      className: "muni-dot-halo"
    }));
  }), /*#__PURE__*/React.createElement("text", {
    className: "dep-label",
    x: W * 0.62,
    y: H * 0.42,
    style: {
      fontSize: 13 / view.s
    }
  }, "ANTIOQUIA"), /*#__PURE__*/React.createElement("text", {
    className: "dep-label",
    x: W * 0.22,
    y: H * 0.66,
    style: {
      fontSize: 13 / view.s
    }
  }, "CHOC\xD3"))), tip && /*#__PURE__*/React.createElement("div", {
    className: "tt geo-tt",
    style: {
      left: tip.x + 14,
      top: tip.y + 12
    },
    dangerouslySetInnerHTML: {
      __html: tip.html
    }
  }), /*#__PURE__*/React.createElement("div", {
    className: "map-zoom"
  }, /*#__PURE__*/React.createElement("button", {
    className: "mzb",
    title: "Acercar",
    onClick: () => zoomBy(1.4)
  }, "+"), /*#__PURE__*/React.createElement("button", {
    className: "mzb",
    title: "Alejar",
    onClick: () => zoomBy(1 / 1.4)
  }, "\u2212"), /*#__PURE__*/React.createElement("button", {
    className: "mzb reset",
    title: "Restablecer vista",
    onClick: resetView,
    disabled: view.s === 1
  }, "\u2922")), /*#__PURE__*/React.createElement("div", {
    className: "map-legend"
  }, /*#__PURE__*/React.createElement("span", {
    className: "mlg"
  }, /*#__PURE__*/React.createElement("span", {
    className: "sw active"
  }), "Municipios con presencia FMO")));
}
Object.assign(window, {
  ColombiaMap
});