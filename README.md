<div align="center">

<img src="public/icon-192.png" width="128" height="128" alt="Panda dormido entre bambú">

# Kodama

**Tu espacio personal, a tu ritmo.**

Una aplicación de bienestar emocional, privada, personalizable y que funciona sin conexión.

**Kodama 1.0 · Offline-first · Castellano**

[**Abrir Kodama**](https://itsmepo.github.io/safemind-v2/) — empieza directamente o personaliza tu espacio con el tutorial.

</div>

## Un espacio para ti

Kodama nace para facilitar el seguimiento de cómo te encuentras y ofrecer herramientas para los momentos en los que necesitas una pausa. Tú eliges qué utilizar, qué ver y cuándo hacerlo.

| Tu espacio | Qué puedes hacer |
| --- | --- |
| Emociones y diario | Registrar tu ánimo diario, crear emociones propias y escribir tus pensamientos. |
| Crisis y calma | Utilizar un cronómetro voluntario, ejercicios de respiración, anclaje y un plan de apoyo. |
| Ciclo menstrual | Registrar periodos y síntomas, consultar el historial y, si hay suficientes registros, una orientación opcional del próximo periodo. |
| Descanso y hábitos | Llevar tus propios registros sin objetivos obligatorios. |
| Calendario y evolución | Consultar tus registros y exportar informes PDF o CSV. |

## Hazlo tuyo

Cuatro ambientes —**Orgánico, Nocturno, Atmosférico y Minimalista**— con dieciséis paletas, vista previa, texto ajustable, alto contraste y modo de baja estimulación. Puedes ordenar tus módulos, elegir favoritos y configurar el acceso rápido a la ayuda.

### Conoce a tus companions

<table>
<tr>
<td align="center"><img src="public/companions/nox.webp" width="96" alt="Gato negro"><br><b>Nox</b></td>
<td align="center"><img src="public/companions/momo.webp" width="96" alt="Panda"><br><b>Momo</b></td>
<td align="center"><img src="public/companions/boo.webp" width="96" alt="Fantasmita"><br><b>Boo</b></td>
</tr>
<tr>
<td align="center"><img src="public/companions/musgo.webp" width="96" alt="Tortuga"><br><b>Musgo</b></td>
<td align="center"><img src="public/companions/luna.webp" width="96" alt="Polilla"><br><b>Luna</b></td>
<td align="center"><img src="public/companions/pipo.webp" width="96" alt="Pajarito"><br><b>Pipo</b></td>
</tr>
<tr>
<td align="center"><img src="public/companions/koda.webp" width="96" alt="Espíritu del bosque"><br><b>Koda</b></td>
<td align="center"><img src="public/companions/ryu.webp" width="96" alt="Dragón japonés"><br><b>Ryū</b></td>
<td align="center"><img src="public/companions/nami.webp" width="96" alt="Pez koi"><br><b>Nami</b></td>
</tr>
</table>

Todos son opcionales. No existen rachas, necesidades de mantenimiento ni penalizaciones. También puedes utilizar Kodama sin companion.

## Instalar en iPhone o iPad

1. Abre [Kodama](https://itsmepo.github.io/safemind-v2/) en Safari.
2. En **Compartir**, selecciona **Añadir a pantalla de inicio**. Si no aparece, revisa **Editar acciones** al final del menú. En Chrome para iOS también puede estar disponible desde Compartir.
3. Activa **Abrir como app web** si aparece y confirma. Abre Kodama desde su nuevo icono con conexión la primera vez.
4. En Ajustes → Privacidad y datos → Instalación y actualizaciones, verifica que los recursos offline estén preparados.

No requiere cuenta de Apple Developer ni App Store. Si ya tienes datos en el navegador, exporta una copia cifrada antes de instalar: la app de inicio puede tener almacenamiento separado. No borres la instalación anterior para actualizarla.

## Registro menstrual rápido

Pulsa una fecha del calendario menstrual para abrir sus eventos, o usa Registrar evento debajo del calendario. El asistente muestra una categoría cada vez y permite guardar sin completar las demás. El seguimiento de anticonceptivos orales y el modo de ciclos irregulares/SOP son opcionales; se suspenden las estimaciones del ciclo cuando esos modos están activos. No es una guía de dosificación ni anticoncepción. Los recordatorios siguen limitados a la app abierta.

## Conservación de datos

En Ajustes → Privacidad y datos puedes generar una copia cifrada del espacio y compartirla o guardarla en Archivos. Confirma la copia solo después de comprobar el archivo. Kodama puede recordártelo cada 7, 15 o 30 días y solicita almacenamiento persistente cuando el navegador lo permite. La réplica interna no evita el borrado completo de datos del sitio. No se envían registros fuera del dispositivo automáticamente.

El ciclo menstrual incluye calendario de registros, previsiones orientativas y avisos, estadísticas, síntomas y datos íntimos opcionales. No confirma la ovulación ni sirve como método anticonceptivo. Los avisos del sistema son opcionales, genéricos y solo se entregan mientras Kodama está abierto y desbloqueado; no hay servicio de notificaciones push ni programación en segundo plano.

## Privacidad y funcionamiento offline

- No hay cuentas, servidores ni recopilación de datos personales.
- Los registros se guardan localmente; el bloqueo de acceso es opcional (PIN o contraseña). Sin bloqueo, cualquiera con acceso al mismo perfil del navegador puede abrir tu espacio.
- Puedes crear y restaurar copias cifradas, exportar tus registros o borrarlos.
- Una vez descargados los recursos, la PWA funciona sin conexión.

Kodama no es una herramienta clínica ni sustituye la atención profesional. Conserva una copia cifrada fuera del navegador: el almacenamiento local puede eliminarse y una credencial olvidada puede impedir recuperar el espacio si no tienes una copia accesible.

## Comentarios y sugerencias

En Ajustes → Enviar sugerencias puedes abrir un correo dirigido al autor. No se envían automáticamente datos, registros ni adjuntos.

## Desarrollo

Kodama está disponible en [GitHub Pages](https://itsmepo.github.io/safemind-v2/). La aplicación inicia sin registros de ejemplo. Para datos especialmente sensibles se recomienda un origen exclusivo, ya que el dominio de GitHub Pages puede compartirse con otros proyectos. El alojamiento en AWS se estudiará más adelante.

**Tecnologías:** React, TypeScript, Vite, IndexedDB, Web Crypto y Service Worker.

```bash
npm ci
npm run dev
```

Para probar la PWA offline, compilar y servir la versión de producción:

```bash
npm run build
npm run preview
```

[Arquitectura, seguridad, instalación y pruebas →](docs/arquitectura.md)
[Pruebas manuales →](docs/pruebas-manuales.md) · [Lista de verificación de publicación →](docs/publicacion.md) · [Historial de cambios →](CHANGELOG.md)

## Autoría

**Kodama 1.0** es un proyecto independiente de [Po (@itsmePo)](https://github.com/itsmePo), reconstruido desde cero a partir de la idea del primer proyecto.

El proyecto original, [Mental Health](https://github.com/itsmePo/Mental-Health), permanece como antecedente. Los agradecimientos y contribuciones de aquel proyecto corresponden exclusivamente a Mental Health. Kodama 1.0 es de Po.


### Continuidad de tus datos y companions

Desde **Más → Mis datos** puedes comprobar la situación del almacenamiento, revisar qué se guarda y acceder a las copias y exportaciones. Verifica una copia cifrada sin restaurarla. Un recordatorio genérico de calendario es opcional: solo se exporta la hora elegida, no los datos de salud, y su entrega depende de tu calendario.

Los companions incluyen personalidades y diálogos locales, mensajes contextuales opcionales, estados visuales suaves y pequeños secretos voluntarios. No hay rachas ni necesidad de interactuar. Las ilustraciones originales se conservan y se amplían con siete expresiones por personaje (63 en total), almacenadas localmente.

Si una instalación muestra una portada antigua, abre Kodama con conexión y cierra todas sus pestañas y ventanas; vuelve a abrirla. **No borres los datos del sitio.** Ajustes permite comprobar actualizaciones e identificar la compilación.
