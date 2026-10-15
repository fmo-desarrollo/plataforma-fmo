// Corre antes de TODA petición. Pública solo la portada (/ y sus imágenes en
// /assets/, sin datos). La plataforma (/app/, con los datos horneados en
// src/*.js) y /api/* exigen el token de Cloudflare Access. La dirección
// plataforma-fmo.pages.dev no tiene Access: sin token se redirige al dominio.
import { correoVerificado } from './_lib.js';

const PUBLICO = p => p === '/' || p === '/index.html' || p.startsWith('/assets/');

export async function onRequest(context) {
  const { request, env, next } = context;
  const url = new URL(request.url);
  if (PUBLICO(url.pathname)) return next();
  if ((await correoVerificado(request, env)) || env.DEV_EMAIL) return next();
  const dominio = String(env.DOMINIO || 'visorth.org');
  if (url.hostname !== dominio && request.method === 'GET' && !url.pathname.startsWith('/api/')) {
    return Response.redirect(`https://${dominio}${url.pathname}${url.search}`, 302);
  }
  return new Response('Sin acceso. Entra por https://' + dominio, { status: 401, headers: { 'content-type': 'text/plain; charset=utf-8' } });
}
