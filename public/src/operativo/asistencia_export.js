/* Exportar la asistencia a Excel con la misma estructura del archivo fuente:
   Programa · Proyecto · Institución · Tipo de actividad · Modalidad ·
   Profesional asignado, y por semana 4 columnas (primaria, secundaria,
   indirectos, docentes). Usa la fuente efectiva (archivo + correcciones +
   renglones agregados). Celdas vacías = semana sin reporte; 0 = reportó sin
   asistentes. Hoja 2: totales por semana. */
(function () {
  let cargando = null;
  function cargarXLSX() {
    if (window.XLSX) return Promise.resolve();
    if (cargando) return cargando;
    cargando = new Promise((ok, mal) => {
      const s = document.createElement('script');
      s.src = 'https://cdn.sheetjs.com/xlsx-0.20.3/package/dist/xlsx.full.min.js';
      s.onload = ok; s.onerror = () => { cargando = null; mal(new Error('No se pudo cargar el generador de Excel (revisa la conexión).')); };
      document.head.appendChild(s);
    });
    return cargando;
  }
  window.exportarAsistenciaExcel = async function (opciones) {
    await cargarXLSX();
    const D = window.asistenciaEfectiva ? window.asistenciaEfectiva() : window.ASISTENCIA_DATA;
    const labels = D.weekLabels || [];
    const filtro = (opciones && opciones.filtro) || (() => true);
    const recs = D.records.map((r, i) => ({ r, i })).filter(x => filtro(x.r));
    const head1 = ['Programa', 'Proyecto', 'Proyecto formal', 'Institución educativa', 'Tipo de actividad', 'Modalidad', 'Profesional asignado'];
    const fijas = head1.length;
    const head2 = head1.map(() => '');
    labels.forEach(l => { head1.push('Semana ' + l, '', '', ''); head2.push('Primaria', 'Secundaria', 'Indirectos', 'Docentes'); });
    const filas = [head1, head2];
    recs.forEach(({ r, i }) => {
      const prof = window.asisProfesionalesDe ? (window.asisProfesionalesDe(r, i) || []).join(', ') : '';
      const fila = [r.programa, r.proyecto, window.asisFormalDeRegistro ? window.asisFormalDeRegistro(r) : (r.proyectoFormal || ''), r.institucion, r.actividad, r.modalidad, prof];
      labels.forEach((_, w) => {
        const rep = (r.reportado || [])[w] || (r.primaria || [])[w] || (r.secundaria || [])[w] || (r.indirectos || [])[w] || (r.docentes || [])[w];
        if (!rep) { fila.push(null, null, null, null); return; }
        fila.push((r.primaria || [])[w] || 0, (r.secundaria || [])[w] || 0, (r.indirectos || [])[w] || 0, (r.docentes || [])[w] || 0);
      });
      filas.push(fila);
    });
    const ws = XLSX.utils.aoa_to_sheet(filas);
    ws['!merges'] = labels.map((_, w) => ({ s: { r: 0, c: fijas + w * 4 }, e: { r: 0, c: fijas + w * 4 + 3 } }));
    ws['!cols'] = [{ wch: 18 }, { wch: 28 }, { wch: 34 }, { wch: 34 }, { wch: 22 }, { wch: 14 }, { wch: 26 }].concat(labels.flatMap(() => [{ wch: 9 }, { wch: 10 }, { wch: 10 }, { wch: 9 }]));
    ws['!freeze'] = { xSplit: fijas, ySplit: 2 };
    ws['!views'] = [{ state: 'frozen', xSplit: fijas, ySplit: 2 }];
    const tot = [['Semana', 'Primaria', 'Secundaria', 'Directos (P+S)', 'Indirectos', 'Docentes', 'Renglones reportados', 'Estado']];
    const iC = D.semanaCerrada != null ? D.semanaCerrada : labels.length - 1;
    labels.forEach((l, w) => {
      const s = k => recs.reduce((a, { r }) => a + ((r[k] || [])[w] || 0), 0);
      const n = recs.filter(({ r }) => (r.reportado || [])[w] || r.primaria[w] || r.secundaria[w] || (r.indirectos || [])[w] || (r.docentes || [])[w]).length;
      tot.push([l, s('primaria'), s('secundaria'), s('primaria') + s('secundaria'), s('indirectos'), s('docentes'), n, w <= iC ? 'Cerrada' : 'En carga']);
    });
    const ws2 = XLSX.utils.aoa_to_sheet(tot);
    ws2['!cols'] = [{ wch: 10 }, { wch: 10 }, { wch: 11 }, { wch: 14 }, { wch: 11 }, { wch: 10 }, { wch: 20 }, { wch: 10 }];
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, 'Asistencia');
    XLSX.utils.book_append_sheet(wb, ws2, 'Totales por semana');
    const hoy = new Date();
    const f = hoy.getFullYear() + String(hoy.getMonth() + 1).padStart(2, '0') + String(hoy.getDate()).padStart(2, '0');
    XLSX.writeFile(wb, `FMO_Asistencia_${(opciones && opciones.sufijo) ? opciones.sufijo + '_' : ''}${f}.xlsx`);
    return recs.length;
  };
})();
