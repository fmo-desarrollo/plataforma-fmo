/* ===== Registro de eventos 2026 =====
   Fuente inicial: hoja "Eventos" del archivo FMO_Proyectos2026.xlsx (15 registros,
   todos en estado "Realizado" y sin fecha en el archivo original).

   Este registro es la fuente de las metas 'eventos-externos' y 'evento-propio':
   el valor actual de cada meta se cuenta desde aquí (solo los "Realizado"),
   en vez de ser un número fijo escrito a mano.

   categoria: 'externo' = participación en evento de ciudad/región/internacional
              'propio'  = evento organizado por la Fundación
   estado:    'planeacion' | 'realizado' | 'cancelado'
   fecha:     ISO 'YYYY-MM-DD' o '' si aún no se conoce
   participantes / objetivo: texto libre, se llenan desde la app */

window.EVENTOS_SEED = [
  { id: 'ev-01', nombre: 'IYRC', tipo: 'Competencia', categoria: 'externo', fecha: '', estado: 'realizado', participantes: '', objetivo: '' },
  { id: 'ev-02', nombre: 'RoboJam', tipo: 'Competencia', categoria: 'externo', fecha: '', estado: 'realizado', participantes: '', objetivo: '' },
  { id: 'ev-03', nombre: 'Lanzamiento Equipo Élite', tipo: 'Institucional', categoria: 'externo', fecha: '', estado: 'realizado', participantes: '', objetivo: '' },
  { id: 'ev-04', nombre: 'La U en el Cole - El Carmen', tipo: 'HSE', categoria: 'externo', fecha: '', estado: 'realizado', participantes: '', objetivo: '' },
  { id: 'ev-05', nombre: 'La U en el Cole - Medellín', tipo: 'HSE', categoria: 'externo', fecha: '', estado: 'realizado', participantes: '', objetivo: '' },
  { id: 'ev-06', nombre: 'Expoorientación - La Ceja', tipo: 'HSE', categoria: 'externo', fecha: '', estado: 'realizado', participantes: '', objetivo: '' },
  { id: 'ev-07', nombre: 'Feria Universitaria - El Carmen', tipo: 'HSE', categoria: 'externo', fecha: '', estado: 'realizado', participantes: '', objetivo: '' },
  { id: 'ev-08', nombre: 'Premiación Nicanor Restrepo', tipo: 'Premiación', categoria: 'externo', fecha: '', estado: 'realizado', participantes: '', objetivo: '' },
  { id: 'ev-09', nombre: 'Olimpiadas del Conocimiento - La Ceja', tipo: 'Externo', categoria: 'externo', fecha: '', estado: 'realizado', participantes: '', objetivo: '' },
  { id: 'ev-10', nombre: 'English Day', tipo: 'Institucional', categoria: 'externo', fecha: '', estado: 'realizado', participantes: '', objetivo: '' },
  { id: 'ev-11', nombre: 'RoboJAM Andino', tipo: 'Competencia', categoria: 'externo', fecha: '', estado: 'realizado', participantes: '', objetivo: '' },
  { id: 'ev-12', nombre: 'Retorno I.E. Marina Orth', tipo: 'Institucional', categoria: 'externo', fecha: '', estado: 'realizado', participantes: '', objetivo: '' },
  { id: 'ev-13', nombre: 'Eventos de Cierre CRAM', tipo: 'Cierre Proyecto', categoria: 'externo', fecha: '', estado: 'realizado', participantes: '', objetivo: '' },
  { id: 'ev-14', nombre: 'Encuentro de Becarios Primer Semestre', tipo: 'Institucional', categoria: 'externo', fecha: '', estado: 'realizado', participantes: '', objetivo: '' },
  { id: 'ev-15', nombre: 'Conversatorio profesionales El Carmen', tipo: 'Externo', categoria: 'externo', fecha: '', estado: 'realizado', participantes: '', objetivo: '' },
  /* Evento propio de la meta 'evento-propio' — aún no realizado. */
  { id: 'ev-foro', nombre: 'Foro Educativo de ciudad', tipo: 'Foro', categoria: 'propio', fecha: '2026-10-30', estado: 'planeacion', participantes: '', objetivo: 'Posicionar a la Fundación como referente de innovación educativa en la ciudad.' },
];

window.EVENTO_TIPOS = ['Competencia', 'Institucional', 'HSE', 'Premiación', 'Externo', 'Cierre Proyecto', 'Foro', 'Otro'];
window.EVENTO_ESTADOS = [
  { id: 'planeacion', label: 'En planeación' },
  { id: 'realizado', label: 'Realizado' },
  { id: 'cancelado', label: 'Cancelado' },
];
