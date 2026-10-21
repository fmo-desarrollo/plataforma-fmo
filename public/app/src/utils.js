/* Utilities — date math, progress, status helpers */

/* Fecha real de hoy (al mediodía, para que los cálculos por día no dependan de la hora).
   Hasta el 21-10-2026 era fija (14-may-2026) para la demostración del diseño. */
const TODAY = (() => { const d = new Date(); d.setHours(12, 0, 0, 0); return d; })();

function parseDate(s) {
  if (!s) return null;
  if (s instanceof Date) return s;
  return new Date(s + (s.length === 10 ? 'T12:00:00' : ''));
}

function fmtDate(s, opts = {}) {
  const d = parseDate(s);
  if (!d) return '—';
  const months = ['Ene','Feb','Mar','Abr','May','Jun','Jul','Ago','Sep','Oct','Nov','Dic'];
  if (opts.short) return `${d.getDate()} ${months[d.getMonth()]}`;
  return `${d.getDate()} ${months[d.getMonth()]} ${d.getFullYear()}`;
}

function daysBetween(a, b) {
  const da = parseDate(a), db = parseDate(b);
  if (!da || !db) return 0;
  return Math.round((db - da) / (1000 * 60 * 60 * 24));
}

function addDays(d, n) {
  const out = new Date(parseDate(d));
  out.setDate(out.getDate() + n);
  return out;
}

/* Weighted progress of an initiative */
function initiativeProgress(initiative) {
  const totalWeight = initiative.activities.reduce((s, a) => s + (Number(a.weight) || 0), 0);
  if (totalWeight === 0) return 0;
  const weighted = initiative.activities.reduce(
    (s, a) => s + (Number(a.weight) || 0) * (Number(a.progress) || 0) / 100, 0
  );
  return (weighted / totalWeight) * 100;
}

/* Activity status logic */
function activityStatus(a) {
  if ((a.progress || 0) >= 100) return 'completed';
  const pEnd = parseDate(a.plannedEnd);
  if (pEnd && pEnd < TODAY && (a.progress || 0) < 100) return 'risk';

  // expected progress = days elapsed / total days
  const pStart = parseDate(a.plannedStart);
  if (!pStart || !pEnd) return 'idle';
  if (TODAY < pStart) return 'idle';
  const total = daysBetween(pStart, pEnd) || 1;
  const elapsed = daysBetween(pStart, TODAY);
  const expected = Math.min(100, Math.max(0, (elapsed / total) * 100));
  const actual = a.progress || 0;
  if (actual < expected - 15) return 'warn';
  return 'progress';
}

/* Initiative status — derived from activities + dates */
function initiativeStatus(ini) {
  const p = initiativeProgress(ini);
  const hDate = parseDate(window.HORIZONS[ini.horizon].date);
  if (p >= 100) return 'completed';
  // expected progress based on time from Jan 15 to horizon
  const planStart = new Date('2026-01-15T12:00:00');
  const total = daysBetween(planStart, hDate) || 1;
  const elapsed = Math.max(0, daysBetween(planStart, TODAY));
  const expected = Math.min(100, (elapsed / total) * 100);
  if (TODAY > hDate) return 'risk';
  if (p < expected - 18) return 'risk';
  if (p < expected - 8) return 'warn';
  return 'progress';
}

const STATUS_LABEL = {
  completed: 'Completada',
  progress:  'En curso',
  warn:      'Atención',
  risk:      'Atrasada',
  idle:      'No iniciada',
};

function objectiveById(id) {
  return window.STRATEGIC_OBJECTIVES.find(o => o.id === id);
}

function avatarColor(name) {
  const palette = ['#7b2cbf', '#abd037', '#5B5F6A', '#1F8A5B', '#A66100', '#2A6FDB', '#C0392B'];
  let h = 0;
  for (let i = 0; i < name.length; i++) h = (h * 31 + name.charCodeAt(i)) >>> 0;
  return palette[h % palette.length];
}

function initials(name) {
  return name.split(/\s+/).slice(0, 2).map(p => p[0]).join('').toUpperCase();
}

/* Date-range helpers for Gantt */
function monthSpan(startDate, endDate) {
  const out = [];
  const cur = new Date(startDate.getFullYear(), startDate.getMonth(), 1);
  const end = new Date(endDate.getFullYear(), endDate.getMonth(), 1);
  while (cur <= end) {
    out.push(new Date(cur));
    cur.setMonth(cur.getMonth() + 1);
  }
  return out;
}

function daysInMonth(d) {
  return new Date(d.getFullYear(), d.getMonth() + 1, 0).getDate();
}

/* KPI normalization — legacy KPIs were plain strings; normalize to objects
   { id, name, meta, progress, evidencia }. Idempotent. */
function normalizeKpi(k, idx) {
  if (typeof k === 'string') {
    return { id: 'k' + idx, name: k, meta: '', progress: 0, evidencia: '' };
  }
  return {
    id: k.id || ('k' + idx),
    name: k.name || '',
    meta: k.meta || '',
    progress: Number(k.progress) || 0,
    evidencia: k.evidencia || '',
  };
}
function normalizeKpis(kpis) {
  return (kpis || []).map(normalizeKpi);
}
function kpiAvg(kpis) {
  const arr = normalizeKpis(kpis);
  if (!arr.length) return 0;
  return arr.reduce((s, k) => s + (Number(k.progress) || 0), 0) / arr.length;
}

/* Cross-reference helpers: initiatives ↔ specific objectives */
function areaMetaById(areaId) {
  return (window.OBJETIVOS_AREAS || []).find(a => a.id === areaId) || null;
}
function objLinksFor(iniId) {
  return (window.INITIATIVE_OBJECTIVE_LINKS || {})[iniId] || [];
}
/* Initiatives that directly contribute to a specific objective id */
function initiativesForObjective(objId, initiatives) {
  return (initiatives || []).filter(i => objLinksFor(i.id).includes(objId));
}
/* Objectives (with their area) a given initiative contributes to.
   Walks the live `objetivos` (areas) so it reflects edits. */
function objectivesForInitiative(iniId, areas) {
  const ids = objLinksFor(iniId);
  if (!ids.length) return [];
  const out = [];
  (areas || []).forEach(ar => {
    (ar.objetivos || []).forEach(o => {
      if (ids.includes(o.id)) out.push({ area: ar, obj: o });
    });
  });
  return out;
}
/* Areas a given initiative touches (derived from its objective links) */
function areasForInitiative(iniId, areas) {
  const pairs = objectivesForInitiative(iniId, areas || window.OBJETIVOS_AREAS);
  const seen = {};
  const out = [];
  pairs.forEach(({ area }) => { if (!seen[area.id]) { seen[area.id] = 1; out.push(area); } });
  return out;
}

Object.assign(window, {
  TODAY, parseDate, fmtDate, daysBetween, addDays,
  initiativeProgress, activityStatus, initiativeStatus, STATUS_LABEL,
  objectiveById, avatarColor, initials, monthSpan, daysInMonth,
  normalizeKpi, normalizeKpis, kpiAvg,
  areaMetaById, objLinksFor, initiativesForObjective, objectivesForInitiative, areasForInitiative,
});
