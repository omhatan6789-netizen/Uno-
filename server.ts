import express from 'express';
import fs from 'node:fs';
import http from 'node:http';
import JSZip from 'jszip';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { UNO_STICKER_PACK, renderUnoStickerPng } from './telegram-uno-addon/stickers.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

async function startServer() {
  const app = express();

  app.get('/api/uno/sticker/:id.png', (req, res) => {
    try {
      const id = String(req.params.id || '').trim();
      const spec = UNO_STICKER_PACK.find((s) => s.id === id);
      if (!spec) {
        res.status(404).json({ ok: false, error: 'الملصق غير موجود' });
        return;
      }
      const png = renderUnoStickerPng(spec);
      res.setHeader('Content-Type', 'image/png');
      res.setHeader('Cache-Control', 'public, max-age=86400');
      res.send(png);
    } catch (err) {
      console.error('Failed to render UNO sticker:', err);
      res.status(500).json({ ok: false, error: 'تعذر توليد صورة الملصق' });
    }
  });

  app.get('/api/export/telegram-uno.zip', async (_req, res) => {
    try {
      const unoDir = path.join(__dirname, 'telegram-uno-addon');
      if (!fs.existsSync(unoDir)) {
        res.status(404).json({ ok: false, error: 'ملف إضافة الأونو غير موجود' });
        return;
      }

      const zip = new JSZip();
      const rootFolder = zip.folder('telegram-uno-addon');
      if (!rootFolder) {
        res.status(500).json({ ok: false, error: 'تعذر إنشاء الأرشيف' });
        return;
      }

      const files = [
        'unoPlugin.js',
        'bot.js',
        'unoEngine.js',
        'stickers.js',
        'setupStickers.js',
        'package.json',
        'README.md',
      ];
      for (const fileName of files) {
        const fullPath = path.join(unoDir, fileName);
        if (fs.existsSync(fullPath)) {
          rootFolder.file(fileName, fs.readFileSync(fullPath));
        }
      }

      const imagesRoot = path.join(unoDir, 'images');
      if (fs.existsSync(imagesRoot)) {
        for (const sub of ['classic', 'classic_lowsat', 'options']) {
          const subDir = path.join(imagesRoot, sub);
          if (!fs.existsSync(subDir)) continue;
          const zipSub = rootFolder.folder('images')?.folder(sub);
          if (!zipSub) continue;
          for (const imgFile of fs.readdirSync(subDir)) {
            const fullImg = path.join(subDir, imgFile);
            if (fs.statSync(fullImg).isFile()) {
              zipSub.file(imgFile, fs.readFileSync(fullImg));
            }
          }
        }
      }

      const buf = await zip.generateAsync({ type: 'nodebuffer', compression: 'DEFLATE' });
      res.setHeader('Content-Type', 'application/zip');
      res.setHeader('Cache-Control', 'no-store');
      res.setHeader('Content-Disposition', 'attachment; filename="telegram-uno-addon.zip"');
      res.send(buf);
    } catch (err) {
      console.error('Failed to export telegram uno addon zip:', err);
      res.status(500).json({ ok: false, error: 'تعذر تجهيز ملف ZIP للأونو' });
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
    const distPath = path.join(__dirname, 'dist');
    app.use(express.static(distPath));
    app.get('*', (_req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  const server = http.createServer(app);
  const port = Number(process.env.PORT) || 3000;
  server.listen(port, '0.0.0.0', () => {
    console.log(`UNO server running at http://0.0.0.0:${port}`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});
