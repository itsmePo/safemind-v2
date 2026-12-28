# Lista de verificación antes de publicar

**Estado: beta pública de pruebas autorizada; únicamente datos ficticios.** Las comprobaciones manuales de dispositivos físicos y la revisión independiente siguen pendientes.

## Pruebas automatizadas (la ejecución de CI es la fuente de verdad)
- [ ] `npm ci`, pruebas unitarias, compilación y presupuesto de recursos offline.
- [ ] `npm audit --audit-level=high` sin vulnerabilidades de nivel alto o crítico conocidas en el árbol instalado.
- [ ] Pruebas de navegador: acceso, incorporación, navegación, ayuda con la bóveda bloqueada, seis módulos, calendario, calma y plan personal.
- [ ] Copias cifradas, frase incorrecta, recuperación, rotación, cambio de versión, borrado confirmado y aislamiento de ejemplos.
- [ ] Avisos, estados vacíos, 16 paletas, letra ampliada y alto contraste; recursos de imagen disponibles offline.
- [ ] Revisar ejecución en GitHub Actions y corregir regresiones, sin sustituir el resultado por una declaración manual.

## Comprobaciones manuales imprescindibles
- [ ] Android, iOS/iPadOS y escritorio reales: instalación, funcionamiento offline, reabrir, bloqueo y actualización con datos sintéticos.
- [ ] Navegación con teclado y lectores de pantalla reales (TalkBack, VoiceOver y un lector de escritorio), ampliación y movimiento reducido.
- [ ] Confirmar legibilidad y comodidad de todos los temas y companions en móvil.
- [ ] Revisión del lenguaje y herramientas de apoyo con usuarios y profesionales, sin inducir diagnósticos ni dependencia de los personajes.
- [ ] Confirmar que no hay telemetría ni recursos de terceros en ejecución; examinar tráfico y política CSP en el origen final.
- [ ] Revisar el almacenamiento y cifrado con una persona especialista independiente; documentar las limitaciones sin prometer protección absoluta.
- [ ] Verificar separación del origen respecto a otras aplicaciones. GitHub Pages bajo el mismo dominio del usuario comparte origen con otros repositorios; para datos reales, utilizar un origen exclusivo de Kodama y HTTPS. Una demo en Pages debe usar datos ficticios.
- [ ] Comprobar que no hay secretos en el repositorio y que las credenciales válidas históricamente expuestas del proyecto 1.0 están revocadas. No reutilizar su API.
- [ ] Revisar información de apoyo local, privacidad y términos adecuados antes de abrir acceso al público.
- [ ] Comprobar nombre definitivo, versión, manifest, iconos, changelog, URL y autorización expresa de publicación.

## Datos ficticios

`tests/fixtures/demo.ts` genera ejemplos de los seis módulos, un periodo, preferencias y un contacto deliberadamente no válido para llamar. Solo lo cargan las pruebas unitarias y de navegador. No se incluye en `dist` ni se inyecta en la bóveda de una persona usuaria. Los recorridos automatizados abren contextos de navegador independientes y verifican que los registros no se cruzan. No usar fechas o contactos reales para probar la beta.
