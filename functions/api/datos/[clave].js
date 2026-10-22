// PUT /api/datos/:clave — guarda una clave si la versión base coincide
// (evita pisar lo que otra persona guardó entre tanto). Cada versión queda en
// el historial para poder restaurar.
import { json, identidad, ESCRITURA, CLAVES_VALIDAS, CLAVE_USUARIOS, ELIMINADOR, GESTORES, validarUsuarios, cambioPermitido, CLAVE_PLANTILLAS, validarPlantillas, CLAVE_METAS } from '../../_lib.js';

export async function onRequestPut({ request, env, params }) {
  const yo = await identidad(request, env);
  if (!yo) return json({ error: 'sin acceso' }, 401);
  const clave = decodeURIComponent(params.clave || '');
  if (!CLAVES_VALIDAS.includes(clave)) return json({ error: 'clave desconocida' }, 400);
  const permitidas = ESCRITURA[yo.rol];
  if (!permitidas || (permitidas !== '*' && !permitidas.includes(clave))) return json({ error: 'sin permiso de edición' }, 403);
  let body;
  try { body = await request.json(); } catch (e) { return json({ error: 'cuerpo inválido' }, 400); }
  const { valor, base } = body || {};
  if (typeof valor !== 'string' || valor.length > 1800000) return json({ error: 'valor inválido' }, 400);
  // La lista de usuarios la cambian los gestores; la cuenta principal no se modifica (validarUsuarios).
  if (clave === CLAVE_USUARIOS) { // Usuarios: los gestores (cuenta principal y Sergio)
    if (!GESTORES.includes(yo.correo)) return json({ error: 'sin permiso de edición' }, 403);
    const problema = validarUsuarios(valor);
    if (problema) return json({ error: problema }, 400);
  }
  if (clave === CLAVE_PLANTILLAS) {
    if (yo.correo !== ELIMINADOR) return json({ error: 'sin permiso de edición' }, 403);
    const problema = validarPlantillas(valor);
    if (problema) return json({ error: problema }, 400);
  }
  if (clave === CLAVE_METAS && yo.correo !== ELIMINADOR) return json({ error: 'sin permiso de edición' }, 403);
  if (yo.rol === 'coord') {
    const previo = await env.DB.prepare('SELECT valor FROM datos WHERE clave = ?1').bind(clave).first();
    const problema = cambioPermitido(yo.rol, clave, previo && previo.valor, valor);
    if (problema) return json({ error: problema }, 403);
  }
  const fecha = new Date().toISOString();
  const res = await env.DB.prepare(
    `INSERT INTO datos (clave, valor, version, autor, fecha) VALUES (?1, ?2, 1, ?3, ?4)
     ON CONFLICT(clave) DO UPDATE SET valor = ?2, version = datos.version + 1, autor = ?3, fecha = ?4
     WHERE datos.version = ?5`
  ).bind(clave, valor, yo.correo, fecha, Number(base) || 0).run();
  const fila = await env.DB.prepare('SELECT version FROM datos WHERE clave = ?1').bind(clave).first();
  if (!res.meta.changes) return json({ error: 'conflicto', version: fila && fila.version }, 409);
  await env.DB.batch([
    env.DB.prepare('INSERT INTO historial (clave, valor, version, autor, fecha) VALUES (?1, ?2, ?3, ?4, ?5)').bind(clave, valor, fila.version, yo.correo, fecha),
    env.DB.prepare('DELETE FROM historial WHERE clave = ?1 AND version <= ?2').bind(clave, fila.version - 200),
  ]);
  return json({ version: fila.version });
}
