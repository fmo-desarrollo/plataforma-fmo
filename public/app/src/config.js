/* Configuración de PRODUCCIÓN. deploy/preparar.mjs la copia sobre
   dist/src/config.js. Ajustar urlPlataforma y juntaCorreos antes de publicar. */
window.FMO_CONFIG = {
  entorno: 'produccion',
  version: '202610201815',
  urlPlataforma: 'https://visorth.org/app/',
  botEndpoint: '/api/bot',
  correoEndpoint: '/api/correo',
  datosEndpoint: '/api/datos',
  accesoCloudflare: true,
  // Junta Directiva (perfil junta). Debe coincidir con JUNTA_CORREOS de wrangler.toml
  // y con la regla de correos externos de Cloudflare Access. msrdaneil@: prueba de Daniel.
  juntaCorreos: ['monica.t.restrepo@gmail.com', 'susangreichle@gmail.com', 'crestrepo.mintegral@gmail.com',
    'santiago@santiagocockrada.co', 'gomez.g.esteban@gmail.com', 'marlonvargas177@gmail.com',
    'jarteaga@arteaga-latam.com', 'orth.russert@gmail.com', 'msrdaneil@gmail.com'],
};
