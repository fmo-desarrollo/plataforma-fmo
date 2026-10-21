/* Servicios externos de la plataforma, con la misma interfaz en diseño y en
   producción. Depende de window.FMO_CONFIG (src/config.js).
   - fmoCompletar: bot. En producción, ciclo de herramientas contra /api/bot.
   - fmoEnviarCorreo: correo transaccional (Resend vía /api/correo).
   - Sincronización de datos compartidos con /api/datos (D1). */
(function () {
  const C = window.FMO_CONFIG || {};

  /* ---------- Bot ---------- */
  window.fmoBotDisponible = () => !!(C.botEndpoint || (window.claude && window.claude.complete));
  window.fmoCompletar = async function ({ messages, system, tools, max_tokens }) {
    if (!C.botEndpoint) {
      if (!window.claude || !window.claude.complete) throw new Error('sin-servicio');
      return window.claude.complete({ messages, system, tools, max_tokens });
    }
    const porNombre = new Map((tools || []).map(t => [t.name, t]));
    const esquema = (tools || []).map(t => ({ name: t.name, description: t.description, input_schema: t.input_schema }));
    const hilo = messages.map(m => ({ role: m.role, content: m.content }));
    for (let vuelta = 0; vuelta < 8; vuelta++) {
      const r = await fetch(C.botEndpoint, {
        method: 'POST', headers: { 'content-type': 'application/json' }, credentials: 'include',
        body: JSON.stringify({ system, messages: hilo, tools: esquema, max_tokens: max_tokens || 1024 }),
      });
      if (r.status === 429) throw new Error('429 rate limit');
      if (!r.ok) throw new Error('bot ' + r.status + ' ' + (await r.text()).slice(0, 200));
      const msg = await r.json();
      const usos = (msg.content || []).filter(b => b.type === 'tool_use');
      if (msg.stop_reason !== 'tool_use' || !usos.length) {
        return (msg.content || []).filter(b => b.type === 'text').map(b => b.text).join('\n').trim();
      }
      hilo.push({ role: 'assistant', content: msg.content });
      const resultados = [];
      for (const u of usos) {
        const t = porNombre.get(u.name);
        let out;
        try { out = t ? await t.run(u.input || {}) : JSON.stringify({ error: 'herramienta desconocida' }); }
        catch (e) { out = JSON.stringify({ error_interno: true, mensaje: String(e && e.message || e) }); }
        resultados.push({ type: 'tool_result', tool_use_id: u.id, content: typeof out === 'string' ? out : JSON.stringify(out) });
      }
      hilo.push({ role: 'user', content: resultados });
    }
    return 'La consulta necesitó demasiados pasos. Acótala por programa, proyecto o semanas.';
  };

  /* ---------- Correo ---------- */
  window.fmoCorreoDisponible = () => !!C.correoEndpoint;
  window.fmoEnviarCorreo = async function ({ to, subject, text, html }) {
    if (!C.correoEndpoint) return { ok: false, estado: 'sin-servicio' };
    try {
      const r = await fetch(C.correoEndpoint, { method: 'POST', headers: { 'content-type': 'application/json' }, credentials: 'include', body: JSON.stringify({ to, subject, text, html }) });
      return r.ok ? { ok: true, estado: 'enviado' } : { ok: false, estado: 'error', detalle: r.status };
    } catch (e) { return { ok: false, estado: 'error' }; }
  };

  /* ---------- Datos compartidos ---------- */
  const SYNC_KEYS = ['fmo-tablero-v1', 'fmo-operativo-v1', 'fmo-objetivos-v1', 'fmo-cross-links-v1', 'fmo-aliados-v3',
    'fmo-asistencia-edits-v1', 'fmo-asistencia-mapeo-v1', 'fmo-eventos-v1', 'fmo-metas-edits-v1', 'fmo-usuarios-v1', 'fmo-plantillas-v1'];
  window.FMO_SYNC_KEYS = SYNC_KEYS;
  window.__FMO_SYNC = { activo: !!C.datosEndpoint, ok: null, pendientes: 0, conflicto: false, cambiosRemotos: false };
  if (!C.datosEndpoint) return;
  const S = window.__FMO_SYNC;
  const setOrig = Storage.prototype.setItem;
  // ultimo[k]: lo que este navegador tenía al sincronizar (base de sus cambios).
  // srv[k]: lo último que se sabe del servidor (puede traer cambios de otros).
  const ver = {}, ultimo = {}, srv = {}, timers = {}, enCurso = {};
  const avisar = () => window.dispatchEvent(new CustomEvent('fmo-sync'));
  // Carga inicial SÍNCRONA: los módulos leen localStorage al arrancar.
  try {
    const x = new XMLHttpRequest();
    x.open('GET', C.datosEndpoint, false);
    x.withCredentials = true;
    x.send();
    if (x.status === 200) {
      const j = JSON.parse(x.responseText || '{}');
      SYNC_KEYS.forEach(k => {
        if (j[k]) { setOrig.call(localStorage, k, j[k].valor); ver[k] = j[k].version; ultimo[k] = srv[k] = j[k].valor; }
        else { ver[k] = 0; localStorage.removeItem(k); }
      });
      // Fecha del cambio más reciente en los datos compartidos (pie del menú: «Vista al …»).
      S.ultimaActualizacion = SYNC_KEYS.map(k => j[k] && j[k].fecha).filter(Boolean).sort().pop() || null;
      S.ok = true;
    } else S.ok = false;
  } catch (e) { S.ok = false; }
  S.ultimaLectura = Date.now();

  /* Guarda una clave. Si otra persona guardó entre tanto (409), trae la versión
     del servidor y combina (src/fusion.js): se aplican sobre ella solo los cambios
     de este navegador. Antes, un 409 dejaba todo sin guardar hasta recargar. */
  async function leerDelServidor(k) {
    const r = await fetch(C.datosEndpoint, { credentials: 'include' });
    if (!r.ok) throw new Error('lectura ' + r.status);
    const j = await r.json();
    if (j[k]) { srv[k] = j[k].valor; ver[k] = j[k].version; } else { srv[k] = undefined; ver[k] = 0; }
  }
  function combinar(k, valor) {
    if (srv[k] === undefined || srv[k] === ultimo[k] || !window.fmoFusionar) return valor;
    try { return JSON.stringify(window.fmoFusionar(JSON.parse(ultimo[k]), JSON.parse(valor), JSON.parse(srv[k]))); }
    catch (e) { return valor; }
  }
  async function subir(k) {
    if (enCurso[k]) { await enCurso[k]; }
    const valor = localStorage.getItem(k);
    if (valor === null || valor === ultimo[k]) return; // null: clave sin datos, nada que subir
    let fin; enCurso[k] = new Promise(r => (fin = r));
    S.pendientes++; avisar();
    try {
      for (let intento = 0; intento < 4; intento++) {
        const envio = combinar(k, valor);
        const r = await fetch(C.datosEndpoint + '/' + encodeURIComponent(k), {
          method: 'PUT', headers: { 'content-type': 'application/json' }, credentials: 'include',
          body: JSON.stringify({ valor: envio, base: ver[k] || 0 }),
        });
        if (r.ok) {
          const j = await r.json(); ver[k] = j.version; srv[k] = envio; ultimo[k] = valor; S.error = null; S.conflicto = false;
          S.ultimaActualizacion = new Date().toISOString();
          if (envio !== valor) { S.cambiosRemotos = true; } // se guardó combinado con cambios de otros: conviene recargar
          break;
        }
        if (r.status === 409) { await leerDelServidor(k); if (intento === 3) S.conflicto = true; continue; }
        if (r.status === 403) { // perfil sin edición: no se sube; si el servidor explica el motivo, se muestra
          ultimo[k] = valor;
          const j = await r.json().catch(() => ({}));
          if (j.error && j.error !== 'sin permiso de edición') S.error = 'No se guardó: ' + j.error + '. Recarga la página.';
          break;
        }
        S.error = 'No se pudo guardar en el servidor (' + r.status + ').';
        break;
      }
    } catch (e) { S.error = 'Sin conexión: los cambios no se han guardado en el servidor.'; }
    S.pendientes--; avisar();
    enCurso[k] = null; fin();
  }
  // Sube ya lo pendiente (sin esperar la pausa de 1,5 s). Lo usa Cargar respaldo.
  window.fmoSubirAhora = async function () {
    S.error = null; S.conflicto = false;
    for (const k of SYNC_KEYS) { clearTimeout(timers[k]); await subir(k); }
    return { ok: !S.error && !S.conflicto, error: S.error || (S.conflicto ? 'conflicto de versión' : null) };
  };
  Storage.prototype.setItem = function (k, v) {
    setOrig.call(this, k, v);
    if (this === window.localStorage && SYNC_KEYS.includes(k)) {
      clearTimeout(timers[k]);
      timers[k] = setTimeout(() => subir(k), 1500);
    }
  };
  /* Revisión periódica (cada 2 minutos y al volver a la pestaña):
     · ¿alguien más guardó?  → aviso «Hay cambios nuevos de otras personas».
     · ¿se publicó una versión nueva de la plataforma? → aviso para recargar, así
       nadie sigue editando con un código viejo. */
  async function revisar() {
    if (Date.now() - S.ultimaLectura < 30000) return;
    S.ultimaLectura = Date.now();
    try {
      const r = await fetch(C.datosEndpoint + '?solo=versiones', { credentials: 'include' });
      if (r.ok) {
        const v = await r.json();
        if (SYNC_KEYS.some(k => (v[k] || 0) > (ver[k] || 0))) { S.cambiosRemotos = true; avisar(); }
      }
    } catch (e) {}
    try {
      if (!C.version) return;
      const h = await fetch(location.pathname, { cache: 'no-store', credentials: 'include' });
      const m = h.ok && (await h.text()).match(/config\.js\?v=(\w+)/);
      if (m && m[1] !== C.version) { S.versionNueva = true; avisar(); }
    } catch (e) {}
  }
  window.addEventListener('focus', revisar);
  setInterval(revisar, 120000);
  window.addEventListener('beforeunload', e => { if (S.pendientes > 0) { e.preventDefault(); e.returnValue = ''; } });
})();
