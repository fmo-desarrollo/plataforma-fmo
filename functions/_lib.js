// Utilidades comunes de las funciones del servidor (Cloudflare Pages Functions).
import { ROLES } from './_usuarios.js';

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

/* Identidad verificada por Cloudflare Access. Sin token válido, todo se
   rechaza (salvo en desarrollo local con DEV_EMAIL). */
export async function identidad(request, env) {
  const correo = (await correoVerificado(request, env)) || String(env.DEV_EMAIL || '').toLowerCase();
  if (!correo) return null;
  const junta = String(env.JUNTA_CORREOS || '').toLowerCase().split(',').map(s => s.trim()).filter(Boolean);
  const rol = junta.includes(correo) ? 'junta' : ROLES[correo] || null;
  return rol ? { correo, rol } : null;
}

/* Qué claves de datos puede escribir cada perfil. Dirección y Junta: ninguna. */
export const ESCRITURA = {
  admin: '*',
  prof: ['fmo-operativo-v1', 'fmo-asistencia-edits-v1', 'fmo-asistencia-mapeo-v1'],
};
export const CLAVES_VALIDAS = ['fmo-tablero-v1', 'fmo-operativo-v1', 'fmo-objetivos-v1', 'fmo-cross-links-v1', 'fmo-aliados-v3',
  'fmo-asistencia-edits-v1', 'fmo-asistencia-mapeo-v1', 'fmo-eventos-v1', 'fmo-metas-edits-v1'];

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
