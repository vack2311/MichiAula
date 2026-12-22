<div align="center">

  <img src="src/assets/images/michiau_logo_backpack_1797968657142.jpg" alt="Logo de MichiAula: gatito con mochilita" width="150" />

  <h1>MichiAula</h1>

  <p>
    <strong>Cuaderno escolar de preescolar para iPhone y Android</strong><br />
    Diseñado con temática de gatitos, tres temas suaves y todo lo que necesita una maestra en el aula.
  </p>

  <p>
    <img src="https://img.shields.io/badge/PWA-iPhone%20%26%20Android-ad6177?style=flat-square" alt="PWA iPhone y Android" />
    <img src="https://img.shields.io/badge/Offline-Listo%20sin%20internet-347a54?style=flat-square" alt="Funciona sin internet" />
    <img src="https://img.shields.io/badge/React-19%20%2B%20TypeScript-332329?style=flat-square" alt="React 19 y TypeScript" />
    <img src="https://img.shields.io/badge/Licencia-MIT-b07c29?style=flat-square" alt="Licencia MIT" />
  </p>

  <br />

  <img src="src/assets/images/kitten_hero_banner_1797967468324.jpg" alt="Ilustración del aula de MichiAula con gatitos de colores" width="760" />

</div>

---

## ¿Qué es MichiAula?

**MichiAula** es una aplicación web instalable (**PWA**) pensada especialmente para **maestras de preescolar**. Funciona directamente en **iPhone** (Safari), **Android** (Chrome) y computadora, guarda los datos y archivos PDF en el propio dispositivo para trabajar **sin internet**, y mantiene una estética cálida y tranquila llena de gatitos ilustrados.

---

## Funciones principales

| Módulo | Qué puedes hacer |
| :--- | :--- |
| **Perfil de maestra** | Crea tu perfil con título profesional (`Lic.`, `Prof.`, `Mtra.`, `Miss`, `Tía`, `Educ.`), nombre, centro educativo, grupo, turno, lema y gatito favorito. |
| **Pase de lista diario** | Marca `Vino`, `Faltó`, `Tarde` o `Just.` con comentario automático por motivo y botón **Guardar lista** que registra si ya pasaste asistencia y a qué hora. |
| **Faltas y tardes** | Apartado dedicado para ver qué días guardaste lista y filtrar quién faltó, llegó tarde o tiene permiso justificado junto con su comentario. |
| **Resumen mensual por semanas** | Calcula cuántos días vino cada estudiante en la **Semana 1, 2, 3, 4 y 5**, porcentaje de asistencia, exportación a **Excel / CSV** y vista imprimible. |
| **Escaneo de lista por foto** | Toma una foto de tu lista escrita a mano o impresa para transcribir todos los nombres y agregar comentarios antes de guardarlos. |
| **Agregar varios nombres** | También puedes empezar desde cero y escribir o pegar una lista completa (un nombre por renglón) en segundos. |
| **Estudiantes y comentarios** | Expediente individual con gatito ilustrado, cumpleaños, contacto de familia (llamada rápida), alergias y observaciones categorizadas. |
| **Listas enlazadas de tareas** | Crea actividades vinculadas automáticamente con todos tus estudiantes (`Listo`, `En proceso`, `Pendiente` y notas). |
| **Calendario gatuno** | Calendario mensual decorado con gatitos que reúne cumpleaños de alumnos, asistencias, tareas pendientes y eventos del aula. |
| **Planificaciones PDF** | Sube archivos como *Planificación 2027* y léelos página por página dentro de la app sin conexión (almacenados con IndexedDB). |
| **Herramientas de aula** | Selector aleatorio de gatito (*¿Quién participa?*), rutina del día editable, notas rápidas y respaldo/restauración JSON. |

---

## Tres temas suaves

- **Blanco cálido**: Limpio, sereno y cómodo para aulas iluminadas.
- **Rosado pastel**: Suave y relajante (sin tonos fuertes ni chillones).
- **Negro suave**: Modo oscuro cálido con alto contraste para revisar planificaciones de noche.

Además, en computadora puedes previsualizar la app en marco de **iPhone**, **Android** o **Pantalla completa**, y repetir la **pantalla de carga animada** en cualquier momento.

---

## Cómo instalarla en el teléfono

No necesitas pasar por App Store ni Play Store ni instalar archivos riesgosos de terceros.

### En iPhone (Safari)
1. Abre el enlace publicado de **MichiAula** en **Safari**.
2. Toca el botón **Compartir** (cuadrado con flecha hacia arriba).
3. Elige **Agregar a la pantalla de inicio** y confirma con **Agregar**.

### En Android (Chrome)
1. Abre el enlace publicado de **MichiAula** en **Chrome**.
2. Toca el menú **⋮** en la esquina superior derecha.
3. Selecciona **Instalar aplicación** (o **Agregar a la pantalla principal**).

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

La aplicación estará disponible en `http://localhost:3000`.

### Compilar para producción

```bash
npm run build
npm start
```

---

## Variables de entorno

Revisa `.env.example` antes de publicar:

| Variable | Uso |
| :--- | :--- |
| `GEMINI_API_KEY` | Requerida en el servidor para el endpoint `POST /api/transcribe-roster` (transcripción de fotos de listas de estudiantes). |
| `PORT` | Puerto del servidor Node.js (por defecto `3000`). |

---

## Estructura del proyecto

```text
├── public/                 # Íconos PNG de la PWA (iOS / Android) y favicon
├── src/
│   ├── assets/images/      # Ilustraciones en acuarela (logo con mochilita y gatitos)
│   ├── components/         # Vistas, modales, lector PDF, calendario, splash y logo
│   ├── lib/                # Almacenamiento local, IndexedDB (PDFs), fechas y PWA
│   ├── types.ts            # Tipos TypeScript del aula
│   ├── index.css           # Temas (Blanco / Rosado / Negro) y tipografía
│   └── App.tsx             # Shell principal con vista iPhone, Android y Completa
├── server.ts               # Servidor Express + transcripción de fotos con Gemini
├── vite.config.ts          # Configuración de Vite y Service Worker PWA
└── README.md
```

---

## Licencia

Distribuido bajo licencia [MIT](LICENSE). Hecho con cariño para facilitar el día a día en preescolar.
