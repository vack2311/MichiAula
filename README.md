<div align="center">

  <img src="src/assets/images/michiau_logo_backpack_1797968657142.jpg" alt="Logo de MichiAula: gatito con mochilita" width="156" />

  <h1>MichiAula</h1>

  <p>
    <strong>Cuaderno escolar de preescolar para Android (APK) e iPhone</strong><br />
    Archivo de por vida por año escolar (2027, 2028, 2029, 2030+), 12 gatitos personalizables, notas por tarea, calendario gatuno y planificaciones PDF sin internet.
  </p>

  <p>
    <a href="../../releases/latest"><img src="https://img.shields.io/badge/Descargar%20APK-Android%20(MichiApp)-347a54?style=for-the-badge&logo=android&logoColor=white" alt="Descargar APK para Android" /></a>
    &nbsp;
    <a href="#descargar-para-iphone"><img src="https://img.shields.io/badge/Opción%20iPhone-Safari-ad6177?style=for-the-badge&logo=apple&logoColor=white" alt="Instalar en iPhone" /></a>
  </p>

  <p>
    <img src="https://img.shields.io/badge/Offline-Funciona%20sin%20internet-536ba0?style=flat-square" alt="Funciona sin internet" />
    &nbsp;
    <img src="https://img.shields.io/badge/Años-2027%20·%202028%20·%202029%20·%202030%2B-b07c29?style=flat-square" alt="Archivo multi-año" />
    &nbsp;
    <img src="https://img.shields.io/badge/Licencia-MIT-7f766d?style=flat-square" alt="Licencia MIT" />
  </p>

  <br />

  <img src="src/assets/images/kitten_hero_banner_1797967468324.jpg" alt="Ilustración del aula de MichiAula con gatitos de colores" width="760" />

</div>

---

## Descargar aquí MichiApp

### Para Android (archivo APK directo)

Este repositorio **compila automáticamente el archivo `.apk`** usando GitHub Actions cada vez que subes cambios:

1. Entra a la pestaña **Releases** de este repositorio (o pulsa el botón verde **Descargar APK** arriba).
2. Descarga el archivo **`MichiApp-Android.apk`**.
3. Ábrelo en tu Android y permite *Instalar aplicaciones desconocidas* si te lo solicita. ¡Listo!

> **¿No aparece todavía el Release?** Abre la pestaña **Actions** en GitHub → elige **Compilar APK de Android** → espera 3–4 minutos a que termine en verde (o pulsa **Run workflow**). La APK quedará lista tanto en **Releases** como en **Artifacts**.

*(Nota: dentro de la APK funcionan sin internet los alumnos, 12 gatitos + accesorios, todos los años escolares, asistencia, resúmenes, calendario, tareas, notas, PDFs y herramientas. El escaneo automático por foto requiere un servidor web con clave de Gemini).*

### Descargar para iPhone

Apple **no permite instalar archivos `.apk`** en iPhone (solo funciona en Android). Para tener **MichiApp** en iPhone en pantalla completa, **sin ninguna página de AI Studio**, tienes la opción web instalable (PWA):

1. Publica este mismo repositorio en **Vercel** o **Netlify** (gratis, en 2 minutos, queda con un enlace limpio tipo `michiapp.vercel.app`).
2. Abre ese enlace limpio en **Safari** en el iPhone.
3. Toca **Compartir** → **Agregar a la pantalla de inicio** → **Agregar**.

Verás el ícono del gatito con mochila en el inicio del iPhone y abrirá a pantalla completa igual que una app nativa.

---

## Funciones principales

| Módulo | Qué incluye |
| :--- | :--- |
| **Archivo por años (de por vida)** | Cambia entre **2027, 2028, 2029, 2030** o crea cualquier año nuevo. Cada año guarda por separado sus alumnos, asistencia, tareas, notas, eventos y planes PDF. |
| **Perfil de maestra** | Personaliza tu título (`Lic.`, `Prof.`, `Mtra.`, `Miss`, `Tía`, `Educ.`), nombre, centro educativo, turno, lema y gatito favorito. |
| **12 gatitos personalizables** | Doce ilustraciones distintas en acuarela a las que puedes ponerles **lentes**, **sombreritos/gorros** y **moño, flor, bufanda o corbatín**. |
| **Pase de lista diario** | Marca `Vino`, `Faltó`, `Tarde` o `Just.` con motivo, botón **Guardar lista**, apartado **Faltas y tardes** y resumen mensual por semanas exportable a CSV/impresión. |
| **Escaneo de lista por foto** | Toma una foto de tu lista escrita o impresa para transcribir nombres y agregar comentarios antes de guardarlos. |
| **Alumnos y ejemplos** | Incluye estudiantes de ejemplo listos para explorar, con botón para borrar cada uno o eliminar todos los ejemplos en un toque. |
| **Tareas y notas** | Crea tareas por materia (ej. *Español*) y califica a cada niño con su **nota** y el **comentario de por qué su nota**, más un resumen de **Notas por alumno** con promedio. |
| **Calendario gatuno** | Cada mes tiene su propio gatito ilustrado de temporada, la cuadrícula de días está decorada con patitas y gatitos, muestra cumpleaños, y resalta el **Día del Maestro** con un **corazón rojo** (fecha configurable por país). |
| **Planificaciones PDF** | Sube tus archivos (ej. *Planificación 2027*) y ábrelos página por página sin internet gracias a IndexedDB. |
| **Herramientas del aula** | Selector aleatorio (*¿Quién participa hoy?*), rutina diaria editable, notas rápidas y respaldo completo JSON de todos los años. |

---

## Tres temas suaves

- **Blanco cálido**: Limpio y sereno para aulas iluminadas.
- **Rosado pastel**: Suave y relajante, **con adornos exclusivos de orejitas de gatito y patitas** en la barra, tarjetas y fondo.
- **Negro suave**: Modo oscuro cómodo para trabajar de noche.

---

## Desarrollo local

```bash
npm install
cp .env.example .env
npm run dev
```

Compilar para producción:

```bash
npm run build
npm start
```

---

## Licencia

Distribuido bajo licencia [MIT](LICENSE). Hecho con cariño para maestras de preescolar.
