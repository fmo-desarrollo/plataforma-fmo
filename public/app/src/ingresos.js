/* ===== Ingresos 2026 — proyección de cierre (Monitoreo de la Estrategia) =====
   Datos: window.INGRESOS_2026 (src/data_ingresos.js). Solo lectura. */
const ING_COLOR = {
  mo: '#7b2cbf',
  oper: '#5F7D0C',
  noOper: '#abd037',
  ejec: '#013a52',
  rec: '#abd037',
  pres: '#c9ccd3'
};
const ING_ESTADO = {
  'Recibido / sin saldo': '#6d6e71',
  'Confirmado': '#1F8A5B',
  'En gestión': '#E0852C',
  'En riesgo': '#C0392B'
};
const ingM = v => '$' + (Math.round((v || 0) / 1e6 * 10) / 10).toLocaleString('es-CO', {
  maximumFractionDigits: 1
}) + ' M';
const ingMM = v => {
  const m = (v || 0) / 1e6;
  return m >= 1000 ? '$' + (m / 1000).toLocaleString('es-CO', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2
  }) + ' mil M' : ingM(v);
};
const ingP = (v, d = 1) => (Math.round(v * 1000) / 10).toLocaleString('es-CO', {
  maximumFractionDigits: d
}) + ' %';
const ingVar = v => (v >= 0 ? '+' : '') + ingP(v);
function IngresosView() {
  const D = window.INGRESOS_2026;
  const [filtro, setFiltro] = React.useState('pendientes');
  const [orden, setOrden] = React.useState('porRecibir');
  const [abierta, setAbierta] = React.useState(null);
  if (!D) return /*#__PURE__*/React.createElement("div", {
    className: "empty"
  }, "No hay datos de ingresos cargados.");
  const T = D.totales,
    C = D.comp;
  const tot = k => C.mo[k] + C.oper[k] + C.noOper[k];
  const totJunta = tot('junta'),
    totEst = tot('estimado'),
    tot25 = tot('real2025');
  // Desde el 28-10-2026 los excedentes 2025 vienen dentro de los totales (ingreso ya recibido).
  const incl = !!T.excedentesIncluidos;
  const conExc = incl ? T.cierre : T.cierre + T.excedentes2025;
  const colEst = C.oper.estimado + C.noOper.estimado;
  const fuentes = D.fuentes.filter(f => filtro === 'todas' ? true : filtro === 'pendientes' ? f.porRecibir > 0 : f.estado === filtro).sort((a, b) => b[orden] - a[orden]);
  const maxMes = Math.max(...D.meses.map(m => Math.max(m.pres, m.ejec + m.porRecibir)), 1);
  const MESES = ['Ene', 'Feb', 'Mar', 'Abr', 'May', 'Jun', 'Jul', 'Ago', 'Sep', 'Oct', 'Nov', 'Dic'];
  let acum = 0,
    acumPres = 0;
  const serie = D.meses.map(m => {
    acum += m.ejec + m.porRecibir;
    acumPres += m.pres;
    return {
      acum,
      acumPres
    };
  });
  const corte = new Date(D.corte + 'T12:00:00');
  const filaComp = (k, label, sub) => {
    const c = C[k];
    return /*#__PURE__*/React.createElement("tr", {
      key: k,
      className: sub ? 'sub' : ''
    }, /*#__PURE__*/React.createElement("td", null, /*#__PURE__*/React.createElement("span", {
      className: "ing-sw",
      style: {
        background: ING_COLOR[k]
      }
    }), label), /*#__PURE__*/React.createElement("td", {
      className: "num"
    }, ingM(c.real2025)), /*#__PURE__*/React.createElement("td", {
      className: "num"
    }, ingM(c.junta)), /*#__PURE__*/React.createElement("td", {
      className: "num"
    }, /*#__PURE__*/React.createElement("b", null, ingM(c.estimado))), /*#__PURE__*/React.createElement("td", {
      className: "num"
    }, ingP(c.estimado / totEst)), /*#__PURE__*/React.createElement("td", {
      className: "num"
    }, ingP(c.estimado / c.junta)), /*#__PURE__*/React.createElement("td", {
      className: 'num ' + (c.estimado >= c.real2025 ? 'ing-up' : 'ing-down')
    }, ingVar(c.estimado / c.real2025 - 1)));
  };
  return /*#__PURE__*/React.createElement("div", {
    className: "ing"
  }, /*#__PURE__*/React.createElement("div", {
    className: "detail-head",
    style: {
      marginBottom: 16
    }
  }, /*#__PURE__*/React.createElement("h2", {
    className: "detail-title",
    style: {
      marginBottom: 8
    }
  }, "Ingresos 2026"), /*#__PURE__*/React.createElement("p", {
    className: "obj-estr-intro",
    style: {
      maxWidth: 900
    }
  }, "Proyecci\xF3n de ingresos al cierre del a\xF1o: lo ejecutado a la fecha m\xE1s lo que est\xE1 por recibir entre octubre y diciembre, frente al presupuesto aprobado por la Junta. Corte: ", corte.toLocaleDateString('es-CO', {
    day: 'numeric',
    month: 'long',
    year: 'numeric'
  }), ".")), /*#__PURE__*/React.createElement("div", {
    className: "ing-hero"
  }, /*#__PURE__*/React.createElement("div", {
    className: "ing-hero-main"
  }, /*#__PURE__*/React.createElement("span", {
    className: "l"
  }, "Total estimado al cierre + excedentes 2025"), /*#__PURE__*/React.createElement("span", {
    className: "v"
  }, ingMM(conExc)), /*#__PURE__*/React.createElement("span", {
    className: "s"
  }, ingP(conExc / totJunta), " del presupuesto aprobado por la Junta (", ingMM(totJunta), ")"), /*#__PURE__*/React.createElement("div", {
    className: "ing-hero-bar",
    title: incl ? 'Recibido (incluye excedentes 2025) · por recibir' : 'Ejecutado · por recibir · excedentes 2025'
  }, /*#__PURE__*/React.createElement("i", {
    style: {
      width: T.ejecutado / conExc * 100 + '%',
      background: '#fff'
    }
  }), /*#__PURE__*/React.createElement("i", {
    style: {
      width: T.porRecibir / conExc * 100 + '%',
      background: 'var(--green)'
    }
  }), !incl && /*#__PURE__*/React.createElement("i", {
    style: {
      flex: 1,
      background: 'rgba(255,255,255,.35)'
    }
  })), /*#__PURE__*/React.createElement("div", {
    className: "ing-hero-leg"
  }, /*#__PURE__*/React.createElement("span", null, /*#__PURE__*/React.createElement("b", {
    style: {
      background: '#fff'
    }
  }), incl ? 'Recibido (incluye excedentes 2025)' : 'Ejecutado'), /*#__PURE__*/React.createElement("span", null, /*#__PURE__*/React.createElement("b", {
    style: {
      background: 'var(--green)'
    }
  }), "Por recibir"), !incl && /*#__PURE__*/React.createElement("span", null, /*#__PURE__*/React.createElement("b", {
    style: {
      background: 'rgba(255,255,255,.35)'
    }
  }), "Excedentes 2025"))), /*#__PURE__*/React.createElement("div", {
    className: "ing-hero-grid"
  }, /*#__PURE__*/React.createElement("div", null, /*#__PURE__*/React.createElement("span", {
    className: "l"
  }, "Presupuesto anual"), /*#__PURE__*/React.createElement("span", {
    className: "v"
  }, ingMM(T.presupuesto)), /*#__PURE__*/React.createElement("span", {
    className: "s"
  }, incl ? 'con excedentes 2025' : 'sin excedentes 2025')), /*#__PURE__*/React.createElement("div", null, /*#__PURE__*/React.createElement("span", {
    className: "l"
  }, incl ? 'Recibido a la fecha' : 'Ejecutado a la fecha'), /*#__PURE__*/React.createElement("span", {
    className: "v"
  }, ingMM(T.ejecutado)), /*#__PURE__*/React.createElement("span", {
    className: "s"
  }, ingP(T.ejecutado / T.presupuesto), " del presupuesto", incl ? ` · incluye ${ingMM(T.excedentes2025)} de excedentes 2025` : '')), /*#__PURE__*/React.createElement("div", null, /*#__PURE__*/React.createElement("span", {
    className: "l"
  }, "Por recibir oct \u2013 dic"), /*#__PURE__*/React.createElement("span", {
    className: "v"
  }, ingMM(T.porRecibir)), /*#__PURE__*/React.createElement("span", {
    className: "s"
  }, D.fuentes.filter(f => f.porRecibir > 0).length, " fuentes confirmadas")), /*#__PURE__*/React.createElement("div", null, /*#__PURE__*/React.createElement("span", {
    className: "l"
  }, "Estimado al cierre"), /*#__PURE__*/React.createElement("span", {
    className: "v"
  }, ingMM(T.cierre)), /*#__PURE__*/React.createElement("span", {
    className: "s"
  }, ingP(T.cierre / T.presupuesto), " del presupuesto")))), /*#__PURE__*/React.createElement("div", {
    className: "kpi-row",
    style: {
      gridTemplateColumns: 'repeat(auto-fit, minmax(170px, 1fr))',
      marginBottom: 18
    }
  }, /*#__PURE__*/React.createElement("div", {
    className: "kpi purple"
  }, /*#__PURE__*/React.createElement("div", {
    className: "kpi-accent"
  }), /*#__PURE__*/React.createElement("div", {
    className: "kpi-label"
  }, "Ingresos Marina Orth"), /*#__PURE__*/React.createElement("div", {
    className: "kpi-value"
  }, ingMM(C.mo.estimado)), /*#__PURE__*/React.createElement("div", {
    className: "kpi-foot"
  }, ingP(C.mo.estimado / totEst), " del total estimado")), /*#__PURE__*/React.createElement("div", {
    className: "kpi"
  }, /*#__PURE__*/React.createElement("div", {
    className: "kpi-accent",
    style: {
      background: ING_COLOR.oper
    }
  }), /*#__PURE__*/React.createElement("div", {
    className: "kpi-label"
  }, "Ingresos Colombia"), /*#__PURE__*/React.createElement("div", {
    className: "kpi-value"
  }, ingMM(colEst)), /*#__PURE__*/React.createElement("div", {
    className: "kpi-foot"
  }, ingP(colEst / totEst), " del total estimado")), /*#__PURE__*/React.createElement("div", {
    className: "kpi"
  }, /*#__PURE__*/React.createElement("div", {
    className: "kpi-accent",
    style: {
      background: 'var(--ok)'
    }
  }), /*#__PURE__*/React.createElement("div", {
    className: "kpi-label"
  }, "Crecimiento operacional Colombia"), /*#__PURE__*/React.createElement("div", {
    className: "kpi-value"
  }, ingVar(C.oper.estimado / C.oper.real2025 - 1)), /*#__PURE__*/React.createElement("div", {
    className: "kpi-foot"
  }, "vs. ", ingMM(C.oper.real2025), " en 2025")), /*#__PURE__*/React.createElement("div", {
    className: "kpi"
  }, /*#__PURE__*/React.createElement("div", {
    className: "kpi-accent",
    style: {
      background: '#013a52'
    }
  }), /*#__PURE__*/React.createElement("div", {
    className: "kpi-label"
  }, "Cumplimiento presupuesto Junta"), /*#__PURE__*/React.createElement("div", {
    className: "kpi-value"
  }, ingP(totEst / totJunta)), /*#__PURE__*/React.createElement("div", {
    className: "kpi-foot"
  }, totEst >= totJunta ? '+' : '−', ingM(Math.abs(totEst - totJunta)), " vs. Junta"))), /*#__PURE__*/React.createElement("div", {
    className: "ing-grid"
  }, /*#__PURE__*/React.createElement("div", {
    className: "card"
  }, /*#__PURE__*/React.createElement("div", {
    className: "card-title"
  }, "Ingresos mes a mes"), /*#__PURE__*/React.createElement("div", {
    className: "ing-bars"
  }, D.meses.map((m, i) => /*#__PURE__*/React.createElement("div", {
    key: i,
    className: 'ing-bar-col' + (i + 1 > D.ultimoMesEjecutado ? ' fut' : '') + (i + 1 === D.ultimoMesEjecutado ? ' cur' : ''),
    title: `${MESES[i]} · presupuestado ${ingM(m.pres)} · ejecutado ${ingM(m.ejec)}${m.porRecibir ? ' · por recibir ' + ingM(m.porRecibir) : ''}`
  }, /*#__PURE__*/React.createElement("div", {
    className: "ing-bar-area"
  }, /*#__PURE__*/React.createElement("span", {
    className: "ing-bar-pres",
    style: {
      height: m.pres / maxMes * 100 + '%'
    }
  }), /*#__PURE__*/React.createElement("span", {
    className: "ing-bar-stack"
  }, m.porRecibir > 0 && /*#__PURE__*/React.createElement("i", {
    style: {
      height: m.porRecibir / maxMes * 100 + '%',
      background: ING_COLOR.rec
    }
  }), m.ejec > 0 && /*#__PURE__*/React.createElement("i", {
    style: {
      height: m.ejec / maxMes * 100 + '%',
      background: ING_COLOR.ejec
    }
  }))), /*#__PURE__*/React.createElement("span", {
    className: "ing-bar-v"
  }, Math.round((m.ejec + m.porRecibir) / 1e6) || ''), /*#__PURE__*/React.createElement("span", {
    className: "ing-bar-l"
  }, MESES[i])))), /*#__PURE__*/React.createElement("div", {
    className: "ing-leg"
  }, /*#__PURE__*/React.createElement("span", null, /*#__PURE__*/React.createElement("b", {
    style: {
      background: ING_COLOR.ejec
    }
  }), "Ejecutado"), /*#__PURE__*/React.createElement("span", null, /*#__PURE__*/React.createElement("b", {
    style: {
      background: ING_COLOR.rec
    }
  }), "Por recibir"), /*#__PURE__*/React.createElement("span", null, /*#__PURE__*/React.createElement("b", {
    className: "ghost"
  }), "Presupuestado (flujo de caja)"), /*#__PURE__*/React.createElement("span", {
    className: "muted"
  }, "Cifras en millones \xB7 acumulado al cierre ", ingMM(serie[11].acum), " vs. ", ingMM(serie[11].acumPres), " presupuestado"))), /*#__PURE__*/React.createElement("div", {
    className: "card"
  }, /*#__PURE__*/React.createElement("div", {
    className: "card-title"
  }, "Por recibir oct \u2013 dic por fuente"), /*#__PURE__*/React.createElement("div", {
    className: "ing-est"
  }, D.fuentes.filter(f => f.porRecibir > 0).sort((p, q) => q.porRecibir - p.porRecibir).map(f => /*#__PURE__*/React.createElement("div", {
    key: f.n,
    className: "ing-est-row"
  }, /*#__PURE__*/React.createElement("div", {
    className: "ing-est-h"
  }, /*#__PURE__*/React.createElement("span", null, f.nombre), /*#__PURE__*/React.createElement("span", {
    className: "num"
  }, /*#__PURE__*/React.createElement("b", null, ingM(f.porRecibir)))), /*#__PURE__*/React.createElement("div", {
    className: "ing-est-bar"
  }, /*#__PURE__*/React.createElement("i", {
    style: {
      width: f.porRecibir / T.porRecibir * 100 + '%',
      background: f.n <= 2 ? ING_COLOR.mo : ING_COLOR.oper
    }
  })))), /*#__PURE__*/React.createElement("div", {
    className: "ing-est-tot"
  }, /*#__PURE__*/React.createElement("span", null, "Total por recibir"), /*#__PURE__*/React.createElement("b", null, ingM(T.porRecibir)))))), /*#__PURE__*/React.createElement("div", {
    className: "card",
    style: {
      marginBottom: 16
    }
  }, /*#__PURE__*/React.createElement("div", {
    className: "card-title"
  }, "Composici\xF3n de ingresos: Marina Orth y Colombia"), /*#__PURE__*/React.createElement("div", {
    className: "ing-stack3"
  }, [['Real 2025', 'real2025', tot25], ['Presupuesto Junta 2026', 'junta', totJunta], ['Estimado cierre 2026', 'estimado', totEst]].map(([l, k, t]) => /*#__PURE__*/React.createElement("div", {
    key: k,
    className: "ing-stack3-row"
  }, /*#__PURE__*/React.createElement("span", {
    className: "l"
  }, l), /*#__PURE__*/React.createElement("span", {
    className: "bar"
  }, ['mo', 'oper', 'noOper'].map(s => /*#__PURE__*/React.createElement("i", {
    key: s,
    style: {
      width: C[s][k] / t * 100 + '%',
      background: ING_COLOR[s]
    },
    title: ingM(C[s][k])
  }, C[s][k] / t > 0.12 ? ingP(C[s][k] / t, 0) : ''))), /*#__PURE__*/React.createElement("span", {
    className: "v"
  }, ingMM(t))))), /*#__PURE__*/React.createElement("div", {
    style: {
      overflowX: 'auto'
    }
  }, /*#__PURE__*/React.createElement("table", {
    className: "ing-table"
  }, /*#__PURE__*/React.createElement("thead", null, /*#__PURE__*/React.createElement("tr", null, /*#__PURE__*/React.createElement("th", null, "Origen"), /*#__PURE__*/React.createElement("th", {
    className: "num"
  }, "Real 2025"), /*#__PURE__*/React.createElement("th", {
    className: "num"
  }, "Junta 2026"), /*#__PURE__*/React.createElement("th", {
    className: "num"
  }, "Estimado 2026"), /*#__PURE__*/React.createElement("th", {
    className: "num"
  }, "Part."), /*#__PURE__*/React.createElement("th", {
    className: "num"
  }, "Cumpl. Junta"), /*#__PURE__*/React.createElement("th", {
    className: "num"
  }, "vs. 2025"))), /*#__PURE__*/React.createElement("tbody", null, filaComp('mo', 'Marina Orth (EE. UU.)'), filaComp('oper', 'Colombia · operacionales (proyectos)', true), filaComp('noOper', 'Colombia · no operacionales (rendimientos, reembolsos, excedentes)', true), /*#__PURE__*/React.createElement("tr", {
    className: "tot"
  }, /*#__PURE__*/React.createElement("td", null, "Total ingresos"), /*#__PURE__*/React.createElement("td", {
    className: "num"
  }, ingM(tot25)), /*#__PURE__*/React.createElement("td", {
    className: "num"
  }, ingM(totJunta)), /*#__PURE__*/React.createElement("td", {
    className: "num"
  }, ingM(totEst)), /*#__PURE__*/React.createElement("td", {
    className: "num"
  }, "100 %"), /*#__PURE__*/React.createElement("td", {
    className: "num"
  }, ingP(totEst / totJunta)), /*#__PURE__*/React.createElement("td", {
    className: "num"
  }, ingVar(totEst / tot25 - 1)))))), /*#__PURE__*/React.createElement("div", {
    className: "ing-usd"
  }, /*#__PURE__*/React.createElement("span", {
    className: "muted"
  }, "Marina Orth en d\xF3lares:"), /*#__PURE__*/React.createElement("span", null, "2025 ", /*#__PURE__*/React.createElement("b", null, "USD ", D.usd.real2025.mon.toLocaleString('es-CO')), " \xB7 TRM ", D.usd.real2025.trm.toLocaleString('es-CO')), /*#__PURE__*/React.createElement("span", null, "Junta ", /*#__PURE__*/React.createElement("b", null, "USD ", D.usd.junta.mon.toLocaleString('es-CO')), " \xB7 TRM ", D.usd.junta.trm.toLocaleString('es-CO')), /*#__PURE__*/React.createElement("span", null, "Estimado ", /*#__PURE__*/React.createElement("b", null, "USD ", (D.usd.est.mon + D.usd.est.corr).toLocaleString('es-CO')), " (incluye correctivo USD ", D.usd.est.corr.toLocaleString('es-CO'), ") \xB7 TRM ", Math.round(D.usd.est.trm).toLocaleString('es-CO')))), /*#__PURE__*/React.createElement("div", {
    className: "card",
    style: {
      marginBottom: 16
    }
  }, /*#__PURE__*/React.createElement("div", {
    className: "ing-fuentes-h"
  }, /*#__PURE__*/React.createElement("div", {
    className: "card-title",
    style: {
      margin: 0
    }
  }, "Fuentes de ingreso"), /*#__PURE__*/React.createElement("div", {
    className: "seg",
    style: {
      margin: 0
    }
  }, [['pendientes', 'Con saldo por recibir'], ['todas', 'Todas']].map(([k, l]) => /*#__PURE__*/React.createElement("button", {
    key: k,
    className: filtro === k ? 'active' : '',
    onClick: () => setFiltro(k)
  }, l))), /*#__PURE__*/React.createElement("select", {
    className: "ali-select",
    value: orden,
    onChange: e => setOrden(e.target.value),
    style: {
      width: 'auto'
    }
  }, /*#__PURE__*/React.createElement("option", {
    value: "porRecibir"
  }, "Ordenar por: por recibir"), /*#__PURE__*/React.createElement("option", {
    value: "cierre"
  }, "Ordenar por: estimado al cierre"), /*#__PURE__*/React.createElement("option", {
    value: "presupuesto"
  }, "Ordenar por: presupuesto"), /*#__PURE__*/React.createElement("option", {
    value: "ejecutado"
  }, "Ordenar por: ejecutado"))), /*#__PURE__*/React.createElement("div", {
    style: {
      overflowX: 'auto'
    }
  }, /*#__PURE__*/React.createElement("table", {
    className: "ing-table ing-fuentes"
  }, /*#__PURE__*/React.createElement("thead", null, /*#__PURE__*/React.createElement("tr", null, /*#__PURE__*/React.createElement("th", null, "Fuente"), /*#__PURE__*/React.createElement("th", {
    className: "num"
  }, "Presupuesto"), /*#__PURE__*/React.createElement("th", {
    className: "num"
  }, "Ejecutado"), /*#__PURE__*/React.createElement("th", {
    className: "num"
  }, "Oct"), /*#__PURE__*/React.createElement("th", {
    className: "num"
  }, "Nov"), /*#__PURE__*/React.createElement("th", {
    className: "num"
  }, "Dic"), /*#__PURE__*/React.createElement("th", {
    className: "num"
  }, "Por recibir"), /*#__PURE__*/React.createElement("th", {
    className: "num"
  }, "Cierre"), /*#__PURE__*/React.createElement("th", {
    className: "num"
  }, "% presup."))), /*#__PURE__*/React.createElement("tbody", null, fuentes.map(f => {
    const rezMes = {
      Oct: 'oct',
      Nov: 'nov',
      Dic: 'dic'
    }[f.mesRezago];
    const mes = k => f[k] + (rezMes === k ? f.rezago : 0);
    const pct = f.presupuesto ? f.cierre / f.presupuesto : null;
    return /*#__PURE__*/React.createElement(React.Fragment, {
      key: f.n
    }, /*#__PURE__*/React.createElement("tr", {
      className: abierta === f.n ? 'open' : '',
      onClick: () => setAbierta(a => a === f.n ? null : f.n)
    }, /*#__PURE__*/React.createElement("td", null, /*#__PURE__*/React.createElement("div", {
      className: "ing-f-n"
    }, f.nombre), /*#__PURE__*/React.createElement("div", {
      className: "muted small"
    }, f.tipo, f.mecanismo ? ' · ' + f.mecanismo : '')), /*#__PURE__*/React.createElement("td", {
      className: "num"
    }, f.presupuesto ? ingM(f.presupuesto) : '—'), /*#__PURE__*/React.createElement("td", {
      className: "num"
    }, f.ejecutado ? ingM(f.ejecutado) : '—'), ['oct', 'nov', 'dic'].map(k => /*#__PURE__*/React.createElement("td", {
      key: k,
      className: "num"
    }, mes(k) ? ingM(mes(k)) : /*#__PURE__*/React.createElement("span", {
      className: "subtle"
    }, "\u2014"))), /*#__PURE__*/React.createElement("td", {
      className: "num"
    }, /*#__PURE__*/React.createElement("b", null, f.porRecibir ? ingM(f.porRecibir) : '—')), /*#__PURE__*/React.createElement("td", {
      className: "num"
    }, ingM(f.cierre)), /*#__PURE__*/React.createElement("td", {
      className: 'num ' + (pct == null ? '' : pct >= 0.98 ? 'ing-up' : pct < 0.9 ? 'ing-down' : '')
    }, pct == null ? '—' : ingP(pct, 0))), abierta === f.n && /*#__PURE__*/React.createElement("tr", {
      className: "ing-det"
    }, /*#__PURE__*/React.createElement("td", {
      colSpan: 9
    }, f.nota && /*#__PURE__*/React.createElement("p", null, f.nota), f.rezago > 0 && /*#__PURE__*/React.createElement("p", {
      className: "muted small"
    }, "Incluye rezago de ", ingM(f.rezago), " (presupuestado en meses anteriores sin ejecutarse), esperado en ", f.mesRezago.toLowerCase(), "."), f.mensual && /*#__PURE__*/React.createElement("div", {
      className: "ing-mini"
    }, f.mensual.pres.map((p, i) => {
      const ej = f.mensual.ejec[i],
        mx = Math.max(...f.mensual.pres, ...f.mensual.ejec, 1);
      return /*#__PURE__*/React.createElement("div", {
        key: i,
        title: `${MESES[i]} · presupuestado ${ingM(p)} · ejecutado ${ingM(ej)}`
      }, /*#__PURE__*/React.createElement("span", {
        className: "a"
      }, /*#__PURE__*/React.createElement("i", {
        className: "p",
        style: {
          height: p / mx * 100 + '%'
        }
      }), /*#__PURE__*/React.createElement("i", {
        className: "e",
        style: {
          height: ej / mx * 100 + '%'
        }
      })), /*#__PURE__*/React.createElement("span", {
        className: "m"
      }, MESES[i][0]));
    })))));
  })), /*#__PURE__*/React.createElement("tfoot", null, /*#__PURE__*/React.createElement("tr", {
    className: "tot"
  }, /*#__PURE__*/React.createElement("td", null, "Total ", filtro === 'todas' ? '' : 'de la selección', " (", fuentes.length, " fuentes)"), ['presupuesto', 'ejecutado', 'oct', 'nov', 'dic', 'porRecibir', 'cierre'].map(k => /*#__PURE__*/React.createElement("td", {
    key: k,
    className: "num"
  }, ingM(fuentes.reduce((a, f) => a + f[k] + (k !== 'presupuesto' && k !== 'ejecutado' && k !== 'porRecibir' && k !== 'cierre' && {
    oct: 'Oct',
    nov: 'Nov',
    dic: 'Dic'
  }[k] === f.mesRezago ? f.rezago : 0), 0)))), /*#__PURE__*/React.createElement("td", null)))))));
}
const ING_STYLE = document.createElement('style');
ING_STYLE.textContent = `
.ing .card{background:var(--card,#fff);border:1px solid var(--line);border-radius:12px;padding:16px 18px}
.ing .card-title{font-size:11px;font-weight:600;letter-spacing:.06em;color:var(--ink-3);text-transform:uppercase;margin:0 0 12px}
.ing .seg{display:inline-flex;border:1px solid var(--line);border-radius:8px;overflow:hidden}
.ing .seg button{appearance:none;border:0;border-right:1px solid var(--line);background:var(--card,#fff);padding:6px 12px;font:inherit;font-size:11.5px;font-weight:500;color:var(--ink-3);cursor:pointer;white-space:nowrap}
.ing .seg button:last-child{border-right:0}
.ing .seg button:hover{color:var(--ink)}
.ing .seg button.active{background:var(--purple,#7b2cbf);color:#fff}
.ing .muted{color:var(--ink-3)}.ing .subtle{color:var(--ink-4)}
.ing .empty{padding:30px;text-align:center;color:var(--ink-3)}
.ing .num{text-align:right;font-variant-numeric:tabular-nums;white-space:nowrap}
.ing .small{font-size:11px}
.ing-sw{display:inline-block;width:9px;height:9px;border-radius:3px;margin-right:7px;vertical-align:baseline}
.ing-up{color:#1F8A5B}.ing-down{color:#C0392B}
.ing-hero{display:grid;grid-template-columns:minmax(0,1.1fr) minmax(0,1fr);gap:18px;padding:22px 24px;margin-bottom:16px;border-radius:16px;color:#fff;
  background:radial-gradient(70% 120% at 100% 100%,color-mix(in srgb,var(--green) 50%,transparent),transparent 60%),linear-gradient(125deg,var(--purple-deep,#4a1580),var(--purple,#7b2cbf) 60%,color-mix(in srgb,var(--purple) 55%,var(--green-deep)))}
.ing-hero-main{display:flex;flex-direction:column;gap:4px}
.ing-hero .l{font-size:10.5px;font-weight:700;letter-spacing:.08em;text-transform:uppercase;color:rgba(255,255,255,.85)}
.ing-hero-main .v{font-size:38px;font-weight:700;letter-spacing:-.03em;line-height:1.05;font-variant-numeric:tabular-nums}
.ing-hero-main .s{font-size:12.5px;color:rgba(255,255,255,.9)}
.ing-hero-bar{display:flex;height:10px;border-radius:5px;overflow:hidden;margin-top:12px;background:rgba(255,255,255,.15)}
.ing-hero-bar i{display:block;height:100%}
.ing-hero-leg{display:flex;gap:14px;flex-wrap:wrap;font-size:11px;color:rgba(255,255,255,.9);margin-top:4px}
.ing-hero-leg b{display:inline-block;width:9px;height:9px;border-radius:2px;margin-right:5px}
.ing-hero-grid{display:grid;grid-template-columns:1fr 1fr;gap:10px}
.ing-hero-grid>div{display:flex;flex-direction:column;gap:2px;padding:12px 14px;border-radius:12px;background:rgba(255,255,255,.1);border:1px solid rgba(255,255,255,.18)}
.ing-hero-grid .v{font-size:22px;font-weight:700;letter-spacing:-.02em;font-variant-numeric:tabular-nums}
.ing-hero-grid .s{font-size:11px;color:rgba(255,255,255,.85)}
.ing-grid{display:grid;grid-template-columns:minmax(0,1.5fr) minmax(0,1fr);gap:16px;margin-bottom:16px}
.ing-bars{display:grid;grid-template-columns:repeat(12,minmax(0,1fr));gap:6px;height:220px;align-items:end;padding-top:6px}
.ing-bar-col{display:flex;flex-direction:column;align-items:center;height:100%;gap:3px}
.ing-bar-area{position:relative;flex:1;width:100%;display:flex;align-items:flex-end;justify-content:center}
.ing-bar-pres{position:absolute;bottom:0;left:8%;right:8%;border:1.5px dashed #b7bcc6;border-radius:4px 4px 0 0;border-bottom:0}
.ing-bar-stack{position:relative;width:62%;height:100%;display:flex;flex-direction:column;justify-content:flex-end}
.ing-bar-stack i{display:block;width:100%}
.ing-bar-stack i:first-child{border-radius:3px 3px 0 0}
.ing-bar-v{font-size:10px;color:var(--ink-3);font-variant-numeric:tabular-nums;min-height:12px}
.ing-bar-l{font-size:10.5px;color:var(--ink-3);font-weight:600}
.ing-bar-col.cur .ing-bar-l{color:var(--purple)}
.ing-leg{display:flex;flex-wrap:wrap;gap:6px 16px;font-size:11.5px;margin-top:12px;align-items:center}
.ing-leg b{display:inline-block;width:10px;height:10px;border-radius:2px;margin-right:6px;vertical-align:-1px}
.ing-leg b.ghost{border:1.5px dashed #b7bcc6;background:transparent}
.ing-est{display:flex;flex-direction:column;gap:9px;max-height:330px;overflow:auto;padding-right:4px}
.ing-est-h{display:flex;justify-content:space-between;gap:10px;font-size:12.5px;align-items:baseline}
.ing-est-bar{height:6px;border-radius:3px;background:var(--line);overflow:hidden;margin:4px 0 0}
.ing-est-bar i{display:block;height:100%}
.ing-est-tot{display:flex;justify-content:space-between;padding-top:10px;border-top:1px solid var(--line);font-size:13px}
.ing-stack3{display:flex;flex-direction:column;gap:10px;margin-bottom:14px}
.ing-stack3-row{display:grid;grid-template-columns:150px minmax(0,1fr) 110px;gap:12px;align-items:center;font-size:12px}
.ing-stack3-row .bar{display:flex;height:22px;border-radius:6px;overflow:hidden}
.ing-stack3-row .bar i{display:flex;align-items:center;justify-content:center;font-style:normal;font-size:10.5px;font-weight:700;color:#fff}
.ing-stack3-row .bar i:last-child{color:#1d2a05}
.ing-stack3-row .v{text-align:right;font-weight:600;font-variant-numeric:tabular-nums}
.ing-table{width:100%;border-collapse:collapse;font-size:12px}
.ing-table th{font-size:10.5px;text-transform:uppercase;letter-spacing:.05em;color:var(--ink-3);font-weight:600;text-align:left;padding:8px 10px;border-bottom:1px solid var(--line);white-space:nowrap}
.ing-table td{padding:8px 10px;border-bottom:1px solid var(--line);vertical-align:top}
.ing-table tr.sub td:first-child{padding-left:22px}
.ing-table tr.tot td{font-weight:700;border-top:2px solid var(--ink-4);border-bottom:0}
.ing-usd{display:flex;flex-wrap:wrap;gap:6px 18px;font-size:11.5px;margin-top:12px}
.ing-fuentes-h{display:flex;align-items:center;gap:12px;flex-wrap:wrap;margin-bottom:10px}
.ing-fuentes-h .card-title{flex:1}
.ing-fuentes tbody tr:not(.ing-det){cursor:pointer}
.ing-fuentes tbody tr:not(.ing-det):hover td{background:color-mix(in srgb,var(--purple) 4%,transparent)}
.ing-fuentes tr.open td{background:color-mix(in srgb,var(--purple) 6%,transparent)}
.ing-f-n{font-weight:500;min-width:200px}
.ing-estado{display:inline-flex;align-items:center;gap:6px;font-size:11px;font-weight:600;white-space:nowrap}
.ing-estado::before{content:"";width:8px;height:8px;border-radius:50%;background:var(--c)}
.ing-det td{background:color-mix(in srgb,var(--purple) 3%,var(--card));font-size:12px}
.ing-det p{margin:0 0 6px;max-width:900px;text-wrap:pretty}
.ing-mini{display:flex;gap:4px;height:60px;margin-top:6px}
.ing-mini>div{display:flex;flex-direction:column;align-items:center;width:22px}
.ing-mini .a{position:relative;flex:1;width:100%}
.ing-mini .a i{position:absolute;bottom:0;display:block}
.ing-mini .p{left:0;right:0;border:1px dashed #b7bcc6;border-bottom:0}
.ing-mini .e{left:5px;right:5px;background:#013a52}
.ing-mini .m{font-size:9px;color:var(--ink-4)}
.ing-puntos-h{all:unset;cursor:pointer;display:flex;justify-content:space-between;align-items:center;width:100%}
.ing-puntos{margin:10px 0 0;padding-left:20px;display:flex;flex-direction:column;gap:6px;font-size:12px;max-width:980px}
@media (max-width:980px){.ing-hero,.ing-grid{grid-template-columns:1fr}.ing-stack3-row{grid-template-columns:110px minmax(0,1fr) 90px}}
`;
document.head.appendChild(ING_STYLE);
Object.assign(window, {
  IngresosView
});