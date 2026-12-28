<div align="center">

<img src="public/icon-192.png" width="128" height="128" alt="Panda dormido entre bambú">

# Kodama

**Tu espacio personal, a tu ritmo.**

Una aplicación de bienestar emocional, privada, personalizable y que funciona sin conexión.

**2.0.0-beta.4 · Beta de pruebas · Offline-first · Castellano**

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

## Privacidad y funcionamiento offline

- No hay cuentas, servidores ni recopilación de datos personales.
- Los registros se guardan localmente; el bloqueo de acceso es opcional (PIN o contraseña). Sin bloqueo, cualquiera con acceso al mismo perfil del navegador puede abrir tu espacio.
- Puedes crear y restaurar copias cifradas, exportar tus registros o borrarlos.
- Una vez descargados los recursos, la PWA funciona sin conexión.

Kodama no es una herramienta clínica ni sustituye la atención profesional. Conserva una copia cifrada fuera del navegador: el almacenamiento local puede eliminarse y una credencial olvidada puede impedir recuperar el espacio si no tienes una copia accesible.

## Comentarios y sugerencias

En Ajustes → Enviar sugerencias puedes abrir un correo dirigido al autor. No se envían automáticamente datos, registros ni adjuntos.

## Desarrollo

La beta de Kodama 2.0 está publicada en [GitHub Pages](https://itsmepo.github.io/safemind-v2/). Explora sus funciones desde cero, sin datos precargados. Evita información de salud sensible, contactos reales y frases reutilizadas mientras finaliza la revisión de seguridad. El alojamiento comparte origen con otras aplicaciones y aún requiere una revisión independiente de seguridad. AWS queda fuera de esta fase.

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
[Pruebas manuales →](docs/pruebas-manuales.md) · [Lista de verificación de la beta →](docs/beta-checklist.md) · [Historial de cambios →](CHANGELOG.md)

## Autoría

**Kodama 2.0** es un proyecto independiente de [Po (@itsmePo)](https://github.com/itsmePo), reconstruido desde cero a partir de la idea del primer proyecto.

La versión 1.0, [Mental Health](https://github.com/itsmePo/Mental-Health), permanece como antecedente. Los agradecimientos y contribuciones de aquella versión corresponden exclusivamente a ese proyecto.
