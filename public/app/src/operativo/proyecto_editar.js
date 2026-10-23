/* ===== Editor de la ficha de un proyecto formalizado =====
   Permite ajustar TODA la información del proyecto (nombre, tipo, financiación,
   programas, modalidades, fechas, aliados con sus montos, e instituciones con
   su municipio), no solo sus asignaciones operativas.

   Dos cuidados importantes:
   - Al renombrar el proyecto se reapuntan sus asignaciones (`proyectoFormal`),
     que es la llave por la que se vinculan; si no, quedarían huérfanas.
   - `monto` se recalcula desde los aliados para que el aporte total nunca
     contradiga el detalle. */

const MODALIDADES_EDIT = window.MODALIDADES_PROYECTO || ['Clubes', 'Bootcamps', 'Asesorías', 'Vacacional', 'Curricular', 'Campamento', 'Laboratorio'];
const MAX_ALIADOS_EDIT = 4;
const MAX_IES_EDIT = 30;
function EditarProyectoModal({
  proyecto,
  data,
  setData,
  onClose
}) {
  const PROGRAMAS = Object.keys(window.PROGRAM_META || {});
  const MUNIS = window.municipiosDisponibles ? window.municipiosDisponibles() : Object.keys(window.MUNI_COORDS || {});

  // Asignaciones de este proyecto: son la fuente para reconstruir los campos
  // que la ficha no declara.
  const asignacionesDelProyecto = React.useMemo(() => {
    const MAP = window.PARRILLA_TO_FORMAL || {};
    const formalFor = p => window.fmoProyectoDeAsignacion(p); // regla única, con renombres
    return (data.projects || []).filter(p => formalFor(p) === proyecto.name);
  }, [data.projects, proyecto.name]);

  // Las asignaciones usan nombres que no coinciden literalmente con el
  // catálogo de modalidades ("Bootcamp" singular, "Club de Robótica"), así
  // que se normalizan antes de encender los chips.
  // Normaliza a la forma del catálogo cuando hay equivalencia; si no la hay,
  // DEVUELVE EL VALOR TAL CUAL. Descartarlo hacía que guardar borrara
  // modalidades que el proyecto sí ejecuta.
  function modalidadCanonica(v) {
    const raw = (v || '').trim();
    if (!raw) return null;
    const n = raw.toLowerCase();
    if (n.includes('club')) return 'Clubes';
    if (n.includes('bootcamp')) return 'Bootcamps';
    if (n.includes('asesor')) return 'Asesorías';
    if (n.includes('vacacional')) return 'Vacacional';
    if (n.includes('curricular')) return 'Curricular';
    if (n.includes('campamento')) return 'Campamento';
    if (n.includes('laboratorio')) return 'Laboratorio';
    return MODALIDADES_EDIT.find(m => m.toLowerCase() === n) || raw;
  }
  const [f, setF] = React.useState(() => {
    const declarados = Array.isArray(proyecto.programas) ? proyecto.programas.filter(Boolean) : [];
    const declaradasMod = Array.isArray(proyecto.modalidades) ? proyecto.modalidades.filter(Boolean) : [];
    const MAP = window.PARRILLA_TO_FORMAL || {};
    const formalFor = p => window.fmoProyectoDeAsignacion(p); // regla única, con renombres
    const asigs = (data.projects || []).filter(p => formalFor(p) === proyecto.name);
    const derivProg = [...new Set(asigs.map(p => p.programa).filter(Boolean))];
    const norm = v => {
      const raw = (v || '').trim();
      if (!raw) return null;
      const n = raw.toLowerCase();
      if (n.includes('club')) return 'Clubes';
      if (n.includes('bootcamp')) return 'Bootcamps';
      if (n.includes('asesor')) return 'Asesorías';
      if (n.includes('vacacional')) return 'Vacacional';
      if (n.includes('curricular')) return 'Curricular';
      if (n.includes('campamento')) return 'Campamento';
      if (n.includes('laboratorio')) return 'Laboratorio';
      // Valor sin equivalencia en el catálogo: se conserva literal.
      return raw;
    };
    const derivMod = [...new Set(asigs.map(p => norm(p.formato || p.modalidad)).filter(Boolean))];
    return {
      name: proyecto.name || '',
      tipoProyecto: proyecto.tipoProyecto || 'Proyecto externo',
      financiacion: proyecto.financiacion || 'Mixta',
      programas: declarados.length ? [...declarados] : derivProg,
      modalidades: declaradasMod.length ? [...declaradasMod] : derivMod,
      inicio: proyecto.inicio || '',
      fin: proyecto.fin || '',
      // Espacios de formación (columna F de «Aliados y Proyectos»): suman al
      // total de instituciones. Compartidos (columna G): ya se cuentan en otro
      // proyecto; solo informativos.
      espaciosFormacion: proyecto.espaciosFormacion != null ? String(proyecto.espaciosFormacion) : '',
      espaciosCompartidos: proyecto.espaciosCompartidos != null ? String(proyecto.espaciosCompartidos) : ''
    };
  });

  // Los proyectos de la base original traen `aliados` como lista de nombres y
  // un `monto` único; los nuevos traen `aliadosDetalle` con monto por aliado.
  // Se normaliza a la forma con detalle para poder editar ambos igual.
  const [aliados, setAliados] = React.useState(() => {
    if (Array.isArray(proyecto.aliadosDetalle) && proyecto.aliadosDetalle.length) {
      return proyecto.aliadosDetalle.map((a, i) => ({
        id: 'a' + i,
        nombre: a.nombre || '',
        monto: a.monto || 0
      }));
    }
    const nombres = Array.isArray(proyecto.aliados) ? proyecto.aliados : [];
    if (!nombres.length) return [{
      id: 'a0',
      nombre: '',
      monto: proyecto.monto || 0
    }];
    // El monto histórico es del proyecto, no por aliado: se asigna al primero
    // para no inventar un reparto que nadie declaró.
    return nombres.map((n, i) => ({
      id: 'a' + i,
      nombre: n,
      monto: i === 0 ? proyecto.monto || 0 : 0
    }));
  });

  // Igual con instituciones: si el proyecto no las declara, se reconstruyen
  // desde sus asignaciones operativas para no perder lo que ya existe.
  const [ies, setIes] = React.useState(() => {
    if (Array.isArray(proyecto.instituciones) && proyecto.instituciones.length) {
      return proyecto.instituciones.map((x, i) => ({
        id: 'ie' + i,
        nombre: x.nombre || '',
        municipio: x.municipio || (proyecto.municipios || [])[0] || MUNIS[0],
        alcance: x.alcance || []
      }));
    }
    const MAP = window.PARRILLA_TO_FORMAL || {};
    const formalFor = p => window.fmoProyectoDeAsignacion(p); // regla única, con renombres
    const vistas = new Map();
    (data.projects || []).filter(p => formalFor(p) === proyecto.name).forEach(p => {
      if (!p.institucion) return;
      const clave = p.institucion + '||' + (p.municipio || '');
      if (!vistas.has(clave)) vistas.set(clave, {
        nombre: p.institucion,
        municipio: p.municipio
      });
    });
    if (!vistas.size) {
      return (proyecto.municipios || [MUNIS[0]]).map((m, i) => ({
        id: 'ie' + i,
        nombre: '',
        municipio: m,
        alcance: []
      }));
    }
    return [...vistas.values()].map((x, i) => ({
      id: 'ie' + i,
      nombre: x.nombre,
      municipio: x.municipio,
      alcance: []
    }));
  });

  // Municipio con el que se abrió el editor, por institución. Sin esto no se
  // puede distinguir un cambio deliberado de un valor simplemente heredado.
  const muniInicial = React.useRef(null);
  if (muniInicial.current === null) {
    // Por id de fila (no por nombre): dos filas pueden compartir institución
    // y diferir en municipio.
    const m = {};
    ies.forEach(x => {
      m[x.id] = {
        nombre: x.nombre.trim(),
        municipio: x.municipio
      };
    });
    muniInicial.current = m;
  }
  const set = (k, v) => setF(p => ({
    ...p,
    [k]: v
  }));
  function toggle(campo, valor) {
    setF(p => {
      const a = p[campo] || [];
      return {
        ...p,
        [campo]: a.includes(valor) ? a.filter(x => x !== valor) : [...a, valor]
      };
    });
  }
  const setAliado = (id, k, v) => setAliados(a => a.map(x => x.id === id ? {
    ...x,
    [k]: v
  } : x));
  const addAliado = () => aliados.length < MAX_ALIADOS_EDIT && setAliados(a => [...a, {
    id: 'a' + Date.now(),
    nombre: '',
    monto: 0
  }]);
  const delAliado = id => setAliados(a => a.length > 1 ? a.filter(x => x.id !== id) : a);
  const setIe = (id, k, v) => setIes(l => l.map(x => x.id === id ? {
    ...x,
    [k]: v
  } : x));
  const addIe = () => ies.length < MAX_IES_EDIT && setIes(l => [...l, {
    id: 'ie' + Date.now(),
    nombre: '',
    municipio: MUNIS[0],
    alcance: []
  }]);
  const delIe = id => setIes(l => l.length > 1 ? l.filter(x => x.id !== id) : l);
  const montoTotal = aliados.reduce((s, a) => s + (Number(a.monto) || 0), 0);
  const iesValidas = ies.filter(x => x.nombre.trim());
  const municipiosDeIES = [...new Set(iesValidas.map(x => x.municipio))];
  // UNIÓN de lo declarado en la ficha y lo derivado de las instituciones.
  // Elegir uno u otro perdía municipios: un proyecto puede declarar 2
  // municipios y tener aún una sola institución cargada, y la derivación
  // borraba el que ninguna institución cubre todavía. De este campo dependen
  // el resaltado del mapa y el conteo de municipios.
  const municipios = [...new Set([...(proyecto.municipios || []), ...municipiosDeIES])];
  const municipiosSoloFicha = (proyecto.municipios || []).filter(m => !municipiosDeIES.includes(m));
  const fechasMal = f.inicio && f.fin && f.fin < f.inicio;
  const nombreLibre = !(data.formalProjects || window.PROYECTOS_2026 || []).some(p => p.name !== proyecto.name && p.name.trim().toLowerCase() === f.name.trim().toLowerCase());
  const puedeGuardar = f.name.trim() && !fechasMal && nombreLibre;

  /* Solo Desarrollo Institucional. Borra la ficha y sus asignaciones; la
     asistencia ya reportada se conserva (es histórico) y queda sin proyecto
     formal. Se anota en data.eliminados para que la semilla del Excel no lo
     vuelva a traer al recargar. */
  function eliminarProyecto() {
    if (!(window.fmoPuedeEliminar && window.fmoPuedeEliminar())) return;
    const nombre = proyecto.name;
    const esDelProy = p => (window.asisFormalDeAsignacion ? window.asisFormalDeAsignacion(p) : p.proyecto) === nombre || p.proyecto === nombre;
    const nAsig = (data.projects || []).filter(esDelProy).length;
    if (!confirm(`¿Eliminar el proyecto "${nombre}"?\n\nTambién se eliminarán sus ${nAsig} asignaciones operativas. La asistencia ya reportada se conserva. Esta acción no se puede deshacer.`)) return;
    setData(d => {
      const el = d.eliminados || {};
      return {
        ...d,
        formalProjects: (d.formalProjects || window.PROYECTOS_2026 || []).filter(p => p.name !== nombre),
        projects: (d.projects || []).filter(p => !esDelProy(p)),
        eliminados: {
          ...el,
          proyectos: [...new Set([...(el.proyectos || []), nombre])]
        }
      };
    });
    setTimeout(() => window.dispatchEvent(new CustomEvent('fmo-asistencia-changed')), 0);
    onClose();
  }
  function guardar() {
    const nombreViejo = proyecto.name;
    const nombreNuevo = f.name.trim();
    const aliadosLimpios = aliados.filter(a => a.nombre.trim()).map(a => ({
      nombre: a.nombre.trim(),
      monto: Number(a.monto) || 0
    }));
    const actualizado = {
      ...proyecto,
      name: nombreNuevo,
      tipoProyecto: f.tipoProyecto,
      financiacion: f.financiacion,
      programas: f.programas,
      modalidades: f.modalidades,
      inicio: f.inicio || null,
      fin: f.fin || null,
      espaciosFormacion: f.espaciosFormacion === '' ? null : Math.max(0, Math.round(Number(f.espaciosFormacion) || 0)),
      espaciosCompartidos: f.espaciosCompartidos === '' ? null : Math.max(0, Math.round(Number(f.espaciosCompartidos) || 0)),
      aliados: aliadosLimpios.map(a => a.nombre),
      aliadosDetalle: aliadosLimpios,
      monto: montoTotal,
      instituciones: iesValidas.map(x => ({
        nombre: x.nombre.trim(),
        municipio: x.municipio,
        alcance: x.alcance || []
      })),
      municipios
    };
    setData(d => {
      const lista = (d.formalProjects || window.PROYECTOS_2026 || []).map(p => p.name === nombreViejo ? actualizado : p);
      const MAP = window.PARRILLA_TO_FORMAL || {};
      // Solo se propagan los municipios que el usuario CAMBIÓ de forma
      // explícita. Propagar todos pisaba en silencio los casos en que una
      // misma institución opera en dos municipios (p. ej. "Biblioteca Mpal"
      // en El Carmen de Viboral y La Ceja del Tambo): la lista se reconstruye
      // con el municipio de la primera asignación vista, así que reescribir
      // todas habría perdido el segundo.
      // Mapa "institución@municipioViejo -> municipioNuevo", solo para las
      // filas que el usuario cambió explícitamente.
      const reubicar = {};
      iesValidas.forEach(x => {
        const ini = muniInicial.current[x.id];
        if (ini && ini.nombre === x.nombre.trim() && ini.municipio !== x.municipio) {
          reubicar[x.nombre.trim() + '||' + ini.municipio] = x.municipio;
        }
      });
      const proyectos = (d.projects || []).map(p => {
        const actual = p.proyectoFormal !== undefined ? p.proyectoFormal : MAP[p.proyecto] !== undefined ? MAP[p.proyecto] : null;
        if (actual !== nombreViejo) return p;
        // Reapuntar el vínculo si cambió el nombre (`proyectoFormal` es la
        // llave; sin esto las asignaciones quedan huérfanas) y arrastrar el
        // municipio de su institución: las estadísticas y el mapa se derivan
        // de las asignaciones, no del campo `municipios` del proyecto, así que
        // sin propagar el cambio no se vería reflejado en ninguna parte.
        const nuevoMuni = reubicar[p.institucion + '||' + (p.municipio || '')];
        const q = {
          ...p,
          municipio: nuevoMuni || p.municipio
        };
        // Solo se escribe `proyectoFormal` si hace falta: cuando el alias del
        // mapa ya resuelve al proyecto correcto, materializar la clave es una
        // mutación innecesaria de los datos.
        const yaResuelve = (MAP[p.proyecto] !== undefined ? MAP[p.proyecto] : null) === nombreNuevo;
        if (p.proyectoFormal !== undefined || !yaResuelve) q.proyectoFormal = nombreNuevo;
        return q;
      });
      // Registrar el renombre para que asistencia, aliados, bot y la semilla
      // del Excel lo sigan (ver src/operativo/renombres.js).
      const renombres = nombreViejo !== nombreNuevo && window.fmoRegistrarRenombre ? window.fmoRegistrarRenombre(d.renombres, nombreViejo, nombreNuevo) : d.renombres;
      return {
        ...d,
        formalProjects: lista,
        projects: proyectos,
        renombres
      };
    });
    if (nombreViejo !== nombreNuevo) setTimeout(() => window.dispatchEvent(new CustomEvent('fmo-asistencia-changed')), 0);
    onClose();
  }
  return /*#__PURE__*/React.createElement(Modal, {
    open: true,
    onClose: onClose,
    title: `Editar proyecto · ${proyecto.name}`,
    size: "xl"
  }, /*#__PURE__*/React.createElement("div", {
    className: "np-form"
  }, /*#__PURE__*/React.createElement("div", {
    className: "field"
  }, /*#__PURE__*/React.createElement("label", null, "Nombre del proyecto"), /*#__PURE__*/React.createElement("input", {
    className: "input",
    value: f.name,
    onChange: e => set('name', e.target.value)
  }), !nombreLibre && /*#__PURE__*/React.createElement("div", {
    className: "np-err"
  }, "Ya existe otro proyecto con ese nombre.")), /*#__PURE__*/React.createElement("div", {
    className: "grid g-2",
    style: {
      gap: 12
    }
  }, /*#__PURE__*/React.createElement("div", {
    className: "field"
  }, /*#__PURE__*/React.createElement("label", null, "Tipo"), /*#__PURE__*/React.createElement("select", {
    className: "select",
    value: f.tipoProyecto,
    onChange: e => set('tipoProyecto', e.target.value)
  }, /*#__PURE__*/React.createElement("option", null, "Proyecto externo"), /*#__PURE__*/React.createElement("option", null, "Proyecto Interno"))), /*#__PURE__*/React.createElement("div", {
    className: "field"
  }, /*#__PURE__*/React.createElement("label", null, "Financiaci\xF3n"), /*#__PURE__*/React.createElement("select", {
    className: "select",
    value: f.financiacion,
    onChange: e => set('financiacion', e.target.value)
  }, /*#__PURE__*/React.createElement("option", null, "Mixta"), /*#__PURE__*/React.createElement("option", null, "Aliado"), /*#__PURE__*/React.createElement("option", null, "FMO"), /*#__PURE__*/React.createElement("option", null, "Donaci\xF3n")))), /*#__PURE__*/React.createElement("div", {
    className: "field"
  }, /*#__PURE__*/React.createElement("label", null, "Programas involucrados"), /*#__PURE__*/React.createElement("div", {
    className: "np-chips"
  }, PROGRAMAS.map(p => /*#__PURE__*/React.createElement("button", {
    key: p,
    type: "button",
    className: `np-chip ${f.programas.includes(p) ? 'on' : ''}`,
    onClick: () => toggle('programas', p)
  }, /*#__PURE__*/React.createElement(ProgramDot, {
    programa: p,
    size: 7
  }), " ", p)))), /*#__PURE__*/React.createElement("div", {
    className: "field"
  }, /*#__PURE__*/React.createElement("label", null, "Modalidad"), /*#__PURE__*/React.createElement("div", {
    className: "np-chips"
  }, [...MODALIDADES_EDIT, ...f.modalidades.filter(m => !MODALIDADES_EDIT.includes(m))].map(m => /*#__PURE__*/React.createElement("button", {
    key: m,
    type: "button",
    className: `np-chip ${f.modalidades.includes(m) ? 'on' : ''}`,
    onClick: () => toggle('modalidades', m)
  }, m)))), /*#__PURE__*/React.createElement("div", {
    className: "grid g-2",
    style: {
      gap: 12
    }
  }, /*#__PURE__*/React.createElement("div", {
    className: "field"
  }, /*#__PURE__*/React.createElement("label", null, "Inicio"), /*#__PURE__*/React.createElement("input", {
    type: "date",
    className: "input",
    value: f.inicio || '',
    onChange: e => set('inicio', e.target.value)
  })), /*#__PURE__*/React.createElement("div", {
    className: "field"
  }, /*#__PURE__*/React.createElement("label", null, "Fin"), /*#__PURE__*/React.createElement("input", {
    type: "date",
    className: "input",
    value: f.fin || '',
    onChange: e => set('fin', e.target.value)
  }), fechasMal && /*#__PURE__*/React.createElement("div", {
    className: "np-err"
  }, "La fecha de fin es anterior al inicio."))), /*#__PURE__*/React.createElement("div", {
    className: "grid g-2",
    style: {
      gap: 12
    }
  }, /*#__PURE__*/React.createElement("div", {
    className: "field"
  }, /*#__PURE__*/React.createElement("label", null, "Espacios de formaci\xF3n"), /*#__PURE__*/React.createElement("input", {
    type: "number",
    min: "0",
    step: "1",
    className: "input",
    value: f.espaciosFormacion,
    placeholder: "0",
    onChange: e => set('espaciosFormacion', e.target.value)
  }), /*#__PURE__*/React.createElement("div", {
    className: "small muted",
    style: {
      marginTop: 4
    }
  }, "Suman al total de instituciones de la Fundaci\xF3n.")), /*#__PURE__*/React.createElement("div", {
    className: "field"
  }, /*#__PURE__*/React.createElement("label", null, "Espacios compartidos con otros proyectos"), /*#__PURE__*/React.createElement("input", {
    type: "number",
    min: "0",
    step: "1",
    className: "input",
    value: f.espaciosCompartidos,
    placeholder: "0",
    onChange: e => set('espaciosCompartidos', e.target.value)
  }), /*#__PURE__*/React.createElement("div", {
    className: "small muted",
    style: {
      marginTop: 4
    }
  }, "Ya se cuentan en otro proyecto: no suman al total."))), /*#__PURE__*/React.createElement("div", {
    className: "np-section"
  }, /*#__PURE__*/React.createElement("div", {
    className: "np-section-hd"
  }, /*#__PURE__*/React.createElement("span", {
    className: "np-section-t"
  }, "Aliados y montos aportados"), /*#__PURE__*/React.createElement("span", {
    className: "np-count"
  }, aliados.length, " de ", MAX_ALIADOS_EDIT)), aliados.map((a, i) => /*#__PURE__*/React.createElement("div", {
    key: a.id,
    className: "np-ali-row"
  }, /*#__PURE__*/React.createElement("div", {
    className: "field"
  }, /*#__PURE__*/React.createElement("label", null, "Aliado ", i + 1), /*#__PURE__*/React.createElement("input", {
    className: "input",
    value: a.nombre,
    placeholder: "Nombre del aliado",
    onChange: e => setAliado(a.id, 'nombre', e.target.value)
  })), /*#__PURE__*/React.createElement("div", {
    className: "field"
  }, /*#__PURE__*/React.createElement("label", null, "Monto aportado (COP)"), /*#__PURE__*/React.createElement("input", {
    type: "number",
    min: "0",
    className: "input",
    value: a.monto,
    onChange: e => setAliado(a.id, 'monto', e.target.value)
  })), /*#__PURE__*/React.createElement("button", {
    type: "button",
    className: "np-x",
    title: "Quitar aliado",
    disabled: aliados.length === 1,
    onClick: () => delAliado(a.id)
  }, /*#__PURE__*/React.createElement(MOIcon.trash, null)))), /*#__PURE__*/React.createElement("div", {
    className: "np-section-ft"
  }, /*#__PURE__*/React.createElement("button", {
    type: "button",
    className: "np-add",
    disabled: aliados.length >= MAX_ALIADOS_EDIT,
    onClick: addAliado
  }, /*#__PURE__*/React.createElement(MOIcon.plus, null), " Agregar aliado"), /*#__PURE__*/React.createElement("span", {
    className: "np-total"
  }, "Total aportado: ", /*#__PURE__*/React.createElement("b", null, "$", montoTotal.toLocaleString('es-CO'))))), /*#__PURE__*/React.createElement("div", {
    className: "np-section"
  }, /*#__PURE__*/React.createElement("div", {
    className: "np-section-hd"
  }, /*#__PURE__*/React.createElement("span", {
    className: "np-section-t"
  }, "Instituciones y municipios"), /*#__PURE__*/React.createElement("span", {
    className: "np-count"
  }, ies.length, " de ", MAX_IES_EDIT)), /*#__PURE__*/React.createElement("div", {
    className: "np-hint",
    style: {
      marginBottom: 8
    }
  }, "Los municipios del proyecto se derivan de esta lista. El alcance y las asignaciones se editan en la tabla de asignaciones del proyecto."), ies.map((x, i) => /*#__PURE__*/React.createElement("div", {
    key: x.id,
    className: "np-ie"
  }, /*#__PURE__*/React.createElement("div", {
    className: "np-ie-hd"
  }, /*#__PURE__*/React.createElement("span", {
    className: "np-ie-n"
  }, i + 1), /*#__PURE__*/React.createElement("div", {
    className: "field",
    style: {
      flex: 2,
      minWidth: 170
    }
  }, /*#__PURE__*/React.createElement("label", null, "Instituci\xF3n o espacio de formaci\xF3n"), /*#__PURE__*/React.createElement("input", {
    className: "input",
    value: x.nombre,
    placeholder: "Ej. I.E. Llano de C\xF3rdoba",
    onChange: e => setIe(x.id, 'nombre', e.target.value)
  })), /*#__PURE__*/React.createElement("div", {
    className: "field",
    style: {
      flex: 1,
      minWidth: 170
    }
  }, /*#__PURE__*/React.createElement("label", null, "Municipio"), /*#__PURE__*/React.createElement("select", {
    className: "select",
    value: x.municipio,
    onChange: e => setIe(x.id, 'municipio', e.target.value)
  }, MUNIS.map(m => /*#__PURE__*/React.createElement("option", {
    key: m
  }, m)))), /*#__PURE__*/React.createElement("button", {
    type: "button",
    className: "np-x",
    title: "Quitar instituci\xF3n",
    disabled: ies.length === 1,
    onClick: () => delIe(x.id)
  }, /*#__PURE__*/React.createElement(MOIcon.trash, null))))), /*#__PURE__*/React.createElement("button", {
    type: "button",
    className: "np-add",
    disabled: ies.length >= MAX_IES_EDIT,
    onClick: addIe
  }, /*#__PURE__*/React.createElement(MOIcon.plus, null), " Agregar instituci\xF3n")), /*#__PURE__*/React.createElement("div", {
    className: "np-tot"
  }, /*#__PURE__*/React.createElement("div", {
    className: "np-tot-i"
  }, /*#__PURE__*/React.createElement("span", {
    className: "np-tot-l"
  }, "Instituciones"), /*#__PURE__*/React.createElement("span", {
    className: "np-tot-v"
  }, iesValidas.length)), /*#__PURE__*/React.createElement("div", {
    className: "np-tot-i"
  }, /*#__PURE__*/React.createElement("span", {
    className: "np-tot-l"
  }, "Municipios"), /*#__PURE__*/React.createElement("span", {
    className: "np-tot-v"
  }, municipios.length), municipiosSoloFicha.length > 0 && /*#__PURE__*/React.createElement("span", {
    className: "np-tot-src"
  }, municipiosSoloFicha.length, " de la ficha")), /*#__PURE__*/React.createElement("div", {
    className: "np-tot-i"
  }, /*#__PURE__*/React.createElement("span", {
    className: "np-tot-l"
  }, "Aporte total"), /*#__PURE__*/React.createElement("span", {
    className: "np-tot-v"
  }, "$", montoTotal.toLocaleString('es-CO'))), /*#__PURE__*/React.createElement("div", {
    className: "np-tot-note"
  }, municipios.join(', ') || 'Sin municipios'))), /*#__PURE__*/React.createElement("div", {
    style: {
      display: 'flex',
      gap: 8,
      marginTop: 16,
      justifyContent: 'flex-end'
    }
  }, window.fmoPuedeEliminar && window.fmoPuedeEliminar() && /*#__PURE__*/React.createElement("button", {
    className: "btn danger",
    style: {
      marginRight: 'auto'
    },
    onClick: eliminarProyecto
  }, /*#__PURE__*/React.createElement(MOIcon.trash, null), " Eliminar proyecto"), /*#__PURE__*/React.createElement("button", {
    className: "btn",
    onClick: onClose
  }, "Cancelar"), /*#__PURE__*/React.createElement("button", {
    className: "btn primary",
    disabled: !puedeGuardar,
    onClick: guardar
  }, /*#__PURE__*/React.createElement(MOIcon.check, null), " Guardar cambios")));
}
const EDIT_PROY_STYLE = '.np-tot-src{font-size:9.5px;color:var(--ink-3);font-weight:500;display:block;margin-top:1px}';
if (!document.getElementById('edit-proy-style')) {
  const el = document.createElement('style');
  el.id = 'edit-proy-style';
  el.textContent = EDIT_PROY_STYLE;
  document.head.appendChild(el);
}
Object.assign(window, {
  EditarProyectoModal
});