/* Correos de la plataforma: plantillas editables en Administración → Correos
   (solo FMO_ELIMINADOR). Se guardan en la clave fmo-plantillas-v1 (D1); lo no
   editado usa los textos por defecto de aquí.
   Marcadores: {nombre} (primer nombre), {nombre_completo}, {detalle} (lista de
   asignaciones; en «actualizada» incluye qué cambió) y {enlace}. */
(function () {
  const KEY = 'fmo-plantillas-v1';
  window.FMO_PLANTILLAS_KEY = KEY;

  window.FMO_PLANTILLAS_BASE = {
    nueva: {
      etiqueta: 'Asignación nueva',
      asunto: 'Nueva asignación: {programa} en {institucion}',
      asuntoVarias: 'Tienes {n} asignaciones nuevas en la plataforma FMO',
      cuerpo: 'Hola, {nombre}:\n\nTe asignamos en la Plataforma de Gestión Estratégica de la Fundación Marina Orth:\n\n{detalle}\n\nPuedes ver tu horario y el detalle en «Mis asignaciones».',
    },
    actualizada: {
      etiqueta: 'Asignación actualizada',
      asunto: 'Se actualizó tu asignación: {programa} en {institucion}',
      asuntoVarias: 'Se actualizaron {n} de tus asignaciones en la plataforma FMO',
      cuerpo: 'Hola, {nombre}:\n\nHicimos cambios en tu asignación en la Plataforma de Gestión Estratégica de la Fundación Marina Orth:\n\n{detalle}\n\nRevisa tu horario actualizado en «Mis asignaciones».',
    },
    retirada: {
      etiqueta: 'Asignación retirada',
      asunto: 'Ya no tienes a cargo: {programa} en {institucion}',
      asuntoVarias: 'Se retiraron {n} asignaciones a tu cargo en la plataforma FMO',
      cuerpo: 'Hola, {nombre}:\n\nLa siguiente asignación ya no está a tu cargo en la Plataforma de Gestión Estratégica de la Fundación Marina Orth:\n\n{detalle}\n\nSi tienes dudas, escríbenos respondiendo este correo.',
    },
    firma: 'Un abrazo,',
  };

  /* Firma en imagen (única, fija): assets/firma-correo.png, pública en visorth.org. */
  const FIRMA_IMG = 'https://visorth.org/assets/firma-correo.png';
  const FIRMA_TXT = 'Daniel Bustamante Fernández · Director de Desarrollo Institucional · Fundación Marina Orth';

  window.fmoPlantillas = function () {
    let guardadas = {};
    try { guardadas = JSON.parse(localStorage.getItem(KEY) || '{}') || {}; } catch (e) {}
    const B = window.FMO_PLANTILLAS_BASE, out = { firma: typeof guardadas.firma === 'string' ? guardadas.firma : B.firma };
    ['nueva', 'actualizada', 'retirada'].forEach(t => { out[t] = { ...B[t], ...(guardadas[t] || {}) }; });
    return out;
  };

  const esc = s => String(s == null ? '' : s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  // Color del programa (brand.js) para la barrita de cada asignación; verde si no hay.
  const sinTildes = s => String(s || '').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').trim();
  const colorPrograma = p => {
    const M = ((window.FMO_BRAND || {}).programas) || {};
    const k = Object.keys(M).find(x => sinTildes(x) === sinTildes(p));
    return (k && M[k]) || '#abd037';
  };
  const llenar = (t, v) => String(t || '').replace(/\{(\w+)\}/g, (m, k) => (v[k] != null ? v[k] : m));
  const lineaAsig = p => [p.programa, p.institucion + (p.municipio ? ' (' + p.municipio + ')' : ''), p.formato, p.horario ? 'Horario: ' + p.horario : '']
    .filter(Boolean).join(' · ');

  /* Arma { subject, text, html } para un tipo y una persona.
     items: [{ asig, cambios: [{ campo, antes, despues }] }] */
  window.fmoArmarCorreo = function (tipo, nombreCompleto, items, plantillas) {
    const P = plantillas || window.fmoPlantillas();
    const T = P[tipo];
    const C = window.FMO_CONFIG || {};
    const enlace = C.urlPlataforma || 'https://visorth.org/app/';
    const primero = items[0].asig;
    const vars = { nombre: String(nombreCompleto).split(' ')[0], nombre_completo: nombreCompleto, enlace, n: items.length,
      programa: primero.programa || '', institucion: primero.institucion || '' };
    const detalleTxt = items.map(it => '• ' + lineaAsig(it.asig) + (it.cambios && it.cambios.length
      ? '\n' + it.cambios.map(c => '   – ' + c.campo + ': ' + (c.antes || '—') + ' → ' + (c.despues || '—')).join('\n') : '')).join('\n');
    const detalleHtml = '<table role="presentation" cellpadding="0" cellspacing="0" style="width:100%;border-collapse:collapse;margin:4px 0 8px">' +
      items.map(it => '<tr><td style="padding:12px 14px;border-left:4px solid ' + colorPrograma(it.asig.programa) + ';background:#f6f3fb;border-radius:6px;font-size:14px;color:#2b0d52">' +
        '<b>' + esc(it.asig.programa) + '</b> · ' + esc(it.asig.institucion) + (it.asig.municipio ? ' <span style="color:#6d6e71">(' + esc(it.asig.municipio) + ')</span>' : '') +
        (it.asig.formato ? '<br><span style="color:#6d6e71">' + esc(it.asig.formato) + (it.asig.horario ? ' · Horario: ' + esc(it.asig.horario) : '') + '</span>' : '') +
        (it.cambios && it.cambios.length ? '<div style="margin-top:8px;font-size:13px">' + it.cambios.map(c =>
          '<div><b>' + esc(c.campo) + ':</b> <s style="color:#9a9ba0">' + esc(c.antes || '—') + '</s> → <b style="color:#7b2cbf">' + esc(c.despues || '—') + '</b></div>').join('') + '</div>' : '') +
        '</td></tr><tr><td style="height:8px"></td></tr>').join('') + '</table>';
    const subject = llenar(items.length === 1 ? T.asunto : T.asuntoVarias, vars).slice(0, 200);
    const cuerpoTxt = llenar(T.cuerpo, { ...vars, detalle: detalleTxt });
    const text = cuerpoTxt + '\n\nAbrir la plataforma: ' + enlace + '\n\n' + P.firma + '\n' + FIRMA_TXT;
    // HTML: párrafos del texto; {detalle} se reemplaza por la tabla.
    const partes = String(T.cuerpo).split('{detalle}');
    const parrafos = s => llenar(s, vars).split(/\n{2,}/).map(p => p.trim()).filter(Boolean)
      .map(p => '<p style="margin:0 0 14px;font-size:15px;line-height:1.6;color:#2b2b2e">' + esc(p).replace(/\n/g, '<br>') + '</p>').join('');
    const cuerpoHtml = partes.length > 1 ? parrafos(partes[0]) + detalleHtml + parrafos(partes.slice(1).join('')) : parrafos(partes[0]) + detalleHtml;
    const html = '<!doctype html><html><body style="margin:0;padding:0;background:#f1edf7">' +
      '<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background:#f1edf7;padding:24px 0"><tr><td align="center">' +
      '<table role="presentation" width="600" cellpadding="0" cellspacing="0" style="max-width:600px;width:100%;background:#ffffff;border-radius:14px;overflow:hidden;font-family:Poppins,Segoe UI,Arial,sans-serif">' +
      '<tr><td style="height:8px;background:linear-gradient(90deg,#E0321C 0 16.6%,#0A3C63 0 33.3%,#2CACD0 0 50%,#7b2cbf 0 66.6%,#F4C400 0 83.3%,#abd037 0);background-color:#7b2cbf"></td></tr>' +
      '<tr><td style="padding:24px 32px 8px"><img src="https://visorth.org/assets/logo-fmo-light.png" alt="Fundación Marina Orth" height="48" style="display:block;height:48px"></td></tr>' +
      '<tr><td style="padding:8px 32px 0"><div style="display:inline-block;padding:4px 10px;border-radius:20px;background:#f1e8fa;color:#7b2cbf;font-size:11px;font-weight:600;letter-spacing:.08em;text-transform:uppercase">' + esc(T.etiqueta) + '</div></td></tr>' +
      '<tr><td style="padding:16px 32px 4px">' + cuerpoHtml + '</td></tr>' +
      '<tr><td style="padding:4px 32px 22px"><a href="' + esc(enlace) + '" style="display:inline-block;padding:12px 22px;border-radius:10px;background:#7b2cbf;color:#ffffff;text-decoration:none;font-weight:600;font-size:14px">Abrir la plataforma →</a></td></tr>' +
      '<tr><td style="padding:18px 32px 10px;border-top:1px solid #eee;font-size:14px;line-height:1.6;color:#4a4b4f">' + esc(P.firma).replace(/\n/g, '<br>') + '</td></tr>' +
      '<tr><td style="padding:4px 32px 26px"><img src="' + FIRMA_IMG + '" alt="' + esc(FIRMA_TXT) + '" width="536" style="display:block;width:100%;max-width:536px;height:auto;border:0;border-radius:6px"></td></tr>' +
      '</table><div style="font-family:Arial,sans-serif;font-size:11px;color:#9a9ba0;margin-top:12px">Plataforma de Gestión Estratégica · Fundación Marina Orth · visorth.org</div>' +
      '</td></tr></table></body></html>';
    return { subject, text, html };
  };
})();
