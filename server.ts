import 'dotenv/config';
import express from 'express';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { GoogleGenAI } from '@google/genai';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env.PORT) || 3000;
const HOST = '0.0.0.0';

function getGeminiClient(): GoogleGenAI {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    throw new Error('GEMINI_API_KEY no está configurada en el servidor (Settings > Secrets).');
  }
  return new GoogleGenAI({
    apiKey,
    httpOptions: {
      headers: { 'User-Agent': 'aistudio-build' },
    },
  });
}

const ALLOWED_IMAGE_TYPES = new Set([
  'image/jpeg',
  'image/jpg',
  'image/png',
  'image/webp',
  'image/heic',
  'image/heif',
]);

async function startServer(): Promise<void> {
  const app = express();
  app.use(express.json({ limit: '15mb' }));

  app.get('/api/health', (_req, res) => {
    res.json({ ok: true });
  });

  app.post('/api/transcribe-roster', async (req, res) => {
    try {
      const body = req.body as { imageBase64?: unknown; mimeType?: unknown };
      const rawBase64 = typeof body?.imageBase64 === 'string' ? body.imageBase64.trim() : '';
      const rawMime = typeof body?.mimeType === 'string' ? body.mimeType.trim().toLowerCase() : 'image/jpeg';

      if (!rawBase64) {
        res.status(400).json({ error: 'Debes subir o tomar una foto de la lista de estudiantes.' });
        return;
      }

      const normalizedMime = rawMime === 'image/jpg' ? 'image/jpeg' : rawMime;
      if (!ALLOWED_IMAGE_TYPES.has(normalizedMime)) {
        res.status(400).json({ error: 'Formato de imagen no compatible. Usa JPG, PNG o WebP.' });
        return;
      }

      const cleanBase64 = rawBase64.includes(',') ? rawBase64.split(',')[1] : rawBase64;
      if (!cleanBase64 || cleanBase64.length < 32) {
        res.status(400).json({ error: 'La imagen está vacía o dañada. Intenta tomar otra foto.' });
        return;
      }

      const ai = getGeminiClient();

      const interaction = await ai.interactions.create({
        model: 'gemini-helium',
        store: false,
        system_instruction:
          'Eres un asistente especializado en transcribir listas escolares de preescolar escritas a mano o impresas en español. Extrae con precisión los nombres completos de cada estudiante, conservando tildes y eñes correctamente. Ignora encabezados como "Lista", "No.", fechas, firmas o líneas vacías. Si una fila tiene una observación breve o grupo, inclúyela en note; si no, deja note vacío. Si no hay nombres legibles, devuelve students como un arreglo vacío.',
        input: [
          {
            type: 'image',
            mime_type: normalizedMime,
            data: cleanBase64,
          },
          {
            type: 'text',
            text: 'Transcribe todos los nombres de los estudiantes que aparecen en esta imagen de lista escolar. Devuelve también el título de la lista o grupo si aparece visible en detectedTitle.',
          },
        ],
        response_format: {
          type: 'text',
          mime_type: 'application/json',
          schema: {
            type: 'object',
            properties: {
              detectedTitle: {
                type: 'string',
                description: 'Título, grupo o sección detectado en la hoja, si existe.',
              },
              students: {
                type: 'array',
                description: 'Lista ordenada de estudiantes encontrados en la imagen.',
                items: {
                  type: 'object',
                  properties: {
                    name: {
                      type: 'string',
                      description: 'Nombre y apellido del estudiante.',
                    },
                    note: {
                      type: 'string',
                      description: 'Observación breve opcional escrita junto al nombre.',
                    },
                  },
                  required: ['name'],
                },
              },
            },
            required: ['students'],
          },
        },
      });

      const outputText = interaction.output_text?.trim();
      if (!outputText) {
        res.status(502).json({ error: 'No se recibió una transcripción válida de la imagen.' });
        return;
      }

      const parsed = JSON.parse(outputText) as {
        detectedTitle?: string;
        students?: Array<{ name?: string; note?: string }>;
      };

      const students = Array.isArray(parsed.students)
        ? parsed.students
            .map((entry) => ({
              name: typeof entry?.name === 'string' ? entry.name.trim() : '',
              note: typeof entry?.note === 'string' ? entry.note.trim() : '',
            }))
            .filter((entry) => entry.name.length > 0)
        : [];

      res.json({
        detectedTitle: typeof parsed.detectedTitle === 'string' ? parsed.detectedTitle.trim() : '',
        students,
      });
    } catch (error) {
      const message = error instanceof Error ? error.message : 'Error inesperado al transcribir la foto.';
      const status = message.includes('GEMINI_API_KEY') ? 500 : 502;
      console.error('[/api/transcribe-roster]', message);
      res.status(status).json({ error: message });
    }
  });

  if (process.env.NODE_ENV === 'production') {
    const distDir = path.resolve(__dirname, 'dist');
    app.use(express.static(distDir));
    app.use((req, res, next) => {
      if (req.path.startsWith('/api/')) {
        next();
        return;
      }
      const indexFile = path.join(distDir, 'index.html');
      if (fs.existsSync(indexFile)) {
        res.sendFile(indexFile);
      } else {
        res.status(404).send('Build not found. Run npm run build first.');
      }
    });
  } else {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  }

  app.listen(PORT, HOST, () => {
    console.log(`MichiAula server listening on http://${HOST}:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start MichiAula server:', err);
  process.exit(1);
});
