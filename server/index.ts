import express from 'express';
import cors from 'cors';
import fs from 'node:fs';
import path from 'node:path';

const app = express();
const PORT = Number(process.env.PORT || process.env.API_PORT || 8080);
const HOST = '0.0.0.0';
const DIST_DIR = path.resolve(process.cwd(), 'dist');

app.use(cors());
app.use(express.json({ limit: '1mb' }));

app.get('/api/health', (_req, res) => {
  res.json({
    ok: true,
    aiRoleplayEnabled: Boolean(process.env.GEMINI_API_KEY),
    model: process.env.GEMINI_MODEL || 'gemini-2.5-flash',
  });
});

interface RoleplayRequest {
  unitTitle: string;
  setting: string;
  partnerName: string;
  targetGrammar: string[];
  vocabList: string[];
  history: { role: 'partner' | 'learner'; text: string }[];
  learnerMessage: string;
}

app.post('/api/roleplay', async (req, res) => {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    res.status(503).json({
      error: 'GEMINI_API_KEY_NOT_SET',
      message:
        'Chưa cấu hình GEMINI_API_KEY — hãy dùng chế độ Roleplay kịch bản 3 lượt chuẩn (miễn phí & offline).',
    });
    return;
  }

  const body = req.body as RoleplayRequest;
  if (!body?.learnerMessage?.trim()) {
    res.status(400).json({ error: 'Empty learnerMessage' });
    return;
  }

  const model = process.env.GEMINI_MODEL || 'gemini-2.5-flash';
  const systemPrompt = [
    `Bạn là ${body.partnerName} trong ứng dụng tự học tiếng Hàn dễ thương phong cách Chiikawa (giáo trình Vitamin Korean 1+2).`,
    `Bối cảnh hiện tại: ${body.setting}. Bài học: ${body.unitTitle}.`,
    `Ngữ pháp trọng tâm của bài: ${(body.targetGrammar || []).join(', ')}.`,
    `Từ vựng quen thuộc: ${(body.vocabList || []).slice(0, 10).join(', ')}.`,
    `Quy tắc NGHIÊM NGẶT:`,
    `1. Chỉ dùng tiếng Hàn trình độ Sơ cấp 1-2 (ngắn gọn 1-2 câu lịch sự đuôi -아요/어요 hoặc -ㅂ니다/습니다).`,
    `2. Không dùng từ Hán-Hàn khó hay ngữ pháp Trung cấp làm người học bị ngợp.`,
    `3. Sửa lỗi ngữ pháp/chính tả của người học thật nhẹ nhàng bằng tiếng Việt (tối đa 1 câu).`,
    `4. Luôn trả về đúng JSON hợp lệ theo schema: {"replyKo": "...", "replyVi": "...", "feedbackVi": "...", "suggestedReplyKo": "..."}`,
  ].join('\n');

  const historyText = (body.history || [])
    .slice(-6)
    .map((h) => `${h.role === 'partner' ? body.partnerName : 'Người học'}: ${h.text}`)
    .join('\n');

  try {
    const response = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(model)}:generateContent?key=${encodeURIComponent(apiKey)}`,
      {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          contents: [
            {
              role: 'user',
              parts: [
                {
                  text: `${systemPrompt}\n\nLịch sử hội thoại:\n${historyText}\nNgười học vừa nói: ${body.learnerMessage}`,
                },
              ],
            },
          ],
          generationConfig: {
            responseMimeType: 'application/json',
            temperature: 0.6,
          },
        }),
      },
    );

    if (!response.ok) {
      const detail = await response.text();
      res.status(502).json({ error: 'GEMINI_UPSTREAM_ERROR', detail: detail.slice(0, 200) });
      return;
    }

    const data = (await response.json()) as {
      candidates?: { content?: { parts?: { text?: string }[] } }[];
    };
    const rawText = data.candidates?.[0]?.content?.parts?.[0]?.text || '{}';
    const parsed = JSON.parse(rawText);
    res.json({
      replyKo: String(parsed.replyKo || '네, 좋아요! 다시 한번 말해 볼까요?'),
      replyVi: String(parsed.replyVi || 'Ừ, hay lắm! Mình nói thử thêm một câu nữa nhé?'),
      feedbackVi: String(parsed.feedbackVi || 'Câu của bạn rất tự nhiên!'),
      suggestedReplyKo: String(parsed.suggestedReplyKo || ''),
    });
  } catch (err) {
    res.status(500).json({ error: 'ROLEPLAY_FAILED', message: String(err) });
  }
});

// Serve built Vite PWA static assets & SPA fallback in production (Cloud Run)
if (fs.existsSync(DIST_DIR)) {
  app.use(
    '/audio',
    express.static(path.join(DIST_DIR, 'audio'), {
      maxAge: '90d',
      immutable: true,
    }),
  );
  app.use(
    '/assets',
    express.static(path.join(DIST_DIR, 'assets'), {
      maxAge: '365d',
      immutable: true,
    }),
  );
  app.use(express.static(DIST_DIR, { maxAge: '1h' }));
  app.get('/{*splat}', (_req, res) => {
    res.sendFile(path.join(DIST_DIR, 'index.html'));
  });
}

app.listen(PORT, HOST, () => {
  console.log(
    `[chiikawa-korean] Listening on http://${HOST}:${PORT} (dist: ${fs.existsSync(DIST_DIR)}, AI Roleplay: ${Boolean(process.env.GEMINI_API_KEY)})`,
  );
});
