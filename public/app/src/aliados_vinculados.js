/* Aliados vinculados — lista efectiva y recursos movilizados.
   Dos orígenes:
     - proyectos: se derivan solos del aporte por aliado (aliadosDetalle) de
       cada proyecto formalizado. Se editan desde la ficha del proyecto.
     - directos: donantes o aportes sin proyecto (donaciones directas,
       patrocinios…). Se editan en Aliados → Aliados vinculados y se guardan
       en aliadosData.vinculadosManual. Mientras nadie los edite, se toman las
       donaciones directas del Excel (ALIADOS_2026, tipo ≠ Proyecto).
   Recursos movilizados = proyectos + directos. */
(function () {
  const nk = s => String(s || '').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/\s+/g, ' ').trim();
  window.TIPOS_APORTE_DIRECTO = ['Donación directa', 'Patrocinio', 'Aporte en especie', 'Convenio sin proyecto'];

  window.aliadosDirectos = function (aliadosData) {
    const man = aliadosData && aliadosData.vinculadosManual;
    if (Array.isArray(man)) return man;
    return (window.ALIADOS_2026 || []).filter(a => !/^proyecto$/i.test(a.tipoRelacion || ''))
      .map((a, i) => ({ id: 'dd-seed-' + i, name: a.name, tipoRelacion: a.tipoRelacion || 'Donación directa', monto: Number(a.monto) || 0, municipios: a.municipios || [], fecha: '', nota: '' }));
  };

  window.aliadosVinculadosEfectivos = function (aliadosData) {
    const live = window.__FMO_OPDATA && window.__FMO_OPDATA.formalProjects;
    const F = (live && live.length ? live : window.PROYECTOS_2026) || [];
    const by = new Map();
    const get = name => {
      const k = nk(name);
      if (!by.has(k)) by.set(k, { name, projects: [], municipios: [], monto: 0, montoProyectos: 0, montoDirecto: 0, directos: [], origen: new Set() });
      return by.get(k);
    };
    F.forEach(p => {
      const det = (p.aliadosDetalle && p.aliadosDetalle.length) ? p.aliadosDetalle : (p.aliados || []).map(n => ({ nombre: n, monto: 0 }));
      det.forEach(d => {
        if (!d || !d.nombre) return;
        const a = get(d.nombre);
        a.origen.add('proyectos');
        if (!a.projects.includes(p.name)) a.projects.push(p.name);
        (p.municipios || []).forEach(m => { if (!a.municipios.includes(m)) a.municipios.push(m); });
        a.montoProyectos += Number(d.monto) || 0;
      });
    });
    window.aliadosDirectos(aliadosData).forEach(d => {
      if (!d || !d.name) return;
      const a = get(d.name);
      a.origen.add('directo');
      a.directos.push(d);
      a.montoDirecto += Number(d.monto) || 0;
      (d.municipios || []).forEach(m => { if (!a.municipios.includes(m)) a.municipios.push(m); });
    });
    return [...by.values()].map(a => {
      const o = [...a.origen];
      const tipos = [...new Set(a.directos.map(d => d.tipoRelacion))];
      return { ...a, origen: o, monto: a.montoProyectos + a.montoDirecto,
        tipoRelacion: o.length === 2 ? 'Proyecto y ' + (tipos[0] || 'aporte directo').toLowerCase() : o[0] === 'directo' ? (tipos[0] || 'Donación directa') : 'Proyecto' };
    }).sort((x, y) => y.monto - x.monto);
  };

  window.recursosMovilizadosDetalle = function (aliadosData) {
    const L = window.aliadosVinculadosEfectivos(aliadosData);
    const proyectos = L.reduce((s, a) => s + a.montoProyectos, 0);
    const directos = L.reduce((s, a) => s + a.montoDirecto, 0);
    return { total: proyectos + directos, proyectos, directos, aliados: L.length,
      conAporte: L.filter(a => a.monto > 0).length, donantes: L.filter(a => a.origen.includes('directo')).length };
  };
})();
