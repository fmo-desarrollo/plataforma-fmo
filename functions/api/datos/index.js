// GET /api/datos — estado compartido de la plataforma (una fila por clave).
// ?solo=versiones devuelve solo los números de versión (para avisar cambios).
// Cada clave trae su fecha de último cambio: la plataforma muestra «Vista al …».
import { json, identidad, CLAVES_OCULTAS } from '../../_lib.js';

export async function onRequestGet({ request, env }) {
  const yo = await identidad(request, env);
  if (!yo) return json({ error: 'sin acceso' }, 401);
  const solo = new URL(request.url).searchParams.get('solo');
  const { results } = await env.DB.prepare(solo === 'versiones' ? 'SELECT clave, version FROM datos' : 'SELECT clave, valor, version, fecha FROM datos').all();
  const out = {}, ocultas = CLAVES_OCULTAS[yo.rol] || [];
  results.filter(r => !ocultas.includes(r.clave)).forEach(r => { out[r.clave] = solo === 'versiones' ? r.version : { valor: r.valor, version: r.version, fecha: r.fecha }; });
  return json(out);
}
