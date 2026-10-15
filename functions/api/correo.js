// POST /api/correo — correos de la plataforma (alertas de asignación) con
// Resend. Solo perfiles con edición y solo a cuentas registradas.
import { json, identidad, dentroDelLimite, rolesActuales } from '../_lib.js';

export async function onRequestPost({ request, env }) {
  const yo = await identidad(request, env);
  if (!yo || (yo.rol !== 'admin' && yo.rol !== 'coord')) return json({ error: 'sin permiso' }, 403); // quienes asignan
  if (!(await dentroDelLimite(env, yo.correo, 'correo', 30, 300))) return json({ error: 'límite de correos' }, 429);
  let body;
  try { body = await request.json(); } catch (e) { return json({ error: 'cuerpo inválido' }, 400); }
  const { to, subject, text, html } = body || {};
  const destino = String(to || '').toLowerCase();
  if (!(await rolesActuales(env))[destino]) return json({ error: 'destinatario no registrado' }, 400);
  const r = await fetch('https://api.resend.com/emails', {
    method: 'POST',
    headers: { 'content-type': 'application/json', authorization: 'Bearer ' + env.RESEND_API_KEY },
    body: JSON.stringify({
      from: env.CORREO_REMITENTE || 'Plataforma FMO <plataforma@visorth.org>',
      to: [destino], reply_to: yo.correo,
      subject: String(subject || '').slice(0, 200), text: String(text || ''), html: html ? String(html) : undefined,
    }),
  });
  if (!r.ok) return json({ error: 'no enviado', detalle: await r.text() }, 502);
  return json({ ok: true });
}
