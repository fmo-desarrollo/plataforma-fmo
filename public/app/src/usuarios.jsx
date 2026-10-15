/* Administración → Usuarios (solo FMO_ELIMINADOR, desarrolloinstitucional@).
   Quién entra a la plataforma y con qué perfil. La base está en
   src/data_usuarios.js; aquí se guardan solo los cambios en la clave
   fmo-usuarios-v1 (D1): personas nuevas, cambios de perfil o cargo y cuentas
   desactivadas. El servidor valida y aplica lo mismo (functions/_lib.js). */

const PERFILES_USUARIO = [
  { id: 'admin', label: 'Administración', desc: 'Ve y edita todo' },
  { id: 'direccion', label: 'Dirección', desc: 'Ve todo, no edita' },
  { id: 'coord', label: 'Coordinación', desc: 'Ve todo; edita horarios y asignaciones' },
  { id: 'prof', label: 'Profesional', desc: 'Su calendario, su reporte y el panorama' },
  { id: 'junta', label: 'Junta', desc: 'Solo los dashboards' },
];
const perfilLabel = id => (PERFILES_USUARIO.find(p => p.id === id) || {}).label || id;
const correoValido = c => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(c);
const DOMINIO_EQUIPO = '@fundaorth.org';

function UsuariosAdmin({ profesionales }) {
  const KEY = window.FMO_USUARIOS_KEY;
  const ELIM = window.FMO_ELIMINADOR;
  const [cambios, setCambios] = React.useState(() => window.fmoCambiosUsuarios());
  const [filtro, setFiltro] = React.useState('');
  const [perfilFiltro, setPerfilFiltro] = React.useState('');
  const [editar, setEditar] = React.useState(null); // null | 'nuevo' | usuario
  const [estado, setEstado] = React.useState(null); // { tipo, texto }

  // Lista completa: base + cambios (incluye desactivados para poder reactivarlos).
  const lista = React.useMemo(() => {
    const m = new Map();
    (window.FMO_USUARIOS_BASE || []).forEach(u => m.set(u.correo.toLowerCase(), { ...u, correo: u.correo.toLowerCase(), activo: true, origen: 'base' }));
    Object.values(cambios).forEach(c => {
      const prev = m.get(c.correo);
      m.set(c.correo, { ...(prev || {}), ...c, origen: prev ? 'modificado' : 'nuevo' });
    });
    return [...m.values()].sort((a, b) => (b.activo - a.activo) || a.nombre.localeCompare(b.nombre, 'es'));
  }, [cambios]);

  const nombresProf = (profesionales || []).map(p => p.nombre);
  const sinCuenta = nombresProf.filter(n => !lista.some(u => u.activo && u.nombre === n));

  async function guardar(nuevos, mensaje) {
    const valor = JSON.stringify({ cambios: nuevos });
    localStorage.setItem(KEY, valor);
    setCambios(nuevos);
    window.fmoAplicarUsuarios();
    setEstado({ tipo: 'guardando', texto: 'Guardando…' });
    const r = window.fmoSubirAhora ? await window.fmoSubirAhora() : { ok: true };
    setEstado(r.ok ? { tipo: 'ok', texto: mensaje + ' Ya rige para el ingreso.' }
      : { tipo: 'error', texto: 'No se guardó en el servidor (' + r.error + '). Recarga la página e inténtalo de nuevo.' });
  }

  function aplicar(u) {
    const base = (window.FMO_USUARIOS_BASE || []).find(b => b.correo.toLowerCase() === u.correo);
    const c = { nombre: u.nombre.trim(), correo: u.correo, rol: u.rol, cargo: (u.cargo || '').trim(), activo: u.activo !== false };
    const nuevos = { ...cambios };
    // Si queda igual que en el código, no hace falta guardarlo como cambio.
    if (base && c.activo && base.nombre === c.nombre && base.rol === c.rol && (base.cargo || '') === c.cargo) delete nuevos[c.correo];
    else nuevos[c.correo] = { ...c, fecha: new Date().toISOString().slice(0, 10) };
    return nuevos;
  }

  function cambiarActivo(u) {
    if (u.correo === ELIM) return;
    const accion = u.activo ? 'desactivar' : 'reactivar';
    if (!confirm(`¿${accion[0].toUpperCase() + accion.slice(1)} la cuenta de ${u.nombre} (${u.correo})?` +
      (u.activo ? '\n\nNo podrá entrar a la plataforma. Su historial (asignaciones, asistencia) se conserva.' : ''))) return;
    guardar(aplicar({ ...u, activo: !u.activo }), u.activo ? `La cuenta de ${u.nombre} quedó desactivada.` : `La cuenta de ${u.nombre} quedó activa de nuevo.`);
  }

  const visibles = lista.filter(u =>
    (!perfilFiltro || u.rol === perfilFiltro) &&
    (!filtro || (u.nombre + ' ' + u.correo + ' ' + (u.cargo || '')).toLowerCase().includes(filtro.toLowerCase())));
  const activos = lista.filter(u => u.activo);

  return (
    <>
      <div className="page-header">
        <div>
          <h1 className="page-title">Usuarios</h1>
          <p className="page-subtitle">{activos.length} cuentas activas · {lista.length - activos.length} desactivadas · quién entra a la plataforma y con qué perfil</p>
        </div>
        <div className="page-actions">
          <button className="btn primary" onClick={() => setEditar('nuevo')}><MOIcon.plus /> Agregar usuario</button>
        </div>
      </div>

      {estado && <div className={'usr-estado ' + estado.tipo}>{estado.texto}<button className="pf-aviso-x" onClick={() => setEstado(null)}>✕</button></div>}

      <div className="usr-ayuda card">
        <b>Cómo funciona.</b> Cada persona entra con el código que le llega a su correo. El <b>perfil</b> define qué ve y qué puede editar.
        El <b>nombre</b> debe ser igual al de Profesionales: así se conecta con sus asignaciones y su reporte semanal.
        Los cambios rigen de inmediato; quien tenga la plataforma abierta los verá al recargar.
        {sinCuenta.length > 0 && <div className="usr-sin-cuenta">Profesionales sin cuenta: {sinCuenta.join(', ')}.</div>}
      </div>

      <div className="filter-bar">
        <input className="input" style={{ maxWidth: 280 }} placeholder="Buscar por nombre, correo o cargo…" value={filtro} onChange={e => setFiltro(e.target.value)} />
        <button className={`chip ${!perfilFiltro ? 'active' : ''}`} onClick={() => setPerfilFiltro('')}>Todos · {lista.length}</button>
        {PERFILES_USUARIO.map(p => <button key={p.id} className={`chip ${perfilFiltro === p.id ? 'active' : ''}`} onClick={() => setPerfilFiltro(perfilFiltro === p.id ? '' : p.id)}>
          {p.label} · {lista.filter(u => u.rol === p.id).length}</button>)}
      </div>

      <div className="card" style={{ padding: 0, overflowX: 'auto' }}>
        <table className="table">
          <thead><tr><th style={{ width: 28 }}></th><th>Nombre</th><th>Correo</th><th>Perfil</th><th>Cargo</th><th>Estado</th><th style={{ width: 150 }}></th></tr></thead>
          <tbody>
            {visibles.map(u => (
              <tr key={u.correo} className={u.activo ? '' : 'usr-inactivo'}>
                <td><MOAvatar name={u.nombre} size={26} /></td>
                <td className="name">{u.nombre}
                  {u.origen === 'nuevo' && <span className="usr-tag">agregado aquí</span>}
                  {u.correo === ELIM && <span className="usr-tag principal">cuenta principal</span>}
                  {u.activo && u.rol === 'prof' && !nombresProf.includes(u.nombre) && <span className="usr-tag aviso" title="El nombre no coincide con ningún profesional">sin profesional</span>}
                </td>
                <td className="small">{u.correo}{!u.correo.endsWith(DOMINIO_EQUIPO) && <span className="usr-tag aviso" title="Correo externo: requiere permitirlo en Cloudflare Access">externo</span>}</td>
                <td><span className={'usr-perfil ' + u.rol}>{perfilLabel(u.rol)}</span></td>
                <td className="small muted">{u.cargo || '—'}</td>
                <td>{u.activo ? <span className="badge completed"><span className="dot"></span>Activo</span> : <span className="badge idle"><span className="dot"></span>Desactivado</span>}</td>
                <td>
                  {u.correo !== ELIM && <div className="usr-acciones">
                    <button className="icon-btn" title={`Editar a ${u.nombre}`} onClick={() => setEditar(u)}><MOIcon.pencil /></button>
                    <button className="btn sm" onClick={() => cambiarActivo(u)}>{u.activo ? 'Desactivar' : 'Reactivar'}</button>
                  </div>}
                </td>
              </tr>
            ))}
            {!visibles.length && <tr><td colSpan={7} className="small muted" style={{ padding: 18, textAlign: 'center' }}>No hay usuarios con ese filtro.</td></tr>}
          </tbody>
        </table>
      </div>

      {editar && <UsuarioModal
        inicial={editar === 'nuevo' ? null : editar}
        existentes={lista}
        nombresProf={nombresProf}
        onClose={() => setEditar(null)}
        onGuardar={u => { const nuevo = editar === 'nuevo'; setEditar(null); guardar(aplicar({ ...u, activo: true }), nuevo ? `Se agregó la cuenta de ${u.nombre}.` : `Se actualizó la cuenta de ${u.nombre}.`); }}
      />}
    </>
  );
}

function UsuarioModal({ inicial, existentes, nombresProf, onClose, onGuardar }) {
  const editando = !!inicial;
  const [f, setF] = React.useState(() => inicial
    ? { nombre: inicial.nombre, correo: inicial.correo, rol: inicial.rol, cargo: inicial.cargo || '' }
    : { nombre: '', correo: '', rol: 'prof', cargo: '' });
  const set = (k, v) => setF(p => ({ ...p, [k]: v }));
  const correo = f.correo.trim().toLowerCase();
  const dupCorreo = !editando && existentes.some(u => u.correo === correo);
  const dupNombre = existentes.some(u => u.activo && u.nombre === f.nombre.trim() && u.correo !== correo);
  const externo = correo && correoValido(correo) && !correo.endsWith(DOMINIO_EQUIPO);
  const coincideProf = nombresProf.includes(f.nombre.trim());
  const error = !f.nombre.trim() ? 'Escribe el nombre.' : !correoValido(correo) ? 'Escribe un correo válido.'
    : dupCorreo ? 'Ese correo ya tiene cuenta (si está desactivada, reactívala desde la lista).' : dupNombre ? 'Ya hay otra cuenta activa con ese nombre.' : null;

  return <Modal open={true} onClose={onClose} title={editando ? 'Editar usuario' : 'Agregar usuario'}>
    <div className="field" style={{ marginBottom: 10 }}><label>Nombre completo</label>
      <input className="input" list="usr-profesionales" value={f.nombre} onChange={e => set('nombre', e.target.value)} placeholder="Como aparece en Profesionales" />
      <datalist id="usr-profesionales">{nombresProf.map(n => <option key={n} value={n} />)}</datalist>
      {f.nombre.trim() && f.rol === 'prof' && !coincideProf && <div className="small" style={{ color: 'var(--warn-deep)', marginTop: 4 }}>No coincide con ningún profesional: no verá asignaciones hasta que el nombre sea igual al de Profesionales.</div>}
    </div>
    <div className="field" style={{ marginBottom: 10 }}><label>Correo</label>
      <input className="input" value={f.correo} disabled={editando} onChange={e => set('correo', e.target.value)} placeholder={'nombre' + DOMINIO_EQUIPO} />
      {editando && <div className="small muted" style={{ marginTop: 4 }}>Para cambiar el correo, desactiva esta cuenta y agrega una nueva.</div>}
      {externo && <div className="small" style={{ color: 'var(--warn-deep)', marginTop: 4 }}>Correo externo (no {DOMINIO_EQUIPO}): además hay que permitirlo en Cloudflare Access → Plataforma FMO → política con ese correo. Pídeselo a Claude Code.</div>}
    </div>
    <div className="field" style={{ marginBottom: 10 }}><label>Perfil</label>
      <div className="usr-perfiles">
        {PERFILES_USUARIO.map(p => <button key={p.id} type="button" className={'usr-perfil-op ' + (f.rol === p.id ? 'on' : '')} onClick={() => set('rol', p.id)}>
          <b>{p.label}</b><span>{p.desc}</span></button>)}
      </div>
    </div>
    <div className="field" style={{ marginBottom: 14 }}><label>Cargo</label>
      <input className="input" value={f.cargo} onChange={e => set('cargo', e.target.value)} placeholder="Profesional de Inglés" />
    </div>
    <div style={{ display: 'flex', gap: 8, justifyContent: 'flex-end', alignItems: 'center' }}>
      {error && (f.nombre || f.correo) && <span className="small" style={{ color: 'var(--risk)', marginRight: 'auto' }}>{error}</span>}
      <button className="btn" onClick={onClose}>Cancelar</button>
      <button className="btn primary" disabled={!!error} onClick={() => onGuardar({ ...f, nombre: f.nombre.trim(), correo, cargo: f.cargo.trim() })}><MOIcon.check /> {editando ? 'Guardar' : 'Agregar'}</button>
    </div>
  </Modal>;
}

Object.assign(window, { UsuariosAdmin });
