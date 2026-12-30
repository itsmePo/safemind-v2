# Auditoría de experiencia de Kodama — T30
Fecha: 29/12/2026. Alcance: rutas de registro real, calendario general, ciclo menstrual, navegación, feedback y ajustes. No es una certificación clínica ni de accesibilidad total.

## Correcciones inmediatas (en esta revisión)
| ID | Hallazgo | Corrección y criterio |
|---|---|---|
| Q01 | El calendario ofrecía añadir eventos futuros y después los rechazaba, o abría hoy desde un mes diferente. | Futuro consultable, sin acción de crear; botón inferior del ciclo respeta el día visible/seleccionado. Fecha real validada en `saveEntry`. Las copias existentes se conservan. |
| Q02 | Marcar la menstruación era un flujo de inicio/fin incluso para un día seleccionado. | Marcar el día directamente, sin volver a elegir fecha ni inferir sangrado en los huecos; unir días contiguos registrados. El intervalo histórico completo se gestiona por separado. |
| Q03 | El día seleccionado se podía sustituir dentro de la ventana menstrual. | Fecha de referencia visible y fija, sin campo duplicado. |
| Q04 | La revisión posterior y los detalles competían con el guardado. Un fallo de persistencia podía quedar detrás del diálogo. | Un único guardado desde cualquier categoría, cierra solo si la escritura termina; error visible dentro del diálogo, valores conservados, protección contra duplicados. |
| Q05 | Una toma corregida podía perder una hora ya registrada al guardar el mismo estado. | Una toma por día, se conserva la hora si se repite el estado, nunca se inventa una hora; hora no aplicable se borra al marcar olvido/descanso. |
| Q06 | La gestión de intervalos históricos confundía el registro cotidiano. | Etiqueta explícita «Añadir intervalo anterior», formulario avanzado separado. |

## Pendientes ordenados por impacto
| Prioridad / tarea | Hallazgo verificable en el código | Criterio de aceptación |
|---|---|---|
| P0 / Q07 | `Entries` y `ModuleTiles` (main.tsx): el botón + lleva a un selector, luego a la página del módulo y luego a Nuevo registro. | Seleccionar tipo de evento abre directamente su ventana de registro con fecha de hoy. Al guardar, volver al contexto de origen. |
| P0 / Q08 | `RecordEditor`: las operaciones tienen campos de fecha, título y detalles compartidos, aunque algunos no aportan valor. | Diario: escribir y guardar. Descanso: horas y minutos legibles (sin conversión obligatoria). Hábitos: marcar una actividad; título solo si es imprescindible. El selector de ánimo directo reutiliza la misma biblioteca y las emociones personalizadas. |
| P0 / Q09 | `CycleEventDialog` permite consultar entradas; la edición genérica del ciclo no presenta todas las propiedades del evento rápido (píldora, flujo vaginal, dolor, etc.). | Pulsar evento existente abre el editor visual de esa categoría, no el formulario genérico; corregir/eliminar solo el dato elegido, sin duplicar ni perder campos. |
| P0 / Q10 | `CrisisTimer` mezcla cronómetro y formulario de detalles; se duplica con el editor general. | Iniciar/detener en una acción; guardar sin detalles obligatorios y completar después voluntariamente. Cronómetro persistente. |
| P1 / Q11 | `Settings`, `Support` y `Personalization`: numerosos formularios y controles de configuración en una página larga. | Ajustes organizados por pantallas cortas: apariencia, herramientas, privacidad, notificaciones y apoyo. Acciones destructivas separadas. Un solo patrón de guardar, volver y deshacer cuando proceda. |
| P1 / Q12 | `Calendar` y `CyclePanel` tienen calendarios y convenciones de interacción distintas. | Misma lógica de fecha/mes, indicación inequívoca de hoy, seleccionado, futuro, eventos y estimaciones; revisar áreas táctiles y casos de cambio de mes, año y medianoche. |
| P1 / Q13 | `Calm` y `CalmLibrary` muestran herramientas, personalización y catálogo en un mismo flujo. | Entrar directamente al ejercicio, una instrucción por pantalla, salida clara, favoritos, ajustes fuera de la ejecución y sin estímulos impuestos. |
| P1 / Q14 | `style.css` acumula estilos de varias iteraciones y excepciones responsivas. | Consolidar por componente, evitar parches repetidos, verificar tamaños de texto, espacios, paletas, navegación, foco y teclado en 320/360/390/768/1440 px. No rehacer el almacenamiento. |
| P2 / Q15 | `Stats` presenta recuentos y promedios; poco contexto visual. | Resumen descriptivo por módulo, sin juicios ni diagnósticos; periodo elegido en pocas pulsaciones, ocultar datos innecesarios. |
| P0 / Q16 | Las pruebas previas comprobaban persistencia y controles, pero faltaban escenarios de intención real (p. ej. mañana, corrección de un dato, cierre tras guardar). | Pruebas de tareas completas con límites de pulsaciones, capturas, estado de error y recarga offline; revisión manual en móvil real antes de dar por cerrada la experiencia. |

## Regla de producto
No incorporar módulos nuevos hasta cerrar los P0. Separar registro real de planificación; una fecha decidida no se pregunta otra vez. Un guardado confirma la operación real, nunca solo un cambio visual. No modificar datos existentes por aplicar cambios de interfaz.

## T31 — intervención
- Q07: selector modal sobre la pantalla de origen; las páginas de módulos continúan accesibles desde Inicio y Más.
- Q08: fecha contextual; campos opcionales plegados; diario sin título obligatorio, descanso en horas/minutos, hábito con estado hecho por defecto (editable), biblioteca compartida de emociones.
- Q09: edición menstrual por categoría del registro existente, conservando el identificador y los campos de categorías no modificadas. El editor histórico de intervalos se mantiene separado.
- Q10: inicio y fin del cronómetro sin formulario obligatorio; el registro se puede completar después.
- Q14 (parcial): se retiran estilos del selector anterior y se compactan cabecera de Inicio, espacios de historial y editores. No es aún una reescritura global de CSS.
- Q16: pruebas de navegador sobre recorridos completos, persistencia offline y accesibilidad; revisión física de Android/iOS pendiente.

## T32 — intervención
- Q11: menú de Ajustes por subpantallas; cada formulario de apariencia, módulos y companion guarda exclusivamente su sección. Protección frente a descartar cambios de estos tres formularios. Copias y borrado en apartados diferentes.
- Q12: componente y selector de fechas compartidos entre ambos calendarios (mes, hoy, día, futuro). El calendario general conserva vistas Mes/Semana/Día; el menstrual conserva las predicciones diferenciadas.
- Q13: práctica independiente del catálogo, sin sonido automático. Sonido y frases en secciones plegables; audio detenido al abandonar la biblioteca o cerrar su sección.
- Q14: reglas de calendario consolidadas; menú de ajustes, tarjeta de ejercicio y resumen adaptables. Ventanas de registro e intervalos comparten cabecera y foco; confirmación de descarte compartida. No se sustituyen los cuatro temas ni se modifica el almacenamiento.
- Q15: duración legible (horas/minutos), tarjetas de resumen por módulo y filas de historial pulsables. Exportación mantiene su formato previo y no se añade interpretación clínica.
- Q16: pruebas de regresión, recorridos offline y capturas reales de navegador. Revisión en dispositivos físicos pendiente.

## T33 — reactivación y recorridos de módulos
- El cuestionario no determina permisos: los seis módulos se pueden activar u ocultar desde Módulos y perfil, con interruptores que guardan al pulsar y confirman la operación. No se modifican registros ni se reinicia la aplicación.
- Los accesos rápidos muestran los módulos activos y enlazan directamente a gestionar los demás. Más y los estados vacíos llevan a la misma pantalla. Cuando la vista de favoritos queda vacía, Inicio vuelve a mostrar las herramientas disponibles.
- El guardado de módulos no restablece un borrador de nombre o las demás preferencias del perfil. Prueba específica con tutorial parcial, registro, ocultación/reactivación y recarga offline.
- Los recorridos automatizados no sustituyen la comprobación física de ergonomía y vibración en iOS/Android.

## T33/T34 — estabilización (primera intervención)
- Descanso por hora de dormir y despertar; fecha de despertar, estimación nocturna y siestas, duración manual voluntaria, campos nuevos opcionales compatibles con datos anteriores, suma diaria de anotaciones. Las horas de inicio y fin se conservan en copias e informes.
- Corrección de un día menstrual desde ambos calendarios; conserva los demás días, separa tramos y advierte si se va a quitar un intervalo con notas.
- Actividades habituales reutilizables desde el editor, sin volver a escribir. Protección de borradores del plan de apoyo/contactos.
- Lenguaje de uso cotidiano: Anotar / Anotaciones / Tu día, sin confundir el diario con el historial. Descanso, diario y otros módulos tienen acentos discretos que respetan la paleta y baja estimulación.
- Los diálogos, personalidades y sprites de companions no se cambian. Queda revisión física, auditoría completa de restantes flujos y consolidación global del CSS; no se declara cerrada la totalidad de T33/T34 por estas correcciones.
