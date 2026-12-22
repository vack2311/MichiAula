<div align="center">

  <img src="src/assets/images/michiau_logo_backpack_1797968657142.jpg" alt="Logo de MichiAula: gatito con mochilita" width="156" />

  <h1>MichiAula</h1>

  <p>
    <strong>Cuaderno escolar de preescolar para iPhone y Android</strong><br />
    Archivo de por vida por año escolar (2027, 2028, 2029, 2030+), 12 gatitos personalizables, notas por tarea, calendario gatuno y planificaciones PDF sin internet.
  </p>

  <p>
    <a href="https://ais-pre-lkqrednsiz3gb5jvrrqxxr-609514649765.us-west1.run.app"><img src="https://img.shields.io/badge/Descargar%20aquí-MichiApp-c95d7a?style=for-the-badge" alt="Descargar aquí MichiApp" /></a>
  </p>

  <p>
    <a href="#descargar-para-iphone"><img src="https://img.shields.io/badge/Opción%20iPhone-Safari-ad6177?style=flat-square&logo=apple&logoColor=white" alt="Opción iPhone" /></a>
    &nbsp;
    <a href="#descargar-para-android"><img src="https://img.shields.io/badge/Opción%20Android-Chrome-347a54?style=flat-square&logo=android&logoColor=white" alt="Opción Android" /></a>
    &nbsp;
    <img src="https://img.shields.io/badge/Offline-Funciona%20sin%20internet-536ba0?style=flat-square" alt="Funciona sin internet" />
    &nbsp;
    <img src="https://img.shields.io/badge/Años-2027%20·%202028%20·%202029%20·%202030%2B-b07c29?style=flat-square" alt="Archivo multi-año" />
  </p>

  <br />

  <img src="src/assets/images/kitten_hero_banner_1797967468324.jpg" alt="Ilustración del aula de MichiAula con gatitos de colores" width="760" />

</div>

---

## Descargar aquí MichiApp

Pulsa el enlace para abrir e instalar **MichiApp** en tu celular (no necesitas App Store ni Play Store):

- **[Descargar aquí MichiApp](https://ais-pre-lkqrednsiz3gb5jvrrqxxr-609514649765.us-west1.run.app)**

Funciona en pantalla completa, con el ícono del gatito en tu inicio, y guarda tus datos y planificaciones PDF en el teléfono para usarlos **sin internet**.

### Descargar para iPhone

1. Toca **[Descargar aquí MichiApp](https://ais-pre-lkqrednsiz3gb5jvrrqxxr-609514649765.us-west1.run.app)** y ábrelo en **Safari**.
2. Toca el botón **Compartir** en la barra inferior (cuadrado con flecha hacia arriba).
3. Elige **Agregar a la pantalla de inicio** y confirma con **Agregar**.

### Descargar para Android

1. Toca **[Descargar aquí MichiApp](https://ais-pre-lkqrednsiz3gb5jvrrqxxr-609514649765.us-west1.run.app)** y ábrelo en **Google Chrome**.
2. Toca el menú de los tres puntos (**⋮**) arriba a la derecha.
3. Elige **Instalar aplicación** (o **Agregar a la pantalla principal**) y confirma con **Instalar**.

> **Consejo:** también puedes tocar el botón **Instalar MichiAula** dentro de *Herramientas y temas* en la propia app para ver esta guía o lanzar la instalación directa en Android.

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
# 1. Instalar dependencias
npm install

# 2. Configurar variables de entorno
cp .env.example .env
# Agrega tu GEMINI_API_KEY en .env para habilitar el escaneo de listas desde foto

# 3. Iniciar servidor de desarrollo
npm run dev
```

Disponible en `http://localhost:3000`.

### Compilar y ejecutar en producción

```bash
npm run build
npm start
```

---

## Variables de entorno

| Variable | Uso |
| :--- | :--- |
| `GEMINI_API_KEY` | Requerida en el servidor para `POST /api/transcribe-roster` (transcripción de fotos de listas de estudiantes). |
| `PORT` | Puerto del servidor Node.js (por defecto `3000`). |

---

## Estructura del proyecto

```text
├── public/                 # Íconos PNG de la PWA (iPhone / Android) y favicon
├── src/
│   ├── assets/images/      # 12 gatitos en acuarela, portada y logo con mochilita
│   ├── components/         # Vistas, personalizador de gatitos, calendario, PDF y splash
│   ├── lib/                # Almacenamiento multi-año, IndexedDB (PDFs), fechas y PWA
│   ├── types.ts            # Tipos TypeScript del cuaderno escolar
│   ├── index.css           # Temas (Blanco / Rosado con orejitas / Negro) y fuentes
│   └── App.tsx             # Shell principal con vista iPhone, Android y Completa
├── server.ts               # Servidor Express + transcripción de listas con Gemini
├── vite.config.ts          # Configuración Vite + Service Worker PWA
└── README.md
```

---

## Licencia

Distribuido bajo licencia [MIT](LICENSE). Hecho con cariño para maestras de preescolar.
