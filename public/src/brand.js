/* ============================================================
   SISTEMA DE MARCA FMO v1.0 — fuente única de verdad (lado JS)
   ============================================================
   Los valores aquí son los oficiales del manual de marca.
   Los mismos colores se declaran como custom properties en
   src/platform.css (que es la autoridad para CSS y para el tema
   oscuro). Si cambias un color, cámbialo en AMBOS: este archivo
   verifica la coincidencia al cargar y avisa por consola si se
   desalinean.

   Antes de este archivo, los colores de programa estaban
   declarados dos veces con valores distintos en 4 de 6 programas,
   lo que hacía que un mismo programa se viera de un color en el
   mapa y de otro en las gráficas.
   ============================================================ */

window.FMO_BRAND = {
  /* --- Primarios --- */
  verde:  '#abd037',   // Pantone 380 C · crecimiento y oportunidades
  gris:   '#6d6e71',   // Pantone Black 7 C (K70) · neutralidad y soporte
  negro:  '#000000',   // Pantone Black
  morado: '#7b2cbf',   // Pantone Purple C · apoyo estratégico (NO va en el logo)

  /* --- Complementario --- */
  azul:   '#013a52',   // Pantone 295 C · mejor contraste del sistema (12,2:1)

  /* --- Colores por programa (manual, pág. 26) ---
     HSE y HPV comparten color: el manual los define como un único
     programa ("Habilidades Socioemocionales y Habilidades para la Vida"). */
  programas: {
    'Inglés':             '#E0321C', // Pantone 485 C
    'Robótica':           '#0A3C63', // Pantone 2955 C
    'Nuevas Tecnologías': '#2CACD0', // Pantone 299 C
    'TeachLabs':          '#7b2cbf', // Pantone Purple C
    'HSE':                '#F4C400', // Pantone 116 C
    'HPV':                '#F4C400', // mismo programa que HSE en el manual
    'Becas':              '#abd037', // verde institucional (eje transversal)
  },

  /* Colores que NO admiten texto encima de blanco (contraste < 4.5:1).
     Usar solo como relleno: barras, mapas, fondos, acentos. */
  soloRelleno: ['#abd037', '#F4C400', '#2CACD0'],
};

/* Verifica que platform.css y este archivo no se hayan desalineado. */
(function checkBrandSync() {
  const PAIRS = {
    '--c-ingles': 'Inglés', '--c-robotica': 'Robótica', '--c-nt': 'Nuevas Tecnologías',
    '--c-teachlabs': 'TeachLabs', '--c-hse': 'HSE', '--c-hpv': 'HPV', '--c-becas': 'Becas',
  };
  function run() {
    const cs = getComputedStyle(document.documentElement);
    const diffs = [];
    Object.entries(PAIRS).forEach(([varName, prog]) => {
      const css = (cs.getPropertyValue(varName) || '').trim().toLowerCase();
      const js = (window.FMO_BRAND.programas[prog] || '').toLowerCase();
      if (css && js && css !== js) diffs.push(`${prog}: CSS ${varName}=${css} ≠ brand.js ${js}`);
    });
    if (diffs.length) console.warn('[FMO_BRAND] Colores desalineados entre platform.css y brand.js:\n' + diffs.join('\n'));
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', run, { once: true });
  else run();
})();
