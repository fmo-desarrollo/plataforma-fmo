/* Usuarios y accesos de la plataforma — corte 23-09-2026.
   Correos tomados de "Lista de empleados activos fmo 2026.xlsx" (20 personas);
   todos quedan confirmados: el correo ES la credencial del primer ingreso.
   CINCO NIVELES (15-10-2026; ACCESS en src/Platform.jsx):
     junta     → Junta Directiva: solo Inicio y los dashboards.
     direccion → Dirección Ejecutiva y Profesional Administrativo y de RR. HH.:
                 ven toda la aplicación, sin editar.
     admin     → Desarrollo Institucional y Coordinación de Proyectos y
                 Operaciones: ven y editan todo. Usuarios, eliminar y respaldos
                 solo FMO_ELIMINADOR.
     coord     → Coordinaciones de área: ven todo (incluido Ingresos) y editan
                 solo horarios y asignaciones de los profesionales.
     prof      → Profesionales y formadores: Inicio, panorama operativo y su
                 reporte semanal (calendario y asistencia).
   PRIMER ACCESO SIN CLAVE: la primera vez se entra solo con el correo y la
   persona define ahí su clave (fmo_claves_v1), obligatoria en adelante.
   `claveTemporal: true` = todavía no ha definido clave.
   El campo `nombre` debe coincidir con el de Profesionales: es lo que une la
   cuenta con sus asignaciones y su reporte.
   Sin acceso: Sara Arias, Gabriel Vélez (no están en la lista de empleados activos).
   Voluntarios con acceso desde el 15-10-2026: Annika Heinrich, Lasania Heath,
   Jana Gul, Angus McDonald y Sarah Valadier (perfil prof).
   20-10-2026: Junta Directiva (perfil junta, correos personales). Esta lista (más
   los cambios de Administración → Usuarios) es la ÚNICA que da el perfil Junta:
   desactivar aquí quita el acceso. Un correo nuevo de Gmail también va en la
   política «Equipo» de Cloudflare Access. */
window.FMO_USUARIOS = [
 {
  "nombre": "Henry García Gaviria",
  "correo": "hgaviria@fundaorth.org",
  "correoConfirmado": true,
  "rol": "direccion",
  "cargo": "Director Ejecutivo",
  "claveTemporal": true
 },
 {
  "nombre": "Daniel Bustamante Fernández",
  "correo": "desarrolloinstitucional@fundaorth.org",
  "correoConfirmado": true,
  "rol": "admin",
  "cargo": "Director de Desarrollo Institucional",
  "claveTemporal": true
 },
 {
  "nombre": "Sergio Hernández",
  "correo": "shernandez@fundaorth.org",
  "correoConfirmado": true,
  "rol": "admin",
  "cargo": "Coordinador de Proyectos y Operaciones",
  "claveTemporal": true
 },
 {
  "nombre": "Sofia Barrios",
  "correo": "obarrios@fundaorth.org",
  "correoConfirmado": true,
  "rol": "coord",
  "cargo": "Coordinadora de TeachLabs y Metodológica",
  "claveTemporal": true
 },
 {
  "nombre": "Santiago Galeano",
  "correo": "sgaleano@fundaorth.org",
  "correoConfirmado": true,
  "rol": "coord",
  "cargo": "Coordinador de Robótica y Nuevas Tecnologías",
  "claveTemporal": true
 },
 {
  "nombre": "Nicolás Tamayo",
  "correo": "wtamayo@fundaorth.org",
  "correoConfirmado": true,
  "rol": "coord",
  "cargo": "Coordinador de Inglés",
  "claveTemporal": true
 },
 {
  "nombre": "Yuri Torres",
  "correo": "ytorres@fundaorth.org",
  "correoConfirmado": true,
  "rol": "coord",
  "cargo": "Coordinadora Administrativa y Financiera",
  "claveTemporal": true
 },
 {
  "nombre": "Luisa Vélez",
  "correo": "comunicaciones@fundaorth.org",
  "correoConfirmado": true,
  "rol": "coord",
  "cargo": "Coordinadora de Comunicaciones",
  "claveTemporal": true
 },
 {
  "nombre": "Sofía Muñoz",
  "correo": "habilidades@fundaorth.org",
  "correoConfirmado": true,
  "rol": "coord",
  "cargo": "Coordinadora de Habilidades para la Vida y Habilidades Socioemocionales",
  "claveTemporal": true
 },
 {
  "nombre": "Nathalia Otálvaro",
  "correo": "voluntariosybecas@fundaorth.org",
  "correoConfirmado": true,
  "rol": "coord",
  "cargo": "Coordinadora de Voluntarios y Becas",
  "claveTemporal": true
 },
 {
  "nombre": "Jaider Trujillo",
  "correo": "jaider.trujillo@fundaorth.org",
  "correoConfirmado": true,
  "rol": "direccion",
  "cargo": "Profesional Administrativo y de Recursos Humanos",
  "claveTemporal": true
 },
 {
  "nombre": "Jorge Gutiérrez",
  "correo": "jgutierrez@fundaorth.org",
  "correoConfirmado": true,
  "rol": "prof",
  "cargo": "Profesional de Robótica y Nuevas Tecnologías",
  "claveTemporal": true
 },
 {
  "nombre": "Liliana Velásquez",
  "correo": "lvelasquez@fundaorth.org",
  "correoConfirmado": true,
  "rol": "prof",
  "cargo": "Profesional de Robótica y Nuevas Tecnologías",
  "claveTemporal": true
 },
 {
  "nombre": "Alexander García",
  "correo": "agarcia@fundaorth.org",
  "correoConfirmado": true,
  "rol": "prof",
  "cargo": "Profesional de Inglés",
  "claveTemporal": true
 },
 {
  "nombre": "Dolly Montoya",
  "correo": "dmontoya@fundaorth.org",
  "correoConfirmado": true,
  "rol": "prof",
  "cargo": "Profesional de Habilidades Socioemocionales",
  "claveTemporal": true
 },
 {
  "nombre": "Sebastián Mejía Grisales",
  "correo": "sebastian.mejia@fundaorth.org",
  "correoConfirmado": true,
  "rol": "prof",
  "cargo": "Profesional de Robótica y Nuevas Tecnologías",
  "claveTemporal": true
 },
 {
  "nombre": "Manuela Zuluaga",
  "correo": "m.zuluaga@fundaorth.org",
  "correoConfirmado": true,
  "rol": "prof",
  "cargo": "Profesional de TeachLabs",
  "claveTemporal": true
 },
 {
  "nombre": "Valeria Escobar",
  "correo": "vescobar@fundaorth.org",
  "correoConfirmado": true,
  "rol": "prof",
  "cargo": "Profesional de Robótica y Nuevas Tecnologías",
  "claveTemporal": true
 },
 {
  "nombre": "Andrés Alzate",
  "correo": "aalzate@fundaorth.org",
  "correoConfirmado": true,
  "rol": "prof",
  "cargo": "Profesional de Robótica y Nuevas Tecnologías",
  "claveTemporal": true
 },
 {
  "nombre": "Mateo Rodríguez",
  "correo": "mateo.rodriguez@fundaorth.org",
  "correoConfirmado": true,
  "rol": "prof",
  "cargo": "Profesional de Robótica y Nuevas Tecnologías",
  "claveTemporal": true
 },
 {
  "nombre": "Lasania Heath",
  "correo": "lasania.heath@fundaorth.org",
  "correoConfirmado": true,
  "rol": "prof",
  "cargo": "Voluntaria Inglés",
  "claveTemporal": true
 },
 {
  "nombre": "Jana Gul",
  "correo": "janagul@fundaorth.org",
  "correoConfirmado": true,
  "rol": "prof",
  "cargo": "Voluntaria Inglés",
  "claveTemporal": true
 },
 {
  "nombre": "Angus McDonald",
  "correo": "angus.mcdonald@fundaorth.org",
  "correoConfirmado": true,
  "rol": "prof",
  "cargo": "Voluntario Inglés",
  "claveTemporal": true
 },
 {
  "nombre": "Sarah Valadier",
  "correo": "sarah.valadier@fundaorth.org",
  "correoConfirmado": true,
  "rol": "prof",
  "cargo": "Voluntaria Inglés",
  "claveTemporal": true
 },
 {
  "nombre": "Annika Heinrich",
  "correo": "aheinrich@fundaorth.org",
  "correoConfirmado": true,
  "rol": "prof",
  "cargo": "Voluntaria Inglés",
  "claveTemporal": true
 },
 {
  "nombre": "Mónica Restrepo",
  "correo": "monica.t.restrepo@gmail.com",
  "correoConfirmado": true,
  "rol": "junta",
  "cargo": "Miembro de Junta Directiva"
 },
 {
  "nombre": "Susan Reichle",
  "correo": "susangreichle@gmail.com",
  "correoConfirmado": true,
  "rol": "junta",
  "cargo": "Miembro de Junta Directiva"
 },
 {
  "nombre": "Claudia Restrepo",
  "correo": "crestrepo.mintegral@gmail.com",
  "correoConfirmado": true,
  "rol": "junta",
  "cargo": "Miembro de Junta Directiva"
 },
 {
  "nombre": "Santiago Cock",
  "correo": "santiago@santiagocockrada.co",
  "correoConfirmado": true,
  "rol": "junta",
  "cargo": "Miembro de Junta Directiva"
 },
 {
  "nombre": "Esteban Gómez",
  "correo": "gomez.g.esteban@gmail.com",
  "correoConfirmado": true,
  "rol": "junta",
  "cargo": "Miembro de Junta Directiva"
 },
 {
  "nombre": "Marlon Vargas",
  "correo": "marlonvargas177@gmail.com",
  "correoConfirmado": true,
  "rol": "junta",
  "cargo": "Miembro de Junta Directiva"
 },
 {
  "nombre": "Jaime Arteaga",
  "correo": "jarteaga@arteaga-latam.com",
  "correoConfirmado": true,
  "rol": "junta",
  "cargo": "Miembro de Junta Directiva"
 },
 {
  "nombre": "Marina Orth Russert",
  "correo": "orth.russert@gmail.com",
  "correoConfirmado": true,
  "rol": "junta",
  "cargo": "Miembro de Junta Directiva"
 },
 {
  "nombre": "Daniel Bustamante (prueba Junta)",
  "correo": "msrdaneil@gmail.com",
  "correoConfirmado": true,
  "rol": "junta",
  "cargo": "Cuenta de prueba del perfil Junta (Desarrollo Institucional)"
 }
];

/* Cuentas con permisos especiales (22-10-2026):
   - FMO_GESTORES (cuenta principal y Sergio Hernández): ELIMINAR registros
     (proyectos, profesionales, asignaciones, aliados, objetivos, indicadores,
     actividades, eventos, horarios…) y gestionar Administración → Usuarios.
   - FMO_ELIMINADOR (solo la cuenta principal): Correos, Respaldo de datos y
     Editar meta. Su cuenta nunca se modifica desde Usuarios.
   El resto de admin edita pero no borra. El servidor aplica la misma regla. */
window.FMO_ELIMINADOR = "desarrolloinstitucional@fundaorth.org";
window.FMO_GESTORES = ["desarrolloinstitucional@fundaorth.org", "shernandez@fundaorth.org"];
window.fmoCorreoActual = function () {
  const id = window.__FMO_IDENTITY;
  if (!id) return '';
  const u = (window.FMO_USUARIOS || []).find(x => x.nombre === id);
  return u ? (u.correo || '').toLowerCase() : '';
};
window.fmoPuedeEliminar = () => window.FMO_GESTORES.includes(window.fmoCorreoActual());
window.fmoPuedeGestionarUsuarios = window.fmoPuedeEliminar;
window.fmoEsCuentaPrincipal = () => window.fmoCorreoActual() === window.FMO_ELIMINADOR;

/* Cambios hechos en Administración → Usuarios (clave fmo-usuarios-v1, en D1).
   Esta lista es la base; los cambios agregan personas, cambian perfil o cargo
   y desactivan cuentas. El servidor aplica la misma regla (functions/_lib.js →
   rolesActuales). La cuenta FMO_ELIMINADOR nunca se modifica. */
window.FMO_USUARIOS_KEY = 'fmo-usuarios-v1';
window.FMO_USUARIOS_BASE = window.FMO_USUARIOS.map(u => ({ ...u }));
window.fmoCambiosUsuarios = function () {
  try { const o = JSON.parse(localStorage.getItem(window.FMO_USUARIOS_KEY) || 'null'); return (o && o.cambios) || {}; } catch (e) { return {}; }
};
window.fmoAplicarUsuarios = function () {
  const cambios = window.fmoCambiosUsuarios();
  const lista = window.FMO_USUARIOS_BASE.map(u => ({ ...u }));
  Object.values(cambios).forEach(c => {
    if (!c || !c.correo || c.correo === window.FMO_ELIMINADOR) return;
    const i = lista.findIndex(u => (u.correo || '').toLowerCase() === c.correo);
    const datos = { nombre: c.nombre, correo: c.correo, rol: c.rol, cargo: c.cargo || '', correoConfirmado: true };
    if (c.activo === false) { if (i >= 0) lista.splice(i, 1); }
    else if (i >= 0) lista[i] = { ...lista[i], ...datos };
    else lista.push({ ...datos, claveTemporal: true });
  });
  window.FMO_USUARIOS = lista;
};
try { window.fmoAplicarUsuarios(); } catch (e) { /* sin localStorage (empaquetado) */ }

/* Junta Directiva: perfil único y compartido. Clave fija asignada de antemano;
   no se pide cambiarla. Para cambiarla, editar aquí. */
window.FMO_JUNTA = { usuario: "junta", clave: "fmo2026", label: "Junta Directiva" };
