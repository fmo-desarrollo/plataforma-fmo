/* Administración → Correos (solo FMO_ELIMINADOR): plantillas de los correos de
   asignación (nueva, actualizada, retirada) y la firma común. Se guardan en la
   clave fmo-plantillas-v1 (D1); src/correos.js las aplica al enviar. */

const TIPOS_CORREO = [{
  id: 'nueva',
  label: 'Asignación nueva'
}, {
  id: 'actualizada',
  label: 'Asignación actualizada'
}, {
  id: 'retirada',
  label: 'Asignación retirada'
}];
const EJEMPLO_CORREO = {
  asig: {
    programa: 'Robótica',
    institucion: 'IE La Aurora',
    municipio: 'El Carmen de Viboral',
    formato: 'Clubes',
    horario: 'Martes 2:00–4:00 pm'
  },
  cambios: [{
    campo: 'Horario',
    antes: 'Lunes 2:00–4:00 pm',
    despues: 'Martes 2:00–4:00 pm'
  }]
};
function CorreosAdmin() {
  const KEY = window.FMO_PLANTILLAS_KEY;
  const [p, setP] = React.useState(() => window.fmoPlantillas());
  const [tipo, setTipo] = React.useState('nueva');
  const [estado, setEstado] = React.useState(null);
  const [sucio, setSucio] = React.useState(false);
  const B = window.FMO_PLANTILLAS_BASE;
  const setCampo = (campo, v) => {
    setP(x => ({
      ...x,
      [tipo]: {
        ...x[tipo],
        [campo]: v
      }
    }));
    setSucio(true);
  };
  const setFirma = v => {
    setP(x => ({
      ...x,
      firma: v
    }));
    setSucio(true);
  };
  const muestra = window.fmoArmarCorreo(tipo, 'Jorge Gutiérrez', [{
    asig: EJEMPLO_CORREO.asig,
    cambios: tipo === 'actualizada' ? EJEMPLO_CORREO.cambios : undefined
  }], p);
  async function guardar() {
    // Solo se guarda lo que difiere de los textos por defecto.
    const out = {};
    TIPOS_CORREO.forEach(({
      id
    }) => {
      const d = {};
      ['asunto', 'asuntoVarias', 'cuerpo'].forEach(c => {
        if (p[id][c] !== B[id][c]) d[c] = p[id][c];
      });
      if (Object.keys(d).length) out[id] = d;
    });
    if (p.firma !== B.firma) out.firma = p.firma;
    localStorage.setItem(KEY, JSON.stringify(out));
    setEstado({
      tipo: 'guardando',
      texto: 'Guardando…'
    });
    const r = window.fmoSubirAhora ? await window.fmoSubirAhora() : {
      ok: true
    };
    setSucio(!r.ok);
    setEstado(r.ok ? {
      tipo: 'ok',
      texto: 'Plantillas guardadas. Los próximos correos ya salen así.'
    } : {
      tipo: 'error',
      texto: 'No se guardó en el servidor (' + r.error + '). Recarga e inténtalo de nuevo.'
    });
  }
  function restaurar() {
    if (!confirm('¿Volver a los textos por defecto de «' + TIPOS_CORREO.find(t => t.id === tipo).label + '»?')) return;
    setP(x => ({
      ...x,
      [tipo]: {
        ...B[tipo]
      }
    }));
    setSucio(true);
  }
  async function probar() {
    const yo = (window.FMO_USUARIOS || []).find(u => u.correo === window.FMO_ELIMINADOR);
    if (!yo) return;
    setEstado({
      tipo: 'guardando',
      texto: 'Enviando prueba a ' + yo.correo + '…'
    });
    const r = await window.fmoEnviarCorreo({
      to: yo.correo,
      subject: '[Prueba] ' + muestra.subject,
      text: muestra.text,
      html: muestra.html
    });
    setEstado(r.ok ? {
      tipo: 'ok',
      texto: 'Prueba enviada a ' + yo.correo + '. Revisa tu bandeja (y Correo no deseado).'
    } : {
      tipo: 'error',
      texto: r.estado === 'sin-servicio' ? 'El envío de correos no está disponible en esta versión (solo en visorth.org).' : 'No se pudo enviar la prueba.'
    });
  }
  const T = p[tipo];
  return /*#__PURE__*/React.createElement(React.Fragment, null, /*#__PURE__*/React.createElement("div", {
    className: "page-header"
  }, /*#__PURE__*/React.createElement("div", null, /*#__PURE__*/React.createElement("h1", {
    className: "page-title"
  }, "Correos"), /*#__PURE__*/React.createElement("p", {
    className: "page-subtitle"
  }, "Plantillas de los correos que reciben los profesionales cuando cambia una asignaci\xF3n")), /*#__PURE__*/React.createElement("div", {
    className: "page-actions"
  }, /*#__PURE__*/React.createElement("button", {
    className: "btn",
    onClick: probar
  }, "Enviarme una prueba"), /*#__PURE__*/React.createElement("button", {
    className: "btn primary",
    disabled: !sucio,
    onClick: guardar
  }, /*#__PURE__*/React.createElement(MOIcon.check, null), " Guardar"))), estado && /*#__PURE__*/React.createElement("div", {
    className: 'usr-estado ' + estado.tipo
  }, estado.texto, /*#__PURE__*/React.createElement("button", {
    className: "pf-aviso-x",
    onClick: () => setEstado(null)
  }, "\u2715")), /*#__PURE__*/React.createElement("div", {
    className: "mo-tabs"
  }, TIPOS_CORREO.map(t => /*#__PURE__*/React.createElement("button", {
    key: t.id,
    className: `mo-tab ${tipo === t.id ? 'active' : ''}`,
    onClick: () => setTipo(t.id)
  }, t.label))), /*#__PURE__*/React.createElement("div", {
    className: "cor-grid"
  }, /*#__PURE__*/React.createElement("div", {
    className: "card cor-editor"
  }, /*#__PURE__*/React.createElement("div", {
    className: "field"
  }, /*#__PURE__*/React.createElement("label", null, "Asunto (una asignaci\xF3n)"), /*#__PURE__*/React.createElement("input", {
    className: "input",
    value: T.asunto,
    onChange: e => setCampo('asunto', e.target.value),
    maxLength: 200
  })), /*#__PURE__*/React.createElement("div", {
    className: "field"
  }, /*#__PURE__*/React.createElement("label", null, "Asunto (varias asignaciones a la vez)"), /*#__PURE__*/React.createElement("input", {
    className: "input",
    value: T.asuntoVarias,
    onChange: e => setCampo('asuntoVarias', e.target.value),
    maxLength: 200
  })), /*#__PURE__*/React.createElement("div", {
    className: "field"
  }, /*#__PURE__*/React.createElement("label", null, "Texto del correo"), /*#__PURE__*/React.createElement("textarea", {
    className: "input cor-texto",
    rows: 9,
    value: T.cuerpo,
    onChange: e => setCampo('cuerpo', e.target.value),
    maxLength: 4000
  })), /*#__PURE__*/React.createElement("div", {
    className: "field"
  }, /*#__PURE__*/React.createElement("label", null, "Firma (com\xFAn a todos los correos)"), /*#__PURE__*/React.createElement("textarea", {
    className: "input",
    rows: 4,
    value: p.firma,
    onChange: e => setFirma(e.target.value),
    maxLength: 1000
  })), /*#__PURE__*/React.createElement("div", {
    className: "cor-ayuda"
  }, /*#__PURE__*/React.createElement("b", null, "Marcadores"), " que se reemplazan solos:", /*#__PURE__*/React.createElement("span", null, /*#__PURE__*/React.createElement("code", null, '{nombre}'), " primer nombre"), /*#__PURE__*/React.createElement("span", null, /*#__PURE__*/React.createElement("code", null, '{nombre_completo}')), /*#__PURE__*/React.createElement("span", null, /*#__PURE__*/React.createElement("code", null, '{programa}'), " y ", /*#__PURE__*/React.createElement("code", null, '{institucion}'), " (de la primera asignaci\xF3n)"), /*#__PURE__*/React.createElement("span", null, /*#__PURE__*/React.createElement("code", null, '{n}'), " cu\xE1ntas asignaciones"), /*#__PURE__*/React.createElement("span", null, /*#__PURE__*/React.createElement("code", null, '{detalle}'), " la lista de asignaciones", tipo === 'actualizada' ? ', con lo que cambió' : ''), /*#__PURE__*/React.createElement("span", null, /*#__PURE__*/React.createElement("code", null, '{enlace}'), " direcci\xF3n de la plataforma")), /*#__PURE__*/React.createElement("button", {
    className: "btn sm ghost",
    onClick: restaurar
  }, "Restaurar textos por defecto")), /*#__PURE__*/React.createElement("div", {
    className: "card cor-previa"
  }, /*#__PURE__*/React.createElement("div", {
    className: "cor-previa-h"
  }, /*#__PURE__*/React.createElement("span", {
    className: "small muted"
  }, "Vista previa \xB7 ejemplo con Jorge Guti\xE9rrez"), /*#__PURE__*/React.createElement("b", null, muestra.subject)), /*#__PURE__*/React.createElement("iframe", {
    title: "Vista previa del correo",
    srcDoc: muestra.html,
    sandbox: "",
    className: "cor-iframe"
  }))));
}
Object.assign(window, {
  CorreosAdmin
});