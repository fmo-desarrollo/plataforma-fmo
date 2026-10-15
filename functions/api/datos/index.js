// GET /api/datos — estado compartido de la plataforma (una fila por clave).
// ?solo=versiones devuelve solo los números de versión (para avisar cambios).
import { json, identidad } from '../../_lib.js';

export async function onRequestGet({ request, env }) {
  const yo = await identidad(request, env);
  if (!yo) return json({ error: 'sin acceso' }, 401);
  const solo = new URL(request.url).searchParams.get('solo');
  const { results } = await env.DB.prepare(solo === 'versiones' ? 'SELECT clave, version FROM datos' : 'SELECT clave, valor, version FROM datos').all();
  const out = {};
  results.forEach(r => { out[r.clave] = solo === 'versiones' ? r.version : { valor: r.valor, version: r.version }; });
  return json(out);
}
