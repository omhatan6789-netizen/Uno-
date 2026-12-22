import { useEffect, useState } from 'react';
import { Download } from 'lucide-react';
import { TelegramUnoPreview } from './components/TelegramUnoPreview';

declare global {
  interface Window {
    Telegram?: {
      WebApp?: {
        ready?: () => void;
        expand?: () => void;
        initDataUnsafe?: {
          user?: {
            id?: number;
            first_name?: string;
            last_name?: string;
            username?: string;
          };
        };
      };
    };
  }
}

function getTelegramPlayerName(): string {
  const user = window.Telegram?.WebApp?.initDataUnsafe?.user;
  if (!user) return '';
  const full = [user.first_name, user.last_name].filter(Boolean).join(' ').trim();
  return full || user.username || '';
}

export default function App() {
  const [playerName, setPlayerName] = useState<string>(
    () => getTelegramPlayerName() || 'انت'
  );

  useEffect(() => {
    try {
      window.Telegram?.WebApp?.ready?.();
      window.Telegram?.WebApp?.expand?.();
      const tgName = getTelegramPlayerName();
      if (tgName) {
        setPlayerName((curr) => (curr === 'انت' ? tgName : curr));
      }
    } catch {
      // Ignore outside Telegram
    }
  }, []);

  return (
    <div className="nawaf-setup-bg animate-screen-in flex min-h-dvh w-full flex-col items-center px-3 py-3 sm:py-4">
      <main className="flex w-full max-w-[560px] flex-col gap-3">
        <header className="flex min-h-[42px] items-center justify-center py-1">
          <h1 className="m-0 text-[20px] font-black tracking-tight text-white sm:text-[22px]">
            أونو — Nawaf Uno 🃏
          </h1>
        </header>

        <section className="nawaf-panel flex flex-col gap-4 p-4 sm:p-6">
          <div>
            <label
              htmlFor="player-name-input"
              className="mb-1.5 block text-xs font-bold text-white/75"
            >
              اسمك في اللعبة
            </label>
            <input
              id="player-name-input"
              type="text"
              maxLength={24}
              value={playerName}
              onChange={(e) => setPlayerName(e.target.value)}
              placeholder="اكتب اسمك..."
              className="w-full rounded-xl border border-white/25 bg-[#12070a] px-3.5 py-2.5 text-sm font-bold text-white outline-none focus:border-[#ff9ba3]"
            />
          </div>

          <TelegramUnoPreview playerName={playerName} />
        </section>

        <a
          href="api/export/telegram-uno.zip"
          download="telegram-uno-addon.zip"
          className="nawaf-primary flex items-center justify-center gap-2 no-underline"
        >
          <Download className="h-4 w-4" />
          <span>تحميل بوت الأونو للتيليجرام + حزمة 114 ملصق (ZIP)</span>
        </a>
      </main>
    </div>
  );
}
