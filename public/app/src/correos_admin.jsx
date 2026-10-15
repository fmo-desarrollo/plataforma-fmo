/* Administración → Correos (solo FMO_ELIMINADOR): plantillas de los correos de
   asignación (nueva, actualizada, retirada) y la firma común. Se guardan en la
   clave fmo-plantillas-v1 (D1); src/correos.js las aplica al enviar. */

const TIPOS_CORREO = [
  { id: 'nueva', label: 'Asignación nueva' },
  { id: 'actualizada', label: 'Asignación actualizada' },
  { id: 'retirada', label: 'Asignación retirada' },
];
const EJEMPLO_CORREO = {
  asig: { programa: 'Robótica', institucion: 'IE La Aurora', municipio: 'El Carmen de Viboral', formato: 'Clubes', horario: 'Martes 2:00–4:00 pm' },
  cambios: [{ campo: 'Horario', antes: 'Lunes 2:00–4:00 pm', despues: 'Martes 2:00–4:00 pm' }],
};

function CorreosAdmin() {
  const KEY = window.FMO_PLANTILLAS_KEY;
  const [p, setP] = React.useState(() => window.fmoPlantillas());
  const [tipo, setTipo] = React.useState('nueva');
  const [estado, setEstado] = React.useState(null);
  const [sucio, setSucio] = React.useState(false);
  const B = window.FMO_PLANTILLAS_BASE;

  const setCampo = (campo, v) => { setP(x => ({ ...x, [tipo]: { ...x[tipo], [campo]: v } })); setSucio(true); };
  const setFirma = v => { setP(x => ({ ...x, firma: v })); setSucio(true); };
  const muestra = window.fmoArmarCorreo(tipo, 'Jorge Gutiérrez', [{ asig: EJEMPLO_CORREO.asig, cambios: tipo === 'actualizada' ? EJEMPLO_CORREO.cambios : undefined }], p);

  async function guardar() {
    // Solo se guarda lo que difiere de los textos por defecto.
    const out = {};
    TIPOS_CORREO.forEach(({ id }) => {
      const d = {};
      ['asunto', 'asuntoVarias', 'cuerpo'].forEach(c => { if (p[id][c] !== B[id][c]) d[c] = p[id][c]; });
      if (Object.keys(d).length) out[id] = d;
    });
    if (p.firma !== B.firma) out.firma = p.firma;
    localStorage.setItem(KEY, JSON.stringify(out));
    setEstado({ tipo: 'guardando', texto: 'Guardando…' });
    const r = window.fmoSubirAhora ? await window.fmoSubirAhora() : { ok: true };
    setSucio(!r.ok);
    setEstado(r.ok ? { tipo: 'ok', texto: 'Plantillas guardadas. Los próximos correos ya salen así.' }
      : { tipo: 'error', texto: 'No se guardó en el servidor (' + r.error + '). Recarga e inténtalo de nuevo.' });
  }
  function restaurar() {
    if (!confirm('¿Volver a los textos por defecto de «' + TIPOS_CORREO.find(t => t.id === tipo).label + '»?')) return;
    setP(x => ({ ...x, [tipo]: { ...B[tipo] } })); setSucio(true);
  }
  async function probar() {
    const yo = (window.FMO_USUARIOS || []).find(u => u.correo === window.FMO_ELIMINADOR);
    if (!yo) return;
    setEstado({ tipo: 'guardando', texto: 'Enviando prueba a ' + yo.correo + '…' });
    const r = await window.fmoEnviarCorreo({ to: yo.correo, subject: '[Prueba] ' + muestra.subject, text: muestra.text, html: muestra.html });
    setEstado(r.ok ? { tipo: 'ok', texto: 'Prueba enviada a ' + yo.correo + '. Revisa tu bandeja (y Correo no deseado).' }
      : { tipo: 'error', texto: r.estado === 'sin-servicio' ? 'El envío de correos no está disponible en esta versión (solo en visorth.org).' : 'No se pudo enviar la prueba.' });
  }

  const T = p[tipo];
  return (
    <>
      <div className="page-header">
        <div>
          <h1 className="page-title">Correos</h1>
          <p className="page-subtitle">Plantillas de los correos que reciben los profesionales cuando cambia una asignación</p>
        </div>
        <div className="page-actions">
          <button className="btn" onClick={probar}>Enviarme una prueba</button>
          <button className="btn primary" disabled={!sucio} onClick={guardar}><MOIcon.check /> Guardar</button>
        </div>
      </div>
      {estado && <div className={'usr-estado ' + estado.tipo}>{estado.texto}<button className="pf-aviso-x" onClick={() => setEstado(null)}>✕</button></div>}

      <div className="mo-tabs">
        {TIPOS_CORREO.map(t => <button key={t.id} className={`mo-tab ${tipo === t.id ? 'active' : ''}`} onClick={() => setTipo(t.id)}>{t.label}</button>)}
      </div>

      <div className="cor-grid">
        <div className="card cor-editor">
          <div className="field"><label>Asunto (una asignación)</label>
            <input className="input" value={T.asunto} onChange={e => setCampo('asunto', e.target.value)} maxLength={200} /></div>
          <div className="field"><label>Asunto (varias asignaciones a la vez)</label>
            <input className="input" value={T.asuntoVarias} onChange={e => setCampo('asuntoVarias', e.target.value)} maxLength={200} /></div>
          <div className="field"><label>Texto del correo</label>
            <textarea className="input cor-texto" rows={9} value={T.cuerpo} onChange={e => setCampo('cuerpo', e.target.value)} maxLength={4000} /></div>
          <div className="field"><label>Firma (común a todos los correos)</label>
            <textarea className="input" rows={4} value={p.firma} onChange={e => setFirma(e.target.value)} maxLength={1000} /></div>
          <div className="cor-ayuda">
            <b>Marcadores</b> que se reemplazan solos:
            <span><code>{'{nombre}'}</code> primer nombre</span>
            <span><code>{'{nombre_completo}'}</code></span>
            <span><code>{'{programa}'}</code> y <code>{'{institucion}'}</code> (de la primera asignación)</span>
            <span><code>{'{n}'}</code> cuántas asignaciones</span>
            <span><code>{'{detalle}'}</code> la lista de asignaciones{tipo === 'actualizada' ? ', con lo que cambió' : ''}</span>
            <span><code>{'{enlace}'}</code> dirección de la plataforma</span>
          </div>
          <button className="btn sm ghost" onClick={restaurar}>Restaurar textos por defecto</button>
        </div>
        <div className="card cor-previa">
          <div className="cor-previa-h"><span className="small muted">Vista previa · ejemplo con Jorge Gutiérrez</span><b>{muestra.subject}</b></div>
          <iframe title="Vista previa del correo" srcDoc={muestra.html} sandbox="" className="cor-iframe" />
        </div>
      </div>
    </>
  );
}

Object.assign(window, { CorreosAdmin });
