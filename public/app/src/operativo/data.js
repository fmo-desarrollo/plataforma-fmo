// Data module. Loads embedded JSON data and exposes helpers.
// Data is embedded directly to avoid fetch issues when opening file locally.

const PROGRAM_META = {
  'Inglés': {
    color: FMO_BRAND.programas['Inglés'],
    slug: 'ingles',
    short: 'ING',
    icon: 'icIngles',
    iconFile: 'assets/ic-ingles.png'
  },
  'Robótica': {
    color: FMO_BRAND.programas['Robótica'],
    slug: 'robotica',
    short: 'ROB',
    icon: 'icRobot',
    iconFile: 'assets/ic-robot.png'
  },
  'Nuevas Tecnologías': {
    color: FMO_BRAND.programas['Nuevas Tecnologías'],
    slug: 'nt',
    short: 'NT',
    icon: 'icTec',
    iconFile: 'assets/ic-tec.png'
  },
  'TeachLabs': {
    color: FMO_BRAND.programas['TeachLabs'],
    slug: 'teachlabs',
    short: 'TL',
    icon: 'icTeach',
    iconFile: 'assets/ic-teach.png'
  },
  'HSE': {
    color: FMO_BRAND.programas['HSE'],
    slug: 'hse',
    short: 'HSE',
    icon: 'icHse',
    iconFile: 'assets/ic-hse.png'
  },
  'HPV': {
    color: FMO_BRAND.programas['HPV'],
    slug: 'hpv',
    short: 'HPV',
    icon: 'icHse',
    iconFile: 'assets/ic-hse.png'
  },
  'Becas': {
    color: FMO_BRAND.programas['Becas'],
    slug: 'becas',
    short: 'BEC',
    icon: 'icBecas',
    iconFile: 'assets/ic-becas.png'
  }
};

// Hour categories for reporting
const HOUR_CATS = [{
  id: 'formacion',
  label: 'Ejecución formaciones',
  color: '#0A3C63'
}, {
  id: 'desplaza',
  label: 'Desplazamiento',
  color: '#8a8470'
}, {
  id: 'formInterna',
  label: 'Formación interna',
  color: '#7b2cbf'
}, {
  id: 'planeacion',
  label: 'Planeación y contenido',
  color: '#2CACD0'
}, {
  id: 'iniciativas',
  label: 'Iniciativas FMO',
  color: '#abd037'
}, {
  id: 'reporte',
  label: 'Reporte',
  color: '#F4C400'
}, {
  id: 'libres',
  label: 'Horas libres',
  color: '#d4d1c6'
}];

// Municipio coords (rough latlon within Colombia)
const MUNI_COORDS = {
  'Medellín': {
    lat: 6.244,
    lng: -75.581,
    dep: 'Antioquia'
  },
  'El Carmen de Viboral': {
    lat: 6.079,
    lng: -75.335,
    dep: 'Antioquia'
  },
  'La Ceja del Tambo': {
    lat: 6.033,
    lng: -75.430,
    dep: 'Antioquia'
  },
  'El Retiro': {
    lat: 6.062,
    lng: -75.504,
    dep: 'Antioquia'
  },
  'Barbosa': {
    lat: 6.439,
    lng: -75.331,
    dep: 'Antioquia'
  },
  'Remedios': {
    lat: 7.028,
    lng: -74.694,
    dep: 'Antioquia'
  },
  'Segovia': {
    lat: 7.077,
    lng: -74.702,
    dep: 'Antioquia'
  },
  'El Bagre': {
    lat: 7.602,
    lng: -74.809,
    dep: 'Antioquia'
  },
  'Tarso': {
    lat: 5.866,
    lng: -75.821,
    dep: 'Antioquia'
  },
  'Nuquí': {
    lat: 5.709,
    lng: -77.272,
    dep: 'Chocó'
  },
  'Quibdó': {
    lat: 5.692,
    lng: -76.658,
    dep: 'Chocó'
  }
};

// Projects data — embedded
const PROJECTS_RAW = [{
  "id": "P1",
  "programa": "Inglés",
  "proyecto": "Marina Orth",
  "aliado": "Marina Orth",
  "institucion": "Marina Orth",
  "espacio": "1",
  "modalidad": "Curricular",
  "frecuencia": "Semanal",
  "sesiones": "1 0 2 horas por grado",
  "municipio": "Medellín",
  "primaria": 180,
  "secundaria": 120,
  "docentes": 0,
  "estudiantes": 300,
  "horario": "Ver horario general",
  "persona": "Angus McDonald",
  "estado": "Asignado"
}, {
  "id": "P2",
  "programa": "Inglés",
  "proyecto": "Marina Orth",
  "aliado": "Marina Orth",
  "institucion": "Marina Orth",
  "espacio": "1",
  "modalidad": "Clubes",
  "frecuencia": "Semanal",
  "sesiones": "2 horas por Club",
  "municipio": "Medellín",
  "primaria": 25,
  "secundaria": 25,
  "docentes": 0,
  "estudiantes": 50,
  "horario": "A definir",
  "persona": "Angus McDonald",
  "estado": "Asignado"
}, {
  "id": "P3",
  "programa": "Robótica",
  "proyecto": "Marina Orth",
  "aliado": "Marina Orth",
  "institucion": "Marina Orth",
  "espacio": "1",
  "modalidad": "Clubes",
  "frecuencia": "Semanal",
  "sesiones": "2 horas por club",
  "municipio": "Medellín",
  "primaria": 50,
  "secundaria": 25,
  "docentes": 0,
  "estudiantes": 75,
  "horario": "A definir",
  "persona": "Jorge Gutiérrez",
  "estado": "En ejecución"
}, {
  "id": "P4",
  "programa": "Nuevas Tecnologías",
  "proyecto": "Marina Orth",
  "aliado": "Marina Orth",
  "institucion": "Marina Orth",
  "espacio": "1",
  "modalidad": "Bootcamp",
  "frecuencia": "Trimestral",
  "sesiones": "4 en el año",
  "municipio": "Medellín",
  "primaria": 0,
  "secundaria": 25,
  "docentes": 0,
  "estudiantes": 25,
  "horario": "Ver horario general",
  "persona": "Valeria Escobar",
  "estado": "Sin horario definido"
}, {
  "id": "P5",
  "programa": "TeachLabs",
  "proyecto": "Marina Orth",
  "aliado": "Marina Orth",
  "institucion": "Marina Orth",
  "espacio": "1",
  "modalidad": "Formaciones - acompañamiento",
  "frecuencia": "Semanal",
  "sesiones": "Sesiones con docentes según inscripción",
  "municipio": "Medellín",
  "primaria": 0,
  "secundaria": 0,
  "docentes": 17,
  "estudiantes": 17,
  "horario": "Ver horario general",
  "persona": "Manuela Zuluaga",
  "estado": "Fechas acordadas"
}, {
  "id": "P6",
  "programa": "HPV",
  "proyecto": "Marina Orth",
  "aliado": "Marina Orth",
  "institucion": "Marina Orth",
  "espacio": "1",
  "modalidad": "Bootcamp",
  "frecuencia": "Mensual",
  "sesiones": "6 Jornadas de 5 horas",
  "municipio": "Medellín",
  "primaria": 0,
  "secundaria": 44,
  "docentes": 0,
  "estudiantes": 44,
  "horario": "Ver horario general",
  "persona": "Dolly Montoya",
  "estado": "En ejecución"
}, {
  "id": "P7",
  "programa": "Inglés",
  "proyecto": "Santa Juana",
  "aliado": "Santa Juana",
  "institucion": "Santa Juana",
  "espacio": "1",
  "modalidad": "Curricular",
  "frecuencia": "Semanal",
  "sesiones": "2 horas por grado",
  "municipio": "Medellín",
  "primaria": 350,
  "secundaria": 0,
  "docentes": 0,
  "estudiantes": 350,
  "horario": "Ver horario general",
  "persona": "Annika Heinrich",
  "estado": "Fechas acordadas"
}, {
  "id": "P8",
  "programa": "Inglés",
  "proyecto": "Santa Juana",
  "aliado": "Santa Juana",
  "institucion": "Santa Juana",
  "espacio": "1",
  "modalidad": "Clubes",
  "frecuencia": "Semanal",
  "sesiones": "2 horas por Club",
  "municipio": "Medellín",
  "primaria": 25,
  "secundaria": 25,
  "docentes": 0,
  "estudiantes": 50,
  "horario": "Ver horario general",
  "persona": "Annika Heinrich",
  "estado": "No acordado"
}, {
  "id": "P9",
  "programa": "Robótica",
  "proyecto": "Santa Juana",
  "aliado": "Santa Juana",
  "institucion": "Santa Juana",
  "espacio": "1",
  "modalidad": "Clubes",
  "frecuencia": "Semanal",
  "sesiones": "2 horas por club",
  "municipio": "Medellín",
  "primaria": 25,
  "secundaria": 25,
  "docentes": 0,
  "estudiantes": 50,
  "horario": "Martes dos horarios",
  "persona": "Jorge Gutiérrez",
  "estado": "Fechas acordadas"
}, {
  "id": "P10",
  "programa": "HPV",
  "proyecto": "Santa Juana",
  "aliado": "Santa Juana",
  "institucion": "Santa Juana",
  "espacio": "1",
  "modalidad": "Bootcamp",
  "frecuencia": "Mensual",
  "sesiones": "6 Jornadas de 5 horas",
  "municipio": "Medellín",
  "primaria": 0,
  "secundaria": 77,
  "docentes": 0,
  "estudiantes": 77,
  "horario": "Ver horario general",
  "persona": "Sara Arias",
  "estado": "Fechas acordadas"
}, {
  "id": "P11",
  "programa": "Nuevas Tecnologías",
  "proyecto": "Corp. Hogar",
  "aliado": "Corp. Hogar",
  "institucion": "Corp. Hogar",
  "espacio": "1",
  "modalidad": "Clubes",
  "frecuencia": "Semanal",
  "sesiones": "2 horas por club",
  "municipio": "Medellín",
  "primaria": 12,
  "secundaria": 15,
  "docentes": 0,
  "estudiantes": 27,
  "horario": "Jueves de 2 a 5 pm",
  "persona": "Manuela Zuluaga",
  "estado": "En ejecución"
}, {
  "id": "P12",
  "programa": "Inglés",
  "proyecto": "Fundación Ratón de Biblioteca",
  "aliado": "Fundación Ratón de Biblioteca",
  "institucion": "Sede Aguas Frías",
  "espacio": "1",
  "modalidad": "Clubes",
  "frecuencia": "Semanal",
  "sesiones": "2 horas por club",
  "municipio": "Medellín",
  "primaria": 15,
  "secundaria": 0,
  "docentes": 0,
  "estudiantes": 15,
  "horario": "Miércoles de 3pm a 5pm",
  "persona": "",
  "estado": "Sin asignar"
}, {
  "id": "P13",
  "programa": "Robótica",
  "proyecto": "Fundación Ratón de Biblioteca",
  "aliado": "Fundación Ratón de Biblioteca",
  "institucion": "Sede Aguas Frías",
  "espacio": "1",
  "modalidad": "Clubes",
  "frecuencia": "Semanal",
  "sesiones": "2 horas por club",
  "municipio": "Medellín",
  "primaria": 15,
  "secundaria": 0,
  "docentes": 0,
  "estudiantes": 15,
  "horario": "Jueves de 9am a 11am",
  "persona": "Jorge Gutiérrez",
  "estado": ""
}, {
  "id": "P14",
  "programa": "Nuevas Tecnologías",
  "proyecto": "Fundación Ratón de Biblioteca",
  "aliado": "Fundación Ratón de Biblioteca",
  "institucion": "Sede Aguas Frías",
  "espacio": "1",
  "modalidad": "Clubes",
  "frecuencia": "Trimestral",
  "sesiones": "6 Jornadas de 5 horas",
  "municipio": "Medellín",
  "primaria": 15,
  "secundaria": 0,
  "docentes": 0,
  "estudiantes": 15,
  "horario": "Ver horario general",
  "persona": "Valeria Escobar",
  "estado": "Fechas sin acordar"
}, {
  "id": "P15-01",
  "programa": "Robótica",
  "proyecto": "Clubes de Robótica de la Alcaldía de Medellín",
  "aliado": "Alcaldía de Medellín",
  "institucion": "I.E. Cristo Rey",
  "espacio": "Comuna 12",
  "modalidad": "Club de Robótica",
  "frecuencia": "Semanal",
  "sesiones": "Club + evento de cierre",
  "municipio": "Medellín",
  "primaria": 0,
  "secundaria": 25,
  "docentes": 0,
  "estudiantes": 25,
  "nivel": "Secundaria",
  "horario": "Ver horario del formador",
  "persona": "",
  "estado": "Cerrado"
}, {
  "id": "P15-02",
  "programa": "Robótica",
  "proyecto": "Clubes de Robótica de la Alcaldía de Medellín",
  "aliado": "Alcaldía de Medellín",
  "institucion": "I.E. Gonzalo Restrepo",
  "espacio": "Comuna 9",
  "modalidad": "Club de Robótica",
  "frecuencia": "Semanal",
  "sesiones": "Club + evento de cierre",
  "municipio": "Medellín",
  "primaria": 0,
  "secundaria": 25,
  "docentes": 0,
  "estudiantes": 25,
  "nivel": "Secundaria",
  "horario": "Ver horario del formador",
  "persona": "",
  "estado": "Cerrado"
}, {
  "id": "P15-03",
  "programa": "Robótica",
  "proyecto": "Clubes de Robótica de la Alcaldía de Medellín",
  "aliado": "Alcaldía de Medellín",
  "institucion": "I.E. Ciudad Don Bosco",
  "espacio": "Comuna 7",
  "modalidad": "Club de Robótica",
  "frecuencia": "Semanal",
  "sesiones": "Club + evento de cierre",
  "municipio": "Medellín",
  "primaria": 25,
  "secundaria": 0,
  "docentes": 0,
  "estudiantes": 25,
  "nivel": "Primaria",
  "horario": "Ver horario del formador",
  "persona": "Gabriel Vélez",
  "estado": "Cerrado"
}, {
  "id": "P15-04",
  "programa": "Robótica",
  "proyecto": "Clubes de Robótica de la Alcaldía de Medellín",
  "aliado": "Alcaldía de Medellín",
  "institucion": "I.E. Pascual Bravo",
  "espacio": "Comuna 7",
  "modalidad": "Club de Robótica",
  "frecuencia": "Semanal",
  "sesiones": "Club + evento de cierre",
  "municipio": "Medellín",
  "primaria": 0,
  "secundaria": 25,
  "docentes": 0,
  "estudiantes": 25,
  "nivel": "Secundaria",
  "horario": "Ver horario del formador",
  "persona": "Gabriel Vélez",
  "estado": "Cerrado"
}, {
  "id": "P15-05",
  "programa": "Robótica",
  "proyecto": "Clubes de Robótica de la Alcaldía de Medellín",
  "aliado": "Alcaldía de Medellín",
  "institucion": "I.E. Jesús María el Rosal",
  "espacio": "Comuna 5 y 6",
  "modalidad": "Club de Robótica",
  "frecuencia": "Semanal",
  "sesiones": "Club + evento de cierre",
  "municipio": "Medellín",
  "primaria": 25,
  "secundaria": 0,
  "docentes": 0,
  "estudiantes": 25,
  "nivel": "Primaria",
  "horario": "Ver horario del formador",
  "persona": "",
  "estado": "Cerrado"
}, {
  "id": "P15-06",
  "programa": "Robótica",
  "proyecto": "Clubes de Robótica de la Alcaldía de Medellín",
  "aliado": "Alcaldía de Medellín",
  "institucion": "I.E. Félix Henao",
  "espacio": "Comuna 7 y 8",
  "modalidad": "Club de Robótica",
  "frecuencia": "Semanal",
  "sesiones": "Club + evento de cierre",
  "municipio": "Medellín",
  "primaria": 25,
  "secundaria": 0,
  "docentes": 0,
  "estudiantes": 25,
  "nivel": "Primaria",
  "horario": "Ver horario del formador",
  "persona": "",
  "estado": "Cerrado"
}, {
  "id": "P15-07",
  "programa": "Robótica",
  "proyecto": "Clubes de Robótica de la Alcaldía de Medellín",
  "aliado": "Alcaldía de Medellín",
  "institucion": "I.E. Ángeles Custodios",
  "espacio": "Comuna 15",
  "modalidad": "Club de Robótica",
  "frecuencia": "Semanal",
  "sesiones": "Club + evento de cierre",
  "municipio": "Medellín",
  "primaria": 0,
  "secundaria": 25,
  "docentes": 0,
  "estudiantes": 25,
  "nivel": "Secundaria",
  "horario": "Ver horario del formador",
  "persona": "",
  "estado": "Cerrado"
}, {
  "id": "P15-08",
  "programa": "Robótica",
  "proyecto": "Clubes de Robótica de la Alcaldía de Medellín",
  "aliado": "Alcaldía de Medellín",
  "institucion": "I.E. Alvernia",
  "espacio": "Comuna 4",
  "modalidad": "Club de Robótica",
  "frecuencia": "Semanal",
  "sesiones": "Club + evento de cierre",
  "municipio": "Medellín",
  "primaria": 0,
  "secundaria": 25,
  "docentes": 0,
  "estudiantes": 25,
  "nivel": "Secundaria",
  "horario": "Ver horario del formador",
  "persona": "",
  "estado": "Cerrado"
}, {
  "id": "P15-09",
  "programa": "Robótica",
  "proyecto": "Clubes de Robótica de la Alcaldía de Medellín",
  "aliado": "Alcaldía de Medellín",
  "institucion": "I.E. Ciudadela de las Américas",
  "espacio": "Comuna 5 y 6",
  "modalidad": "Club de Robótica",
  "frecuencia": "Semanal",
  "sesiones": "Club + evento de cierre",
  "municipio": "Medellín",
  "primaria": 0,
  "secundaria": 25,
  "docentes": 0,
  "estudiantes": 25,
  "nivel": "Secundaria",
  "horario": "Ver horario del formador",
  "persona": "",
  "estado": "Cerrado"
}, {
  "id": "P15-10",
  "programa": "Robótica",
  "proyecto": "Clubes de Robótica de la Alcaldía de Medellín",
  "aliado": "Alcaldía de Medellín",
  "institucion": "I.E. Campo Valdés",
  "espacio": "Comuna 4",
  "modalidad": "Club de Robótica",
  "frecuencia": "Semanal",
  "sesiones": "Club + evento de cierre",
  "municipio": "Medellín",
  "primaria": 25,
  "secundaria": 0,
  "docentes": 0,
  "estudiantes": 25,
  "nivel": "Primaria",
  "horario": "Ver horario del formador",
  "persona": "",
  "estado": "Cerrado"
}, {
  "id": "P15-11",
  "programa": "Robótica",
  "proyecto": "Clubes de Robótica de la Alcaldía de Medellín",
  "aliado": "Alcaldía de Medellín",
  "institucion": "I.E. Madre Laura",
  "espacio": "Comuna 9",
  "modalidad": "Club de Robótica",
  "frecuencia": "Semanal",
  "sesiones": "Club + evento de cierre",
  "municipio": "Medellín",
  "primaria": 0,
  "secundaria": 25,
  "docentes": 0,
  "estudiantes": 25,
  "nivel": "Secundaria",
  "horario": "Ver horario del formador",
  "persona": "",
  "estado": "Cerrado"
}, {
  "id": "P15-12",
  "programa": "Robótica",
  "proyecto": "Clubes de Robótica de la Alcaldía de Medellín",
  "aliado": "Alcaldía de Medellín",
  "institucion": "I.E. La Sierra",
  "espacio": "Comuna 7 y 8",
  "modalidad": "Club de Robótica",
  "frecuencia": "Semanal",
  "sesiones": "Club + evento de cierre",
  "municipio": "Medellín",
  "primaria": 0,
  "secundaria": 25,
  "docentes": 0,
  "estudiantes": 25,
  "nivel": "Secundaria",
  "horario": "Ver horario del formador",
  "persona": "",
  "estado": "Cerrado"
}, {
  "id": "P15-13",
  "programa": "Robótica",
  "proyecto": "Clubes de Robótica de la Alcaldía de Medellín",
  "aliado": "Alcaldía de Medellín",
  "institucion": "I.E. San Juan Bosco",
  "espacio": "Comuna 4",
  "modalidad": "Club de Robótica",
  "frecuencia": "Semanal",
  "sesiones": "Club + evento de cierre",
  "municipio": "Medellín",
  "primaria": 25,
  "secundaria": 0,
  "docentes": 0,
  "estudiantes": 25,
  "nivel": "Primaria",
  "horario": "Ver horario del formador",
  "persona": "",
  "estado": "Cerrado"
}, {
  "id": "P15-14",
  "programa": "Robótica",
  "proyecto": "Clubes de Robótica de la Alcaldía de Medellín",
  "aliado": "Alcaldía de Medellín",
  "institucion": "I.E. Francisco Antonio Zea",
  "espacio": "Comuna 9",
  "modalidad": "Club de Robótica",
  "frecuencia": "Semanal",
  "sesiones": "Club + evento de cierre",
  "municipio": "Medellín",
  "primaria": 0,
  "secundaria": 25,
  "docentes": 0,
  "estudiantes": 25,
  "nivel": "Secundaria",
  "horario": "Ver horario del formador",
  "persona": "Jorge Gutiérrez",
  "estado": "Cerrado"
}, {
  "id": "P15-15",
  "programa": "Robótica",
  "proyecto": "Clubes de Robótica de la Alcaldía de Medellín",
  "aliado": "Alcaldía de Medellín",
  "institucion": "I.E. Tulio Botero",
  "espacio": "Comuna 7",
  "modalidad": "Club de Robótica",
  "frecuencia": "Semanal",
  "sesiones": "Club + evento de cierre",
  "municipio": "Medellín",
  "primaria": 0,
  "secundaria": 25,
  "docentes": 0,
  "estudiantes": 25,
  "nivel": "Secundaria",
  "horario": "Ver horario del formador",
  "persona": "Gabriel Vélez",
  "estado": "Cerrado"
}, {
  "id": "P15-16",
  "programa": "Robótica",
  "proyecto": "Clubes de Robótica de la Alcaldía de Medellín",
  "aliado": "Alcaldía de Medellín",
  "institucion": "I.E. San Francisco de Asís",
  "espacio": "Comuna 7 y 8",
  "modalidad": "Club de Robótica",
  "frecuencia": "Semanal",
  "sesiones": "Club + evento de cierre",
  "municipio": "Medellín",
  "primaria": 25,
  "secundaria": 0,
  "docentes": 0,
  "estudiantes": 25,
  "nivel": "Primaria",
  "horario": "Ver horario del formador",
  "persona": "",
  "estado": "Cerrado"
}, {
  "id": "P15-17",
  "programa": "Robótica",
  "proyecto": "Clubes de Robótica de la Alcaldía de Medellín",
  "aliado": "Alcaldía de Medellín",
  "institucion": "I.E. Juan de Dios Cook",
  "espacio": "Comuna 4",
  "modalidad": "Club de Robótica",
  "frecuencia": "Semanal",
  "sesiones": "Club + evento de cierre",
  "municipio": "Medellín",
  "primaria": 0,
  "secundaria": 25,
  "docentes": 0,
  "estudiantes": 25,
  "nivel": "Secundaria",
  "horario": "Ver horario del formador",
  "persona": "",
  "estado": "Cerrado"
}, {
  "id": "P15-18",
  "programa": "Robótica",
  "proyecto": "Clubes de Robótica de la Alcaldía de Medellín",
  "aliado": "Alcaldía de Medellín",
  "institucion": "I.E. Mariscal Robledo",
  "espacio": "Comuna 12",
  "modalidad": "Club de Robótica",
  "frecuencia": "Semanal",
  "sesiones": "Club + evento de cierre",
  "municipio": "Medellín",
  "primaria": 0,
  "secundaria": 25,
  "docentes": 0,
  "estudiantes": 25,
  "nivel": "Secundaria",
  "horario": "Ver horario del formador",
  "persona": "",
  "estado": "Cerrado"
}, {
  "id": "P15-19",
  "programa": "Robótica",
  "proyecto": "Clubes de Robótica de la Alcaldía de Medellín",
  "aliado": "Alcaldía de Medellín",
  "institucion": "I.E. Fátima Nutibara",
  "espacio": "Comuna 9",
  "modalidad": "Club de Robótica",
  "frecuencia": "Semanal",
  "sesiones": "Club + evento de cierre",
  "municipio": "Medellín",
  "primaria": 25,
  "secundaria": 0,
  "docentes": 0,
  "estudiantes": 25,
  "nivel": "Primaria",
  "horario": "Ver horario del formador",
  "persona": "",
  "estado": "Cerrado"
}, {
  "id": "P15-20",
  "programa": "Robótica",
  "proyecto": "Clubes de Robótica de la Alcaldía de Medellín",
  "aliado": "Alcaldía de Medellín",
  "institucion": "I.E. Dinamarca",
  "espacio": "Comuna 5 y 6",
  "modalidad": "Club de Robótica",
  "frecuencia": "Semanal",
  "sesiones": "Club + evento de cierre",
  "municipio": "Medellín",
  "primaria": 0,
  "secundaria": 25,
  "docentes": 0,
  "estudiantes": 25,
  "nivel": "Secundaria",
  "horario": "Ver horario del formador",
  "persona": "",
  "estado": "Cerrado"
}, {
  "id": "P15-21",
  "programa": "Robótica",
  "proyecto": "Clubes de Robótica de la Alcaldía de Medellín",
  "aliado": "Alcaldía de Medellín",
  "institucion": "I.E. Barrio Santander",
  "espacio": "Comuna 5 y 6",
  "modalidad": "Club de Robótica",
  "frecuencia": "Semanal",
  "sesiones": "Club + evento de cierre",
  "municipio": "Medellín",
  "primaria": 0,
  "secundaria": 25,
  "docentes": 0,
  "estudiantes": 25,
  "nivel": "Secundaria",
  "horario": "Ver horario del formador",
  "persona": "",
  "estado": "Cerrado"
}, {
  "id": "P15-22",
  "programa": "Robótica",
  "proyecto": "Clubes de Robótica de la Alcaldía de Medellín",
  "aliado": "Alcaldía de Medellín",
  "institucion": "I.E. Madre María Mazzarello",
  "espacio": "Comuna 9",
  "modalidad": "Club de Robótica",
  "frecuencia": "Semanal",
  "sesiones": "Club + evento de cierre",
  "municipio": "Medellín",
  "primaria": 0,
  "secundaria": 25,
  "docentes": 0,
  "estudiantes": 25,
  "nivel": "Secundaria",
  "horario": "Ver horario del formador",
  "persona": "",
  "estado": "Cerrado"
}, {
  "id": "P15-23",
  "programa": "Robótica",
  "proyecto": "Clubes de Robótica de la Alcaldía de Medellín",
  "aliado": "Alcaldía de Medellín",
  "institucion": "I.E. Camilo Mora Carrasquilla",
  "espacio": "Comuna 7 y 8",
  "modalidad": "Club de Robótica",
  "frecuencia": "Semanal",
  "sesiones": "Club + evento de cierre",
  "municipio": "Medellín",
  "primaria": 0,
  "secundaria": 25,
  "docentes": 0,
  "estudiantes": 25,
  "horario": "Ver horario del formador",
  "persona": "",
  "estado": "Cerrado"
}, {
  "id": "P15-24",
  "programa": "Robótica",
  "proyecto": "Clubes de Robótica de la Alcaldía de Medellín",
  "aliado": "Alcaldía de Medellín",
  "institucion": "I.E. Tomás Carrasquilla",
  "espacio": "Comuna 7",
  "modalidad": "Club de Robótica",
  "frecuencia": "Semanal",
  "sesiones": "Club + evento de cierre",
  "municipio": "Medellín",
  "primaria": 0,
  "secundaria": 25,
  "docentes": 0,
  "estudiantes": 25,
  "horario": "Ver horario del formador",
  "persona": "Gabriel Vélez",
  "estado": "Cerrado"
}, {
  "id": "P16",
  "programa": "Inglés",
  "proyecto": "El Carmen de Viboral",
  "aliado": "El Carmen de Viboral",
  "institucion": "IE Santa María",
  "espacio": "1",
  "modalidad": "Curricular",
  "frecuencia": "Semanal",
  "sesiones": "2 horas por grado",
  "municipio": "El Carmen de Viboral",
  "primaria": 190,
  "secundaria": 0,
  "docentes": 0,
  "estudiantes": 190,
  "horario": "Ver horario general",
  "persona": "Lasania Heath",
  "estado": "Asignado"
}, {
  "id": "P17",
  "programa": "Inglés",
  "proyecto": "El Carmen de Viboral",
  "aliado": "El Carmen de Viboral",
  "institucion": "IE El Progreso",
  "espacio": "1",
  "modalidad": "Curricular",
  "frecuencia": "Semanal",
  "sesiones": "2 horas por grado",
  "municipio": "El Carmen de Viboral",
  "primaria": 370,
  "secundaria": 0,
  "docentes": 0,
  "estudiantes": 370,
  "horario": "Ver horario general",
  "persona": "",
  "estado": "Sin asignar"
}, {
  "id": "P18",
  "programa": "Inglés",
  "proyecto": "El Carmen de Viboral",
  "aliado": "El Carmen de Viboral",
  "institucion": "IE La Aurora",
  "espacio": "1",
  "modalidad": "Curricular",
  "frecuencia": "Semanal",
  "sesiones": "2 horas por grado",
  "municipio": "El Carmen de Viboral",
  "primaria": 160,
  "secundaria": 0,
  "docentes": 0,
  "estudiantes": 160,
  "horario": "Ver horario general",
  "persona": "Jana Gul",
  "estado": "Asignado"
}, {
  "id": "P19",
  "programa": "Inglés",
  "proyecto": "El Carmen de Viboral",
  "aliado": "El Carmen de Viboral",
  "institucion": "IE Nuevo Horizonte",
  "espacio": "1",
  "modalidad": "Curricular",
  "frecuencia": "Semanal",
  "sesiones": "2 horas por grado",
  "municipio": "El Carmen de Viboral",
  "primaria": 180,
  "secundaria": 0,
  "docentes": 0,
  "estudiantes": 180,
  "horario": "Ver horario general",
  "persona": "",
  "estado": "Sin asignar"
}, {
  "id": "P20",
  "programa": "Inglés",
  "proyecto": "El Carmen de Viboral",
  "aliado": "El Carmen de Viboral",
  "institucion": "CER La Esperanza",
  "espacio": "1",
  "modalidad": "Curricular",
  "frecuencia": "Semanal",
  "sesiones": "1 hora por grado",
  "municipio": "El Carmen de Viboral",
  "primaria": 30,
  "secundaria": 55,
  "docentes": 0,
  "estudiantes": 85,
  "horario": "Ver horario general",
  "persona": "Alexander García",
  "estado": "Sin horario definido"
}, {
  "id": "P21",
  "programa": "Inglés",
  "proyecto": "El Carmen de Viboral",
  "aliado": "El Carmen de Viboral",
  "institucion": "Parque Educativo Agua, barro",
  "espacio": "1",
  "modalidad": "Clubes",
  "frecuencia": "Semanal",
  "sesiones": "2 horas por grupo",
  "municipio": "El Carmen de Viboral",
  "primaria": 75,
  "secundaria": 25,
  "docentes": 0,
  "estudiantes": 100,
  "horario": "Ver horario general",
  "persona": "Alexander García",
  "estado": "Fechas acordadas"
}, {
  "id": "P22",
  "programa": "Inglés",
  "proyecto": "El Carmen de Viboral",
  "aliado": "El Carmen de Viboral",
  "institucion": "Biblioteca Mpal",
  "espacio": "1",
  "modalidad": "Clubes",
  "frecuencia": "Semanal",
  "sesiones": "2 horas por grupo",
  "municipio": "El Carmen de Viboral",
  "primaria": 25,
  "secundaria": 25,
  "docentes": 0,
  "estudiantes": 50,
  "horario": "Martes y Jueves de 3 a 4:30",
  "persona": "Lasania Heath",
  "estado": "Asignado"
}, {
  "id": "P23",
  "programa": "Robótica",
  "proyecto": "El Carmen de Viboral",
  "aliado": "El Carmen de Viboral",
  "institucion": "IE El Progreso",
  "espacio": "1",
  "modalidad": "Clubes",
  "frecuencia": "Semanal",
  "sesiones": "2 horas por club",
  "municipio": "El Carmen de Viboral",
  "primaria": 25,
  "secundaria": 25,
  "docentes": 0,
  "estudiantes": 50,
  "horario": "Lun y Martes Mañana y tarde",
  "persona": "Andrés Alzate",
  "estado": "Fechas acordadas"
}, {
  "id": "P24",
  "programa": "Robótica",
  "proyecto": "El Carmen de Viboral",
  "aliado": "El Carmen de Viboral",
  "institucion": "IE La Aurora",
  "espacio": "1",
  "modalidad": "Clubes",
  "nombre": "Club de primaria",
  "frecuencia": "Semanal",
  "sesiones": "2 horas por club",
  "municipio": "El Carmen de Viboral",
  "primaria": 25,
  "secundaria": 0,
  "docentes": 0,
  "estudiantes": 25,
  "horario": "Lunes en la mañana",
  "persona": "Liliana Velásquez",
  "estado": "Fechas acordadas"
}, {
  "id": "P24b",
  "programa": "Robótica",
  "proyecto": "El Carmen de Viboral",
  "aliado": "El Carmen de Viboral",
  "institucion": "IE La Aurora",
  "espacio": "1",
  "modalidad": "Clubes",
  "nombre": "Club de secundaria",
  "frecuencia": "Semanal",
  "sesiones": "2 horas por club",
  "municipio": "El Carmen de Viboral",
  "primaria": 0,
  "secundaria": 25,
  "docentes": 0,
  "estudiantes": 25,
  "horario": "Martes en la tarde",
  "persona": "Andrés Alzate",
  "estado": "Fechas acordadas"
}, {
  "id": "P25",
  "programa": "Robótica",
  "proyecto": "El Carmen de Viboral",
  "aliado": "El Carmen de Viboral",
  "institucion": "IE Nuevo Horizonte",
  "espacio": "1",
  "modalidad": "Clubes",
  "frecuencia": "Semanal",
  "sesiones": "2 horas por club",
  "municipio": "El Carmen de Viboral",
  "primaria": 25,
  "secundaria": 25,
  "docentes": 0,
  "estudiantes": 50,
  "horario": "Lun y Miércoles de 1:00 a 3:00 pm",
  "persona": "Andrés Alzate Y Liliana Velásquez",
  "estado": "Fechas acordadas"
}, {
  "id": "P26",
  "programa": "Robótica",
  "proyecto": "El Carmen de Viboral",
  "aliado": "El Carmen de Viboral",
  "institucion": "CER La Esperanza",
  "espacio": "1",
  "modalidad": "Clubes",
  "frecuencia": "Quincenal",
  "sesiones": "2 horas por club",
  "municipio": "El Carmen de Viboral",
  "primaria": 25,
  "secundaria": 0,
  "docentes": 0,
  "estudiantes": 25,
  "horario": "Ver horario general",
  "persona": "Liliana Velásquez",
  "estado": "Fechas acordadas"
}, {
  "id": "P27",
  "programa": "Robótica",
  "proyecto": "El Carmen de Viboral",
  "aliado": "El Carmen de Viboral",
  "institucion": "CER Santa Rita",
  "espacio": "1",
  "modalidad": "Bootcamp",
  "frecuencia": "Trimestral",
  "sesiones": "4 veces por año",
  "municipio": "El Carmen de Viboral",
  "primaria": 4,
  "secundaria": 0,
  "docentes": 0,
  "estudiantes": 4,
  "horario": "Ver horario general",
  "persona": "",
  "estado": "Sin asignar"
}, {
  "id": "P28",
  "programa": "Robótica",
  "proyecto": "El Carmen de Viboral",
  "aliado": "El Carmen de Viboral",
  "institucion": "Parque Educativo Agua, barro",
  "espacio": "1",
  "modalidad": "Clubes",
  "frecuencia": "Semanal",
  "sesiones": "2 horas por club",
  "municipio": "El Carmen de Viboral",
  "primaria": 25,
  "secundaria": 25,
  "docentes": 0,
  "estudiantes": 50,
  "horario": "Jueves y viernes de 3 a 5 pm",
  "persona": "Andrés Alzate",
  "estado": "Fechas acordadas"
}, {
  "id": "P29",
  "programa": "Nuevas Tecnologías",
  "proyecto": "El Carmen de Viboral",
  "aliado": "El Carmen de Viboral",
  "institucion": "IE Santa María",
  "espacio": "1",
  "modalidad": "Bootcamp",
  "frecuencia": "Trimestral",
  "sesiones": "3 veces por año",
  "municipio": "El Carmen de Viboral",
  "primaria": 0,
  "secundaria": 50,
  "docentes": 0,
  "estudiantes": 50,
  "horario": "Ver horario general",
  "persona": "Valeria Escobar",
  "estado": "Fechas acordadas"
}, {
  "id": "P30",
  "programa": "Nuevas Tecnologías",
  "proyecto": "El Carmen de Viboral",
  "aliado": "El Carmen de Viboral",
  "institucion": "IE El Progreso",
  "espacio": "1",
  "modalidad": "Bootcamp",
  "frecuencia": "Trimestral",
  "sesiones": "3 veces por año",
  "municipio": "El Carmen de Viboral",
  "primaria": 0,
  "secundaria": 50,
  "docentes": 0,
  "estudiantes": 50,
  "horario": "Ver horario general",
  "persona": "Valeria Escobar",
  "estado": "Fechas acordadas"
}, {
  "id": "P31",
  "programa": "Nuevas Tecnologías",
  "proyecto": "El Carmen de Viboral",
  "aliado": "El Carmen de Viboral",
  "institucion": "IE La Aurora",
  "espacio": "1",
  "modalidad": "Bootcamp",
  "frecuencia": "Trimestral",
  "sesiones": "3 veces por año",
  "municipio": "El Carmen de Viboral",
  "primaria": 0,
  "secundaria": 25,
  "docentes": 0,
  "estudiantes": 25,
  "horario": "Ver horario general",
  "persona": "Valeria Escobar",
  "estado": "Fechas acordadas"
}, {
  "id": "P32",
  "programa": "Nuevas Tecnologías",
  "proyecto": "El Carmen de Viboral",
  "aliado": "El Carmen de Viboral",
  "institucion": "IE Nuevo Horizonte",
  "espacio": "1",
  "modalidad": "Bootcamp",
  "frecuencia": "Trimestral",
  "sesiones": "3 veces por año",
  "municipio": "El Carmen de Viboral",
  "primaria": 0,
  "secundaria": 25,
  "docentes": 0,
  "estudiantes": 25,
  "horario": "Ver horario general",
  "persona": "Valeria Escobar",
  "estado": "Fechas acordadas"
}, {
  "id": "P33",
  "programa": "Nuevas Tecnologías",
  "proyecto": "El Carmen de Viboral",
  "aliado": "El Carmen de Viboral",
  "institucion": "Sede Rivera",
  "espacio": "1",
  "modalidad": "Bootcamp",
  "frecuencia": "Trimestral",
  "sesiones": "3 veces por año",
  "municipio": "El Carmen de Viboral",
  "primaria": 25,
  "secundaria": 25,
  "docentes": 0,
  "estudiantes": 50,
  "horario": "Ver horario general",
  "persona": "Valeria Escobar",
  "estado": "Fechas acordadas"
}, {
  "id": "P34",
  "programa": "Nuevas Tecnologías",
  "proyecto": "El Carmen de Viboral",
  "aliado": "El Carmen de Viboral",
  "institucion": "Sede Alto Grande",
  "espacio": "1",
  "modalidad": "Bootcamp",
  "frecuencia": "Trimestral",
  "sesiones": "3 veces por año",
  "municipio": "El Carmen de Viboral",
  "primaria": 25,
  "secundaria": 25,
  "docentes": 0,
  "estudiantes": 50,
  "horario": "Ver horario general",
  "persona": "Valeria Escobar",
  "estado": "Fechas acordadas"
}, {
  "id": "P35",
  "programa": "Nuevas Tecnologías",
  "proyecto": "El Carmen de Viboral",
  "aliado": "El Carmen de Viboral",
  "institucion": "Sede la Palma",
  "espacio": "1",
  "modalidad": "Bootcamp",
  "frecuencia": "Trimestral",
  "sesiones": "3 veces por año",
  "municipio": "El Carmen de Viboral",
  "primaria": 25,
  "secundaria": 25,
  "docentes": 0,
  "estudiantes": 50,
  "horario": "Ver horario general",
  "persona": "Valeria Escobar",
  "estado": "Sin horario definido"
}, {
  "id": "P36",
  "programa": "Nuevas Tecnologías",
  "proyecto": "El Carmen de Viboral",
  "aliado": "El Carmen de Viboral",
  "institucion": "CER La Esperanza",
  "espacio": "1",
  "modalidad": "Bootcamp",
  "frecuencia": "Trimestral",
  "sesiones": "3 veces por año",
  "municipio": "El Carmen de Viboral",
  "primaria": 30,
  "secundaria": 55,
  "docentes": 0,
  "estudiantes": 85,
  "horario": "Ver horario general",
  "persona": "Valeria Escobar",
  "estado": "Fechas acordadas"
}, {
  "id": "P37",
  "programa": "Nuevas Tecnologías",
  "proyecto": "El Carmen de Viboral",
  "aliado": "El Carmen de Viboral",
  "institucion": "CER Santa Rita",
  "espacio": "1",
  "modalidad": "Bootcamp",
  "frecuencia": "Trimestral",
  "sesiones": "4 veces por año",
  "municipio": "El Carmen de Viboral",
  "primaria": 0,
  "secundaria": 4,
  "docentes": 0,
  "estudiantes": 4,
  "horario": "Ver horario general",
  "persona": "Valeria Escobar",
  "estado": "Sin horario definido"
}, {
  "id": "P38",
  "programa": "TeachLabs",
  "proyecto": "El Carmen de Viboral",
  "aliado": "El Carmen de Viboral",
  "institucion": "Biblioteca Mpal",
  "espacio": "1",
  "modalidad": "Formaciones - acompañamiento",
  "frecuencia": "Semana - Trimestral",
  "sesiones": "Sesiones con docentes según inscripción",
  "municipio": "El Carmen de Viboral",
  "primaria": 0,
  "secundaria": 0,
  "docentes": 50,
  "estudiantes": 50,
  "horario": "Pendiente",
  "persona": "Manuela Zuluaga",
  "estado": "Sin horario definido"
}, {
  "id": "P39",
  "programa": "HSE",
  "proyecto": "El Carmen de Viboral",
  "aliado": "El Carmen de Viboral",
  "institucion": "IE El Progreso",
  "espacio": "1",
  "modalidad": "Bootcamp",
  "frecuencia": "Mensual",
  "sesiones": "2 horas por grado",
  "municipio": "El Carmen de Viboral",
  "primaria": 0,
  "secundaria": 100,
  "docentes": 0,
  "estudiantes": 100,
  "horario": "Ver horario general",
  "persona": "Dolly Montoya",
  "estado": "Fechas acordadas"
}, {
  "id": "P40",
  "programa": "HSE",
  "proyecto": "El Carmen de Viboral",
  "aliado": "El Carmen de Viboral",
  "institucion": "IE La Aurora",
  "espacio": "1",
  "modalidad": "Bootcamp",
  "frecuencia": "Mensual",
  "sesiones": "2 horas por grado",
  "municipio": "El Carmen de Viboral",
  "primaria": 100,
  "secundaria": 0,
  "docentes": 0,
  "estudiantes": 100,
  "horario": "Ver horario general",
  "persona": "Dolly Montoya",
  "estado": "fechas a confirmar"
}, {
  "id": "P41",
  "programa": "HSE",
  "proyecto": "El Carmen de Viboral",
  "aliado": "El Carmen de Viboral",
  "institucion": "IE Nuevo Horizonte",
  "espacio": "1",
  "modalidad": "Bootcamp",
  "frecuencia": "Mensual",
  "sesiones": "2 horas por grado",
  "municipio": "El Carmen de Viboral",
  "primaria": 0,
  "secundaria": 100,
  "docentes": 0,
  "estudiantes": 100,
  "horario": "Ver horario general",
  "persona": "Dolly Montoya",
  "estado": "Fechas acordadas"
}, {
  "id": "P42",
  "programa": "HSE",
  "proyecto": "El Carmen de Viboral",
  "aliado": "El Carmen de Viboral",
  "institucion": "CER Santa Rita",
  "espacio": "1",
  "modalidad": "Bootcamp",
  "frecuencia": "Trimestral",
  "sesiones": "4 veces por año",
  "municipio": "El Carmen de Viboral",
  "primaria": 0,
  "secundaria": 4,
  "docentes": 0,
  "estudiantes": 4,
  "horario": "Ver horario general",
  "persona": "A definir",
  "estado": "Sin horario definido"
}, {
  "id": "P43",
  "programa": "HPV",
  "proyecto": "El Carmen de Viboral",
  "aliado": "El Carmen de Viboral",
  "institucion": "IE La Aurora",
  "espacio": "1",
  "modalidad": "Bootcamp",
  "frecuencia": "Mensual",
  "sesiones": "Cada mes una jornada",
  "municipio": "El Carmen de Viboral",
  "primaria": 0,
  "secundaria": 50,
  "docentes": 0,
  "estudiantes": 50,
  "horario": "Ver horario general",
  "persona": "Dolly Montoya",
  "estado": "Fechas acordadas"
}, {
  "id": "P44",
  "programa": "HPV",
  "proyecto": "El Carmen de Viboral",
  "aliado": "El Carmen de Viboral",
  "institucion": "IE Nuevo Horizonte",
  "espacio": "1",
  "modalidad": "Bootcamp",
  "frecuencia": "Mensual",
  "sesiones": "Cada mes una jornada",
  "municipio": "El Carmen de Viboral",
  "primaria": 0,
  "secundaria": 70,
  "docentes": 0,
  "estudiantes": 70,
  "horario": "Ver horario general",
  "persona": "Dolly Montoya",
  "estado": "Fechas acordadas"
}, {
  "id": "P45",
  "programa": "Robótica",
  "proyecto": "La Ceja del Tambo",
  "aliado": "La Ceja del Tambo",
  "institucion": "IE María Josefa",
  "espacio": "1",
  "modalidad": "Clubes",
  "frecuencia": "Semanal",
  "sesiones": "2 horas por Club",
  "municipio": "La Ceja del Tambo",
  "primaria": 0,
  "secundaria": 25,
  "docentes": 0,
  "estudiantes": 25,
  "horario": "Martes de 10am a 12:30pm",
  "persona": "Andrés Alzate",
  "estado": "Fechas acordadas"
}, {
  "id": "P46",
  "programa": "Robótica",
  "proyecto": "La Ceja del Tambo",
  "aliado": "La Ceja del Tambo",
  "institucion": "CER El Tambo",
  "espacio": "1",
  "modalidad": "Clubes",
  "frecuencia": "Semanal",
  "sesiones": "2 horas por Club",
  "municipio": "La Ceja del Tambo",
  "primaria": 25,
  "secundaria": 0,
  "docentes": 0,
  "estudiantes": 25,
  "horario": "Martes de 1 a 3 pm",
  "persona": "Liliana Velásquez",
  "estado": "Fechas acordadas"
}, {
  "id": "P47",
  "programa": "Robótica",
  "proyecto": "La Ceja del Tambo",
  "aliado": "La Ceja del Tambo",
  "institucion": "IE Concejo Municipal",
  "espacio": "1",
  "modalidad": "Clubes",
  "frecuencia": "Semanal",
  "sesiones": "2 horas por Club",
  "municipio": "La Ceja del Tambo",
  "primaria": 0,
  "secundaria": 25,
  "docentes": 0,
  "estudiantes": 25,
  "horario": "Martes de 9 a 11 am",
  "persona": "Liliana Velásquez",
  "estado": "Fechas acordadas"
}, {
  "id": "P48",
  "programa": "Robótica",
  "proyecto": "La Ceja del Tambo",
  "aliado": "La Ceja del Tambo",
  "institucion": "Parque Educativo Valle de las Flores",
  "espacio": "1",
  "modalidad": "Clubes",
  "frecuencia": "Semanal",
  "sesiones": "2 horas por Club",
  "municipio": "La Ceja del Tambo",
  "primaria": 25,
  "secundaria": 0,
  "docentes": 0,
  "estudiantes": 25,
  "horario": "Viernes de 3 a 5 pm",
  "persona": "Liliana Velásquez",
  "estado": "Fechas acordadas"
}, {
  "id": "P49",
  "programa": "Robótica",
  "proyecto": "Nicolás Jordán",
  "aliado": "Nicolás Jordán",
  "institucion": "Centro del cuidado",
  "espacio": "1",
  "modalidad": "Clubes",
  "frecuencia": "Semanal",
  "sesiones": "4 horas por club",
  "municipio": "La Ceja del Tambo",
  "primaria": 15,
  "secundaria": 0,
  "docentes": 0,
  "estudiantes": 15,
  "horario": "Sábado de 8a.m. a 12m.",
  "persona": "",
  "estado": "Sin asignar"
}, {
  "id": "P50",
  "programa": "Nuevas Tecnologías",
  "proyecto": "La Ceja del Tambo",
  "aliado": "La Ceja del Tambo",
  "institucion": "IE María Josefa",
  "espacio": "1",
  "modalidad": "Bootcamp",
  "frecuencia": "Trimestral",
  "sesiones": "3 veces por año",
  "municipio": "La Ceja del Tambo",
  "primaria": 25,
  "secundaria": 0,
  "docentes": 0,
  "estudiantes": 25,
  "horario": "Ver horario general",
  "persona": "Valeria Escobar",
  "estado": "Fechas acordadas"
}, {
  "id": "P51",
  "programa": "Nuevas Tecnologías",
  "proyecto": "La Ceja del Tambo",
  "aliado": "La Ceja del Tambo",
  "institucion": "CER El Tambo Sede Tiberio",
  "espacio": "1",
  "modalidad": "Bootcamp",
  "frecuencia": "Trimestral",
  "sesiones": "3 veces por año",
  "municipio": "La Ceja del Tambo",
  "primaria": 25,
  "secundaria": 0,
  "docentes": 0,
  "estudiantes": 25,
  "horario": "Ver horario general",
  "persona": "Valeria Escobar",
  "estado": "Fechas acordadas"
}, {
  "id": "P52",
  "programa": "Nuevas Tecnologías",
  "proyecto": "La Ceja del Tambo",
  "aliado": "La Ceja del Tambo",
  "institucion": "IE Concejo Municipal Sede Maria Auxiliadora",
  "espacio": "1",
  "modalidad": "Bootcamp",
  "frecuencia": "Trimestral",
  "sesiones": "3 veces por año",
  "municipio": "La Ceja del Tambo",
  "primaria": 0,
  "secundaria": 25,
  "docentes": 0,
  "estudiantes": 25,
  "horario": "Ver horario general",
  "persona": "Valeria Escobar",
  "estado": "Fechas acordadas"
}, {
  "id": "P53",
  "programa": "Nuevas Tecnologías",
  "proyecto": "La Ceja del Tambo",
  "aliado": "La Ceja del Tambo",
  "institucion": "CER María Estévez",
  "espacio": "1",
  "modalidad": "Bootcamp",
  "frecuencia": "Trimestral",
  "sesiones": "3 veces por año",
  "municipio": "La Ceja del Tambo",
  "primaria": 25,
  "secundaria": 0,
  "docentes": 0,
  "estudiantes": 25,
  "horario": "Ver horario general",
  "persona": "Valeria Escobar",
  "estado": "Fechas acordadas"
}, {
  "id": "P54",
  "programa": "Nuevas Tecnologías",
  "proyecto": "La Ceja del Tambo",
  "aliado": "La Ceja del Tambo",
  "institucion": "IE Monseñor Alfonso Uribe J",
  "espacio": "1",
  "modalidad": "Bootcamp",
  "frecuencia": "Trimestral",
  "sesiones": "3 veces por año",
  "municipio": "La Ceja del Tambo",
  "primaria": 25,
  "secundaria": 50,
  "docentes": 0,
  "estudiantes": 75,
  "horario": "Ver horario general",
  "persona": "Valeria Escobar",
  "estado": "Fechas acordadas"
}, {
  "id": "P55",
  "programa": "Nuevas Tecnologías",
  "proyecto": "La Ceja del Tambo",
  "aliado": "La Ceja del Tambo",
  "institucion": "IE Francisco María Cardona",
  "espacio": "1",
  "modalidad": "Bootcamp",
  "frecuencia": "Trimestral",
  "sesiones": "3 veces por año",
  "municipio": "La Ceja del Tambo",
  "primaria": 0,
  "secundaria": 25,
  "docentes": 0,
  "estudiantes": 25,
  "horario": "Ver horario general",
  "persona": "Valeria Escobar",
  "estado": "Fechas acordadas"
}, {
  "id": "P56",
  "programa": "Nuevas Tecnologías",
  "proyecto": "La Ceja del Tambo",
  "aliado": "La Ceja del Tambo",
  "institucion": "IE Bernardo Uribe Londoño",
  "espacio": "1",
  "modalidad": "Bootcamp",
  "frecuencia": "Trimestral",
  "sesiones": "3 veces por año",
  "municipio": "La Ceja del Tambo",
  "primaria": 0,
  "secundaria": 25,
  "docentes": 0,
  "estudiantes": 25,
  "horario": "Ver horario general",
  "persona": "Valeria Escobar",
  "estado": "Fechas acordadas"
}, {
  "id": "P57",
  "programa": "Nuevas Tecnologías",
  "proyecto": "La Ceja del Tambo",
  "aliado": "La Ceja del Tambo",
  "institucion": "IE La Paz",
  "espacio": "1",
  "modalidad": "Bootcamp",
  "frecuencia": "Trimestral",
  "sesiones": "3 veces por año",
  "municipio": "La Ceja del Tambo",
  "primaria": 0,
  "secundaria": 25,
  "docentes": 0,
  "estudiantes": 25,
  "horario": "Ver horario general",
  "persona": "Valeria Escobar",
  "estado": "Fechas sin acordar"
}, {
  "id": "P58",
  "programa": "TeachLabs",
  "proyecto": "La Ceja del Tambo",
  "aliado": "La Ceja del Tambo",
  "institucion": "Biblioteca Mpal",
  "espacio": "1",
  "modalidad": "Formaciones - acompañamiento",
  "frecuencia": "Quincenal",
  "sesiones": "Dos veces por mes",
  "municipio": "La Ceja del Tambo",
  "primaria": 0,
  "secundaria": 0,
  "docentes": 25,
  "estudiantes": 25,
  "horario": "Ver horario general",
  "persona": "Manuela Zuluaga",
  "estado": "Fechas acordadas"
}, {
  "id": "P59",
  "programa": "HSE",
  "proyecto": "La Ceja del Tambo",
  "aliado": "La Ceja del Tambo",
  "institucion": "IE Monseñor Alfonso Uribe J",
  "espacio": "1",
  "modalidad": "Bootcamp",
  "frecuencia": "Mensual",
  "sesiones": "Cada mes una jornada",
  "municipio": "La Ceja del Tambo",
  "primaria": 33,
  "secundaria": 0,
  "docentes": 0,
  "estudiantes": 33,
  "horario": "Ver horario general",
  "persona": "Dolly Montoya",
  "estado": "fechas a confirmar"
}, {
  "id": "P60",
  "programa": "HSE",
  "proyecto": "La Ceja del Tambo",
  "aliado": "La Ceja del Tambo",
  "institucion": "IE Bernardo Uribe Londoño",
  "espacio": "1",
  "modalidad": "Bootcamp",
  "frecuencia": "Mensual",
  "sesiones": "Cada mes una jornada",
  "municipio": "La Ceja del Tambo",
  "primaria": 33,
  "secundaria": 0,
  "docentes": 0,
  "estudiantes": 33,
  "horario": "Ver horario general",
  "persona": "Dolly Montoya",
  "estado": "fechas a confirmar"
}, {
  "id": "P61",
  "programa": "HSE",
  "proyecto": "La Ceja del Tambo",
  "aliado": "La Ceja del Tambo",
  "institucion": "Multinstitucional",
  "espacio": "1",
  "modalidad": "Formaciones - acompañamiento",
  "frecuencia": "Mensual",
  "sesiones": "Cada mes una jornada",
  "municipio": "La Ceja del Tambo",
  "primaria": 0,
  "secundaria": 0,
  "docentes": 20,
  "estudiantes": 20,
  "horario": "Ver horario general",
  "persona": "Dolly Montoya",
  "estado": "fechas a confirmar"
}, {
  "id": "P62",
  "programa": "HPV",
  "proyecto": "La Ceja del Tambo",
  "aliado": "La Ceja del Tambo",
  "institucion": "IE Concejo Municipal",
  "espacio": "1",
  "modalidad": "Bootcamp",
  "frecuencia": "6 Jornadas de 5 horas",
  "sesiones": "Cada mes una jornada",
  "municipio": "La Ceja del Tambo",
  "primaria": 0,
  "secundaria": 66,
  "docentes": 0,
  "estudiantes": 66,
  "horario": "Ver horario general",
  "persona": "Dolly Montoya",
  "estado": "Fechas acordadas"
}, {
  "id": "P63",
  "programa": "HPV",
  "proyecto": "La Ceja del Tambo",
  "aliado": "La Ceja del Tambo",
  "institucion": "IE Monseñor Alfonso Uribe J",
  "espacio": "1",
  "modalidad": "Bootcamp",
  "frecuencia": "6 Jornadas de 5 horas",
  "sesiones": "Cada mes una jornada",
  "municipio": "La Ceja del Tambo",
  "primaria": 0,
  "secundaria": 45,
  "docentes": 0,
  "estudiantes": 45,
  "horario": "Ver horario general",
  "persona": "Dolly Montoya",
  "estado": "Fechas acordadas"
}, {
  "id": "P64",
  "programa": "HPV",
  "proyecto": "La Ceja del Tambo",
  "aliado": "La Ceja del Tambo",
  "institucion": "IE Bernardo Uribe Londoño",
  "espacio": "1",
  "modalidad": "Bootcamp",
  "frecuencia": "6 Jornadas de 5 horas",
  "sesiones": "Cada mes una jornada",
  "municipio": "La Ceja del Tambo",
  "primaria": 0,
  "secundaria": 42,
  "docentes": 0,
  "estudiantes": 42,
  "horario": "Ver horario general",
  "persona": "Dolly Montoya",
  "estado": "Fechas acordadas"
}, {
  "id": "P65",
  "programa": "Inglés",
  "proyecto": "El Retiro",
  "aliado": "El Retiro",
  "institucion": "Centro de formación Pepe Botero",
  "espacio": "1",
  "modalidad": "Clubes",
  "frecuencia": "Semanal",
  "sesiones": "1.5 horas por club",
  "municipio": "El Retiro",
  "primaria": 25,
  "secundaria": 75,
  "docentes": 0,
  "estudiantes": 100,
  "horario": "Ver horario general",
  "persona": "Nicolás Tamayo - Alexander García",
  "estado": "En ejecución"
}, {
  "id": "P66",
  "programa": "Robótica",
  "proyecto": "El Retiro",
  "aliado": "El Retiro",
  "institucion": "Centro de formación Pepe Botero",
  "espacio": "1",
  "modalidad": "Clubes",
  "frecuencia": "Semanal",
  "sesiones": "2 horas por Club",
  "municipio": "El Retiro",
  "primaria": 15,
  "secundaria": 10,
  "docentes": 0,
  "estudiantes": 25,
  "horario": "Sábado de 10a.m. a 12m.",
  "persona": "Liliana Velásquez",
  "estado": "En ejecución"
}, {
  "id": "P67",
  "programa": "TeachLabs",
  "proyecto": "Nuquí Chocó",
  "aliado": "Nuquí Chocó",
  "institucion": "IE Ecoturística Litoral Pacifico",
  "espacio": "1",
  "modalidad": "Seguimiento",
  "frecuencia": "Semestral",
  "sesiones": "2 viajes al año",
  "municipio": "Nuquí",
  "primaria": 0,
  "secundaria": 0,
  "docentes": 10,
  "estudiantes": 10,
  "horario": "Ver horario general",
  "persona": "Sergio Hernández",
  "estado": "Sin horario definido"
}, {
  "id": "P68",
  "programa": "TeachLabs",
  "proyecto": "Barbosa",
  "aliado": "Barbosa",
  "institucion": "Espacio a convenir (Formato Microcentros)",
  "espacio": "1",
  "modalidad": "Formaciones - acompañamiento",
  "frecuencia": "Cuatro al año",
  "sesiones": "",
  "municipio": "Barbosa",
  "primaria": 0,
  "secundaria": 0,
  "docentes": 20,
  "estudiantes": 20,
  "horario": "Ver horario general",
  "persona": "Manuela Zuluaga",
  "estado": "Fechas sin acordar"
}, {
  "id": "P69",
  "programa": "HSE",
  "proyecto": "Barbosa",
  "aliado": "Barbosa",
  "institucion": "IER Yarumito",
  "espacio": "1",
  "modalidad": "Bootcamp",
  "frecuencia": "2 Jornadas para el año",
  "sesiones": "2 horas por grado",
  "municipio": "Barbosa",
  "primaria": 20,
  "secundaria": 0,
  "docentes": 0,
  "estudiantes": 20,
  "horario": "Ver horario general",
  "persona": "Sara Arias",
  "estado": "Fechas sin acordar"
}, {
  "id": "P70",
  "programa": "HSE",
  "proyecto": "Barbosa",
  "aliado": "Barbosa",
  "institucion": "IE Luis Eduardo Arias Reinel",
  "espacio": "1",
  "modalidad": "Bootcamp",
  "frecuencia": "2 Jornadas para el año",
  "sesiones": "2 horas por grado",
  "municipio": "Barbosa",
  "primaria": 246,
  "secundaria": 0,
  "docentes": 0,
  "estudiantes": 246,
  "horario": "Ver horario general",
  "persona": "Sara Arias",
  "estado": "Fechas sin acordar"
}, {
  "id": "P71",
  "programa": "HSE",
  "proyecto": "Barbosa",
  "aliado": "Barbosa",
  "institucion": "IE Luis Eduardo Arias Reinel Docentes",
  "espacio": "1",
  "modalidad": "Bootcamp",
  "frecuencia": "4 Jornadas para el año",
  "sesiones": "2 horas por grado",
  "municipio": "Barbosa",
  "primaria": 0,
  "secundaria": 0,
  "docentes": 0,
  "estudiantes": 0,
  "horario": "",
  "persona": "Sara Arias",
  "estado": ""
}, {
  "id": "P72",
  "programa": "HSE",
  "proyecto": "Barbosa",
  "aliado": "Barbosa",
  "institucion": "IER Yarumito Docentes",
  "espacio": "1",
  "modalidad": "Bootcamp",
  "frecuencia": "4 Jornadas para el año",
  "sesiones": "2 horas por grado",
  "municipio": "Barbosa",
  "primaria": 0,
  "secundaria": 0,
  "docentes": 0,
  "estudiantes": 0,
  "horario": "",
  "persona": "Sara Arias",
  "estado": ""
}, {
  "id": "P73",
  "programa": "HSE",
  "proyecto": "Barbosa",
  "aliado": "Barbosa",
  "institucion": "IE Luis Eduardo Arias Reinel",
  "espacio": "1",
  "modalidad": "Bootcamp",
  "frecuencia": "4 Jornadas para el año",
  "sesiones": "2 horas por grado",
  "municipio": "Barbosa",
  "primaria": 0,
  "secundaria": 0,
  "docentes": 0,
  "estudiantes": 0,
  "horario": "",
  "persona": "Sara Arias",
  "estado": ""
}, {
  "id": "P74",
  "programa": "HSE",
  "proyecto": "Barbosa",
  "aliado": "Barbosa",
  "institucion": "IER Yarumito Padres de familia",
  "espacio": "1",
  "modalidad": "Bootcamp",
  "frecuencia": "4 Jornadas para el año",
  "sesiones": "2 horas por grado",
  "municipio": "Barbosa",
  "primaria": 0,
  "secundaria": 0,
  "docentes": 0,
  "estudiantes": 0,
  "horario": "",
  "persona": "Sara Arias",
  "estado": ""
}, {
  "id": "P75",
  "programa": "HSE",
  "proyecto": "Barbosa",
  "aliado": "Barbosa",
  "institucion": "IER Yarumito",
  "espacio": "1",
  "modalidad": "Bootcamp",
  "frecuencia": "8 jornadas de dos horas por grado",
  "sesiones": "2 horas por grado",
  "municipio": "Barbosa",
  "primaria": 20,
  "secundaria": 0,
  "docentes": 0,
  "estudiantes": 20,
  "horario": "Ver horario general",
  "persona": "Sara Arias",
  "estado": "Fechas sin acordar"
}, {
  "id": "P76",
  "programa": "HSE",
  "proyecto": "Barbosa",
  "aliado": "Barbosa",
  "institucion": "IE Luis Eduardo Arias Reinel",
  "espacio": "1",
  "modalidad": "Bootcamp",
  "frecuencia": "8 jornadas de dos horas por grado",
  "sesiones": "4 veces por año",
  "municipio": "Barbosa",
  "primaria": 84,
  "secundaria": 0,
  "docentes": 0,
  "estudiantes": 84,
  "horario": "Ver horario general",
  "persona": "Sara Arias",
  "estado": "Fechas sin acordar"
}, {
  "id": "P77",
  "programa": "Robótica",
  "proyecto": "Fundación Quintana",
  "aliado": "Fundación Quintana",
  "institucion": "IE Llano de Córdoba",
  "espacio": "1",
  "modalidad": "Clubes",
  "frecuencia": "Semanal",
  "sesiones": "2 horas por Club",
  "municipio": "Remedios",
  "primaria": 25,
  "secundaria": 0,
  "docentes": 0,
  "estudiantes": 25,
  "horario": "Ver horario general",
  "persona": "",
  "estado": ""
}, {
  "id": "P78",
  "programa": "Robótica",
  "proyecto": "Fundación Quintana",
  "aliado": "Fundación Quintana",
  "institucion": "IE Llano de Córdoba",
  "espacio": "1",
  "modalidad": "Clubes",
  "frecuencia": "Semanal",
  "sesiones": "2 horas por Club",
  "municipio": "Remedios",
  "primaria": 25,
  "secundaria": 0,
  "docentes": 0,
  "estudiantes": 25,
  "horario": "Ver horario general",
  "persona": "",
  "estado": ""
}, {
  "id": "P79",
  "programa": "Robótica",
  "proyecto": "Fundación Quintana",
  "aliado": "Fundación Quintana",
  "institucion": "IE Llano de Córdoba",
  "espacio": "1",
  "modalidad": "Clubes",
  "frecuencia": "Semanal",
  "sesiones": "2 horas por Club",
  "municipio": "Remedios",
  "primaria": 25,
  "secundaria": 0,
  "docentes": 0,
  "estudiantes": 25,
  "horario": "Ver horario general",
  "persona": "",
  "estado": ""
}, {
  "id": "P80",
  "programa": "Robótica",
  "proyecto": "Fundación Quintana",
  "aliado": "Fundación Quintana",
  "institucion": "IE Llano de Córdoba",
  "espacio": "1",
  "modalidad": "Clubes",
  "frecuencia": "Semanal",
  "sesiones": "2 horas por Club",
  "municipio": "Remedios",
  "primaria": 25,
  "secundaria": 0,
  "docentes": 0,
  "estudiantes": 25,
  "horario": "Ver horario general",
  "persona": "",
  "estado": ""
}, {
  "id": "P81",
  "programa": "Robótica",
  "proyecto": "Fundación Quintana",
  "aliado": "Fundación Quintana",
  "institucion": "IE Llano de Córdoba",
  "espacio": "1",
  "modalidad": "Clubes",
  "frecuencia": "Semanal",
  "sesiones": "2 horas por Club",
  "municipio": "Remedios",
  "primaria": 0,
  "secundaria": 25,
  "docentes": 0,
  "estudiantes": 25,
  "horario": "Ver horario general",
  "persona": "",
  "estado": ""
}, {
  "id": "P82",
  "programa": "Robótica",
  "proyecto": "Fundación Quintana",
  "aliado": "Fundación Quintana",
  "institucion": "IE Llano de Córdoba",
  "espacio": "1",
  "modalidad": "Clubes",
  "frecuencia": "Semanal",
  "sesiones": "2 horas por Club",
  "municipio": "Remedios",
  "primaria": 0,
  "secundaria": 25,
  "docentes": 0,
  "estudiantes": 25,
  "horario": "Ver horario general",
  "persona": "",
  "estado": ""
}, {
  "id": "P83",
  "programa": "Robótica",
  "proyecto": "Fundación Quintana",
  "aliado": "Fundación Quintana",
  "institucion": "IE Llano de Córdoba",
  "espacio": "1",
  "modalidad": "Clubes",
  "frecuencia": "Semanal",
  "sesiones": "2 horas por Club",
  "municipio": "Remedios",
  "primaria": 0,
  "secundaria": 25,
  "docentes": 0,
  "estudiantes": 25,
  "horario": "Ver horario general",
  "persona": "",
  "estado": ""
}, {
  "id": "P84",
  "programa": "Robótica",
  "proyecto": "Fundación Quintana",
  "aliado": "Fundación Quintana",
  "institucion": "IE Llano de Córdoba",
  "espacio": "1",
  "modalidad": "Clubes",
  "frecuencia": "Semanal",
  "sesiones": "2 horas por Club",
  "municipio": "Remedios",
  "primaria": 0,
  "secundaria": 25,
  "docentes": 0,
  "estudiantes": 25,
  "horario": "Ver horario general",
  "persona": "",
  "estado": ""
}, {
  "id": "P85",
  "programa": "Nuevas Tecnologías",
  "proyecto": "Fundación Quintana",
  "aliado": "Fundación Quintana",
  "institucion": "IE Llano de Córdoba",
  "espacio": "1",
  "modalidad": "Clubes",
  "frecuencia": "Semanal",
  "sesiones": "2 horas por Club",
  "municipio": "Remedios",
  "primaria": 25,
  "secundaria": 0,
  "docentes": 0,
  "estudiantes": 25,
  "horario": "Ver horario general",
  "persona": "",
  "estado": ""
}, {
  "id": "P86",
  "programa": "Nuevas Tecnologías",
  "proyecto": "Fundación Quintana",
  "aliado": "Fundación Quintana",
  "institucion": "IE Llano de Córdoba",
  "espacio": "1",
  "modalidad": "Clubes",
  "frecuencia": "Semanal",
  "sesiones": "2 horas por Club",
  "municipio": "Remedios",
  "primaria": 25,
  "secundaria": 0,
  "docentes": 0,
  "estudiantes": 25,
  "horario": "Ver horario general",
  "persona": "",
  "estado": ""
}, {
  "id": "P87",
  "programa": "Nuevas Tecnologías",
  "proyecto": "Fundación Quintana",
  "aliado": "Fundación Quintana",
  "institucion": "IE Llano de Córdoba",
  "espacio": "1",
  "modalidad": "Clubes",
  "frecuencia": "Semanal",
  "sesiones": "2 horas por Club",
  "municipio": "Remedios",
  "primaria": 25,
  "secundaria": 0,
  "docentes": 0,
  "estudiantes": 25,
  "horario": "Ver horario general",
  "persona": "",
  "estado": ""
}, {
  "id": "P88",
  "programa": "Nuevas Tecnologías",
  "proyecto": "Fundación Quintana",
  "aliado": "Fundación Quintana",
  "institucion": "IE Llano de Córdoba",
  "espacio": "1",
  "modalidad": "Clubes",
  "frecuencia": "Semanal",
  "sesiones": "2 horas por Club",
  "municipio": "Remedios",
  "primaria": 25,
  "secundaria": 0,
  "docentes": 0,
  "estudiantes": 25,
  "horario": "Ver horario general",
  "persona": "",
  "estado": ""
}, {
  "id": "P89",
  "programa": "Nuevas Tecnologías",
  "proyecto": "Fundación Quintana",
  "aliado": "Fundación Quintana",
  "institucion": "IE Llano de Córdoba",
  "espacio": "1",
  "modalidad": "Clubes",
  "frecuencia": "Semanal",
  "sesiones": "2 horas por Club",
  "municipio": "Remedios",
  "primaria": 0,
  "secundaria": 25,
  "docentes": 0,
  "estudiantes": 25,
  "horario": "Ver horario general",
  "persona": "",
  "estado": ""
}, {
  "id": "P90",
  "programa": "Nuevas Tecnologías",
  "proyecto": "Fundación Quintana",
  "aliado": "Fundación Quintana",
  "institucion": "IE Llano de Córdoba",
  "espacio": "1",
  "modalidad": "Clubes",
  "frecuencia": "Semanal",
  "sesiones": "2 horas por Club",
  "municipio": "Remedios",
  "primaria": 0,
  "secundaria": 25,
  "docentes": 0,
  "estudiantes": 25,
  "horario": "Ver horario general",
  "persona": "",
  "estado": ""
}, {
  "id": "P91",
  "programa": "Nuevas Tecnologías",
  "proyecto": "Fundación Quintana",
  "aliado": "Fundación Quintana",
  "institucion": "IE Llano de Córdoba",
  "espacio": "1",
  "modalidad": "Clubes",
  "frecuencia": "Semanal",
  "sesiones": "2 horas por Club",
  "municipio": "Remedios",
  "primaria": 0,
  "secundaria": 25,
  "docentes": 0,
  "estudiantes": 25,
  "horario": "Ver horario general",
  "persona": "",
  "estado": ""
}, {
  "id": "P92",
  "programa": "Nuevas Tecnologías",
  "proyecto": "Fundación Quintana",
  "aliado": "Fundación Quintana",
  "institucion": "IE Llano de Córdoba",
  "espacio": "1",
  "modalidad": "Clubes",
  "frecuencia": "Semanal",
  "sesiones": "2 horas por Club",
  "municipio": "Remedios",
  "primaria": 0,
  "secundaria": 25,
  "docentes": 0,
  "estudiantes": 25,
  "horario": "Ver horario general",
  "persona": "",
  "estado": ""
}, {
  "id": "P93",
  "programa": "TeachLabs",
  "proyecto": "Fundación Quintana",
  "aliado": "Fundación Quintana",
  "institucion": "IE Llano de Córdoba",
  "espacio": "1",
  "modalidad": "Bootcamp",
  "frecuencia": "A definir",
  "sesiones": "6 a 4 Horas por bootcamp",
  "municipio": "Remedios",
  "primaria": 0,
  "secundaria": 0,
  "docentes": 28,
  "estudiantes": 28,
  "horario": "Ver horario general",
  "persona": "",
  "estado": ""
}, {
  "id": "P94",
  "programa": "HSE",
  "proyecto": "Fundación Quintana",
  "aliado": "Fundación Quintana",
  "institucion": "IE Llano de Córdoba",
  "espacio": "1",
  "modalidad": "Bootcamp",
  "frecuencia": "8 bootcamp al año",
  "sesiones": "2 horas por grado",
  "municipio": "Remedios",
  "primaria": 0,
  "secundaria": 0,
  "docentes": 0,
  "estudiantes": 0,
  "horario": "Ver horario general",
  "persona": "",
  "estado": ""
}, {
  "id": "P95",
  "programa": "Robótica",
  "proyecto": "Fundación Quintana",
  "aliado": "Fundación Quintana",
  "institucion": "CER El Aporriado",
  "espacio": "1",
  "modalidad": "Clubes",
  "frecuencia": "Semanal",
  "sesiones": "2 horas por Club",
  "municipio": "Segovia",
  "primaria": 32,
  "secundaria": 0,
  "docentes": 0,
  "estudiantes": 32,
  "horario": "Ver horario general",
  "persona": "",
  "estado": ""
}, {
  "id": "P96",
  "programa": "Nuevas Tecnologías",
  "proyecto": "Fundación Quintana",
  "aliado": "Fundación Quintana",
  "institucion": "CER El Aporriado",
  "espacio": "1",
  "modalidad": "Clubes",
  "frecuencia": "Semanal",
  "sesiones": "2 horas por Club",
  "municipio": "Segovia",
  "primaria": 32,
  "secundaria": 0,
  "docentes": 0,
  "estudiantes": 32,
  "horario": "Ver horario general",
  "persona": "",
  "estado": ""
}, {
  "id": "P97",
  "programa": "TeachLabs",
  "proyecto": "Fundación Quintana",
  "aliado": "Fundación Quintana",
  "institucion": "CER El Aporriado",
  "espacio": "1",
  "modalidad": "Bootcamp",
  "frecuencia": "A definir",
  "sesiones": "6 a 4 Horas por bootcamp",
  "municipio": "Segovia",
  "primaria": 0,
  "secundaria": 0,
  "docentes": 2,
  "estudiantes": 2,
  "horario": "Ver horario general",
  "persona": "",
  "estado": ""
}, {
  "id": "P98",
  "programa": "HSE",
  "proyecto": "Fundación Quintana",
  "aliado": "Fundación Quintana",
  "institucion": "CER El Aporriado",
  "espacio": "1",
  "modalidad": "Bootcamp",
  "frecuencia": "Bootcamp a definir",
  "sesiones": "2 horas por grado",
  "municipio": "Remedios",
  "primaria": 32,
  "secundaria": 0,
  "docentes": 0,
  "estudiantes": 32,
  "horario": "Ver horario general",
  "persona": "",
  "estado": ""
}, {
  "id": "P99",
  "programa": "Nuevas Tecnologías",
  "proyecto": "Coopprogresa",
  "aliado": "Coopprogresa",
  "institucion": "CER Sede la Linda",
  "espacio": "1",
  "modalidad": "Bootcamp",
  "frecuencia": "4 Bootcamp a definir",
  "sesiones": "2 horas por grado",
  "municipio": "Tarso",
  "primaria": 32,
  "secundaria": 0,
  "docentes": 0,
  "estudiantes": 32,
  "horario": "Ver horario general",
  "persona": "",
  "estado": ""
}, {
  "id": "P100",
  "programa": "Nuevas Tecnologías",
  "proyecto": "Coopprogresa",
  "aliado": "Coopprogresa",
  "institucion": "CER Sede la Linda",
  "espacio": "1",
  "modalidad": "Bootcamp",
  "frecuencia": "4 Bootcamp a definir",
  "sesiones": "6 horas por bootcamp",
  "municipio": "Tarso",
  "primaria": 32,
  "secundaria": 0,
  "docentes": 0,
  "estudiantes": 32,
  "horario": "Ver horario general",
  "persona": "",
  "estado": ""
}, {
  "id": "P101",
  "programa": "Robótica",
  "proyecto": "Coopprogresa",
  "aliado": "Coopprogresa",
  "institucion": "CER Sede la Linda",
  "espacio": "1",
  "modalidad": "Bootcamp",
  "frecuencia": "8 Bootcamp a definir",
  "sesiones": "2 horas por grado",
  "municipio": "Tarso",
  "primaria": 32,
  "secundaria": 0,
  "docentes": 0,
  "estudiantes": 32,
  "horario": "Ver horario general",
  "persona": "",
  "estado": ""
}, {
  "id": "P102",
  "programa": "TeachLabs",
  "proyecto": "Coopprogresa",
  "aliado": "Coopprogresa",
  "institucion": "CER Sede la Linda",
  "espacio": "1",
  "modalidad": "Bootcamp",
  "frecuencia": "4 Bootcamp a definir",
  "sesiones": "4 horas por bootcamp",
  "municipio": "Tarso",
  "primaria": 0,
  "secundaria": 0,
  "docentes": 3,
  "estudiantes": 3,
  "horario": "Ver horario general",
  "persona": "",
  "estado": ""
}, {
  "id": "P103",
  "programa": "HSE",
  "proyecto": "Coopprogresa",
  "aliado": "Coopprogresa",
  "institucion": "CER Sede la Linda",
  "espacio": "1",
  "modalidad": "Bootcamp",
  "frecuencia": "1 Bootcamp a definir",
  "sesiones": "2 horas por grado 3°,4° y 5°",
  "municipio": "Tarso",
  "primaria": 32,
  "secundaria": 0,
  "docentes": 3,
  "estudiantes": 35,
  "horario": "Ver horario general",
  "persona": "",
  "estado": ""
}, {
  "id": "P104",
  "programa": "Nuevas Tecnologías",
  "proyecto": "Coopprogresa",
  "aliado": "Coopprogresa",
  "institucion": "IE Sede la Capilla",
  "espacio": "1",
  "modalidad": "Bootcamp",
  "frecuencia": "2 Bootcamp a definir",
  "sesiones": "2 horas por grado",
  "municipio": "El Bagre",
  "primaria": 24,
  "secundaria": 21,
  "docentes": 0,
  "estudiantes": 45,
  "horario": "Ver horario general",
  "persona": "",
  "estado": ""
}, {
  "id": "P105",
  "programa": "Nuevas Tecnologías",
  "proyecto": "Coopprogresa",
  "aliado": "Coopprogresa",
  "institucion": "IE Sede la Capilla",
  "espacio": "1",
  "modalidad": "Clubes",
  "frecuencia": "6 Bootcamp a definir",
  "sesiones": "6 horas por bootcamp",
  "municipio": "El Bagre",
  "primaria": 24,
  "secundaria": 21,
  "docentes": 0,
  "estudiantes": 45,
  "horario": "Ver horario general",
  "persona": "",
  "estado": ""
}, {
  "id": "P106",
  "programa": "Robótica",
  "proyecto": "Coopprogresa",
  "aliado": "Coopprogresa",
  "institucion": "IE Sede la Capilla",
  "espacio": "1",
  "modalidad": "Clubes",
  "frecuencia": "8 Bootcamp a definir",
  "sesiones": "2 horas por grado",
  "municipio": "El Bagre",
  "primaria": 24,
  "secundaria": 21,
  "docentes": 0,
  "estudiantes": 45,
  "horario": "Ver horario general",
  "persona": "",
  "estado": ""
}, {
  "id": "P107",
  "programa": "TeachLabs",
  "proyecto": "Coopprogresa",
  "aliado": "Coopprogresa",
  "institucion": "IE Sede la Capilla",
  "espacio": "1",
  "modalidad": "Clubes",
  "frecuencia": "8 Bootcamp a definir",
  "sesiones": "4 horas por bootcamp",
  "municipio": "El Bagre",
  "primaria": 0,
  "secundaria": 0,
  "docentes": 2,
  "estudiantes": 2,
  "horario": "Ver horario general",
  "persona": "",
  "estado": ""
}, {
  "id": "P108",
  "programa": "HSE",
  "proyecto": "Coopprogresa",
  "aliado": "Coopprogresa",
  "institucion": "IE Sede la Capilla",
  "espacio": "1",
  "modalidad": "Clubes",
  "frecuencia": "1 Bootcamp a definir",
  "sesiones": "2 horas por grado 3°,4° y 5°",
  "municipio": "El Bagre",
  "primaria": 24,
  "secundaria": 21,
  "docentes": 2,
  "estudiantes": 47,
  "horario": "Ver horario general",
  "persona": "",
  "estado": ""
}, {
  "id": "P109",
  "programa": "Nuevas Tecnologías",
  "proyecto": "Coopprogresa",
  "aliado": "Coopprogresa",
  "institucion": "IE sede la Troja",
  "espacio": "1",
  "modalidad": "Bootcamp",
  "frecuencia": "4 Bootcamp a definir",
  "sesiones": "2 horas por grado",
  "municipio": "Quibdó",
  "primaria": 12,
  "secundaria": 0,
  "docentes": 0,
  "estudiantes": 12,
  "horario": "Ver horario general",
  "persona": "",
  "estado": ""
}, {
  "id": "P110",
  "programa": "Nuevas Tecnologías",
  "proyecto": "Coopprogresa",
  "aliado": "Coopprogresa",
  "institucion": "IE sede la Troja",
  "espacio": "1",
  "modalidad": "Clubes",
  "frecuencia": "4 Bootcamp a definir",
  "sesiones": "6 horas por bootcamp",
  "municipio": "Quibdó",
  "primaria": 12,
  "secundaria": 0,
  "docentes": 0,
  "estudiantes": 12,
  "horario": "Ver horario general",
  "persona": "",
  "estado": ""
}, {
  "id": "P111",
  "programa": "Robótica",
  "proyecto": "Coopprogresa",
  "aliado": "Coopprogresa",
  "institucion": "IE sede la Troja",
  "espacio": "1",
  "modalidad": "Clubes",
  "frecuencia": "8 Bootcamp a definir",
  "sesiones": "2 horas por grado",
  "municipio": "Quibdó",
  "primaria": 12,
  "secundaria": 0,
  "docentes": 0,
  "estudiantes": 12,
  "horario": "Ver horario general",
  "persona": "",
  "estado": ""
}, {
  "id": "P112",
  "programa": "TeachLabs",
  "proyecto": "Coopprogresa",
  "aliado": "Coopprogresa",
  "institucion": "IE sede la Troja",
  "espacio": "1",
  "modalidad": "Clubes",
  "frecuencia": "2 Bootcamp a definir",
  "sesiones": "4 horas por bootcamp",
  "municipio": "Quibdó",
  "primaria": 0,
  "secundaria": 0,
  "docentes": 1,
  "estudiantes": 1,
  "horario": "Ver horario general",
  "persona": "",
  "estado": ""
}, {
  "id": "P113",
  "programa": "HSE",
  "proyecto": "Coopprogresa",
  "aliado": "Coopprogresa",
  "institucion": "IE sede la Troja",
  "espacio": "1",
  "modalidad": "Clubes",
  "frecuencia": "1 Bootcamp a definir",
  "sesiones": "2 horas por grado 3°,4° y 5°",
  "municipio": "Quibdó",
  "primaria": 12,
  "secundaria": 0,
  "docentes": 1,
  "estudiantes": 13,
  "horario": "Ver horario general",
  "persona": "",
  "estado": ""
}, {
  "id": "P114",
  "programa": "Nuevas Tecnologías",
  "proyecto": "Coopprogresa",
  "aliado": "Coopprogresa",
  "institucion": "IE Sede R de Panamá",
  "espacio": "1",
  "modalidad": "Bootcamp",
  "frecuencia": "2 Bootcamp a definir",
  "sesiones": "2 horas por grado",
  "municipio": "Quibdó",
  "primaria": 75,
  "secundaria": 50,
  "docentes": 0,
  "estudiantes": 125,
  "horario": "Ver horario general",
  "persona": "",
  "estado": ""
}, {
  "id": "P115",
  "programa": "Nuevas Tecnologías",
  "proyecto": "Coopprogresa",
  "aliado": "Coopprogresa",
  "institucion": "IE Sede R de Panamá",
  "espacio": "1",
  "modalidad": "Clubes",
  "frecuencia": "6 Bootcamp a definir",
  "sesiones": "6 horas por bootcamp",
  "municipio": "Quibdó",
  "primaria": 75,
  "secundaria": 50,
  "docentes": 0,
  "estudiantes": 125,
  "horario": "Ver horario general",
  "persona": "",
  "estado": ""
}, {
  "id": "P116",
  "programa": "Robótica",
  "proyecto": "Coopprogresa",
  "aliado": "Coopprogresa",
  "institucion": "IE Sede R de Panamá",
  "espacio": "1",
  "modalidad": "Clubes",
  "frecuencia": "8 Bootcamp a definir",
  "sesiones": "2 horas por grado",
  "municipio": "Quibdó",
  "primaria": 75,
  "secundaria": 50,
  "docentes": 0,
  "estudiantes": 125,
  "horario": "Ver horario general",
  "persona": "",
  "estado": ""
}, {
  "id": "P117",
  "programa": "TeachLabs",
  "proyecto": "Coopprogresa",
  "aliado": "Coopprogresa",
  "institucion": "IE Sede R de Panamá",
  "espacio": "1",
  "modalidad": "Clubes",
  "frecuencia": "4 Bootcamp a definir",
  "sesiones": "4 horas por bootcamp",
  "municipio": "Quibdó",
  "primaria": 0,
  "secundaria": 0,
  "docentes": 18,
  "estudiantes": 18,
  "horario": "Ver horario general",
  "persona": "",
  "estado": ""
}, {
  "id": "P118",
  "programa": "TeachLabs",
  "proyecto": "Coopprogresa",
  "aliado": "Coopprogresa",
  "institucion": "IE Sede R de Panamá",
  "espacio": "1",
  "modalidad": "Formaciones - acompañamiento",
  "frecuencia": "18 inmersiones",
  "sesiones": "1 hora a convenir",
  "municipio": "Quibdó",
  "primaria": 0,
  "secundaria": 0,
  "docentes": 18,
  "estudiantes": 18,
  "horario": "",
  "persona": "",
  "estado": ""
}, {
  "id": "P119",
  "programa": "HSE",
  "proyecto": "Coopprogresa",
  "aliado": "Coopprogresa",
  "institucion": "IE Sede R de Panamá",
  "espacio": "1",
  "modalidad": "Clubes",
  "frecuencia": "1 Bootcamp a definir",
  "sesiones": "2 horas por grado 3°,4° y 5°",
  "municipio": "Quibdó",
  "primaria": 75,
  "secundaria": 50,
  "docentes": 18,
  "estudiantes": 143,
  "horario": "Ver horario general",
  "persona": "",
  "estado": ""
}];

/* ===== Cambios de equipo horneados (sep-2026) =====
   Los usa la migración de estado guardado en Platform.jsx para que el equipo
   persistido en el navegador coincida con el listado desplegado.
   EQUIPO_VARIANTES mapea la ortografía real del campo `persona` de las
   asignaciones (escrito a mano, no coincide con el listado) a su destino:
   un nombre nuevo, o null para dejar la asignación sin responsable. */
window.EQUIPO_BAJAS = ['Miguel Rubio', 'Annie Josty', 'Isabella Houston', 'Maksymilian Szat', 'Jorge Marín', 'Daniel Pérez', 'Andrés Aristizábal', 'Santiago Duque', 'Mateo Cardona', 'Melissa Tapasco', 'Alejandro Guarín', 'Luis Meza',
// 23-09-2026: sigue con cuenta de ingreso, pero no se monitorea como profesional.
'Yuri Torres'];
window.EQUIPO_RENOMBRADOS = {
  'Manuela Mazo': 'Manuela Zuluaga',
  'Emir Pérez': 'Sebastián Mejía Grisales'
};
/* Plazas que la Dirección asignó a los docentes que ingresan. Se aplican
   sobre asignaciones de Inglés que quedaron sin responsable. */
window.EQUIPO_ASIGNACIONES_NUEVAS = [{
  inst: 'Marina Orth',
  muni: 'Medellín',
  prog: 'Inglés',
  persona: 'Angus McDonald'
}, {
  inst: 'IE Santa María',
  muni: 'El Carmen de Viboral',
  prog: 'Inglés',
  persona: 'Lasania Heath'
}, {
  inst: 'IE La Aurora',
  muni: 'El Carmen de Viboral',
  prog: 'Inglés',
  persona: 'Jana Gul'
}, {
  inst: 'Biblioteca Mpal',
  muni: 'El Carmen de Viboral',
  prog: 'Inglés',
  persona: 'Lasania Heath'
}];
window.EQUIPO_VARIANTES = {
  'maksymilian m': null,
  'anneleie josty': null,
  'annelie josty': null,
  'isabella houston': null,
  'isabella houston y annelie josty': null,
  'manuela mazo': 'Manuela Zuluaga',
  'emir perez': 'Sebastián Mejía Grisales',
  'anika heinrich': 'Annika Heinrich'
};
const PROFESIONALES_RAW = [{
  "nombre": "Sergio Hernández",
  "rol": "Coordinador Proyectos",
  "residencia": "El Carmen de Viboral",
  "programas": ["TeachLabs"],
  "proyectos": ["P67"],
  "municipios": ["Nuquí"]
}, {
  "nombre": "Sofia Barrios",
  "rol": "Coordinadora Académica / TeachLabs",
  "residencia": "Medellín",
  "programas": ["TeachLabs"],
  "proyectos": [],
  "municipios": []
}, {
  "nombre": "Santiago Galeano",
  "rol": "Coordinador de Robótica y Nuevas Tecnologías",
  "residencia": "El Carmen de Viboral",
  "programas": ["Robótica", "Nuevas Tecnologías"],
  "proyectos": [],
  "municipios": []
}, {
  "nombre": "Nicolás Tamayo",
  "rol": "Coordinador Inglés",
  "residencia": "Medellín",
  "programas": ["Inglés"],
  "proyectos": ["P65"],
  "municipios": ["El Retiro"]
}, {
  "nombre": "Yuri Torres",
  "rol": "Coordinadora Administrativa y Financiera",
  "residencia": "Medellín",
  "programas": [],
  "proyectos": [],
  "municipios": []
}, {
  "nombre": "Sofía Muñoz",
  "rol": "Coordinadora de Habilidades para la Vida y Socioemocionales",
  "residencia": "",
  "programas": ["HSE", "HPV"],
  "proyectos": [],
  "municipios": []
}, {
  "nombre": "Luisa Vélez",
  "rol": "Coordinadora de Comunicaciones",
  "residencia": "Medellín",
  "programas": [],
  "proyectos": [],
  "municipios": []
}, {
  "nombre": "Jorge Gutiérrez",
  "rol": "Docente Robótica",
  "residencia": "Medellín",
  "programas": ["Robótica"],
  "proyectos": ["I.E. Francisco Antonio Zea"],
  "municipios": ["Medellín"]
}, {
  "nombre": "Liliana Velásquez",
  "rol": "Docente Nuevas Tecnologías / Robótica",
  "residencia": "Oriente",
  "programas": ["Robótica"],
  "proyectos": ["P24", "P25", "P26", "P46", "P47", "P48", "P66"],
  "municipios": ["El Carmen de Viboral", "La Ceja del Tambo", "El Retiro"]
}, {
  "nombre": "Alexander García",
  "rol": "Docente Inglés",
  "residencia": "El Carmen de Viboral",
  "programas": ["Inglés"],
  "proyectos": ["P20", "P21", "P65"],
  "municipios": ["El Carmen de Viboral", "El Retiro"]
}, {
  "nombre": "Annika Heinrich",
  "rol": "Voluntaria Inglés",
  "residencia": "Medellín",
  "programas": ["Inglés"],
  "proyectos": ["P7", "P8"],
  "municipios": ["Medellín"]
}, {
  "nombre": "Dolly Montoya",
  "rol": "Docente HSE / HPV",
  "residencia": "Rionegro",
  "programas": ["HPV", "HSE"],
  "proyectos": ["P6", "P39", "P40", "P41", "P43", "P44", "P59", "P60", "P61", "P62", "P63", "P64"],
  "municipios": ["Medellín", "El Carmen de Viboral", "La Ceja del Tambo"]
}, {
  "nombre": "Sara Arias",
  "rol": "Docente HSE / HPV",
  "residencia": "Barbosa",
  "programas": ["HPV", "HSE"],
  "proyectos": ["P10", "P69", "P70", "P71", "P72", "P73", "P74", "P75", "P76"],
  "municipios": ["Medellín", "Barbosa"]
}, {
  "nombre": "Sebastián Mejía Grisales",
  "rol": "Docente Robótica / Nuevas Tecnologías",
  "residencia": "Quibdó",
  "programas": ["Robótica", "Nuevas Tecnologías"],
  "proyectos": [],
  "municipios": ["Quibdó", "Tarso", "El Bagre"]
}, {
  "nombre": "Manuela Zuluaga",
  "rol": "Docente TeachLabs",
  "residencia": "Medellín",
  "programas": ["TeachLabs", "Nuevas Tecnologías"],
  "proyectos": ["P5", "P11", "P38", "P58", "P68"],
  "municipios": ["Medellín", "El Carmen de Viboral", "La Ceja del Tambo", "Barbosa"]
}, {
  "nombre": "Valeria Escobar",
  "rol": "Docente Nuevas Tecnologías",
  "residencia": "Medellín",
  "programas": ["Nuevas Tecnologías"],
  "proyectos": ["P4", "P14", "P29", "P30", "P31", "P32", "P33", "P34", "P35", "P36", "P37", "P50", "P51", "P52", "P53", "P54", "P55", "P56", "P57"],
  "municipios": ["Medellín", "El Carmen de Viboral", "La Ceja del Tambo"]
}, {
  "nombre": "Andrés Alzate",
  "rol": "Docente Robótica",
  "residencia": "El Carmen de Viboral",
  "programas": ["Robótica"],
  "proyectos": ["P23", "P24", "P25", "P28", "P45"],
  "municipios": ["El Carmen de Viboral", "La Ceja del Tambo"]
}, {
  "nombre": "Gabriel Vélez",
  "rol": "Docente Robótica (Clubes Medellín)",
  "residencia": "Medellín",
  "programas": ["Robótica"],
  "proyectos": ["I.E. Ciudad Don Bosco", "I.E. Pascual Bravo", "I.E. Tulio Botero", "I.E. Tomás Carrasquilla"],
  "municipios": ["Medellín"]
}, {
  "nombre": "Lasania Heath",
  "rol": "Docente Inglés",
  "residencia": "El Carmen de Viboral",
  "programas": ["Inglés"],
  "municipios": ["El Carmen de Viboral"],
  "proyectos": []
}, {
  "nombre": "Angus McDonald",
  "rol": "Docente Inglés",
  "residencia": "Medellín",
  "programas": ["Inglés"],
  "municipios": ["Medellín"],
  "proyectos": []
}, {
  "nombre": "Jana Gul",
  "rol": "Docente Inglés",
  "residencia": "El Carmen de Viboral",
  "programas": ["Inglés"],
  "municipios": ["El Carmen de Viboral"],
  "proyectos": []
}, {
  "nombre": "Mateo Rodríguez",
  "rol": "Docente TCREA Labs",
  "residencia": "Remedios",
  "programas": ["Robótica", "Nuevas Tecnologías", "TeachLabs"],
  "municipios": ["Remedios", "Segovia"],
  "proyectos": []
}];

/* Jornada semanal legal en Colombia (Ley 2101 de 2021): 42 horas.
   Es el tope contractual, no una estimación: toda carga que lo supere es
   sobrecarga y debe verse como tal, no absorberse en silencio. */
const JORNADA_SEMANAL = 42;

// Base hour allocation per professional per category (synthesized heuristic).
// Cada distribución suma exactamente JORNADA_SEMANAL.
function defaultHoursFor(role) {
  // role-aware default
  const r = (role || '').toLowerCase();
  const isCoord = r.includes('coord') || r.includes('direcc') || r.includes('comunic');
  if (isCoord) {
    return {
      formacion: 6,
      desplaza: 3,
      formInterna: 4,
      planeacion: 14,
      iniciativas: 6,
      reporte: 6,
      libres: 3
    };
  }
  if (r.includes('volunt')) {
    return {
      formacion: 14,
      desplaza: 4,
      formInterna: 2,
      planeacion: 14,
      iniciativas: 2,
      reporte: 4,
      libres: 2
    };
  }
  return {
    formacion: 18,
    desplaza: 5,
    formInterna: 3,
    planeacion: 9,
    iniciativas: 2,
    reporte: 3,
    libres: 2
  };
}

// Compute stats
// OJO con la semántica de "proyectos": cada fila de `projects` es una
// ASIGNACIÓN (institución × programa), NO un proyecto. El Carmen de Viboral,
// por ejemplo, tiene 29 asignaciones pero es UN solo proyecto formalizado.
//   proyectos    = proyectos formalizados distintos (via PARRILLA_TO_FORMAL)
//   asignaciones = número de filas (lo que antes se llamaba, mal, "proyectos")
// Municipios seleccionables: los 11 con operación inicial (MUNI_COORDS) más
// todos los que tienen polígono en el mapa, para poder abrir un proyecto en un
// municipio nuevo y que se resalte y se cuente igual que los demás.
// Nombre de presentación de un municipio del mapa. FUENTE ÚNICA: la usan el
// desplegable de los formularios y el alias con el que el mapa decide qué
// polígono resaltar. Si divergen, el municipio se cuenta pero no se ilumina.
// Las preposiciones van en minúscula, como en los nombres ya curados
// ("El Carmen de Viboral", "La Ceja del Tambo").
const MUNI_MINUSCULAS = new Set(['de', 'del', 'la', 'las', 'los', 'el', 'y']);
function muniTitleCase(s) {
  return (s || '').toLowerCase().split(/(\s+|-)/).map((w, i) => {
    if (/^(\s+|-)$/.test(w) || !w) return w;
    if (i > 0 && MUNI_MINUSCULAS.has(w)) return w;
    return w.charAt(0).toUpperCase() + w.slice(1);
  }).join('');
}
function muniDisplayName(f) {
  if (!f) return '';
  return f.a || muniTitleCase(f.n);
}
function municipiosDisponibles() {
  const base = Object.keys(window.MUNI_COORDS || {});
  const geo = window.GEO_AC;
  if (!geo || !geo.features) return base;
  const set = new Set(base);
  geo.features.forEach(f => {
    const n = muniDisplayName(f);
    if (n) set.add(n);
  });
  return [...set].sort((a, b) => a.localeCompare(b, 'es'));
}
Object.assign(window, {
  muniTitleCase,
  muniDisplayName,
  municipiosDisponibles
});

// Cobertura planeada de una asignación, separada: `estudiantes` suele traer
// primaria + secundaria + docentes. Docentes no son estudiantes (TeachLabs, HSE).
function coberturaAsignacion(p) {
  const doc = +p.docentes || 0;
  const est = (+p.primaria || 0) + (+p.secundaria || 0) || Math.max(0, (+p.estudiantes || 0) - doc);
  return {
    estudiantes: est,
    docentes: doc
  };
}
window.coberturaAsignacion = coberturaAsignacion;

/* Profesionales: UNA sola regla para todo el sitio (22-10-2026).
   · personasDeAsignacion: nombres reales del campo «persona» (separa «A y B»,
     descarta «A definir», «Sin asignar»…).
   · programasDeProfesional: programas de su ficha + los de sus asignaciones
     vigentes (no cerradas y dentro de las fechas del proyecto).
   Antes Programas contaba el texto crudo de todas las asignaciones (incluidas
   las cerradas, «A y B» como una sola persona) y no coincidía con Profesionales. */
const nkPers = s => String(s || '').toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/\s+/g, ' ').trim();
function personasDeAsignacion(p) {
  return String(p && p.persona || '').split(/\s+y\s+|\s+-\s+|,|\//i).map(x => x.trim()).filter(x => x && !/^(a|por) definir$|^sin (asignar|responsable)$|^pendiente$/.test(nkPers(x)));
}
function asignacionVigenteHoy(p) {
  return window.asignacionVigente ? window.asignacionVigente(p, new Date()) : p.estado !== 'Cerrado';
}
function programasDeProfesional(prof, projects) {
  const n = nkPers(prof.nombre);
  const vig = (projects || []).filter(a => asignacionVigenteHoy(a) && personasDeAsignacion(a).some(x => nkPers(x) === n));
  return [...new Set([...(prof.programas || []), ...vig.map(a => a.programa)].filter(Boolean))];
}
// Asignaciones vigentes de una persona y sus municipios (ficha + asignaciones
// vigentes): misma regla en Profesionales, su dashboard e Inicio. 23-10-2026.
function asignacionesDeProfesional(prof, projects) {
  const n = nkPers(prof && prof.nombre);
  return (projects || []).filter(a => asignacionVigenteHoy(a) && personasDeAsignacion(a).some(x => nkPers(x) === n));
}
function municipiosDeProfesional(prof, projects) {
  return [...new Set([...(prof && prof.municipios || []), ...asignacionesDeProfesional(prof, projects).map(a => a.municipio)].filter(Boolean))];
}
/* Instituciones / espacios de formación de la Fundación (23-10-2026): suma de
   «espaciosFormacion» de los proyectos formalizados (columna F de «Aliados y
   Proyectos»). Los «espaciosCompartidos» (columna G) ya se cuentan en otro
   proyecto y no suman. Se edita en Editar información del proyecto. */
function totalEspaciosFormacion(formales) {
  const F = formales || (window.__FMO_OPDATA || {}).formalProjects || window.PROYECTOS_2026 || [];
  return F.reduce((s, p) => s + (Number(p.espaciosFormacion) || 0), 0);
}
Object.assign(window, {
  personasDeAsignacion,
  programasDeProfesional,
  asignacionVigenteHoy,
  asignacionesDeProfesional,
  municipiosDeProfesional,
  totalEspaciosFormacion
});
function computeStats(todas, personas) {
  // 22-10-2026: la operación cuenta solo asignaciones vigentes (no cerradas y
  // dentro de las fechas del proyecto), igual que Profesionales y la agenda.
  const projects = (todas || []).filter(asignacionVigenteHoy);
  const programs = {};
  const munis = {};
  const institutions = new Set();
  const MAP = window.PARRILLA_TO_FORMAL || {};
  // Nombre del proyecto formalizado al que pertenece una fila de la parrilla.
  const formalOf = p => (window.asisFormalDeAsignacion ? window.asisFormalDeAsignacion(p) : MAP[p.proyecto] || p.proyecto) || null;
  projects.forEach(p => {
    if (!programs[p.programa]) programs[p.programa] = {
      nombre: p.programa,
      asignaciones: 0,
      proyectosSet: new Set(),
      instituciones: new Set(),
      municipios: new Set(),
      aliados: new Set(),
      estudiantes: 0,
      soloEstudiantes: 0,
      docentes: 0,
      profesionales: new Set(),
      horas: 0
    };
    const g = programs[p.programa];
    g.asignaciones++;
    if (formalOf(p)) g.proyectosSet.add(formalOf(p));
    g.instituciones.add(p.institucion);
    g.municipios.add(p.municipio);
    g.aliados.add(p.aliado);
    g.estudiantes += p.estudiantes;
    const cob = coberturaAsignacion(p);
    g.soloEstudiantes += cob.estudiantes;
    g.docentes += cob.docentes;
    institutions.add(`${p.municipio}::${p.institucion}`);
    if (!munis[p.municipio]) munis[p.municipio] = {
      nombre: p.municipio,
      instituciones: new Set(),
      asignaciones: 0,
      proyectosSet: new Set(),
      programas: new Set(),
      profesionales: new Set(),
      estudiantes: 0,
      soloEstudiantes: 0,
      docentes: 0
    };
    const m = munis[p.municipio];
    m.instituciones.add(p.institucion);
    m.asignaciones++;
    if (formalOf(p)) m.proyectosSet.add(formalOf(p));
    m.programas.add(p.programa);
    if (asignacionVigenteHoy(p)) personasDeAsignacion(p).forEach(n => m.profesionales.add(n));
    m.estudiantes += p.estudiantes;
    m.soloEstudiantes += cob.estudiantes;
    m.docentes += cob.docentes;
  });

  // Profesionales por programa: fichas monitoreadas con ese programa (misma
  // regla que el filtro de Profesionales).
  const monit = p => window.esProfesionalMonitoreado ? window.esProfesionalMonitoreado(p) : !isCoordinatorRole(p.rol);
  (personas || []).filter(monit).forEach(prof => programasDeProfesional(prof, projects).forEach(pr => {
    if (programs[pr]) programs[pr].profesionales.add(prof.nombre);
  }));
  return {
    totalProgramas: Object.keys(programs).length,
    // Total institucional de proyectos formalizados (19), no el conteo de filas.
    totalProyectos: ((window.__FMO_OPDATA || {}).formalProjects || window.PROYECTOS_2026 || []).length,
    totalAsignaciones: projects.length,
    totalMunicipios: Object.keys(munis).length,
    totalInstituciones: institutions.size,
    totalProfesionales: (personas || []).filter(monit).length,
    totalEstudiantes: projects.reduce((s, p) => s + p.estudiantes, 0),
    programs: Object.values(programs).map(p => ({
      ...p,
      proyectos: p.proyectosSet.size,
      proyectosNombres: [...p.proyectosSet],
      instituciones: [...p.instituciones],
      municipios: [...p.municipios],
      aliados: [...p.aliados],
      profesionales: [...p.profesionales]
    })),
    munis: Object.values(munis).map(m => ({
      ...m,
      proyectos: m.proyectosSet.size,
      proyectosNombres: [...m.proyectosSet],
      instituciones: [...m.instituciones],
      programas: [...m.programas],
      profesionales: [...m.profesionales]
    }))
  };
}

// Synthesized weekly schedule per professional (5 days × 12 slots 7am-7pm)
function buildWeekSchedule(prof, projects) {
  // projects assigned to this person
  // Nombre completo, sin tildes (antes: nombre de pila, mezclaba a dos «Jorge»).
  const mine = projects.filter(p => personasDeAsignacion(p).some(x => nkPers(x) === nkPers(prof.nombre)) && (!window.asignacionVigente || window.asignacionVigente(p, new Date())));
  const days = ['Lun', 'Mar', 'Mié', 'Jue', 'Vie'];
  const week = days.map(d => ({
    day: d,
    slots: []
  }));
  // distribute 2-4 projects into weekly blocks
  mine.slice(0, 6).forEach((p, idx) => {
    const d = idx % 5;
    const start = 8 + idx % 3 * 2; // 8,10,12
    const dur = (p.formato || p.modalidad || '').toLowerCase().includes('bootcamp') ? 4 : 2;
    week[d].slots.push({
      programa: p.programa,
      institucion: p.institucion,
      municipio: p.municipio,
      start,
      end: start + dur
    });
  });
  return week;
}

// Weekly program intensity (hours by day × program)
function programIntensity(projects) {
  const progs = [...new Set(projects.map(p => p.programa))];
  const days = ['Lun', 'Mar', 'Mié', 'Jue', 'Vie'];
  // seed via project counts + modalidad
  const matrix = {};
  progs.forEach(prog => {
    matrix[prog] = days.map(d => 0);
    const progProjects = projects.filter(p => p.programa === prog && (!window.asignacionVigente || window.asignacionVigente(p, new Date())));
    progProjects.forEach((p, i) => {
      const d = i % 5;
      const weight = (p.frecuencia || '').toLowerCase().includes('seman') ? 2.2 : (p.formato || p.modalidad || '').toLowerCase().includes('bootcamp') ? 1.4 : 1.6;
      matrix[prog][d] += weight;
    });
  });
  return {
    days,
    progs,
    matrix
  };
}
Object.assign(window, {
  PROGRAM_META,
  HOUR_CATS,
  MUNI_COORDS,
  PROJECTS_RAW,
  PROFESIONALES_RAW,
  JORNADA_SEMANAL,
  defaultHoursFor,
  computeStats,
  buildWeekSchedule,
  programIntensity,
  isCoordinatorRole,
  initiativesForPerson,
  mondayOf,
  weekKey,
  fmtWeekRange
});

/* Coordinadores que también se monitorean como profesionales (23-09-2026):
   aparecen en Docentes con su calendario y carga, y se les pueden dar
   asignaciones. Siguen siendo coordinadores para permisos y roles. */
window.COORDINADORES_MONITOREADOS = ['Santiago Galeano', 'Sofia Barrios', 'Sergio Hernández', 'Sofía Muñoz', 'Nicolás Tamayo', 'Luisa Vélez'];
/* Renombres de profesionales hechos en la app. Se aplican en memoria a las
   cuentas de ingreso (el nombre une cuenta ↔ asignaciones) y a la lista de
   coordinadores monitoreados. */
window.FMO_RENOMBRES_EQUIPO = window.FMO_RENOMBRES_EQUIPO || {};
window.fmoAplicarRenombresEquipo = function (R) {
  if (!R) return;
  Object.assign(window.FMO_RENOMBRES_EQUIPO, R);
  const f = n => {
    let x = n,
      g = 0;
    while (R[x] && g++ < 20) x = R[x];
    return x;
  };
  (window.FMO_USUARIOS || []).forEach(u => {
    u.nombre = f(u.nombre);
  });
  window.COORDINADORES_MONITOREADOS = [...new Set((window.COORDINADORES_MONITOREADOS || []).map(f))];
};
window.esProfesionalMonitoreado = function (p) {
  return !!p && (p.monitoreado || !isCoordinatorRole(p.rol) || (window.COORDINADORES_MONITOREADOS || []).includes(p.nombre));
};
// True for coordinators / direction / comunicaciones roles (vs docentes/voluntarios)
function isCoordinatorRole(rol) {
  const r = (rol || '').toLowerCase();
  return r.includes('coord') || r.includes('direcc') || r.includes('comunic');
}

// Strategic initiatives a person leads or supports (matched by first name + last name)
function initiativesForPerson(name) {
  const inits = window.INITIATIVES || [];
  const parts = (name || '').toLowerCase().split(/\s+/).filter(Boolean);
  const first = parts[0] || '';
  const last = parts[1] || '';
  const matches = s => {
    const t = (s || '').toLowerCase();
    return t.includes(first) && (last ? t.includes(last) || true : true) && t.includes(first);
  };
  const out = [];
  inits.forEach(i => {
    const isLeader = (i.leader || '').toLowerCase().includes(first) && (last ? (i.leader || '').toLowerCase().includes(last) : true);
    const inTeam = (i.team || []).some(m => {
      const t = m.toLowerCase();
      return t.includes(first) && (last ? t.includes(last) : true);
    });
    if (isLeader) out.push({
      ini: i,
      role: 'Líder'
    });else if (inTeam) out.push({
      ini: i,
      role: 'Apoyo'
    });
  });
  return out;
}

// Monday of the week containing date d
function mondayOf(d) {
  const x = new Date(d);
  const day = (x.getDay() + 6) % 7; // 0=Mon
  x.setDate(x.getDate() - day);
  x.setHours(0, 0, 0, 0);
  return x;
}
function weekKey(d) {
  const m = mondayOf(d);
  return m.getFullYear() + '-' + String(m.getMonth() + 1).padStart(2, '0') + '-' + String(m.getDate()).padStart(2, '0');
}
function fmtWeekRange(d) {
  const m = mondayOf(d);
  const sat = new Date(m);
  sat.setDate(sat.getDate() + 5);
  const M = ['ene', 'feb', 'mar', 'abr', 'may', 'jun', 'jul', 'ago', 'sep', 'oct', 'nov', 'dic'];
  return `${m.getDate()} ${M[m.getMonth()]} – ${sat.getDate()} ${M[sat.getMonth()]} ${sat.getFullYear()}`;
}