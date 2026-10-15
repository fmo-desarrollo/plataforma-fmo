/* ===== Indicadores y metas de los OKR por área =====
   Fuente: documentos de OKR ajustados entregados por cada coordinación
   (julio 2026). Sustituyen los indicadores genéricos de data.js por los
   indicadores de PRODUCTO y RESULTADO reales, cada uno con su meta.

   Se mantiene el id de cada objetivo (ob1…ob82) porque
   INITIATIVE_OBJECTIVE_LINKS los referencia posicionalmente: cambiar el
   orden o el conteo rompería el cruce iniciativa↔objetivo.

   `estado: 'correcto'` en esta tabla resuelve un objetivo que en data.js
   estaba marcado como 'ajustar' (pendiente de formular). */

const _ind = (tipo, name, meta) => ({ tipo, name, meta });
const P = (name, meta) => _ind('producto', name, meta);
const R = (name, meta) => _ind('resultado', name, meta);

window.OKR_INDICADORES = {

  /* ── Comunicaciones · "Objetivos Smart Comunicaciones V2" ── */
  ob1: { fuente: 'Comunicaciones', indicadores: [
    P('Producción de contenidos estratégicos de impacto', '156 contenidos publicados en el año (3 por semana)'),
    P('Informe narrativo anual de impacto', '1 informe desarrollado'),
    R('Alcance digital institucional', 'Incremento del 35%'),
    R('Engagement promedio de los contenidos de impacto', 'Incremento del 25%'),
  ]},
  ob2: { fuente: 'Comunicaciones', indicadores: [
    P('Plan de Comunicaciones y Mercadeo diseñado e implementado', '1 plan implementado'),
    P('Insumos de comunicación gráfica para programas y territorios', '100% de los programas y territorios'),
    P('Piezas multimedia producidas por territorio', 'Mínimo 2 por territorio (video, fotos, diseño, infografías)'),
    R('Banco audiovisual actualizado', '100% de territorios, programas y proyectos'),
  ]},
  ob3: { fuente: 'Comunicaciones', indicadores: [
    P('Campañas internas ejecutadas', '12 campañas en el año'),
    P('Encuentros "Un café con la Dirección"', '5 encuentros'),
    R('Participación del equipo FMO en actividades institucionales', 'Mínimo 80% del equipo'),
    R('Nivel de apropiación de la cultura organizacional', '≥70%'),
  ]},
  ob4: { fuente: 'Comunicaciones', indicadores: [
    P('Portafolio institucional de servicios diseñado y actualizado', '1 portafolio'),
    P('Contenidos colaborativos con aliados publicados', '12 contenidos'),
    R('Experiencias o encuentros con aliados estratégicos', '8 experiencias de relacionamiento'),
  ]},
  ob5: { fuente: 'Comunicaciones', indicadores: [
    P('Informes para financiadores entregados', '2 informes trimestrales y 1 anual'),
    P('Piezas estratégicas dirigidas a aliados y financiadores', '10 piezas (mailing, videos, contenidos digitales)'),
    R('Informes institucionales entregados en los tiempos establecidos', '100%'),
    R('Contenidos que visibilizan impacto, transparencia y gestión', '12 contenidos publicados'),
  ]},
  ob6: { fuente: 'Comunicaciones', estado: 'correcto',
    name: 'Comunicación para la legitimidad institucional y la rendición de cuentas',
    indicadores: [
      P('Informe anual de gestión diseñado y publicado', '1 informe'),
      P('Sección o repositorio institucional de documentos de gobernanza', '1 repositorio consolidado'),
      R('Contenidos sobre transparencia y rendición de cuentas producidos', '7 contenidos'),
      R('Cumplimiento del cronograma de divulgación institucional', '100%'),
    ]},
  ob7: { fuente: 'Comunicaciones', estado: 'correcto',
    name: 'Apoyo a nuevas fuentes de ingreso mediante el portafolio institucional',
    indicadores: [
      P('Portafolio institucional de servicios diseñado', '1 portafolio'),
      P('Campañas de promoción del portafolio ejecutadas', '4 campañas'),
      R('Plan de comercialización y difusión implementado', '1 plan diseñado e implementado'),
      R('Narrativas de impacto desarrolladas para la gestión de recursos', '100% de las narrativas planificadas'),
    ]},
  ob83: { fuente: 'Comunicaciones', estado: 'correcto',
    name: 'Sistema institucional de comunicaciones e identidad visual coherente',
    indicadores: [
      P('Manual de Marca FMO 2026 actualizado e implementado', '1 manual vigente'),
      P('FMO Media Center institucional consolidado', '100% de los contenidos organizados'),
      R('Programas y proyectos que implementan la identidad visual institucional', '100%'),
      R('Tiempo promedio de respuesta a solicitudes de comunicación', 'Máximo 3 días hábiles'),
    ]},

  /* ── Operaciones · "Coordinación de Proyectos y operaciones" ── */
  ob8: { fuente: 'Operaciones', indicadores: [
    P('Metodología unificada de gestión de proyectos diseñada, aprobada e implementada', '1 metodología institucional con formatos, lineamientos, responsables, herramientas de seguimiento y ruta de implementación'),
    R('Programas misionales gestionados bajo la metodología unificada', '100% de los programas misionales'),
    R('Equipo de coordinadores y profesionales capacitados y certificados', 'Al menos 80%'),
  ]},
  ob9: { fuente: 'Operaciones', indicadores: [
    P('Tablero de control integrado operativo con indicadores de impacto y operación', '1 tablero operativo en los primeros 4 meses, con indicadores, responsables y fuente de información'),
    P('Informes de avance emitidos a aliados y dirección', 'Mínimo trimestral; primer informe al mes 5'),
    R('Proyectos y programas monitoreados a través del tablero de control', '100%'),
    R('Proyectos cerrados con lecciones aprendidas documentadas', '100%'),
  ]},
  ob10: { fuente: 'Operaciones', indicadores: [
    P('Mapeo institucional de colegios femeninos en municipios de cobertura', '1 mapeo consolidado entre mayo y julio, con contactos, población y posibilidades de implementación'),
    R('Propuestas formalizadas con colegios femeninos', 'Al menos 1 acuerdo de implementación'),
  ]},
  ob11: { fuente: 'Operaciones', indicadores: [
    P('Calendario anual de convocatorias activo y actualizado trimestralmente', '1 calendario desde el mes 1, con fuentes, fechas, requisitos, responsables y estado'),
    P('Banco de proyectos formulados listos para activación', 'Mínimo 5 propuestas, construido al mes 4'),
    R('Propuestas de financiación externa presentadas en el año', 'Al menos 4 propuestas'),
  ]},
  ob12: { fuente: 'Operaciones', indicadores: [
    P('Mapa de procesos críticos elaborado y priorizado', '1 mapa en los primeros 2 meses, con responsables, costos, riesgos y oportunidades de automatización'),
    P('Procesos clave automatizados o digitalizados', 'Al menos 3 procesos entre el mes 3 y el mes 9'),
    R('Reducción de costos operativos', 'Meta definida con seguimiento trimestral y resultados medibles'),
  ]},
  ob13: { fuente: 'Operaciones', indicadores: [
    P('Repositorio digital de buenas prácticas y lecciones aprendidas operativo', '1 repositorio en los primeros 3 meses, con registros de al menos el 80% de los proyectos del período'),
    P('Sesiones de intercambio de conocimiento entre equipos', '2 sesiones en el año (mes 5 y mes 10)'),
    R('Proyectos cerrados con sistematización de experiencias integrada', '100%'),
  ]},
  ob14: { fuente: 'Operaciones', estado: 'correcto',
    name: 'Plan de bienestar y desarrollo del talento humano para mejorar la retención',
    indicadores: [
      P('Plan de Bienestar y Desarrollo del Talento Humano diseñado, revisado e implementado', '1 plan al cierre de 2026, con política de bienestar, mínimo 3 acciones, al menos 1 acción formativa profesional y estrategia de fortalecimiento del rol'),
      P('Rutas de desarrollo profesional definidas', '100% de los roles del equipo'),
      R('Colaboradores que participan en las acciones de bienestar y desarrollo', 'Participación medible frente a la línea base'),
      R('Tasa de rotación voluntaria', 'Reducción medible frente al período anterior'),
    ]},
  ob15: { fuente: 'Operaciones', estado: 'correcto',
    name: 'Plan de recopilación y gestión de evidencias audiovisuales',
    indicadores: [
      P('Plan de Recopilación y Gestión de Evidencias Audiovisuales diseñado, aprobado e iniciado', '1 plan aprobado en agosto de 2026, con criterios de calidad, responsables, periodicidad, formatos y métodos de almacenamiento'),
      P('Repositorio digital de evidencias organizado y operativo', '1 repositorio organizado por proyectos y programas'),
      R('Revisión mensual de la implementación del plan', 'Seguimiento al cierre de cada mes de 2026'),
    ]},

  /* ── Habilidades Socioemocionales y para la Vida · "OKRs HSE HPV" ── */
  ob16: { fuente: 'Habilidades (HSE/HPV)', indicadores: [
    P('Mallas curriculares de HSE y HPV reestructuradas', '100% de las mallas reestructuradas'),
    P('Contenidos de HSE y HPV reestructurados', '50% de los módulos actualizados y 1 módulo nuevo, con revisión de la coordinación'),
    P('Implementación de los contenidos reestructurados', '100% de los módulos reestructurados en las aulas'),
    R('Satisfacción de estudiantes con los nuevos contenidos', '70% califica la experiencia como satisfactoria'),
    R('Incremento en los aprendizajes de gestión emocional', '70% de los beneficiarios con incremento'),
    R('Incremento en los aprendizajes en adaptabilidad', '70% de los beneficiarios con incremento'),
  ]},
  ob17: { fuente: 'Habilidades (HSE/HPV)', indicadores: [
    P('Municipios nuevos con el programa implementado', '2 municipios nuevos'),
    P('Nuevas alianzas estratégicas formalizadas', '1 alianza'),
    P('Bootcamps dirigidos a niños, jóvenes, familias o docentes', '4 bootcamps en nuevos municipios o alianzas'),
    R('Beneficiarios nuevos en los municipios incorporados', '100% de los beneficiarios proyectados'),
    R('Satisfacción de la población en nuevos municipios', '70% de aprobación y satisfacción'),
  ]},
  ob18: { fuente: 'Habilidades (HSE/HPV)', indicadores: [
    P('Jornadas de formación interna realizadas', '1 sesión de formación en cultura organizacional'),
    P('Equipo formado en Habilidades', '80% de asistencia en la jornada'),
    R('Satisfacción en las sesiones de formación', '85% de satisfacción y percepción de aprendizaje útil'),
    R('Incremento en los aprendizajes de cultura organizacional', '70% de los asistentes'),
    R('Incremento en los aprendizajes de gestión del tiempo', '70% de los asistentes'),
  ]},
  ob19: { fuente: 'Habilidades (HSE/HPV)', indicadores: [
    P('Portafolio de Habilidades diseñado y publicado', '1 portafolio entregado'),
    P('Aliados potenciales identificados', '3 aliados'),
    P('Propuestas de valor estructuradas', '100% de las propuestas planificadas elaboradas y validadas'),
    R('Servicios y kits del portafolio colocados', '100% de la oferta de habilidades'),
    R('Satisfacción en la comprensión y pertinencia de los materiales', '80%'),
  ]},
  ob20: { fuente: 'Habilidades (HSE/HPV)', indicadores: [
    P('Kits pedagógicos producidos y disponibles para venta', '1.500 kits'),
    P('Cursos dirigidos a profesionales del sector social, empresarial o educativo', '1 curso creado'),
    R('Kits vendidos', '100 kits'),
    R('Costos operativos con criterios de transparencia y trazabilidad', '100% registrados con soporte'),
    R('Reportes financieros de seguimiento', '1 sistema de reporte entregado'),
  ]},
  ob21: { fuente: 'Habilidades (HSE/HPV)', indicadores: [
    P('Sistema de control de recursos implementado', '1 sistema de planificación, seguimiento y control'),
    P('Reportes programados y elaborados', '100% entregados'),
    R('Recursos con trazabilidad y control efectivo', '100% de los gastos con soportes'),
    R('Eficiencias verificadas', '100% de las eficiencias identificadas y referidas'),
  ]},
  ob22: { fuente: 'Habilidades (HSE/HPV)', indicadores: [
    P('Política de infancia y adolescencia formulada y aprobada', '1 documento aprobado e implementado'),
    P('Ruta de atención diseñada y estandarizada', '1 ruta diseñada y aprobada'),
    R('Programas que aplican la política', '100% de los programas FMO'),
    R('Apropiación de conceptos por parte de los colaboradores', '70% del equipo'),
    R('Evaluaciones y procesos de seguimiento', '1 evaluación diseñada e implementada'),
  ]},
  ob23: { fuente: 'Habilidades (HSE/HPV)', indicadores: [
    P('Nueva identidad gráfica del programa desarrollada', '1 diseño de lineamientos gráficos actualizados'),
    P('Banco de imágenes propio', '100% del banco planificado creado y disponible'),
    P('Portafolio institucional de servicios', '100% del portafolio elaborado y validado'),
    R('Materiales del programa actualizados con la nueva identidad', '100% de los materiales de difusión y presentación'),
    R('Piezas institucionales elaboradas con el banco de imágenes propio', '100% de las nuevas piezas'),
  ]},

  /* ── Metodología e Impacto · "Complemento OKRs e Indicadores" ── */
  ob24: { fuente: 'Metodología e Impacto', indicadores: [
    P('Sistema de medición diseñado', '100% de los programas activos con sistema integral de medición diseñado'),
    P('Sistema de medición implementado', '60% de los programas activos'),
    P('Fichas de indicadores construidas y validadas', '100% de los programas con matriz de producto, resultado e impacto validada'),
    P('Herramientas de recolección y consolidación implementadas', '100% de los programas con herramientas estandarizadas'),
    P('Reportes de seguimiento elaborados', '100% de los programas generan reportes semestrales'),
    R('Programas que reportan con el sistema de medición', '100% hacen seguimiento periódico a sus indicadores'),
    R('Equipos que utilizan el sistema de medición', '100% de los coordinadores de programa'),
  ]},
  ob25: { fuente: 'Metodología e Impacto', indicadores: [
    P('Modelo de metodologías replicables documentado', '1 documento con el modelo metodológico'),
    P('Componentes metodológicos estandarizados', '100% de los programas con lineamientos e instrumentos estandarizados'),
    P('Caja de herramientas metodológica desarrollada', '1 caja con guías, formatos, protocolos e instrumentos'),
    R('Réplicas del modelo en nuevos contextos', '3 nuevos municipios con el modelo replicado'),
    R('Programas implementados bajo el modelo metodológico', '100% de los programas educativos activos'),
  ]},
  ob26: { fuente: 'Metodología e Impacto', indicadores: [
    P('Procesos formativos internos diseñados', '2 procesos en metodologías activas y tecnologías educativas'),
    P('Recursos y materiales de formación desarrollados', '100% de los materiales, guías y recursos necesarios'),
    R('Equipo que completa los procesos formativos', '80% del equipo convocado'),
    R('Aplicación de metodologías activas en la práctica', '80% del equipo'),
    R('Fortalecimiento de competencias pedagógicas y metodológicas', '70% de los participantes evidencia mejoras'),
  ]},
  ob27: { fuente: 'Metodología e Impacto', indicadores: [
    P('Proyectos colaborativos formulados con aliados', '3 proyectos en co-creación'),
    P('Proyectos educativos colaborativos implementados', '70% ejecutados'),
    P('Metodologías o recursos innovadores desarrollados', '3 herramientas o recursos pedagógicos'),
    R('Proyectos colaborativos con impacto medido', '70% alcanzan los resultados definidos'),
    R('Innovaciones pedagógicas incorporadas', '80% incorporadas en los programas de la FMO o de los aliados'),
    R('Satisfacción de los aliados institucionales', '80% manifiesta satisfacción'),
  ]},
  ob28: { fuente: 'Metodología e Impacto', indicadores: [
    P('Propuestas de servicios metodológicos desarrolladas', '2 nuevas propuestas de programas o espacios inmersivos'),
    P('Propuestas metodológicas validadas', '100% validadas mediante revisión técnica y metodológica'),
    P('Recursos metodológicos desarrollados', '100% de los componentes (malla curricular, ruta pedagógica, recursos y presupuesto)'),
    R('Servicios metodológicos contratados por aliados', '50% de las propuestas reciben manifestaciones de interés'),
    R('Ampliación del portafolio institucional', '2 nuevas líneas metodológicas o espacios inmersivos'),
    R('Propuestas con potencial de financiación', '1 propuesta avanza a negociación o gestión de recursos'),
  ]},
  ob29: { fuente: 'Metodología e Impacto', indicadores: [
    P('Repositorio institucional creado', '1 repositorio funcional'),
    P('Documentos organizados en el repositorio', '100% de los documentos prioritarios incorporados'),
    P('Protocolos de gestión documental elaborados', '1 protocolo de organización, actualización y consulta'),
    R('Documentos institucionales centralizados y accesibles', '80% permanecen actualizados según la periodicidad establecida'),
    R('Uso del repositorio institucional', '60% del equipo lo utiliza como herramienta de consulta'),
  ]},
  ob30: { fuente: 'Metodología e Impacto', indicadores: [
    P('Procesos y proyectos documentados', '80% consolidan metodologías, aprendizajes y buenas prácticas'),
    P('Programas con metodologías documentadas', '100% de los programas activos'),
    R('Documentación interna actualizada y en uso', '70% de los procesos de formación interna la utilizan como referencia'),
    R('Actualización de metodologías', '100% incorporan aprendizajes y mejoras del año'),
  ]},
  ob31: { fuente: 'Metodología e Impacto', indicadores: [
    P('Historias de éxito documentadas y publicadas', '4 historias o casos de éxito'),
    P('Programas con historias de impacto documentadas', '80% de los programas implementados en el año'),
    R('Reconocimiento del impacto por aliados y públicos estratégicos', '80% reconoce el impacto educativo y social'),
    R('Uso de las historias en procesos institucionales', '100% usadas en comunicación, movilización de recursos o rendición de cuentas'),
  ]},

  /* ── Becarios · "Plataforma de gestión estratégica FMO" ── */
  ob32: { fuente: 'Becarios', indicadores: [
    P('Agenda anual de relacionamiento diseñada y ejecutada (becados, egresados y voluntarios)', '100%'),
    P('Actividades ejecutadas según cronograma', '≥90%'),
    R('Becarios participantes en la agenda', '≥80%'),
    R('Participantes que reportan mayor sentido de pertenencia y satisfacción con la comunidad FMO', '≥90%'),
  ]},
  ob33: { fuente: 'Becarios', indicadores: [
    P('Nuevos beneficiarios en Inglés y Becas', 'Según presupuesto disponible, garantizando la cobertura de los egresados de 2026'),
    P('Rúbrica de identificación y evaluación de potenciales becarios diseñada, validada e implementada', '100%'),
    R('Incremento de cobertura frente a la línea base (becas)', '20%, según la capacidad de expansión'),
    R('Voluntarios internacionales vinculados a la red FMO', '50%'),
  ]},
  ob34: { fuente: 'Becarios', indicadores: [
    P('Programa de horas sociales estructurado e implementado', '100%'),
    P('Horas sociales cumplidas por becario', '≥90%'),
    R('Becarios que cumplen la totalidad de las 60 horas sociales', '≥90%'),
    R('Tutores que califican como satisfactorio el apoyo de los becarios', '≥75%'),
  ]},
  ob35: { fuente: 'Becarios', indicadores: [
    P('Alianzas formalizadas con universidades y organizaciones', '5 alianzas'),
    P('Sesiones de Online English Mentoring desarrolladas mediante alianzas', '10 (prueba piloto)'),
    R('Becarios beneficiados por las alianzas', '≥50%'),
    R('Voluntarios internacionales reclutados a través de nuevas alianzas', '15'),
  ]},
  ob36: { fuente: 'Becarios', indicadores: [
    P('Propuesta de valor y oferta integral documentada y validada', '100%'),
    P('Herramienta de presentación de la oferta integral de becas desarrollada', '1 herramienta'),
    R('Becarios que acceden a la oferta integral', '≥80%'),
    R('Oportunidades de alianza o financiación generadas con la oferta integral', 'De 2 a 3 oportunidades'),
  ]},
  ob37: { fuente: 'Becarios', indicadores: [
    P('Procesos administrativos de los programas rediseñados', '≥10 procesos'),
    P('Herramientas digitales de seguimiento implementadas', '1 herramienta'),
    R('Reducción de tiempos y carga administrativa', '20%'),
  ]},
  ob38: { fuente: 'Becarios', indicadores: [
    P('Lineamientos estandarizados de becas y voluntariado publicados', '100%'),
    P('Procesos críticos documentados y estandarizados', '≥90%'),
    R('Programas que cumplen el estándar', '≥90%'),
    R('Procesos críticos con seguimiento mediante indicadores alineados a la teoría de cambio', '≥70%'),
  ]},
  ob39: { fuente: 'Becarios', indicadores: [
    P('Reportes y piezas de comunicación sobre los programas publicados', '100% de los contenidos relevantes (actividades, logros, hitos)'),
    P('Historias de impacto de becarios y voluntarios documentadas', '6 historias (2 cada dos meses)'),
    R('Aumento de la visibilidad de los programas frente a la línea base', '≥30%'),
    R('Incremento en las postulaciones derivadas de las acciones de difusión', '≥50%'),
  ]},

  /* ── Financiera · "Objetivos smart" (coordinación administrativa y financiera) ── */
  ob40: { fuente: 'Financiera', indicadores: [
    P('Procesos administrativos ejecutados conforme al plan anual', '% de ejecución conforme al plan'),
    R('Satisfacción de las áreas con los servicios administrativos', '% de satisfacción de las áreas'),
  ]},
  ob41: { fuente: 'Financiera', indicadores: [
    P('Requerimientos administrativos y financieros atendidos para la ejecución de proyectos', '100% de las solicitudes atendidas oportunamente'),
    R('Proyectos ejecutados sin retrasos atribuibles a procesos administrativos o financieros', '% de proyectos sin retrasos'),
  ]},
  ob42: { fuente: 'Financiera', indicadores: [
    P('Convenios o alianzas con documentación administrativa completa y oportuna', '% de convenios con documentación completa'),
    R('Aliados satisfechos con el acompañamiento administrativo brindado', '% de aliados satisfechos'),
  ]},
  ob43: { fuente: 'Financiera', indicadores: [
    P('Informes financieros, flujo de caja y seguimiento presupuestal entregados oportunamente', '% de informes entregados a tiempo'),
    R('Ejecución presupuestal dentro del rango aprobado', '% de ejecución dentro del rango'),
  ]},
  ob44: { fuente: 'Financiera', indicadores: [
    P('Obligaciones legales, laborales, tributarias y administrativas cumplidas en plazo', '% de obligaciones cumplidas dentro de los plazos'),
    R('Incumplimientos, sanciones o requerimientos por entes de control', 'Cero incumplimientos'),
  ]},
  ob45: { fuente: 'Financiera', estado: 'correcto',
    name: 'Satisfacción de los colaboradores mediante bienestar, capacitación y reconocimiento',
    indicadores: [
      P('Formatos, instructivos o lineamientos internos diseñados o actualizados', 'Mínimo 3'),
      P('Espacios de socialización interna sobre procesos clave del área', 'Mínimo 4 espacios'),
      R('Equipo administrativo y de coordinación que conoce los procedimientos prioritarios', '100%'),
      R('Nivel de satisfacción de los colaboradores', 'Encuesta de clima organizacional aplicada antes del 31 de diciembre de 2026'),
    ]},
  ob46: { fuente: 'Financiera', estado: 'correcto',
    name: 'Apoyo administrativo y financiero a los procesos que generan ingresos',
    indicadores: [
      P('Solicitudes de las áreas responsables de gestión de recursos atendidas oportunamente', '100% de las solicitudes'),
      P('Entrega de información, documentación y seguimiento a las áreas', 'Entrega oportuna durante la vigencia de contratos y convenios'),
      R('Cumplimiento de las metas institucionales apoyadas por el área', '% de metas cumplidas con soporte administrativo y financiero'),
    ]},

  /* ── Talento Humano · "Objetivos SMART Gestión del Talento Humano" ── */
  ob55: { fuente: 'Talento Humano', indicadores: [
    P('Sistema de evaluación del desempeño con enfoque en competencias corporativas y específicas diseñado y aprobado', '1 sistema documentado y validado, integrando stakeholders'),
    R('Evaluaciones de desempeño realizadas incorporando la percepción de stakeholders', '100% de los colaboradores evaluados con el nuevo sistema en julio de 2026'),
  ]},
  ob56: { fuente: 'Talento Humano', indicadores: [
    P('Protocolo de Bienestar y Seguridad en Campo y matriz de riesgos implementados', '1 protocolo y 1 matriz, basados en los lineamientos del SG-SST'),
    R('Colaboradores en territorio capacitados y aplicando el protocolo', '100% del personal en territorio cubierto y capacitado para agosto de 2026'),
  ]},
  ob57: { fuente: 'Talento Humano', indicadores: [
    P('Documentación de los cuatro procesos críticos elaborada y aprobada', '4 procesos estructurados (planeación estratégica, políticas de área, bienestar y salud, evaluación de desempeño)'),
    R('Procesos críticos implementados conforme a los procedimientos establecidos', '100% antes de agosto de 2026'),
  ]},
  ob58: { fuente: 'Talento Humano', indicadores: [
    P('Base de datos institucional de aliados y grupos de interés consolidada', '1 base de datos con matrices de contactos'),
    R('Modelo de capital relacional en uso para la gestión de alianzas', 'Base consolidada y en operación a septiembre de 2026'),
  ]},
  ob59: { fuente: 'Talento Humano', indicadores: [
    P('Ruta de convenios académicos estructurada', 'Al menos 1 ruta de convenio académico'),
    R('Alianzas activas con universidades y grupos de investigación que apoyan proyectos', 'Mínimo 3 alianzas estratégicas en 2026'),
  ]},
  ob60: { fuente: 'Talento Humano', indicadores: [
    P('Propuesta de plan de carrera y crecimiento interno documentada', '1 propuesta entregada en octubre de 2026'),
    R('Disminución de la tasa de rotación del personal respecto al semestre anterior', 'Reducir la rotación de coordinaciones y direcciones'),
  ]},
  ob61: { fuente: 'Talento Humano', indicadores: [
    P('Checklist legal del SG-SST implementado para personal docente y administrativo', '1 checklist de cumplimiento mínimo aplicado'),
    R('Cumplimiento del SG-SST', '80% de cumplimiento'),
  ]},
  ob62: { fuente: 'Talento Humano', indicadores: [
    P('Planeación estratégica y políticas de Gestión del Talento Humano establecidas', 'Documentos aprobados a septiembre de 2026'),
    R('Procesos del área que operan conforme a las políticas establecidas', '% de procesos alineados a las políticas'),
  ]},
  ob63: { fuente: 'Talento Humano', indicadores: [
    P('Sistema de onboarding estandarizado con criterios objetivos y auditables', '100% de estandarización del proceso'),
    R('Nuevos colaboradores vinculados mediante el proceso estandarizado', '100% de los nuevos ingresos'),
  ]},
  ob64: { fuente: 'Talento Humano', indicadores: [
    P('Programa de cultura organizacional y portafolio de salario emocional aprobados', '1 plan aprobado en noviembre de 2026'),
    R('Nivel de satisfacción de los colaboradores con la cultura organizacional y las acciones de bienestar', '≥80% durante el segundo semestre de 2026'),
  ]},
  ob65: { fuente: 'Talento Humano', estado: 'correcto',
    name: 'Capacidad del talento humano para gestionar recursos de cooperación y alianzas',
    indicadores: [
      P('Modelo de desarrollo del talento humano implementado con perfiles, evaluación y plan de formación', '100% del personal vinculado a proyectos con perfiles definidos, evaluación por competencias y plan anual de formación'),
      R('Colaboradores con competencias incorporadas en formulación y gestión de proyectos financiables', '100% del personal de proyectos evaluado en competencias para diciembre de 2026'),
    ]},

  /* ── Inglés · "Smart objectives" (comunicaciones internas y externas) ──
     El documento tipifica sus dos primeros indicadores como "Proceso"; se
     cargan como 'producto' porque es la categoría de gestión del esquema
     (producto/resultado). El medio de verificación va en `evidencia`. */
  ob54: { fuente: 'Inglés', estado: 'correcto',
    name: 'Integración progresiva del inglés en las interacciones cotidianas y las comunicaciones estratégicas',
    indicadores: [
      { tipo: 'producto', name: 'Elaboración e implementación de lineamientos para la integración progresiva del inglés en las interacciones cotidianas', meta: '1 guía institucional diseñada e implementada', evidencia: 'Documento aprobado y socializado' },
      { tipo: 'producto', name: 'Generación de oportunidades reales de interacción en inglés para el personal (frases de la semana, retos, saludos, reuniones, firmas de correo, cafés en inglés)', meta: 'Al menos 2 iniciativas mensuales', evidencia: 'Cronograma de actividades, evidencias fotográficas, materiales e informes mensuales' },
      { tipo: 'resultado', name: 'Motivación del personal para incorporar el inglés en sus interacciones cotidianas', meta: 'Al menos el 70% del personal manifiesta sentirse más motivado para utilizar el inglés en situaciones reales dentro de la Fundación', evidencia: 'Encuesta semestral de percepción' },
      { tipo: 'resultado', name: 'Percepción del fortalecimiento de la cultura institucional bilingüe', meta: 'Al menos el 70% del personal considera que la estrategia contribuye al cumplimiento de la misión bilingüe de la Fundación', evidencia: 'Encuesta semestral' },
    ]},

  /* ════════════════════════════════════════════════════════════════
     PROPUESTA — áreas sin documento de OKR ajustado: Inglés (componente
     pedagógico), Robótica y Nuevas Tecnologías.

     A DIFERENCIA de todo lo anterior, estos indicadores y metas NO provienen
     de un documento entregado por la coordinación: los redacté a partir de
     los objetivos ya formulados, la escala real de operación de la plataforma
     (municipios, clubes, bootcamps) y el estilo de los OKR que sí están
     ajustados. Van marcados con `propuesta: true` para que la vista los
     distinga y la coordinación los valide o ajuste antes de darlos por
     definitivos.
     ══════════════════════════════════════════════════════════════════ */

  /* ── Inglés (componente pedagógico) ── */
  ob47: { fuente: 'Inglés', propuesta: true, indicadores: [
    P('Experiencias pedagógicas diseñadas y validadas para el programa de Inglés', '6 experiencias diseñadas y aplicadas en aula'),
    P('Mallas y rutas de aprendizaje actualizadas por nivel', '100% de los niveles con ruta actualizada'),
    R('Estudiantes que mejoran su desempeño con las nuevas experiencias', '70% de los estudiantes evaluados'),
    R('Satisfacción de estudiantes y docentes con las experiencias pedagógicas', '80% de valoración satisfactoria'),
  ]},
  ob48: { fuente: 'Inglés', propuesta: true, indicadores: [
    P('Protocolo operativo del programa documentado e implementado', '1 protocolo aprobado y socializado con el equipo'),
    P('Reportes de seguimiento operativo del programa', 'Reporte mensual entregado a la coordinación'),
    R('Clases y actividades ejecutadas según lo planeado', '90% de cumplimiento del cronograma'),
    R('Instituciones con cobertura completa del ciclo previsto', '100% de las instituciones vinculadas'),
  ]},
  ob49: { fuente: 'Inglés', propuesta: true, indicadores: [
    P('Docentes y voluntarios formados en la metodología del programa', '100% de los docentes y voluntarios vinculados en el año'),
    P('Rutas de formación y materiales de apoyo desarrollados', '1 ruta de formación con materiales completos'),
    R('Docentes y voluntarios que aplican la metodología en aula', '80% verificado mediante acompañamiento en sitio'),
    R('Retención de voluntarios durante el ciclo completo', '70% permanece hasta el cierre de su ciclo'),
  ]},
  ob50: { fuente: 'Inglés', propuesta: true, indicadores: [
    P('Alianzas del programa formalizadas', '3 alianzas nuevas o renovadas'),
    P('Propuestas de valor presentadas a aliados potenciales', '5 propuestas presentadas'),
    R('Beneficiarios atendidos gracias a las alianzas del programa', '100% de los beneficiarios proyectados en los convenios'),
    R('Recursos o contrapartidas movilizados por las alianzas', 'Monto definido con la Dirección y seguimiento semestral'),
  ]},
  ob51: { fuente: 'Inglés', propuesta: true, indicadores: [
    P('Herramientas innovadoras desarrolladas para el aprendizaje del inglés', '3 herramientas (digitales o didácticas)'),
    P('Pilotos de las herramientas realizados en aula', '100% de las herramientas pilotadas antes de su adopción'),
    R('Adopción de las herramientas en las clases del programa', '70% de los grupos las utiliza de forma regular'),
    R('Valoración de utilidad de las herramientas por parte de los docentes', '80% las califica como útiles para el aprendizaje'),
  ]},
  ob52: { fuente: 'Inglés', propuesta: true, indicadores: [
    P('Sistema de medición del programa de Inglés diseñado e implementado', '1 sistema con instrumentos de entrada, seguimiento y cierre'),
    P('Pruebas de nivel aplicadas a los estudiantes del programa', '2 mediciones en el año (inicial y de cierre)'),
    R('Estudiantes con avance medido en producción oral', '70% de los estudiantes evaluados evidencia avance'),
    R('Grupos con resultados de medición reportados a la coordinación', '100% de los grupos activos'),
  ]},
  ob53: { fuente: 'Inglés', propuesta: true, indicadores: [
    P('Modelo replicable del programa documentado', '1 documento con metodología, recursos, perfiles y costos'),
    P('Caja de herramientas para la réplica del modelo', '1 caja con guías, formatos e instrumentos'),
    R('Réplicas del modelo en nuevos espacios o municipios', '2 réplicas implementadas'),
    R('Fidelidad de las réplicas al modelo documentado', '80% de cumplimiento de los componentes críticos'),
  ]},

  /* ── Robótica ── */
  ob66: { fuente: 'Robótica', propuesta: true, indicadores: [
    P('Experiencias prácticas de robótica diseñadas y aplicadas', '6 experiencias por nivel del programa'),
    P('Retos o proyectos de aula estructurados', '1 reto por ciclo en cada club'),
    R('Estudiantes que completan sus proyectos prácticos', '80% de los estudiantes inscritos'),
    R('Estudiantes que evidencian aprendizajes en pensamiento computacional', '70% de los evaluados'),
  ]},
  ob67: { fuente: 'Robótica', propuesta: true, indicadores: [
    P('Municipios nuevos con el programa de Robótica implementado', '2 municipios nuevos'),
    P('Clubes de robótica abiertos en los municipios incorporados', '4 clubes nuevos'),
    R('Beneficiarios nuevos en los municipios incorporados', '100% de los beneficiarios proyectados'),
    R('Satisfacción de instituciones y familias en los municipios nuevos', '80% de valoración satisfactoria'),
  ]},
  ob68: { fuente: 'Robótica', propuesta: true, indicadores: [
    P('Modelo replicable de Robótica documentado', '1 documento con malla, recursos, perfiles, equipamiento y costos'),
    P('Protocolos de implementación del modelo estandarizados', '100% de los componentes con protocolo'),
    R('Réplicas del modelo en nuevos contextos', '2 réplicas implementadas'),
    R('Clubes implementados bajo el modelo documentado', '100% de los clubes activos'),
  ]},
  ob69: { fuente: 'Robótica', propuesta: true, indicadores: [
    P('Plan de formación del equipo de Robótica diseñado', '1 plan anual con rutas por perfil'),
    P('Jornadas de formación técnica y pedagógica realizadas', '4 jornadas en el año'),
    R('Equipo de Robótica formado según el plan', '80% del equipo completa su ruta'),
    R('Formadores que aplican lo aprendido en sus clases', '80% verificado en acompañamiento'),
  ]},
  ob70: { fuente: 'Robótica', propuesta: true, indicadores: [
    P('Espacios STEM con participación de la FMO', '6 espacios (ferias, competencias, mesas técnicas)'),
    P('Propuestas de colaboración STEM presentadas', '4 propuestas'),
    R('Alianzas STEM concretadas', '2 alianzas formalizadas'),
    R('Reconocimiento de la FMO como aliado STEM por los actores del sector', '80% de los aliados consultados'),
  ]},
  ob71: { fuente: 'Robótica', propuesta: true, indicadores: [
    P('Portafolio de servicios de Robótica diseñado y publicado', '1 portafolio con líneas, alcances y tarifas'),
    P('Campañas de promoción del portafolio ejecutadas', '2 campañas'),
    R('Servicios de Robótica contratados', '3 contrataciones en el año'),
    R('Ingresos generados por la oferta de servicios', 'Meta definida con la Dirección y seguimiento trimestral'),
  ]},
  ob72: { fuente: 'Robótica', propuesta: true, indicadores: [
    P('Sistema de control de inventarios, mantenimientos y compras implementado', '1 sistema operativo con responsables y periodicidad'),
    P('Inventario de equipos actualizado y verificado', 'Verificación trimestral del 100% del inventario'),
    R('Equipos con trazabilidad y mantenimiento al día', '90% del inventario'),
    R('Reducción de pérdidas y equipos fuera de servicio', 'Reducción medible frente a la línea base del año anterior'),
  ]},
  ob73: { fuente: 'Robótica', propuesta: true, indicadores: [
    P('Procesos del programa estandarizados y documentados', '100% de los procesos críticos del programa'),
    P('Formatos e instructivos del programa actualizados', '100% de los formatos en uso'),
    R('Procesos ejecutados según el estándar definido', '90% de cumplimiento verificado'),
    R('Equipo que conoce y aplica los procesos estandarizados', '100% del equipo del programa'),
  ]},
  ob74: { fuente: 'Robótica', propuesta: true, estado: 'correcto',
    name: 'Comunicación interna y externa del programa de Robótica para visibilizar aprendizajes y logros',
    indicadores: [
      P('Plan de comunicaciones del programa de Robótica formulado e implementado', '1 plan con audiencias, mensajes, canales y cronograma'),
      P('Contenidos sobre el programa producidos y publicados', '24 contenidos en el año (2 mensuales)'),
      P('Historias de impacto de estudiantes y clubes documentadas', '4 historias en el año'),
      R('Cumplimiento del cronograma del plan de comunicaciones', '90% de las acciones ejecutadas en la fecha prevista'),
      R('Equipo del programa que reporta insumos de comunicación de forma regular', '100% de los formadores'),
      R('Incremento en la visibilidad del programa frente a la línea base', '30% de incremento en el alcance de los contenidos'),
    ]},

  /* ── Nuevas Tecnologías ── */
  ob75: { fuente: 'Nuevas Tecnologías', propuesta: true, indicadores: [
    P('Contenidos en tecnologías emergentes desarrollados', '6 módulos o unidades de contenido'),
    P('Contenidos validados técnica y pedagógicamente', '100% de los contenidos antes de su implementación'),
    R('Estudiantes que aplican los contenidos en proyectos propios', '70% de los estudiantes del programa'),
    R('Satisfacción de los estudiantes con los contenidos', '80% de valoración satisfactoria'),
  ]},
  ob76: { fuente: 'Nuevas Tecnologías', propuesta: true, indicadores: [
    P('Municipios nuevos con el programa implementado', '2 municipios nuevos'),
    P('Espacios de formación abiertos en los municipios incorporados', '4 espacios nuevos'),
    R('Beneficiarios nuevos en los municipios incorporados', '100% de los beneficiarios proyectados'),
    R('Continuidad de los espacios abiertos al cierre del ciclo', '100% de los espacios continúan activos'),
  ]},
  ob77: { fuente: 'Nuevas Tecnologías', propuesta: true, indicadores: [
    P('Capacitaciones al equipo realizadas', '4 capacitaciones en el año'),
    P('Rutas de actualización técnica definidas por perfil', '100% de los perfiles del programa'),
    R('Equipo con capacidades fortalecidas en tecnologías emergentes', '80% del equipo del programa'),
    R('Aplicación de las nuevas capacidades en la práctica formativa', '80% verificado en acompañamiento'),
  ]},
  ob78: { fuente: 'Nuevas Tecnologías', propuesta: true, indicadores: [
    P('Espacios sectoriales de nuevas tecnologías con participación de la FMO', '6 espacios en el año'),
    P('Propuestas de colaboración presentadas a actores del sector', '4 propuestas'),
    R('Alianzas concretadas en nuevas tecnologías', '2 alianzas formalizadas'),
    R('Reconocimiento de la FMO como aliado relevante del sector', '80% de los aliados consultados'),
  ]},
  ob79: { fuente: 'Nuevas Tecnologías', propuesta: true, indicadores: [
    P('Portafolio de servicios de Nuevas Tecnologías diseñado y publicado', '1 portafolio con líneas, alcances y tarifas'),
    P('Propuestas comerciales o técnicas presentadas', '5 propuestas'),
    R('Servicios contratados del portafolio', '3 contrataciones en el año'),
    R('Ingresos generados por la oferta de servicios', 'Meta definida con la Dirección y seguimiento trimestral'),
  ]},
  ob80: { fuente: 'Nuevas Tecnologías', propuesta: true, indicadores: [
    P('Procesos con IA y automatización implementados', '3 procesos institucionales o del programa'),
    P('Guías de uso de herramientas de IA para el equipo', '1 guía con casos de uso y buenas prácticas'),
    R('Eficiencia ganada en los procesos automatizados', 'Reducción medible de tiempos frente a la línea base'),
    R('Equipo que utiliza las herramientas de IA en su trabajo', '70% del equipo capacitado'),
  ]},
  ob81: { fuente: 'Nuevas Tecnologías', propuesta: true, indicadores: [
    P('Protocolo de uso responsable de nuevas tecnologías formulado y publicado', '1 protocolo aprobado y socializado'),
    P('Jornadas de socialización del protocolo realizadas', '2 jornadas con equipos y comunidad educativa'),
    R('Programas que aplican el protocolo', '100% de los programas de la FMO'),
    R('Apropiación del protocolo por parte del equipo', '70% del equipo demuestra conocimiento de sus criterios'),
  ]},
  ob82: { fuente: 'Nuevas Tecnologías', propuesta: true, indicadores: [
    P('Publicaciones o ponencias sobre uso pedagógico de tecnologías emergentes', '4 publicaciones o ponencias'),
    P('Casos documentados de uso pedagógico en los programas FMO', '3 casos sistematizados'),
    R('Reconocimientos o menciones de la FMO como referente', '2 reconocimientos o invitaciones como panelista'),
    R('Uso de las publicaciones en la gestión de alianzas o recursos', '100% incorporadas en el material institucional'),
  ]},
};

/* Áreas cuyos indicadores son PROPUESTA mía (no provienen de un documento de
   la coordinación): ya tienen meta, pero están pendientes de validación. */
window.OKR_AREAS_PENDIENTES = ['ingles', 'robotica', 'nuevas-tecnologias'];

/* Fusiona los indicadores reales sobre OBJETIVOS_AREAS conservando los ids
   (ob1…ob82), porque INITIATIVE_OBJECTIVE_LINKS los referencia por posición. */
(function aplicarIndicadores() {
  const T = window.OKR_INDICADORES || {};
  (window.OBJETIVOS_AREAS || []).forEach(area => {
    area.objetivos.forEach(o => {
      const d = T[o.id];
      if (!d) return;
      if (d.name) o.name = d.name;
      if (d.estado) o.estado = d.estado;
      o.fuenteOKR = d.fuente;
      o.propuestaOKR = !!d.propuesta;
      o.indicadores = d.indicadores.map((ind, i) => ({
        id: o.id + '-' + (ind.tipo === 'producto' ? 'p' : 'r') + (i + 1),
        tipo: ind.tipo, name: ind.name, meta: ind.meta,
        progress: 0, evidencia: ind.evidencia || '',
      }));
    });
    // Objetivos nuevos que el documento aporta y no existían (ids explícitos
    // fuera del rango ob1…ob82 para no colisionar con los cruces).
    Object.keys(T).forEach(id => {
      const d = T[id];
      if (!/^ob(8[3-9]|9\d)$/.test(id)) return;
      if (area.objetivos.some(o => o.id === id)) return;
      const areaDeEseId = { ob83: 'comunicaciones' }[id];
      if (areaDeEseId !== area.id) return;
      area.objetivos.push({
        id, name: d.name, estado: d.estado || 'correcto', fuenteOKR: d.fuente, propuestaOKR: !!d.propuesta,
        indicadores: d.indicadores.map((ind, i) => ({
          id: id + '-' + (ind.tipo === 'producto' ? 'p' : 'r') + (i + 1),
          tipo: ind.tipo, name: ind.name, meta: ind.meta, progress: 0, evidencia: ind.evidencia || '',
        })),
      });
    });
  });
  (window.OBJETIVOS_AREAS || []).forEach(a => {
    a.pendienteOKR = (window.OKR_AREAS_PENDIENTES || []).includes(a.id);
    // Área "en propuesta": tiene objetivos con metas que redacté yo y que
    // nadie ha validado todavía.
    a.propuestaOKR = a.objetivos.some(o => o.propuestaOKR);
  });
})();
