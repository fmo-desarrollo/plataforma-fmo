// GET /api/export/proyectos — exportación de SOLO LECTURA para Cierres FMO (Lovable).
// 12-11-2026. No usa Cloudflare Access: _middleware.js deja pasar esta ruta y la
// protección es la cabecera `x-visorth-key`, comparada con el secreto
// VISORTH_EXPORT_KEY (variable cifrada de Pages; nunca en el repositorio).
// Solo cantidades: ningún nombre ni dato personal de estudiantes ni de profesionales.
// Reglas acordadas con Desarrollo Institucional:
// - visorth_id: id permanente del proyecto (PROYECTOS_IDS / campo `id`).
// - Solo asignaciones vigentes (no cerradas y dentro de las fechas del proyecto).
// - Sede = institución + municipio de un proyecto; `institucion` = el nombre
//   registrado; `sede` = null (la plataforma no separa sede de institución).
// - estudiantes_inscritos = cupos de las asignaciones (primaria + secundaria, sin docentes).
// - HSE y HPV = «Habilidades Socioemocionales y para la Vida» (manual de marca).
import { PROYECTOS_IDS, PARRILLA_TO_FORMAL, PROYECTOS_RENOMBRADOS, DEPARTAMENTOS } from '../../_exportacion.js';

const CABECERAS = { 'content-type': 'application/json; charset=utf-8', 'cache-control': 'no-store' };
const responder = (data, status = 200) => new Response(JSON.stringify(data), { status, headers: CABECERAS });

const PROGRAMAS = {
  'robotica': 'Robótica', 'nuevas tecnologias': 'Nuevas Tecnologías', 'teachlabs': 'TeachLabs',
  'hse': 'Habilidades Socioemocionales y para la Vida', 'hpv': 'Habilidades Socioemocionales y para la Vida',
  'ingles': 'Inglés',
};
const ORDEN = ['Robótica', 'Nuevas Tecnologías', 'TeachLabs', 'Habilidades Socioemocionales y para la Vida', 'Inglés'];
const nk = s => String(s || '').toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/\s+/g, ' ').trim();
const slug = s => nk(s).replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
const programa = p => PROGRAMAS[nk(p)] || (p ? String(p) : null);
const ordenar = arr => [...new Set(arr.filter(Boolean))].sort((a, b) => (ORDEN.indexOf(a) + 1 || 99) - (ORDEN.indexOf(b) + 1 || 99));
const hoyISO = () => new Date().toISOString().slice(0, 10);

// Compara la clave en tiempo constante (sobre el hash, para no filtrar su largo).
async function claveValida(dada, esperada) {
  if (!dada || !esperada) return false;
  const enc = new TextEncoder();
  const [a, b] = await Promise.all([crypto.subtle.digest('SHA-256', enc.encode(dada)), crypto.subtle.digest('SHA-256', enc.encode(esperada))]);
  const x = new Uint8Array(a), y = new Uint8Array(b);
  let dif = 0; for (let i = 0; i < x.length; i++) dif |= x[i] ^ y[i];
  return dif === 0;
}

export function construirExportacion(op, ahora = new Date()) {
  const formales = Array.isArray(op && op.formalProjects) ? op.formalProjects : [];
  const asignaciones = Array.isArray(op && op.projects) ? op.projects : [];
  // Renombres: los de la lista base y los hechos en la app (D1).
  const REN = { ...PROYECTOS_RENOMBRADOS, ...((op && op.renombres) || {}) };
  const actual = n => { let x = n, g = 0; while (x && REN[x] && REN[x] !== x && g++ < 20) x = REN[x]; return x; };
  const idDe = p => {
    if (p.id) return String(p.id);
    if (PROYECTOS_IDS[p.name]) return PROYECTOS_IDS[p.name];
    const s = Object.keys(PROYECTOS_IDS).find(k => actual(k) === p.name);
    return s ? PROYECTOS_IDS[s] : 'proy-' + slug(p.name);
  };
  const formalDe = a => {
    if (a.proyectoFormal === null) return null;              // «Sin proyecto» elegido a mano
    const raw = a.proyectoFormal !== undefined ? a.proyectoFormal : (PARRILLA_TO_FORMAL[a.proyecto] !== undefined ? PARRILLA_TO_FORMAL[a.proyecto] : a.proyecto);
    return raw ? actual(raw) : null;
  };
  const hoy = ahora.toISOString().slice(0, 10);
  const vigentePorFechas = p => (!p.inicio || p.inicio <= hoy) && (!p.fin || p.fin >= hoy);
  const departamento = m => DEPARTAMENTOS[m] || DEPARTAMENTOS[Object.keys(DEPARTAMENTOS).find(k => nk(k) === nk(m))] || null;
  const inscritos = a => {
    const doc = Number(a.docentes) || 0;
    return ((Number(a.primaria) || 0) + (Number(a.secundaria) || 0)) || Math.max(0, (Number(a.estudiantes) || 0) - doc);
  };

  const porNombre = new Map(formales.map(p => [nk(p.name), p]));
  const sedesPorProyecto = new Map();
  asignaciones.forEach(a => {
    if (!a || a.estado === 'Cerrado' || !String(a.institucion || '').trim()) return;
    const f = formalDe(a); const p = f && porNombre.get(nk(f));
    if (!p || !vigentePorFechas(p)) return;
    const id = idDe(p);
    const lista = sedesPorProyecto.get(id) || new Map();
    const inst = String(a.institucion).trim(), muni = String(a.municipio || '').trim();
    const llave = nk(muni) + '|' + nk(inst);
    const s = lista.get(llave) || { visorth_sede_id: `${id}--${slug(muni) || 'sin-municipio'}--${slug(inst)}`,
      municipio: muni || null, departamento: muni ? departamento(muni) : null, institucion: inst, sede: null, programas: [], estudiantes_inscritos: 0 };
    s.programas.push(programa(a.programa));
    s.estudiantes_inscritos += inscritos(a);
    lista.set(llave, s); sedesPorProyecto.set(id, lista);
  });

  const proyectos = formales.map(p => {
    const id = idDe(p);
    const sedes = [...((sedesPorProyecto.get(id) || new Map()).values())]
      .map(s => ({ ...s, programas: ordenar(s.programas) }))
      .sort((a, b) => String(a.municipio).localeCompare(String(b.municipio), 'es') || a.institucion.localeCompare(b.institucion, 'es'));
    const aliados = (p.aliados || []).filter(Boolean);
    return {
      visorth_id: id,
      nombre: p.name || null,
      aliado: aliados.length ? aliados.join(', ') : null,
      programas: ordenar([...sedes.flatMap(s => s.programas), ...(p.programas || []).map(programa)]),
      fecha_inicio: p.inicio || null,
      fecha_fin: p.fin || null,
      sedes,
    };
  });
  return { generado_en: ahora.toISOString(), proyectos };
}

export async function onRequestGet({ request, env }) {
  if (!(await claveValida(request.headers.get('x-visorth-key'), env.VISORTH_EXPORT_KEY))) {
    return responder({ error: 'no autorizado' }, 401);
  }
  const fila = await env.DB.prepare('SELECT valor FROM datos WHERE clave = ?1').bind('fmo-operativo-v1').first();
  let op = null;
  try { op = fila ? JSON.parse(fila.valor) : null; } catch (e) { op = null; }
  return responder(construirExportacion(op || {}));
}

// Cualquier otro método: no existe (es de solo lectura).
export async function onRequest() {
  return responder({ error: 'solo lectura: use GET' }, 405);
}
