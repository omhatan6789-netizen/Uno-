# Nawaf Uno — Telegram Inline UNO Bot

مشروع لعبة **أونو (UNO)** فقط لبوت تيليجرام بنظام **Inline**، مع **114 صورة PNG** أصلية للبطاقات والأيقونات ومعاينة ويب تفاعلية.

## محتويات المشروع

- **`telegram-uno-addon/`** — إضافة البوت الكاملة (محدّثة):
  - `unoPlugin.js` — وحدة جاهزة للدمج المباشر داخل بوت `grammY` (`nawaf-games`) مع أمر `/setup_uno_stickers` والجلب التلقائي للملصقات.
  - `unoEngine.js` — محرك قواعد الأونو والأوضاع الأربعة (`Classic`, `Sanic`, `Wild`, `Text`).
  - `stickers.js` — تعريف الـ 114 ملصق وقراءة ملفات PNG.
  - `setupStickers.js` — رفع جميع الملصقات إلى حزمة **`Nawaf Uno`** (المالك `8453977662`، يقرأ `BOT_TOKEN` من متغيرات البيئة أو `.env` أو `../.env`).
  - `images/` — مجلد الصور الكامل (`classic/` 54 · `classic_lowsat/` 54 · `options/` 6).
- **`src/`** و **`public/assets/uno/`** — معاينة الويب التفاعلية للعبة.
- **`server.ts`** — خادم خفيف لخدمة المعاينة وتحميل `telegram-uno-addon.zip`.

## رفع حزمة الملصقات (`Nawaf Uno`)

بعد تشغيل البوت، أرسل **`/setup_uno_stickers`** في الخاص من حساب المالك (`8453977662`) لرفع وتحميل جميع الـ 114 ملصق تلقائيًا (مناسب لـ Render بدون shell)، أو عبر التيرمينال:

```bash
cd telegram-uno-addon
npm run setup-stickers
```

> فعّل **`/setinline`** و**`/setinlinefeedback`** (100%) من `@BotFather` لبوتك. راجع `telegram-uno-addon/README.md` لخطوات الدمج في `src/bot.js`.
