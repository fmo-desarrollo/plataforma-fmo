/* Configuración de PRODUCCIÓN. deploy/preparar.mjs la copia sobre
   dist/src/config.js. Ajustar urlPlataforma y juntaCorreos antes de publicar. */
window.FMO_CONFIG = {
  entorno: 'produccion',
  version: '202610221950',
  urlPlataforma: 'https://visorth.org/app/',
  botEndpoint: '/api/bot',
  correoEndpoint: '/api/correo',
  datosEndpoint: '/api/datos',
  accesoCloudflare: true,
  // Junta Directiva: desde el 20-10-2026 vive en Usuarios (src/data_usuarios.js +
  // Administración → Usuarios, perfil Junta). Esta lista queda vacía a propósito.
  juntaCorreos: [],
};
