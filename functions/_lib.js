// Utilidades comunes de las funciones del servidor (Cloudflare Pages Functions).
import { ROLES, ELIMINADOR, GESTORES } from './_usuarios.js';

export const json = (data, status = 200) => new Response(JSON.stringify(data), {
  status, headers: { 'content-type': 'application/json; charset=utf-8', 'cache-control': 'no-store' },
});

/* Verifica el token firmado que Cloudflare Access añade a cada petición
   (cabecera Cf-Access-Jwt-Assertion). Sin esta verificación, cualquiera podría
   llamar a la dirección *.pages.dev (que Access no protege) inventando la
   cabecera del correo. Necesita ACCESS_EQUIPO (p. ej. "fmo.cloudflareaccess.com")
   y ACCESS_AUD (Application Audience Tag de la aplicación en Zero Trust).
   Devuelve el correo verificado o null. */
let certs = null, certsHasta = 0;
const b64url = s => Uint8Array.from(atob(s.replace(/-/g, '+').replace(/_/g, '/') + '==='.slice((s.length + 3) % 4)), c => c.charCodeAt(0));
async function llaves(equipo) {
  if (certs && Date.now() < certsHasta) return certs;
  const r = await fetch(`https://${equipo}/cdn-cgi/access/certs`);
  if (!r.ok) throw new Error('certs ' + r.status);
  certs = (await r.json()).keys || [];
  certsHasta = Date.now() + 3600000;
  return certs;
}
export async function correoVerificado(request, env) {
  const token = request.headers.get('Cf-Access-Jwt-Assertion') || '';
  const equipo = String(env.ACCESS_EQUIPO || '').replace(/^https?:\/\//, '').replace(/\/.*$/, '');
  if (!token || !equipo || !env.ACCESS_AUD) return null;
  try {
    const [h, p, s] = token.split('.');
    const cab = JSON.parse(new TextDecoder().decode(b64url(h)));
    const jwk = (await llaves(equipo)).find(k => k.kid === cab.kid);
    if (!jwk || cab.alg !== 'RS256') return null;
    const llave = await crypto.subtle.importKey('jwk', jwk, { name: 'RSASSA-PKCS1-v1_5', hash: 'SHA-256' }, false, ['verify']);
    const ok = await crypto.subtle.verify('RSASSA-PKCS1-v1_5', llave, b64url(s), new TextEncoder().encode(h + '.' + p));
    if (!ok) return null;
    const d = JSON.parse(new TextDecoder().decode(b64url(p)));
    const aud = Array.isArray(d.aud) ? d.aud : [d.aud];
    if (!aud.includes(env.ACCESS_AUD) || d.iss !== `https://${equipo}` || !(d.exp * 1000 > Date.now())) return null;
    return String(d.email || '').toLowerCase() || null;
  } catch (e) { return null; }
}

/* Usuarios: la base está horneada en _usuarios.js (desde src/data_usuarios.js);
   la pantalla Administración → Usuarios guarda en D1 (clave fmo-usuarios-v1)
   solo los cambios: { cambios: { correo: { nombre, correo, rol, cargo, activo } } }.
   La cuenta ELIMINADOR nunca se desactiva ni cambia de perfil. */
export const CLAVE_USUARIOS = 'fmo-usuarios-v1';
export const PERFILES = ['admin', 'direccion', 'coord', 'prof', 'junta'];
export { ELIMINADOR, GESTORES };
export async function rolesActuales(env) {
  const roles = { ...ROLES };
  try {
    const fila = await env.DB.prepare('SELECT valor FROM datos WHERE clave = ?1').bind(CLAVE_USUARIOS).first();
    const cambios = (fila && JSON.parse(fila.valor).cambios) || {};
    for (const [correo, c] of Object.entries(cambios)) {
      const k = String(correo).toLowerCase();
      if (k === ELIMINADOR || !c) continue;
      if (c.activo === false) delete roles[k];
      else if (PERFILES.includes(c.rol)) roles[k] = c.rol;
    }
  } catch (e) { /* sin D1 o dato dañado: solo la base */ }
  return roles;
}
/* Valida el valor que la pantalla de Usuarios quiere guardar. Devuelve un texto
   de error o null si está bien. */
export function validarUsuarios(valor) {
  let o;
  try { o = JSON.parse(valor); } catch (e) { return 'no es JSON'; }
  if (!o || typeof o !== 'object' || !o.cambios || typeof o.cambios !== 'object' || Array.isArray(o.cambios)) return 'falta "cambios"';
  const lista = Object.entries(o.cambios);
  if (lista.length > 500) return 'demasiados usuarios';
  for (const [correo, c] of lista) {
    if (correo !== String(correo).toLowerCase() || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(correo) || correo.length > 120) return 'correo inválido: ' + correo;
    if (!c || typeof c !== 'object' || c.correo !== correo) return 'datos inválidos para ' + correo;
    if (correo === ELIMINADOR) return 'la cuenta de administración principal no se puede modificar';
    if (!PERFILES.includes(c.rol)) return 'perfil inválido para ' + correo;
    if (typeof c.activo !== 'boolean') return 'estado inválido para ' + correo;
    if (typeof c.nombre !== 'string' || !c.nombre.trim() || c.nombre.length > 120) return 'nombre inválido para ' + correo;
    if (c.cargo != null && (typeof c.cargo !== 'string' || c.cargo.length > 160)) return 'cargo inválido para ' + correo;
  }
  return null;
}

/* Plantillas de correo (Administración → Correos): solo ELIMINADOR. */
export const CLAVE_PLANTILLAS = 'fmo-plantillas-v1';
// Ediciones de Metas 2026 (indicador, valor, responsables…): solo ELIMINADOR.
export const CLAVE_METAS = 'fmo-metas-edits-v1';

/* Lectura por perfil (20-10-2026). Cada perfil recibe solo lo que puede ver:
   - Claves de D1 que GET /api/datos no entrega a ciertos perfiles.
   - Archivos de /app/src/ con datos que solo algunos perfiles ven; a los demás
     _middleware.js les entrega una versión vacía.
   Inicio y los dashboards (Junta, Profesionales) necesitan el resto completo. */
export const CLAVES_OCULTAS = {
  junta: ['fmo-plantillas-v1'],
  prof: ['fmo-plantillas-v1'],
};
export const ARCHIVOS_RESTRINGIDOS = {
  '/app/src/data_ingresos.js': { perfiles: ['admin', 'direccion', 'coord'], vacio: 'window.INGRESOS_2026 = null;\n' },
};
export function validarPlantillas(valor) {
  let o;
  try { o = JSON.parse(valor); } catch (e) { return 'no es JSON'; }
  if (!o || typeof o !== 'object' || Array.isArray(o)) return 'formato inválido';
  for (const [k, v] of Object.entries(o)) {
    if (k === 'firma') { if (typeof v !== 'string' || v.length > 1000) return 'firma inválida'; continue; }
    if (!['nueva', 'actualizada', 'retirada'].includes(k)) return 'plantilla desconocida: ' + k;
    if (!v || typeof v !== 'object') return 'plantilla inválida: ' + k;
    for (const [c, t] of Object.entries(v)) {
      if (!['asunto', 'asuntoVarias', 'cuerpo'].includes(c)) return 'campo desconocido: ' + k + '.' + c;
      if (typeof t !== 'string' || t.length > (c === 'cuerpo' ? 4000 : 200)) return 'texto inválido: ' + k + '.' + c;
    }
  }
  return null;
}

/* Identidad verificada por Cloudflare Access. Sin token válido, todo se
   rechaza (salvo en desarrollo local con DEV_EMAIL). */
export async function identidad(request, env) {
  const correo = (await correoVerificado(request, env)) || String(env.DEV_EMAIL || '').toLowerCase();
  if (!correo) return null;
  const junta = String(env.JUNTA_CORREOS || '').toLowerCase().split(',').map(s => s.trim()).filter(Boolean);
  const rol = junta.includes(correo) ? 'junta' : (await rolesActuales(env))[correo] || null;
  return rol ? { correo, rol } : null;
}

/* Qué claves de datos puede escribir cada perfil. Dirección y Junta: ninguna.
   Coordinación: solo los datos operativos, y dentro de ellos solo asignaciones,
   horarios y notificaciones (ver cambioPermitido). */
export const ESCRITURA = {
  admin: '*',
  coord: ['fmo-operativo-v1'],
  prof: ['fmo-operativo-v1', 'fmo-asistencia-edits-v1', 'fmo-asistencia-mapeo-v1'],
};
const CAMPOS_COORD = ['projects', 'horarios', 'notifs'];
const estable = v => JSON.stringify(v, (k, x) => x && typeof x === 'object' && !Array.isArray(x)
  ? Object.keys(x).sort().reduce((o, key) => (o[key] = x[key], o), {}) : x);
/* Devuelve un texto de error si el perfil cambió partes que no le corresponden. */
export function cambioPermitido(rol, clave, anterior, nuevo) {
  if (rol !== 'coord' || clave !== 'fmo-operativo-v1') return null;
  let a, b;
  try { a = anterior ? JSON.parse(anterior) : {}; b = JSON.parse(nuevo); } catch (e) { return 'datos inválidos'; }
  if (!b || typeof b !== 'object') return 'datos inválidos';
  for (const k of new Set([...Object.keys(a || {}), ...Object.keys(b)])) {
    if (CAMPOS_COORD.includes(k)) continue;
    if (estable((a || {})[k]) !== estable(b[k])) return 'Coordinación solo puede cambiar horarios y asignaciones (' + k + ')';
  }
  return null;
}
export const CLAVES_VALIDAS = ['fmo-tablero-v1', 'fmo-operativo-v1', 'fmo-objetivos-v1', 'fmo-cross-links-v1', 'fmo-aliados-v3',
  'fmo-asistencia-edits-v1', 'fmo-asistencia-mapeo-v1', 'fmo-eventos-v1', 'fmo-metas-edits-v1', 'fmo-usuarios-v1', 'fmo-plantillas-v1'];

/* Límite de uso por persona en una ventana (tabla uso). */
export async function dentroDelLimite(env, correo, tipo, porMinuto, porDia) {
  const ahora = Date.now();
  const r = await env.DB.prepare(
    'SELECT SUM(CASE WHEN ts > ?1 THEN 1 ELSE 0 END) AS min, COUNT(*) AS dia FROM uso WHERE correo = ?2 AND tipo = ?3 AND ts > ?4'
  ).bind(ahora - 60000, correo, tipo, ahora - 86400000).first();
  if ((r.min || 0) >= porMinuto || (r.dia || 0) >= porDia) return false;
  await env.DB.prepare('INSERT INTO uso (correo, tipo, ts) VALUES (?1, ?2, ?3)').bind(correo, tipo, ahora).run();
  return true;
}
