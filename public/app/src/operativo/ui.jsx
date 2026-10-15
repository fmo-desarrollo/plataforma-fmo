// UI primitives: icons, tag helpers, modal, etc.

const MOIcon = {
  dashboard: () => <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><rect x="3" y="3" width="7" height="9"/><rect x="14" y="3" width="7" height="5"/><rect x="14" y="12" width="7" height="9"/><rect x="3" y="16" width="7" height="5"/></svg>,
  program: () => <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M4 6h16M4 12h16M4 18h16"/></svg>,
  project: () => <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M3 7l9-4 9 4-9 4-9-4z"/><path d="M3 12l9 4 9-4"/><path d="M3 17l9 4 9-4"/></svg>,
  muni: () => <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M12 21s-7-7.5-7-13a7 7 0 0114 0c0 5.5-7 13-7 13z"/><circle cx="12" cy="8" r="2.5"/></svg>,
  prof: () => <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><circle cx="12" cy="8" r="4"/><path d="M4 21c0-4 4-6 8-6s8 2 8 6"/></svg>,
  report: () => <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M9 3h6l3 3v15H6V3z"/><path d="M9 9h6M9 13h6M9 17h4"/></svg>,
  plus: () => <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M12 5v14M5 12h14"/></svg>,
  search: () => <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><circle cx="11" cy="11" r="7"/><path d="m21 21-4.35-4.35"/></svg>,
  filter: () => <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M3 5h18l-7 8v6l-4 2v-8z"/></svg>,
  sun: () => <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.93 4.93l1.41 1.41M17.66 17.66l1.41 1.41M2 12h2M20 12h2M4.93 19.07l1.41-1.41M17.66 6.34l1.41-1.41"/></svg>,
  moon: () => <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M21 12.8A9 9 0 1111.2 3a7 7 0 009.8 9.8z"/></svg>,
  chev: () => <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M6 9l6 6 6-6"/></svg>,
  x: () => <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M18 6L6 18M6 6l12 12"/></svg>,
  check: () => <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M20 6L9 17l-5-5"/></svg>,
  upload: () => <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M12 3v14M5 10l7-7 7 7M5 21h14"/></svg>,
  sliders: () => <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M4 6h10M18 6h2M4 12h4M12 12h8M4 18h14M18 18h2"/><circle cx="16" cy="6" r="2"/><circle cx="10" cy="12" r="2"/><circle cx="16" cy="18" r="2"/></svg>,
  grip: () => <svg viewBox="0 0 24 24" fill="currentColor"><circle cx="9" cy="6" r="1.5"/><circle cx="15" cy="6" r="1.5"/><circle cx="9" cy="12" r="1.5"/><circle cx="15" cy="12" r="1.5"/><circle cx="9" cy="18" r="1.5"/><circle cx="15" cy="18" r="1.5"/></svg>,
  trash: () => <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M3 6h18M19 6l-1 14a2 2 0 01-2 2H8a2 2 0 01-2-2L5 6M10 11v6M14 11v6M9 6V4a2 2 0 012-2h2a2 2 0 012 2v2"/></svg>,
  pencil: () => <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M12 20h9"/><path d="M16.5 3.5a2.1 2.1 0 0 1 3 3L7 19l-4 1 1-4 12.5-12.5z"/></svg>,
};

/* Ícono oficial del programa (manual de marca). Círculo de color con el
   pictograma en blanco; se sirve desde assets/ic-*.png. */
function ProgramIcon({ programa, size = 18, title }) {
  const meta = window.PROGRAM_META[programa] || {};
  if (!meta.iconFile) return <ProgramDot programa={programa} size={Math.round(size * 0.55)} />;
  const src = (window.__resources && window.__resources[meta.icon]) || meta.iconFile;
  return <img src={src} alt="" title={title} width={size} height={size} style={{ width: size, height: size, flexShrink: 0, display: 'inline-block', borderRadius: '50%' }} />;
}
function ProgramTag({ programa, small }) {
  const meta = window.PROGRAM_META[programa] || { slug: '', color: '#888' };
  return <span className={`tag ${meta.slug} ${meta.iconFile ? 'has-ic' : ''}`}>{meta.iconFile && <ProgramIcon programa={programa} size={15} />}{programa}</span>;
}
function EstadoAsignacion({ estado }) {
  const e = estado || 'En negociación de fechas';
  const k = window.ESTADO_ASIG_BADGE ? window.ESTADO_ASIG_BADGE(e) : '';
  return <span className={`badge ${k}`}>{e}</span>;
}
function ProgramDot({ programa, size=10 }) {
  const meta = window.PROGRAM_META[programa] || { color: '#888' };
  return <span style={{width:size, height:size, borderRadius:'50%', background:meta.color, display:'inline-block', flexShrink:0}} />;
}

function Modal({ open, onClose, title, children, size }) {
  if (!open) return null;
  return (
    <div className="modal-bg" onClick={onClose}>
      <div className="modal" style={size==='xl'?{maxWidth:980}:size==='lg'?{maxWidth:720}:{}} onClick={e => e.stopPropagation()}>
        <div className="modal-header">
          <h3 className="modal-title">{title}</h3>
          <button className="icon-btn" onClick={onClose}><MOIcon.x /></button>
        </div>
        {children}
      </div>
    </div>
  );
}

function MOAvatar({ name, size=24, color }) {
  const initials = (name||'').split(' ').filter(Boolean).slice(0,2).map(s => s[0]).join('').toUpperCase();
  // Stable color from name
  const hash = [...(name||'x')].reduce((a,c) => a + c.charCodeAt(0), 0);
  const colors = ['#E0321C','#0A3C63','#2CACD0','#7b2cbf','#F4C400','#abd037'];
  const bg = color || colors[hash % colors.length];
  return <span style={{width:size, height:size, borderRadius:'50%', background:bg, color:'white', fontSize:size*0.38, fontWeight:600, display:'inline-grid', placeItems:'center', flexShrink:0}}>{initials}</span>;
}

function StatBlock({ label, value, sub, color, unit }) {
  // Los números se formatean con separador de miles igual que en Inicio y
  // Metas, para que la misma cifra no se lea "6395" en una pantalla y
  // "6.395" en la otra.
  const shown = typeof value === 'number' ? value.toLocaleString('es-CO') : value;
  return (
    <div className="kpi">
      {color && <div className="kpi-accent" style={{background: color}} />}
      <div className="kpi-label">{label}</div>
      <div className="kpi-value">{shown}{unit && <small>{unit}</small>}</div>
      {sub && <div className="kpi-sub">{sub}</div>}
    </div>
  );
}

Object.assign(window, { MOIcon, ProgramTag, ProgramIcon, EstadoAsignacion, ProgramDot, Modal, MOAvatar, StatBlock });
