/* Configuración de PRODUCCIÓN. deploy/preparar.mjs la copia sobre
   dist/src/config.js. Ajustar urlPlataforma y juntaCorreos antes de publicar. */
window.FMO_CONFIG = {
  entorno: 'produccion',
  version: '202610152259',
  urlPlataforma: 'https://visorth.org/app/',
  botEndpoint: '/api/bot',
  correoEndpoint: '/api/correo',
  datosEndpoint: '/api/datos',
  accesoCloudflare: true,
  juntaCorreos: [],
};
