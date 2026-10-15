// Corre antes de TODA petición (página, src/*.js con los datos horneados y
// /api/*). Cloudflare Access protege visorth.org, pero la dirección
// plataforma-fmo.pages.dev queda abierta: sin token válido de Access no se
// sirve nada y se redirige al dominio protegido.
import { correoVerificado } from './_lib.js';

export async function onRequest(context) {
  const { request, env, next } = context;
  if ((await correoVerificado(request, env)) || env.DEV_EMAIL) return next();
  const url = new URL(request.url);
  const dominio = String(env.DOMINIO || 'visorth.org');
  if (url.hostname !== dominio && request.method === 'GET' && !url.pathname.startsWith('/api/')) {
    return Response.redirect(`https://${dominio}${url.pathname}${url.search}`, 302);
  }
  return new Response('Sin acceso. Entra por https://' + dominio, { status: 401, headers: { 'content-type': 'text/plain; charset=utf-8' } });
}
