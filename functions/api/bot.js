// POST /api/bot — intermediario hacia la API de Claude. La clave vive en el
// servidor (variable ANTHROPIC_API_KEY). El navegador ejecuta las
// herramientas sobre sus datos y vuelve a llamar con los resultados.
import { json, identidad, dentroDelLimite } from '../_lib.js';

export async function onRequestPost({ request, env }) {
  const yo = await identidad(request, env);
  if (!yo) return json({ error: 'sin acceso' }, 401);
  if (!(await dentroDelLimite(env, yo.correo, 'bot', Number(env.BOT_POR_MINUTO || 20), Number(env.BOT_POR_DIA || 400)))) {
    return json({ error: 'Límite de consultas alcanzado. Espera un momento.' }, 429);
  }
  let body;
  try { body = await request.json(); } catch (e) { return json({ error: 'cuerpo inválido' }, 400); }
  const { system, messages, tools } = body || {};
  if (!Array.isArray(messages) || !messages.length) return json({ error: 'sin mensajes' }, 400);
  if (JSON.stringify(body).length > 400000) return json({ error: 'too large' }, 413);

  // Caché de prompt: el system y las herramientas son iguales en cada vuelta.
  const herramientas = (tools || []).map((t, i, a) => i === a.length - 1 ? { ...t, cache_control: { type: 'ephemeral' } } : t);
  const payload = {
    model: env.BOT_MODELO || 'claude-sonnet-4-5',
    max_tokens: Math.min(Number(body.max_tokens) || 1024, 2048),
    system: system ? [{ type: 'text', text: String(system), cache_control: { type: 'ephemeral' } }] : undefined,
    messages,
    tools: herramientas.length ? herramientas : undefined,
  };
  for (let intento = 0; intento < 3; intento++) {
    const r = await fetch('https://api.anthropic.com/v1/messages', {
      method: 'POST',
      headers: { 'content-type': 'application/json', 'x-api-key': env.ANTHROPIC_API_KEY, 'anthropic-version': '2023-06-01' },
      body: JSON.stringify(payload),
    });
    if (r.status === 429 || r.status === 529 || r.status >= 500) {
      if (intento < 2) { await new Promise(s => setTimeout(s, 1200 * (intento + 1) ** 2)); continue; }
      return json({ error: 'overloaded' }, 429);
    }
    const data = await r.json();
    if (!r.ok) return json({ error: (data && data.error && data.error.message) || 'error de la API' }, r.status);
    return json({ content: data.content, stop_reason: data.stop_reason });
  }
}
