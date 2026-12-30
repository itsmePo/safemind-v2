# Historial de Kodama

## 1.0.0 — 28/12/2026

Primera versión pública de Kodama con su propia identidad.

- Inicio mobile-first, navegación inferior y diseño adaptable a escritorio.
- Cuatro temas, dieciséis paletas, nueve companions opcionales y baja estimulación.
- Tutorial gradual, PIN o contraseña opcionales y acceso directo.
- Ánimo diario y emociones personalizadas, diario, crisis, descanso, hábitos y calendario.
- Seguimiento menstrual con historial y orientación opcional basada en los registros.
- Espacio de calma, ejercicios, sonido ambiental voluntario, frases propias y plan de apoyo.
- Almacenamiento local, copias cifradas, informes PDF/CSV y funcionamiento offline.
- Instalación PWA y actualizaciones desde Ajustes, conservando el identificador de instalación y la bóveda existente.

- Instalación guiada para iPhone/iPad desde Ajustes, icono opaco adaptado, zonas seguras y formularios sin zoom automático en iOS.

- T19: almacenamiento persistente solicitado, reparación segura de la réplica, copias cifradas compartibles, confirmación y recordatorios.
- T20: calendario menstrual, ventana orientativa y retrasos, fases opcionales, síntomas, estadísticas, informes y avisos genéricos del dispositivo cuando Kodama está abierto.

- Registro menstrual por ventanas sucesivas desde cada día o el botón inferior; resumen compacto, registro de sangrado, flujo vaginal, emociones, síntomas y anticonceptivos; modo SOP opcional.
- Companion flotante reconocible en todos los módulos, con tamaño configurable y modo de baja estimulación.

- T26–T27: composición sin solapamientos, PIN de 4 a 8 cifras, bienvenida conversacional que empieza por el companion, ayuda y preferencias; Inicio inspirado en el concepto original y saludo interactivo independiente de Ayuda.

El historial de desarrollo anterior se conserva en Git. Mental Health es el proyecto original independiente; sus créditos permanecen en su repositorio.

### Actualización de bienestar y continuidad
- Portadas compactas de módulos, registro rápido de emociones y acceso central a Mis datos.
- Comprobación de copias cifradas sin sobrescribir datos; recordatorio genérico exportable al calendario.
- Nueve personalidades, 900 combinaciones locales de diálogo, 63 expresiones ilustradas originales (siete por personaje) y sorpresas opcionales.
- Nox mantiene su luna en la frente y estrena un pequeño pentagrama invertido dorado en el pecho en todas sus poses.
- Comprobación de actualizaciones al abrir o recuperar el foco; activación explícita desde la bienvenida cuando no hay otras ventanas.
- Verificación de portada limpia en Android emulado y comprobación de la compilación publicada.

### T26 — Correcciones tras la prueba real en móvil
- Cabecera, contenido y barra de navegación en filas independientes: ayuda y companion en la cabecera, sin superponer controles ni duplicar el personaje en Inicio.
- Inicio vuelve a mostrar los módulos activos por defecto y respeta lista/favoritos, privacidad y baja estimulación.
- Calendario de 4, 5 o 6 semanas según el mes; controles agrupados y resumen del día.
- Calma con accesos descriptivos y ejercicios en primer plano, sin huecos en la cuadrícula móvil.
- PIN opcional de 4 a 8 cifras con el teclado nativo y dos campos compactos de confirmación. Los PIN existentes de seis cifras mantienen la misma derivación; sin migración ni borrado de datos.

### T28–T29 — Cuaderno visual y estabilidad
- Ventanas de registro y edición por módulo; fecha rápida, ánimo visual y duración de descanso preseleccionable.
- Calendario: abrir cualquier día, añadir eventos con su fecha conservada y corregir registros sin perder el contexto.
- Diseño común de Inicio, módulos, historial, Calma y ciclo, con variantes de baja estimulación.
- Anclaje de las expresiones de los nueve companions y ajuste del ancho de ánimo y desplazamiento en escritorio.
- Pruebas de registros fechados sin conexión, accesibilidad y capturas reales; sin migraciones de datos.

### T30 — Correcciones prioritarias de uso
- Fechas futuras consultables, pero no permiten crear registros reales; validación también en el modelo.
- Registro menstrual de un día por una pulsación, sin pedir inicio/fin ni repetir fecha. Unión de días contiguos anotados.
- Guardado de eventos y tomas en una acción, error visible y correcciones sin duplicados. El historial conserva la edición de intervalos.
- Auditoría de experiencia en docs/QOL-AUDIT.md y escenarios de regresión offline.

- T31: registro rápido contextual sin navegar al módulo; editores de diario, descanso, emociones y hábitos simplificados; corrección de eventos menstruales desde las categorías originales; cronómetro de crisis con inicio y finalización directa. Se mantienen los datos y el formato de la bóveda.

- T32: Ajustes por pantallas independientes; calendario general y menstrual con una sola base visual y de navegación; ejercicios de calma centrados en una indicación; historial editable desde la fila y resúmenes visuales con duraciones legibles. Ventanas de registros e intervalos coherentes. Sin cambios de esquema ni funcionalidades nuevas.

- T33: activar y ocultar módulos desde Ajustes en una pulsación; ruta directa desde accesos rápidos, Más y estados vacíos; confirmación por módulo; recuperación de herramientas cuando no hay favoritos. Sin cambios en los registros ni el esquema.

- Estabilización T33/T34: descanso calculado por horarios de sueño y despertar (duración manual opcional), suma diaria, corrección de días menstruales desde el calendario, actividades recientes reutilizables, lenguaje de anotaciones y tratamiento visual de los espacios. Companions sin cambios.

- Actualizaciones PWA: búsqueda al abrir, recuperar el foco o la conexión y periódicamente en primer plano; aviso discreto en Inicio, acceso y Ajustes; instalación explícita sin borrar datos locales. Descarga nueva sin reutilizar la caché HTTP y validación de la página principal antes de activar la versión. Una versión incompleta no sustituye la anterior. Sigue siendo necesario cerrar otras ventanas de Kodama.

- Navegación móvil: Atrás cierra ventanas o vuelve al paso previo, regresa de subapartados de Ajustes y recorre las pantallas anteriores. En Inicio permite salir tras confirmación. Respeta las comprobaciones existentes para borradores y operaciones en curso. Separación visual explícita entre Ajustes y Mis herramientas en Más.
