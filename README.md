<div align="center">

  <img src="src/assets/images/michiau_logo_backpack_1797968657142.jpg" alt="Logo de MichiAula: gatito con mochilita" width="156" />

  <h1>MichiAula</h1>

  <p>
    <strong>Cuaderno web escolar de preescolar para computadora (PC)</strong><br />
    Archivo de por vida por año escolar (2027, 2028, 2029, 2030+), 12 gatitos personalizables, notas por tarea, calendario gatuno y planificaciones PDF sin internet.
  </p>

  <p>
    <a href="https://ais-pre-lkqrednsiz3gb5jvrrqxxr-609514649765.us-west1.run.app"><img src="https://img.shields.io/badge/Abrir%20MichiAula-Página%20web-c95d7a?style=for-the-badge" alt="Abrir MichiAula" /></a>
    &nbsp;
    <a href="#version-android-apk"><img src="https://img.shields.io/badge/Espacio%20APK-Android-347a54?style=for-the-badge&logo=android&logoColor=white" alt="Espacio APK para Android" /></a>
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

## Abrir la página web

- **[Abrir MichiAula aquí](https://ais-pre-lkqrednsiz3gb5jvrrqxxr-609514649765.us-west1.run.app)**

---

## ¿Qué es MichiAula?

**MichiAula** es una **página web completa para maestras de preescolar**, pensada para usarse cómodamente desde la **computadora (PC / laptop)**. Todos tus registros, estudiantes, asistencias, notas y planificaciones en PDF se guardan localmente en el navegador y se organizan **por año escolar** para que nunca pierdas tu historial.

---

## Funciones principales

| Módulo | Qué incluye |
| :--- | :--- |
| **Archivo por años (de por vida)** | Cambia entre **2027, 2028, 2029, 2030** o crea cualquier año nuevo. Cada año guarda por separado sus alumnos, asistencia, tareas, notas, eventos y planes PDF. |
| **Perfil de maestra** | Personaliza tu título (`Lic.`, `Prof.`, `Mtra.`, `Miss`, `Tía`, `Educ.`), nombre, centro educativo, turno, lema y gatito favorito. |
| **12 gatitos personalizables** | Doce ilustraciones distintas en acuarela a las que puedes ponerles **lentes**, **sombreritos/gorros** y **moño, flor, bufanda o corbatín**. |
| **Pase de lista diario** | Marca `Vino`, `Faltó`, `Tarde` o `Just.` con motivo, botón **Guardar lista**, apartado **Faltas y tardes** y resumen mensual por semanas exportable a CSV/impresión. |
| **Escaneo de lista por foto** | Sube una foto de tu lista escrita o impresa para transcribir nombres y agregar comentarios antes de guardarlos. |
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

## Versión Android (APK)

Este repositorio deja listo el espacio y la compilación automática para **Android** en caso de querer descargarla también en el teléfono:

- **[Descargar APK (Releases)](../../releases/latest)** — cuando el flujo **Compilar APK de Android** termine en la pestaña **Actions**, el archivo **`MichiApp-Android.apk`** aparecerá listo aquí (y también en **Artifacts**).

---

## Ejecutar la página web localmente

```bash
# 1. Instalar dependencias
npm install

# 2. Configurar variables de entorno (opcional para escanear fotos)
cp .env.example .env

# 3. Iniciar la página web
npm run dev
```

Abre `http://localhost:3000` en tu navegador.

### Compilar para producción

```bash
npm run build
npm start
```

---

## Licencia

Distribuido bajo licencia [MIT](LICENSE). Hecho con cariño para maestras de preescolar.
