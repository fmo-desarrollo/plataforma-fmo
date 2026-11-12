// Corre antes de TODA petición. Pública solo la portada (/ y sus imágenes en
// /assets/, sin datos). La plataforma (/app/, con los datos horneados en
// src/*.js) y /api/* exigen el token de Cloudflare Access. La dirección
// plataforma-fmo.pages.dev no tiene Access: sin token se redirige al dominio.
import { correoVerificado, identidad, ARCHIVOS_RESTRINGIDOS } from './_lib.js';

const PUBLICO = p => p === '/' || p === '/index.html' || p.startsWith('/assets/');
// Exportación para Cierres FMO: sin Access; la protege la clave x-visorth-key
// (la valida la propia función contra el secreto VISORTH_EXPORT_KEY).
const EXPORTACION = p => p === '/api/export/proyectos';

export async function onRequest(context) {
  const { request, env, next } = context;
  const url = new URL(request.url);
  if (PUBLICO(url.pathname) || EXPORTACION(url.pathname)) return next();
  if ((await correoVerificado(request, env)) || env.DEV_EMAIL) {
    // Archivos con datos de algunos perfiles (Ingresos): a los demás, versión vacía.
    const r = ARCHIVOS_RESTRINGIDOS[url.pathname];
    if (!r) return next();
    const yo = await identidad(request, env);
    const sinCache = { 'cache-control': 'private, no-store' };
    if (yo && r.perfiles.includes(yo.rol)) {
      const res = await next();
      const h = new Headers(res.headers); h.set('cache-control', sinCache['cache-control']);
      return new Response(res.body, { status: res.status, headers: h });
    }
    return new Response(r.vacio, { status: 200, headers: { 'content-type': 'application/javascript; charset=utf-8', ...sinCache } });
  }
  const dominio = String(env.DOMINIO || 'visorth.org');
  if (url.hostname !== dominio && request.method === 'GET' && !url.pathname.startsWith('/api/')) {
    return Response.redirect(`https://${dominio}${url.pathname}${url.search}`, 302);
  }
  return new Response('Sin acceso. Entra por https://' + dominio, { status: 401, headers: { 'content-type': 'text/plain; charset=utf-8' } });
}
