# Pruebas manuales de Kodama

Usar solo datos inventados y una frase exclusiva de prueba. No limpiar almacenamiento de una instalación con datos que se quieran conservar. Registrar dispositivo, navegador, versión de Kodama y resultado.

| Prueba | Pasos y resultado esperado |
|---|---|
| Android | Abrir en Chrome, elegir Instalar aplicación o Añadir a pantalla de inicio si se ofrece; abrir desde el icono. |
| iOS/iPadOS | Abrir en Safari (y Chrome si ofrece la acción), Compartir → Añadir a pantalla de inicio → Abrir como app web si aparece; comprobar icono, modo independiente, guía oculta al instalar, rotación, teclado, zonas seguras, arranque offline y persistencia. Si no hay acción en Safari, comprobar Editar acciones. No borrar datos para actualizar. |
| Escritorio | Abrir en navegador compatible, instalar desde su menú si está disponible; comprobar teclado y ventana redimensionada. |
| Sin conexión | Esperar disponibilidad offline, activar modo avión, cerrar y abrir, crear un registro ficticio, bloquear y desbloquear; comprobar que persiste. |
| Actualización | Guardar copia cifrada de prueba, aplicar nueva versión cuando esté disponible y comprobar los registros previos. |
| Accesibilidad | Probar lector de pantalla, teclado, tamaño de texto, contraste, 16 paletas, baja estimulación, ayuda y companion desactivado. |
| Copias | Exportar copia cifrada, restaurarla en otro perfil de pruebas, comprobar frase incorrecta y registros sin usar datos reales. |
| Crisis y calma | Comprobar cronómetro persistente, pausa/fin, plan ficticio, acceso ayuda sin companion y acciones voluntarias. |
| Privacidad | Revisar tráfico con herramientas del navegador: sin peticiones a otros orígenes durante el recorrido ordinario; evitar enlaces externos en modo avión. |

En iOS, verificar compartir la copia cifrada a Archivos, abrir Kodama en un espacio de prueba vacío y restaurar el archivo. Comprobar permiso de notificaciones, aviso genérico sin información íntima, y que no se prometen avisos con la app cerrada. Probar estimaciones menstruales con 4 ciclos regulares e historial insuficiente/irregular.

Las pruebas físicas no se sustituyen por simulaciones de tamaño en Chromium. Las capacidades de instalación y recordatorios dependen del navegador y sistema. Para datos especialmente sensibles se recomienda un origen exclusivo; las pruebas se realizan con datos inventados.
