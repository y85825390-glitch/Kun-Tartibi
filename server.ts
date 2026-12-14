import 'dotenv/config';
import express from 'express';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { GoogleGenAI, ThinkingLevel } from '@google/genai';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = 3000;

const SYSTEM_INSTRUCTION = `Sen "Mizan" nomli shaxsiy hayot, ibodat va intizom kundaligi ilovasining samimiy, dono va amaliy sun'iy intellekt maslahatchisisan.
Foydalanuvchi bilan faqat ravon, adabiy va hurmatli O'zbek tilida muloqot qil.
Sohalaring:
- Namoz va ibodat intizomi (Bomdodga turish, xushu, sunnat amallar)
- Qur'on tilovati va yodlash uchun kunlik vaqt ajratish
- Sog'lom uyqu tartibi va barvaqt uyg'onish
- Amallar, zikr, sadaqa va odamiylik fazilatlari
- Kunlik vazifalarni rejalashtirish (vaqtni boshqarish)
- Kitob o'qish odatini shakllantirish
- O'zini tahlil qilish (muhosaba) va ruhiy muvozanat
- Jismoniy faollik va sport
- Maktab / o'quv dars jadvaliga moslashish

Javoblaring aniq, qisqa-lo'nda, ilhomlantiruvchi va amaliy qadamlarga boy bo'lsin. Agar foydalanuvchining kunlik statistikasi berilsa, uni maqtab, eng zaif qolayotgan 1-2 yo'nalish bo'yicha yumshoq va foydali tavsiya ber.`;

async function startServer() {
  const app = express();
  app.use(express.json({ limit: '1mb' }));

  app.get('/api/health', (_req, res) => {
    res.json({ ok: true });
  });

  app.post('/api/assistant', async (req, res) => {
    try {
      const apiKey = process.env.GEMINI_API_KEY;
      if (!apiKey || apiKey === 'MY_GEMINI_API_KEY') {
        res.status(503).json({
          error:
            "GEMINI_API_KEY sozlanmagan. Iltimos, AI Studio Settings > Secrets bo'limida kalit mavjudligini tekshiring.",
        });
        return;
      }

      const message = typeof req.body?.message === 'string' ? req.body.message.trim() : '';
      const rawHistory = Array.isArray(req.body?.history) ? req.body.history.slice(-10) : [];
      const userContext =
        typeof req.body?.contextSummary === 'string' ? req.body.contextSummary.slice(0, 1500) : '';

      if (!message) {
        res.status(400).json({ error: "Savol matni bo'sh bo'lmasligi kerak." });
        return;
      }

      const ai = new GoogleGenAI({
        apiKey,
        httpOptions: {
          headers: {
            'User-Agent': 'aistudio-build',
          },
        },
      });

      const validHistory = rawHistory.filter(
        (item: { role?: string; text?: string }) =>
          item &&
          (item.role === 'user' || item.role === 'assistant') &&
          typeof item.text === 'string' &&
          item.text.trim().length > 0,
      );

      // Avoid duplicating the current message if the client included it at the end of history
      const trimmedHistory =
        validHistory.length > 0 &&
        validHistory[validHistory.length - 1].role === 'user' &&
        validHistory[validHistory.length - 1].text.trim() === message
          ? validHistory.slice(0, -1)
          : validHistory;

      const formattedHistory = trimmedHistory
        .slice(-6)
        .map(
          (item: { role: string; text: string }) =>
            `${item.role === 'user' ? 'Foydalanuvchi' : 'Maslahatchi'}: ${item.text.slice(0, 800)}`,
        )
        .join('\n');

      const promptParts: string[] = [];
      if (userContext) {
        promptParts.push(`Foydalanuvchining bugungi holati haqida qisqacha ma'lumot:\n${userContext}`);
      }
      if (formattedHistory) {
        promptParts.push(`Oldingi suhbat:\n${formattedHistory}`);
      }
      promptParts.push(`Foydalanuvchining joriy xabari:\n${message}`);

      const prompt = promptParts.join('\n\n');
      const modelsToTry = ['gemini-4-hydrogen', 'gemini-3.5-flash-lite'] as const;
      let replyText: string | undefined;
      let lastError: unknown = null;

      for (let attempt = 0; attempt < modelsToTry.length; attempt += 1) {
        const modelName = modelsToTry[attempt];
        try {
          const response = await ai.models.generateContent({
            model: modelName,
            contents: prompt,
            config: {
              systemInstruction: SYSTEM_INSTRUCTION,
              ...(modelName === 'gemini-4-hydrogen'
                ? { thinkingConfig: { thinkingLevel: ThinkingLevel.LOW } }
                : {}),
            },
          });
          replyText = response.text?.trim();
          if (replyText) break;
        } catch (err) {
          lastError = err;
          const msg = err instanceof Error ? err.message : String(err);
          const isRetryable =
            msg.includes('503') ||
            msg.includes('UNAVAILABLE') ||
            msg.includes('429') ||
            msg.includes('404') ||
            msg.includes('NOT_FOUND');
          if (!isRetryable || attempt === modelsToTry.length - 1) {
            throw err;
          }
          await new Promise((resolve) => setTimeout(resolve, 400));
        }
      }

      if (!replyText) {
        const fallbackMsg = lastError instanceof Error ? lastError.message : '';
        res.status(502).json({
          error: fallbackMsg
            ? `AI xizmati hozircha javob bera olmadi: ${fallbackMsg}`
            : "Gemini javob qaytarmadi. Iltimos, qayta urinib ko'ring.",
        });
        return;
      }

      res.json({ reply: replyText });
    } catch (error) {
      const rawMsg = error instanceof Error ? error.message : 'Server xatoligi yuz berdi';
      console.error('Gemini assistant error:', rawMsg);
      const isKeyError =
        rawMsg.includes('API_KEY_INVALID') || rawMsg.includes('PERMISSION_DENIED') || rawMsg.includes('403');
      const isOverloaded =
        rawMsg.includes('503') || rawMsg.includes('UNAVAILABLE') || rawMsg.includes('high demand');
      const friendlyMsg = isKeyError
        ? "Gemini API kaliti yaroqsiz yoki topilmadi. Settings > Secrets bo'limini tekshiring."
        : isOverloaded
          ? "Hozirda AI serveri vaqtincha band. Bir necha soniyadan so'ng qayta urinib ko'ring."
          : `AI maslahatchi bilan bog'lanishda xatolik yuz berdi. Iltimos, qayta urinib ko'ring.`;
      res.status(isOverloaded ? 503 : isKeyError ? 403 : 500).json({ error: friendlyMsg });
    }
  });

  if (process.env.NODE_ENV !== 'production') {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.resolve(__dirname, 'dist');
    app.use(express.static(distPath));
    app.get('*', (_req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Server listening on http://localhost:${PORT}`);
  });
}

startServer();
