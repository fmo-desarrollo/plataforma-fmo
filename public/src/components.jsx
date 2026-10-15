/* Shared UI components for the FMO tablero */

const { useState, useMemo, useEffect, useRef, Fragment } = React;

/* === Avatar === */
function Avatar({ name, size }) {
  const s = size || 24;
  const style = {
    width: s, height: s, fontSize: s * 0.42,
    background: window.avatarColor(name),
  };
  return (
    <span className="avatar" style={style} title={name}>
      {window.initials(name)}
    </span>
  );
}

function TeamStack({ leader, team, max }) {
  const m = max || 4;
  const all = [leader, ...team];
  const shown = all.slice(0, m);
  const rest = all.length - shown.length;
  return (
    <span className="team-stack">
      {shown.map((p, i) => <Avatar key={i} name={p} size={22} />)}
      {rest > 0 && (
        <span className="avatar more" style={{ width: 22, height: 22, fontSize: 9.5 }}>+{rest}</span>
      )}
    </span>
  );
}

/* === Badges === */
function HorizonBadge({ horizon }) {
  const h = window.HORIZONS[horizon];
  return (
    <span className={`badge ${horizon}`}>
      <span className="dot"></span>
      {h.short} 2026
    </span>
  );
}

function StatusBadge({ status }) {
  const label = window.STATUS_LABEL[status] || status;
  return (
    <span className={`badge ${status}`}>
      <span className="dot"></span>
      {label}
    </span>
  );
}

/* === Progress bar === */
function ProgressBar({ value, color, height }) {
  const v = Math.max(0, Math.min(100, value || 0));
  const cls = color === 'purple' ? 'progress-fill purple' :
              color === 'warn' ? 'progress-fill warn' :
              color === 'risk' ? 'progress-fill risk' :
              'progress-fill';
  return (
    <div className="progress-bar" style={{ height: height || 7 }}>
      <div className={cls} style={{ width: `${v}%` }}></div>
    </div>
  );
}

/* === Icons (inline SVG) === */
function Icon({ name, size }) {
  const s = size || 14;
  const stroke = 'currentColor';
  const sw = 1.6;
  const paths = {
    dashboard: <g><rect x="3" y="3" width="7" height="9" rx="1.5" /><rect x="14" y="3" width="7" height="5" rx="1.5" /><rect x="14" y="11" width="7" height="10" rx="1.5" /><rect x="3" y="15" width="7" height="6" rx="1.5" /></g>,
    list: <g><line x1="8" y1="6" x2="21" y2="6" /><line x1="8" y1="12" x2="21" y2="12" /><line x1="8" y1="18" x2="21" y2="18" /><circle cx="4" cy="6" r="1" fill={stroke} stroke="none" /><circle cx="4" cy="12" r="1" fill={stroke} stroke="none" /><circle cx="4" cy="18" r="1" fill={stroke} stroke="none" /></g>,
    gantt: <g><rect x="3" y="5" width="10" height="3" rx="1" /><rect x="7" y="10" width="12" height="3" rx="1" /><rect x="5" y="15" width="9" height="3" rx="1" /></g>,
    plus: <g><line x1="12" y1="5" x2="12" y2="19" /><line x1="5" y1="12" x2="19" y2="12" /></g>,
    pencil: <g><path d="M12 20h9" /><path d="M16.5 3.5a2.1 2.1 0 0 1 3 3L7 19l-4 1 1-4 12.5-12.5z" /></g>,
    search: <g><circle cx="11" cy="11" r="6" /><line x1="20" y1="20" x2="16" y2="16" /></g>,
    chevron: <g><polyline points="9 18 15 12 9 6" /></g>,
    chevronLeft: <g><polyline points="15 18 9 12 15 6" /></g>,
    trash: <g><polyline points="3 6 5 6 21 6" /><path d="M19 6l-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6" /><path d="M10 11v6M14 11v6" /><path d="M9 6V4a2 2 0 0 1 2-2h2a2 2 0 0 1 2 2v2" /></g>,
    settings: <g><circle cx="12" cy="12" r="3" /><path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 1 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 1 1-4 0v-.09a1.65 1.65 0 0 0-1-1.51 1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 1 1-2.83-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 1 1 0-4h.09a1.65 1.65 0 0 0 1.51-1 1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 1 1 2.83-2.83l.06.06a1.65 1.65 0 0 0 1.82.33h.01a1.65 1.65 0 0 0 1-1.51V3a2 2 0 0 1 4 0v.09a1.65 1.65 0 0 0 1 1.51h.01a1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 1 1 2.83 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82v.01a1.65 1.65 0 0 0 1.51 1H21a2 2 0 1 1 0 4h-.09a1.65 1.65 0 0 0-1.51 1z" /></g>,
    download: <g><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" /><polyline points="7 10 12 15 17 10" /><line x1="12" y1="15" x2="12" y2="3" /></g>,
    target: <g><circle cx="12" cy="12" r="9" /><circle cx="12" cy="12" r="5" /><circle cx="12" cy="12" r="1.5" fill={stroke} stroke="none" /></g>,
    target2: <g><circle cx="12" cy="12" r="9" /><path d="M8.5 12.2l2.3 2.3 4.5-4.8" /></g>,
    flag: <g><line x1="4" y1="22" x2="4" y2="15" /><path d="M4 15l5-2 5 2 5-2v-9l-5 2-5-2-5 2v9z" /></g>,
    user: <g><circle cx="12" cy="8" r="4" /><path d="M4 21v-1a6 6 0 0 1 6-6h4a6 6 0 0 1 6 6v1" /></g>,
    check: <g><polyline points="20 6 9 17 4 12" /></g>,
    arrowUp: <g><line x1="12" y1="19" x2="12" y2="5" /><polyline points="5 12 12 5 19 12" /></g>,
    edit: <g><path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7" /><path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z" /></g>,
    folder: <g><path d="M22 19a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h5l2 3h9a2 2 0 0 1 2 2z" /></g>,
    layers: <g><polygon points="12 2 2 7 12 12 22 7 12 2" /><polyline points="2 17 12 22 22 17" /><polyline points="2 12 12 17 22 12" /></g>,
    sun: <g><circle cx="12" cy="12" r="4" /><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4" /></g>,
    moon: <g><path d="M21 12.8A9 9 0 1111.2 3a7 7 0 009.8 9.8z" /></g>,
    sliders: <g><line x1="4" y1="21" x2="4" y2="14" /><line x1="4" y1="10" x2="4" y2="3" /><line x1="12" y1="21" x2="12" y2="12" /><line x1="12" y1="8" x2="12" y2="3" /><line x1="20" y1="21" x2="20" y2="16" /><line x1="20" y1="12" x2="20" y2="3" /><line x1="1" y1="14" x2="7" y2="14" /><line x1="9" y1="8" x2="15" y2="8" /><line x1="17" y1="16" x2="23" y2="16" /></g>,
    map: <g><path d="M12 21s-7-7.5-7-13a7 7 0 0114 0c0 5.5-7 13-7 13z" /><circle cx="12" cy="8" r="2.5" /></g>,
    people: <g><circle cx="9" cy="8" r="3.5" /><path d="M3 21v-1a5 5 0 015-5h2a5 5 0 015 5v1" /><path d="M16 4.5a3.5 3.5 0 010 7" /><path d="M19 21v-1a5 5 0 00-3-4.6" /></g>,
    report: <g><path d="M9 3h6l3 3v15H6V3z" /><path d="M9 9h6M9 13h6M9 17h4" /></g>,
    grid: <g><rect x="3" y="3" width="7" height="7" rx="1.5" /><rect x="14" y="3" width="7" height="7" rx="1.5" /><rect x="3" y="14" width="7" height="7" rx="1.5" /><rect x="14" y="14" width="7" height="7" rx="1.5" /></g>,
    home: <g><path d="M3 11l9-8 9 8" /><path d="M5 9.5V21h14V9.5" /></g>,
    bell: <g><path d="M18 8a6 6 0 0 0-12 0c0 7-3 9-3 9h18s-3-2-3-9" /><path d="M13.7 21a2 2 0 0 1-3.4 0" /></g>,
    link: <g><path d="M10 13a5 5 0 0 0 7.54.54l3-3a5 5 0 0 0-7.07-7.07l-1.72 1.71" /><path d="M14 11a5 5 0 0 0-7.54-.54l-3 3a5 5 0 0 0 7.07 7.07l1.71-1.71" /></g>,
    external: <g><path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6" /><polyline points="15 3 21 3 21 9" /><line x1="10" y1="14" x2="21" y2="3" /></g>,
    megaphone: <g><path d="M3 11v2a1 1 0 0 0 1 1h2l4 4V6L6 10H4a1 1 0 0 0-1 1z" /><path d="M14 7s2 1.5 2 5-2 5-2 5" /><path d="M18 4s3 2.5 3 8-3 8-3 8" /></g>,
    heart: <g><path d="M20.8 5.6a5 5 0 0 0-7.1 0L12 7.3l-1.7-1.7a5 5 0 1 0-7.1 7.1L12 21l8.8-8.3a5 5 0 0 0 0-7.1z" /></g>,
    check2: <g><polyline points="20 6 9 17 4 12" /></g>,
    wrench: <g><path d="M14.7 6.3a4 4 0 0 1-5.4 5.4L4 17v3h3l5.3-5.3a4 4 0 0 1 5.4-5.4l-2.6 2.6-2-2 2.6-2.6z" /></g>,
    chat: <g><path d="M21 11.5a8.38 8.38 0 0 1-4.8 7.6 8.5 8.5 0 0 1-9.4-1.2L3 19l1.1-3.8A8.38 8.38 0 0 1 3 11.5a8.5 8.5 0 0 1 8.5-8.5h.5a8.48 8.48 0 0 1 9 8.5z" /></g>,
    send: <g><line x1="22" y1="2" x2="11" y2="13" /><polygon points="22 2 15 22 11 13 2 9 22 2" /></g>,
    alert: <g><path d="M10.3 3.9 1.8 18a2 2 0 0 0 1.7 3h17a2 2 0 0 0 1.7-3L13.7 3.9a2 2 0 0 0-3.4 0z" /><line x1="12" y1="9" x2="12" y2="13" /><circle cx="12" cy="17" r="0.6" fill={stroke} /></g>,
  };
  return (
    <svg width={s} height={s} viewBox="0 0 24 24" fill="none" stroke={stroke} strokeWidth={sw} strokeLinecap="round" strokeLinejoin="round">
      {paths[name] || null}
    </svg>
  );
}

/* === Sidebar === */
function Sidebar({ view, setView, initiatives, horizonFilter, setHorizonFilter }) {
  const horizonCounts = useMemo(() => {
    const c = { all: initiatives.length, julio: 0, octubre: 0, diciembre: 0 };
    initiatives.forEach(i => { c[i.horizon] = (c[i.horizon] || 0) + 1; });
    return c;
  }, [initiatives]);

  return (
    <aside className="sidebar">
      <div className="brand">
        <img src={(window.__resources && window.__resources.logoLegacy) || "assets/logo-fmo.png"} alt="Fundación Marina Orth" />
        <div className="subline">Iniciativas estratégicas 2026</div>
      </div>

      <div className="nav-section">Navegación</div>
      <button className={`nav-item ${view === 'dashboard' ? 'active' : ''}`} onClick={() => setView('dashboard')}>
        <span className="nav-icon"><Icon name="dashboard" /></span>
        Tablero general
      </button>
      <button className={`nav-item ${view === 'list' ? 'active' : ''}`} onClick={() => setView('list')}>
        <span className="nav-icon"><Icon name="list" /></span>
        Iniciativas
        <span className="nav-count">{initiatives.length}</span>
      </button>

      <div className="nav-section">Olas / Horizontes</div>
      <button className={`nav-item ${horizonFilter === 'all' ? 'active' : ''}`} onClick={() => { setHorizonFilter('all'); setView('list'); }}>
        <span className="nav-icon"><Icon name="layers" /></span>
        Todas las olas
        <span className="nav-count">{horizonCounts.all}</span>
      </button>
      <button className={`nav-item ${horizonFilter === 'julio' ? 'active' : ''}`} onClick={() => { setHorizonFilter('julio'); setView('list'); }}>
        <span className="nav-icon" style={{ color: '#abd037' }}><Icon name="flag" /></span>
        Ola 1 · Julio
        <span className="nav-count">{horizonCounts.julio}</span>
      </button>
      <button className={`nav-item ${horizonFilter === 'octubre' ? 'active' : ''}`} onClick={() => { setHorizonFilter('octubre'); setView('list'); }}>
        <span className="nav-icon" style={{ color: '#7b2cbf' }}><Icon name="flag" /></span>
        Ola 2 · Octubre
        <span className="nav-count">{horizonCounts.octubre}</span>
      </button>
      <button className={`nav-item ${horizonFilter === 'diciembre' ? 'active' : ''}`} onClick={() => { setHorizonFilter('diciembre'); setView('list'); }}>
        <span className="nav-icon"><Icon name="flag" /></span>
        Ola 3 · Diciembre
        <span className="nav-count">{horizonCounts.diciembre}</span>
      </button>

      <div className="sidebar-footer">
        Vista al 14 May 2026<br />
        FMO · Planeación 2026
      </div>
    </aside>
  );
}

/* === Topbar === */
function Topbar({ title, crumb, query, setQuery, actions }) {
  return (
    <header className="topbar">
      <div className="topbar-title">
        {crumb && <span className="crumb">{crumb}</span>}
        <h1>{title}</h1>
      </div>
      <div className="topbar-right">
        {query !== undefined && (
          <div className="search">
            <Icon name="search" size={14} />
            <input placeholder="Buscar iniciativa…" value={query} onChange={e => setQuery(e.target.value)} />
          </div>
        )}
        {actions}
        <Avatar name="FMO" size={28} />
      </div>
    </header>
  );
}

Object.assign(window, {
  Avatar, TeamStack, HorizonBadge, StatusBadge, ProgressBar, Icon, Sidebar, Topbar
});
