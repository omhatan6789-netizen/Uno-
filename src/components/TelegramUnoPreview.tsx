import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  Download,
  Globe,
  Grid,
  MessageSquare,
  RotateCcw,
  Send,
  Sparkles,
  Users,
} from 'lucide-react';
import {
  UNO_TEXT,
  applyUnoFastTimeout,
  callUnoBluff,
  chooseUnoColor,
  createUnoLobby,
  drawUnoCards,
  getTopCard,
  isCardPlayable,
  passUnoTurn,
  pickBotUnoAction,
  playUnoCard,
  startUnoGame,
  type UnoGameState,
  type UnoLang,
  type UnoMode,
} from '../game/unoEngine';
import {
  UNO_COLORS,
  UNO_STICKER_PACK,
  getUnoCardLabel,
  getUnoColorEmoji,
  getUnoStickerByCard,
  getUnoStickerById,
  type UnoColor,
  type UnoStickerCategory,
  type UnoStickerSpec,
} from '../game/unoStickers';

interface TelegramUnoPreviewProps {
  playerName: string;
}

interface ChatMsg {
  id: string;
  sender: string;
  text?: string;
  sticker?: UnoStickerSpec;
  isMe?: boolean;
  isBot?: boolean;
  showInlineBtn?: boolean;
  time: string;
  tone?: 'normal' | 'system' | 'danger' | 'success';
}

const BOT_NAMES_AR = ['سالم', 'نورة', 'فيصل', 'ريم'];
const BOT_NAMES_EN = ['Alex', 'Sam', 'Maya', 'Leo'];

function nowTime(): string {
  return new Date().toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit' });
}

function StickerThumb({
  spec,
  lang,
  className = 'w-12 h-12',
}: {
  spec: UnoStickerSpec;
  lang: UnoLang;
  className?: string;
}) {
  const isOption = spec.category === 'action';
  return (
    <img
      src={spec.imageUrl}
      alt={lang === 'ar' ? spec.labelAr : spec.labelEn}
      draggable={false}
      className={`shrink-0 object-contain select-none ${
        isOption ? 'drop-shadow-[0_0_2px_rgba(255,255,255,0.95)] brightness-100' : ''
      } ${className}`}
    />
  );
}

export const TelegramUnoPreview: React.FC<TelegramUnoPreviewProps> = ({ playerName }) => {
  const myName = playerName.trim() || 'Player';
  const [subTab, setSubTab] = useState<'chat' | 'stickers'>('chat');
  const [lang, setLang] = useState<UnoLang>('en');
  const [game, setGame] = useState<UnoGameState>(() =>
    createUnoLobby('me', myName, 'en', 'classic')
  );
  const [messages, setMessages] = useState<ChatMsg[]>([]);
  const [cmdInput, setCmdInput] = useState('');
  const [inlineOpen, setInlineOpen] = useState(false);
  const [stickerFilter, setStickerFilter] = useState<'all' | UnoStickerCategory>('all');
  const [selectedSticker, setSelectedSticker] = useState<UnoStickerSpec | null>(null);
  const [turnSecondsLeft, setTurnSecondsLeft] = useState<number | null>(null);
  const chatScrollRef = useRef<HTMLDivElement | null>(null);
  const msgCounterRef = useRef(1);

  const t = UNO_TEXT[lang];
  const isRtl = lang === 'ar';

  const pushMsg = (partial: Omit<ChatMsg, 'id' | 'time'>) => {
    const id = `m_${msgCounterRef.current++}`;
    const autoInlineBtn =
      Boolean(partial.isBot) &&
      typeof partial.text === 'string' &&
      (partial.text.includes('Next player:') ||
        partial.text.includes('First player:') ||
        partial.text.includes('اللاعب التالي:') ||
        partial.text.includes('أول لاعب:'));
    setMessages((prev) => [
      ...prev.slice(-60),
      { ...partial, showInlineBtn: partial.showInlineBtn ?? autoInlineBtn, id, time: nowTime() },
    ]);
  };

  useEffect(() => {
    setMessages([
      {
        id: 'init_1',
        sender: UNO_TEXT.en.botName,
        isBot: true,
        text: UNO_TEXT.en.newGameCreated(),
        time: nowTime(),
        tone: 'system',
      },
    ]);
  }, []);

  useEffect(() => {
    if (chatScrollRef.current) {
      chatScrollRef.current.scrollTop = chatScrollRef.current.scrollHeight;
    }
  }, [messages, inlineOpen]);

  // Automatic countdown timer for Sanic (fast) mode
  const activeTurnKey =
    game.mode === 'fast' && (game.phase === 'playing' || game.phase === 'choose_color')
      ? `${game.phase}:${game.turnCount}:${game.currentIndex}:${game.pendingWildPlayerId || ''}:${game.players.length}`
      : '';

  useEffect(() => {
    if (!activeTurnKey) {
      setTurnSecondsLeft(null);
      return;
    }
    const targetId =
      game.phase === 'choose_color' ? game.pendingWildPlayerId : game.players[game.currentIndex]?.id;
    const target = game.players.find((p) => p.id === targetId);
    setTurnSecondsLeft(Math.max(5, target?.waitingTime ?? 30));
  }, [activeTurnKey]);

  useEffect(() => {
    if (!activeTurnKey || turnSecondsLeft === null) return;
    if (turnSecondsLeft <= 0) {
      const res = applyUnoFastTimeout(game, 10);
      setGame(res.next);
      if (res.message) {
        pushMsg({
          sender: UNO_TEXT[game.lang].botName,
          isBot: true,
          text: res.message,
          tone: 'danger',
        });
      }
      return;
    }
    const id = window.setTimeout(() => {
      setTurnSecondsLeft((prev) => (prev !== null ? prev - 1 : null));
    }, 1000);
    return () => window.clearTimeout(id);
  }, [activeTurnKey, turnSecondsLeft]);

  useEffect(() => {
    if (game.phase !== 'playing' && game.phase !== 'choose_color') return;
    const activePlayer =
      game.phase === 'choose_color'
        ? game.players.find((p) => p.id === game.pendingWildPlayerId)
        : game.players[game.currentIndex];
    if (!activePlayer || !activePlayer.isBot) return;

    const timer = window.setTimeout(() => {
      const act = pickBotUnoAction(game, activePlayer.id);
      if (act.action === 'color' && act.color) {
        const res = chooseUnoColor(game, activePlayer.id, act.color);
        setGame(res.next);
        res.messages.forEach((txt) =>
          pushMsg({ sender: UNO_TEXT[game.lang].botName, isBot: true, text: txt })
        );
      } else if (act.action === 'bluff') {
        const bluffSpec = getUnoStickerById('option_bluff');
        if (bluffSpec) pushMsg({ sender: activePlayer.name, sticker: bluffSpec });
        const res = callUnoBluff(game, activePlayer.id);
        setGame(res.next);
        res.messages.forEach((txt) =>
          pushMsg({
            sender: UNO_TEXT[game.lang].botName,
            isBot: true,
            text: txt,
            tone: 'danger',
          })
        );
      } else if (act.action === 'play' && act.cardId) {
        const card = activePlayer.hand.find((c) => c.id === act.cardId);
        const res = playUnoCard(game, activePlayer.id, act.cardId);
        setGame(res.next);
        if (card && game.mode !== 'text') {
          pushMsg({
            sender: activePlayer.name,
            sticker: getUnoStickerByCard(card.color, card.value, false),
          });
        }
        res.messages.forEach((txt) =>
          pushMsg({
            sender: UNO_TEXT[game.lang].botName,
            isBot: true,
            text: txt,
            showInlineBtn: txt.startsWith('Next player:') || txt.startsWith('اللاعب التالي:'),
            tone: res.next.phase === 'ended' ? 'success' : 'normal',
          })
        );
      } else if (act.action === 'pass') {
        const passSpec = getUnoStickerById('option_pass2');
        if (passSpec) pushMsg({ sender: activePlayer.name, sticker: passSpec });
        const res = passUnoTurn(game, activePlayer.id);
        setGame(res.next);
        res.messages.forEach((txt) =>
          pushMsg({ sender: UNO_TEXT[game.lang].botName, isBot: true, text: txt })
        );
      } else {
        const drawSpec = getUnoStickerById('option_draw2');
        if (drawSpec) pushMsg({ sender: activePlayer.name, sticker: drawSpec });
        const res = drawUnoCards(game, activePlayer.id);
        setGame(res.next);
        res.messages.forEach((txt) =>
          pushMsg({ sender: UNO_TEXT[game.lang].botName, isBot: true, text: txt })
        );
      }
    }, 950);

    return () => window.clearTimeout(timer);
  }, [game]);

  const switchLang = (nextLang: UnoLang) => {
    setLang(nextLang);
    setGame((prev) => ({
      ...prev,
      lang: nextLang,
      lastEvent: prev.phase === 'lobby' ? UNO_TEXT[nextLang].newGameCreated() : prev.lastEvent,
    }));
    pushMsg({
      sender: UNO_TEXT[nextLang].botName,
      isBot: true,
      text: nextLang === 'ar' ? '🇸🇦 تم تحويل لغة اللعبة إلى العربية!' : '🇬🇧 Game language switched to English!',
      tone: 'system',
    });
  };

  const addBotPlayer = () => {
    if (game.phase !== 'lobby') return;
    if (game.players.length >= 6) return;
    const pool = lang === 'ar' ? BOT_NAMES_AR : BOT_NAMES_EN;
    const existing = new Set(game.players.map((p) => p.name));
    const nm = pool.find((n) => !existing.has(n)) || `Bot ${game.players.length}`;
    const botId = `bot_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`;
    const nextPlayers = [
      ...game.players,
      { id: botId, name: nm, isBot: true, hand: [], score: 0, saidUno: false },
    ];
    setGame((prev) => ({ ...prev, players: nextPlayers }));
    pushMsg({
      sender: t.botName,
      isBot: true,
      text: t.joined(nm, nextPlayers.length),
      tone: 'system',
    });
  };

  const runCommand = (raw: string) => {
    const clean = raw.trim();
    if (!clean) return;
    pushMsg({ sender: myName, isMe: true, text: clean });
    const [cmdRaw, argRaw] = clean.split(/\s+/);
    const cmd = cmdRaw.toLowerCase();
    const arg = (argRaw || '').toLowerCase();

    if (cmd === '/new') {
      const fresh = createUnoLobby('me', myName, lang, game.mode);
      setGame(fresh);
      setInlineOpen(false);
      pushMsg({ sender: t.botName, isBot: true, text: fresh.lastEvent, tone: 'system' });
      return;
    }

    if (cmd === '/lang') {
      if (arg === 'en' || arg === 'ar') switchLang(arg);
      else switchLang(lang === 'ar' ? 'en' : 'ar');
      return;
    }

    if (cmd === '/mode' || cmd === '/modes') {
      if (game.phase !== 'lobby') return;
      const modes: UnoMode[] = ['classic', 'fast', 'wild', 'text'];
      const nextMode = modes.includes(arg as UnoMode)
        ? (arg as UnoMode)
        : modes[(modes.indexOf(game.mode) + 1) % modes.length];
      setGame((prev) => ({ ...prev, mode: nextMode }));
      pushMsg({
        sender: t.botName,
        isBot: true,
        text: t.modeChosen[nextMode],
        tone: 'system',
      });
      return;
    }

    if (cmd === '/join') {
      if (game.phase !== 'lobby') return;
      if (!game.lobbyOpen) {
        pushMsg({ sender: t.botName, isBot: true, text: t.lobbyClosed, tone: 'danger' });
        return;
      }
      addBotPlayer();
      return;
    }

    if (cmd === '/open') {
      setGame((prev) => ({ ...prev, lobbyOpen: true }));
      pushMsg({ sender: t.botName, isBot: true, text: t.lobbyOpened, tone: 'system' });
      return;
    }

    if (cmd === '/close') {
      setGame((prev) => ({ ...prev, lobbyOpen: false }));
      pushMsg({ sender: t.botName, isBot: true, text: t.lobbyClosed, tone: 'system' });
      return;
    }

    if (cmd === '/start') {
      let current = game;
      if (current.players.length < 2) {
        const pool = lang === 'ar' ? BOT_NAMES_AR : BOT_NAMES_EN;
        const added = [pool[0], pool[1]].map((nm, idx) => ({
          id: `bot_auto_${idx}`,
          name: nm,
          isBot: true,
          hand: [],
          score: 0,
          saidUno: false,
        }));
        current = { ...current, players: [...current.players, ...added] };
      }
      const started = startUnoGame(current);
      setGame(started);
      setInlineOpen(true);
      const top = getTopCard(started);
      if (top) {
        pushMsg({
          sender: t.botName,
          isBot: true,
          sticker: getUnoStickerByCard(top.color, top.value, false),
        });
      }
      pushMsg({
        sender: t.botName,
        isBot: true,
        text: started.lastEvent,
        showInlineBtn: true,
        tone: 'success',
      });
      return;
    }

    if (cmd === '/skip') {
      if (game.phase !== 'playing') return;
      const skipped = game.players[game.currentIndex];
      const nextIdx = (game.currentIndex + game.direction + game.players.length) % game.players.length;
      const nextPlayer = game.players[nextIdx];
      setGame((prev) => ({ ...prev, currentIndex: nextIdx, lastDrawnCardId: null }));
      pushMsg({
        sender: t.botName,
        isBot: true,
        text: t.skippedTurn(skipped.name, nextPlayer.name),
        tone: 'system',
      });
      return;
    }

    if (cmd === '/kill') {
      const reset = createUnoLobby('me', myName, lang, game.mode);
      setGame(reset);
      setInlineOpen(false);
      pushMsg({ sender: t.botName, isBot: true, text: t.gameKilled, tone: 'danger' });
      return;
    }

    if (cmd === '/leave') {
      pushMsg({ sender: t.botName, isBot: true, text: t.left(myName), tone: 'system' });
      return;
    }

    if (cmd === '/stickers') {
      setSubTab('stickers');
      pushMsg({ sender: t.botName, isBot: true, text: t.stickersInfo, tone: 'system' });
      return;
    }

    pushMsg({ sender: t.botName, isBot: true, text: t.helpText, tone: 'system' });
  };

  const handleMyPlayCard = (cardId: string) => {
    const me = game.players.find((p) => p.id === 'me');
    const card = me?.hand.find((c) => c.id === cardId);
    if (!card || !isCardPlayable(game, card, 'me')) return;
    const res = playUnoCard(game, 'me', cardId);
    setGame(res.next);
    if (game.mode !== 'text') {
      pushMsg({
        sender: myName,
        isMe: true,
        sticker: getUnoStickerByCard(card.color, card.value, false),
      });
    }
    res.messages.forEach((txt) =>
      pushMsg({
        sender: t.botName,
        isBot: true,
        text: txt,
        tone: res.next.phase === 'ended' ? 'success' : 'normal',
      })
    );
  };

  const handleMyDraw = () => {
    const drawSpec = getUnoStickerById('option_draw2');
    if (drawSpec) pushMsg({ sender: myName, isMe: true, sticker: drawSpec });
    const res = drawUnoCards(game, 'me');
    setGame(res.next);
    res.messages.forEach((txt) => pushMsg({ sender: t.botName, isBot: true, text: txt }));
  };

  const handleMyPass = () => {
    const passSpec = getUnoStickerById('option_pass2');
    if (passSpec) pushMsg({ sender: myName, isMe: true, sticker: passSpec });
    const res = passUnoTurn(game, 'me');
    setGame(res.next);
    res.messages.forEach((txt) => pushMsg({ sender: t.botName, isBot: true, text: txt }));
  };

  const handleMyBluff = () => {
    const bluffSpec = getUnoStickerById('option_bluff');
    if (bluffSpec) pushMsg({ sender: myName, isMe: true, sticker: bluffSpec });
    const res = callUnoBluff(game, 'me');
    setGame(res.next);
    res.messages.forEach((txt) =>
      pushMsg({ sender: t.botName, isBot: true, text: txt, tone: 'danger' })
    );
  };

  const handleMyColor = (color: UnoColor) => {
    const res = chooseUnoColor(game, 'me', color);
    setGame(res.next);
    res.messages.forEach((txt) => pushMsg({ sender: t.botName, isBot: true, text: txt }));
  };

  const handleShowInlineSummary = () => {
    const infoSpec = getUnoStickerById('option_info');
    if (infoSpec) pushMsg({ sender: myName, isMe: true, sticker: infoSpec });
    const top = game.discard.length > 0 ? getTopCard(game) : null;
    const playerList = game.players.map((p) => `${p.name} (${p.hand.length} ${lang === 'ar' ? 'ورقة' : p.hand.length === 1 ? 'card' : 'cards'})`).join(' -> ');
    const summary =
      lang === 'ar'
        ? `اللاعب الحالي: ${game.players[game.currentIndex]?.name || '-'}\nآخر ورقة: ${top ? getUnoCardLabel(top.color, top.value, 'ar') : '-'}\nاللاعبون: ${playerList}`
        : `Current player: ${game.players[game.currentIndex]?.name || '-'}\nLast card: ${top ? getUnoCardLabel(top.color, top.value, 'en') : '-'}\nPlayers: ${playerList}`;
    pushMsg({ sender: t.botName, isBot: true, text: summary, tone: 'system' });
  };

  const me = game.players.find((p) => p.id === 'me');
  const currentTurnPlayer = game.players[game.currentIndex];
  const isMyTurn = game.phase === 'playing' && currentTurnPlayer?.id === 'me';
  const mustChooseColor = game.phase === 'choose_color' && game.pendingWildPlayerId === 'me';
  const topCard = game.discard.length > 0 ? getTopCard(game) : null;

  const filteredStickers = useMemo(() => {
    if (stickerFilter === 'all') return UNO_STICKER_PACK;
    return UNO_STICKER_PACK.filter((s) => s.category === stickerFilter);
  }, [stickerFilter]);

  return (
    <div className="flex flex-col gap-3" dir={isRtl ? 'rtl' : 'ltr'}>
      {/* Sub-navigation: Chat Preview vs 114 Stickers */}
      <div className="grid grid-cols-2 gap-1.5 rounded-2xl border border-white/15 bg-black/40 p-1">
        <button
          type="button"
          onClick={() => setSubTab('chat')}
          className={`flex items-center justify-center gap-1.5 rounded-xl py-2 text-xs font-black transition cursor-pointer ${
            subTab === 'chat'
              ? 'bg-gradient-to-l from-[#e53935] to-[#b91c1c] text-white shadow-md'
              : 'text-white/70 hover:text-white'
          }`}
        >
          <MessageSquare className="h-3.5 w-3.5" />
          <span>{lang === 'ar' ? 'تجربة البوت (Inline)' : 'Bot Preview (Inline)'}</span>
        </button>
        <button
          type="button"
          onClick={() => setSubTab('stickers')}
          className={`flex items-center justify-center gap-1.5 rounded-xl py-2 text-xs font-black transition cursor-pointer ${
            subTab === 'stickers'
              ? 'bg-gradient-to-l from-[#2563eb] to-[#1e3a8a] text-white shadow-md'
              : 'text-white/70 hover:text-white'
          }`}
        >
          <Grid className="h-3.5 w-3.5" />
          <span>{lang === 'ar' ? 'حزمة الملصقات (114)' : 'Sticker Pack (114)'}</span>
        </button>
      </div>

      {/* Pre-game Language & Mode Selector */}
      <div className="flex flex-wrap items-center justify-between gap-2 rounded-2xl border border-white/15 bg-[#12070a]/85 px-3 py-2">
        <div className="flex items-center gap-1.5">
          <Globe className="h-3.5 w-3.5 text-amber-300" />
          <button
            type="button"
            onClick={() => switchLang('en')}
            className={`rounded-lg px-2.5 py-1 text-[11px] font-black transition cursor-pointer ${
              lang === 'en' ? 'bg-sky-600 text-white' : 'bg-white/10 text-white/70 hover:text-white'
            }`}
          >
            🇬🇧 English
          </button>
          <button
            type="button"
            onClick={() => switchLang('ar')}
            className={`rounded-lg px-2.5 py-1 text-[11px] font-black transition cursor-pointer ${
              lang === 'ar' ? 'bg-emerald-600 text-white' : 'bg-white/10 text-white/70 hover:text-white'
            }`}
          >
            🇸🇦 العربية
          </button>
        </div>

        <div className="flex flex-wrap items-center gap-1">
          {(['classic', 'fast', 'wild', 'text'] as UnoMode[]).map((m) => (
            <button
              key={m}
              type="button"
              onClick={() => {
                if (game.phase !== 'lobby') return;
                setGame((prev) => ({ ...prev, mode: m }));
              }}
              disabled={game.phase !== 'lobby'}
              className={`rounded-lg px-2 py-1 text-[10px] font-black transition cursor-pointer disabled:opacity-50 ${
                game.mode === m ? 'bg-amber-400 text-slate-950' : 'bg-white/10 text-white/70 hover:text-white'
              }`}
            >
              {t.modeLabels[m]}
            </button>
          ))}
        </div>
      </div>

      {/* ================== INTERACTIVE TELEGRAM CHAT & INLINE PANEL ================== */}
      {subTab === 'chat' ? (
        <div className="overflow-hidden rounded-2xl border border-white/15 bg-[#0e1621] shadow-2xl">
          {/* Telegram Group Header */}
          <div className="flex items-center justify-between border-b border-white/10 bg-[#17212b] px-3.5 py-2.5">
            <div className="flex items-center gap-2.5">
              <div className="flex h-9 w-9 items-center justify-center rounded-full bg-gradient-to-br from-rose-500 via-amber-400 to-blue-600 text-xs font-black text-white shadow">
                UNO
              </div>
              <div className="leading-tight">
                <div className="text-xs font-black text-white">{t.botName}</div>
                <div className="text-[10px] font-bold text-sky-300">
                  {game.phase === 'lobby'
                    ? `${lang === 'ar' ? 'اللوبي' : 'Lobby'} · ${game.players.length} ${lang === 'ar' ? 'لاعبين' : 'players'}`
                    : game.phase === 'ended'
                      ? `${lang === 'ar' ? 'انتهت اللعبة' : 'Game ended!'}`
                      : t.currentTurn(currentTurnPlayer?.name || '')}
                </div>
              </div>
            </div>

            <div className="flex items-center gap-1.5">
              {turnSecondsLeft !== null && (game.phase === 'playing' || game.phase === 'choose_color') && (
                <span
                  dir="ltr"
                  className={`rounded-xl border px-2 py-1 text-[10px] font-black tabular-nums ${
                    turnSecondsLeft <= 10
                      ? 'animate-pulse border-rose-400/50 bg-rose-600/85 text-white'
                      : 'border-amber-400/40 bg-amber-500/20 text-amber-200'
                  }`}
                >
                  ⏱️ {turnSecondsLeft}s
                </span>
              )}
              {topCard && (
                <div className="flex items-center gap-2 rounded-xl border border-white/10 bg-black/35 px-2.5 py-1">
                  <span className="text-sm">{getUnoColorEmoji(game.activeColor)}</span>
                  <span className="text-[10px] font-black text-white/85">
                    {getUnoCardLabel(topCard.color, topCard.value, lang)}
                  </span>
                  {game.drawCounter > 0 && (
                    <span className="rounded bg-rose-600 px-1.5 py-0.5 text-[10px] font-black text-white" dir="ltr">
                      +{game.drawCounter}
                    </span>
                  )}
                </div>
              )}
            </div>
          </div>

          {/* Chat Feed */}
          <div ref={chatScrollRef} className="flex h-[280px] flex-col gap-2 overflow-y-auto px-3 py-3">
            {messages.map((m) => (
              <div key={m.id} className={`flex flex-col ${m.isMe ? 'items-end' : 'items-start'}`}>
                <span className="mb-0.5 px-1 text-[10px] font-bold text-white/45">
                  {m.sender} · {m.time}
                </span>
                {m.sticker ? (
                  <div className="rounded-2xl bg-transparent p-0.5">
                    <StickerThumb spec={m.sticker} lang={lang} className="h-28 w-24 drop-shadow-xl" />
                  </div>
                ) : (
                  <div className="flex max-w-[85%] flex-col gap-1">
                    <div
                      className={`whitespace-pre-line rounded-2xl px-3 py-2 text-xs font-bold leading-relaxed ${
                        m.isMe
                          ? 'bg-[#2b5278] text-white'
                          : m.tone === 'danger'
                            ? 'border border-rose-500/35 bg-rose-950/90 text-rose-200'
                            : m.tone === 'success'
                              ? 'border border-emerald-500/35 bg-emerald-950/90 text-emerald-200'
                              : m.tone === 'system'
                                ? 'border border-white/10 bg-[#182533] text-sky-100'
                                : 'bg-[#182533] text-white'
                      }`}
                    >
                      {m.text}
                    </div>
                    {m.showInlineBtn && game.phase === 'playing' && (
                      <button
                        type="button"
                        onClick={() => setInlineOpen((prev) => !prev)}
                        className="flex w-full items-center justify-center gap-1.5 rounded-xl border border-white/15 bg-[#243447]/90 px-3 py-1.5 text-[11px] font-black text-sky-100 transition hover:bg-[#2d4159] cursor-pointer"
                      >
                        <Sparkles className="h-3 w-3 text-sky-300" />
                        <span>{t.inlineBtn}</span>
                      </button>
                    )}
                  </div>
                )}
              </div>
            ))}
          </div>

          {/* Choose Color Prompt when Wild / +4 played */}
          {mustChooseColor && (
            <div className="border-t border-amber-400/30 bg-[#17212b] px-3 py-2.5">
              <div className="mb-2 text-center text-xs font-black text-amber-300">
                {t.chooseColorPrompt()}
              </div>
              <div className="grid grid-cols-4 gap-2">
                {UNO_COLORS.map((c) => {
                  const bg =
                    c === 'red'
                      ? 'bg-[#ff474d]'
                      : c === 'yellow'
                        ? 'bg-[#ffb400]'
                        : c === 'blue'
                          ? 'bg-[#4f55ff]'
                          : 'bg-[#24c73e]';
                  return (
                    <button
                      key={c}
                      type="button"
                      onClick={() => handleMyColor(c)}
                      className={`${bg} rounded-xl py-2 text-xs font-black text-white shadow hover:brightness-110 cursor-pointer`}
                    >
                      {getUnoColorEmoji(c)} {c.charAt(0).toUpperCase() + c.slice(1)}
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {/* Inline Query Hand Panel */}
          {game.phase === 'playing' && me && (
            <div className="border-t border-white/10 bg-[#17212b] p-2.5">
              <div className="mb-2 flex items-center justify-between gap-2">
                <button
                  type="button"
                  onClick={() => setInlineOpen((o) => !o)}
                  className="flex items-center gap-1.5 rounded-lg border border-sky-400/30 bg-sky-600/30 px-2.5 py-1 text-[11px] font-black text-sky-200 cursor-pointer"
                >
                  <Sparkles className="h-3 w-3" />
                  <span dir="ltr">
                    {t.inlineBtn} ({me.hand.length})
                  </span>
                </button>
                {game.drawCounter > 0 && (
                  <span className="rounded-lg bg-rose-600/90 px-2 py-0.5 text-[10px] font-black text-white" dir="ltr">
                    +{game.drawCounter}
                  </span>
                )}
              </div>

              {inlineOpen && (
                <div className="flex items-center gap-1.5 overflow-x-auto pb-1">
                  {(() => {
                    const drawSpec = getUnoStickerById('option_draw2');
                    const passSpec = getUnoStickerById('option_pass2');
                    const bluffSpec = getUnoStickerById('option_bluff');
                    const infoSpec = getUnoStickerById('option_info');
                    return (
                      <>
                        {/* 1) Draw (option_draw2.png card stack icon) or Pass (option_pass2.png) */}
                        {isMyTurn && (game.lastDrawnCardId ? passSpec : drawSpec) && (
                          <button
                            type="button"
                            onClick={game.lastDrawnCardId ? handleMyPass : handleMyDraw}
                            title={game.lastDrawnCardId ? t.passLabel : t.drawLabel}
                            className="relative flex h-24 w-20 shrink-0 items-center justify-center rounded-xl bg-[#222834] p-1.5 ring-1 ring-amber-400/40 transition hover:-translate-y-1.5 hover:scale-105 cursor-pointer"
                          >
                            <StickerThumb
                              spec={(game.lastDrawnCardId ? passSpec : drawSpec)!}
                              lang={lang}
                              className="h-full w-full"
                            />
                            {!game.lastDrawnCardId && game.drawCounter > 0 && (
                              <span
                                dir="ltr"
                                className="absolute right-1 top-1 rounded bg-rose-600 px-1.5 py-0.5 text-[10px] font-black text-white shadow"
                              >
                                +{game.drawCounter}
                              </span>
                            )}
                          </button>
                        )}

                        {/* 2) CALL BLUFF (option_bluff.png) when +4 played */}
                        {isMyTurn && game.pendingBluff && bluffSpec && (
                          <button
                            type="button"
                            onClick={handleMyBluff}
                            title={t.callBluffLabel}
                            className="flex h-24 w-20 shrink-0 items-center justify-center rounded-xl bg-[#222834] p-1.5 ring-1 ring-rose-400/50 transition hover:-translate-y-1.5 hover:scale-105 cursor-pointer"
                          >
                            <StickerThumb spec={bluffSpec} lang={lang} className="h-full w-full" />
                          </button>
                        )}

                        {/* 3) Player Hand Cards: exact classic/*.png (bright) & classic_lowsat/*.png (muted) */}
                        {[...me.hand]
                          .sort(
                            (a, b) =>
                              Number(isCardPlayable(game, b, 'me')) -
                              Number(isCardPlayable(game, a, 'me'))
                          )
                          .map((card) => {
                            const playable = isCardPlayable(game, card, 'me');
                            const spec = getUnoStickerByCard(card.color, card.value, !playable);
                            return (
                              <button
                                key={card.id}
                                type="button"
                                disabled={!playable}
                                onClick={() => handleMyPlayCard(card.id)}
                                title={getUnoCardLabel(card.color, card.value, lang)}
                                className={`shrink-0 rounded-xl p-0.5 transition ${
                                  playable
                                    ? 'cursor-pointer hover:-translate-y-1.5 hover:scale-105'
                                    : 'cursor-not-allowed opacity-90'
                                }`}
                              >
                                <StickerThumb spec={spec} lang={lang} className="h-24 w-[66px]" />
                              </button>
                            );
                          })}

                        {/* 4) Game Info (?) at the end (option_info.png) */}
                        {infoSpec && (
                          <button
                            type="button"
                            onClick={handleShowInlineSummary}
                            title={lang === 'ar' ? 'حالة اللعبة' : 'Game State'}
                            className="flex h-24 w-16 shrink-0 items-center justify-center rounded-xl bg-[#222834] p-2 ring-1 ring-white/15 transition hover:-translate-y-1.5 hover:scale-105 cursor-pointer"
                          >
                            <StickerThumb spec={infoSpec} lang={lang} className="h-full w-full" />
                          </button>
                        )}
                      </>
                    );
                  })()}
                </div>
              )}
            </div>
          )}

          {/* Quick Command Chips */}
          <div className="flex gap-1.5 overflow-x-auto border-t border-white/10 bg-[#121c26] px-2.5 py-2" dir="ltr">
            {game.phase === 'lobby' ? (
              <>
                <button
                  type="button"
                  onClick={() => runCommand('/join')}
                  className="flex shrink-0 items-center gap-1 rounded-lg bg-white/10 px-2.5 py-1 text-[11px] font-black text-emerald-300 hover:bg-white/20 cursor-pointer"
                >
                  <Users className="h-3 w-3" /> <span dir="ltr">/join</span>
                </button>
                <button
                  type="button"
                  onClick={() => runCommand('/start')}
                  className="shrink-0 rounded-lg bg-emerald-600 px-3 py-1 text-[11px] font-black text-white hover:bg-emerald-500 cursor-pointer"
                >
                  <span dir="ltr">/start</span>
                </button>
                <button
                  type="button"
                  onClick={() => runCommand('/mode')}
                  className="shrink-0 rounded-lg bg-white/10 px-2.5 py-1 text-[11px] font-black text-amber-300 hover:bg-white/20 cursor-pointer"
                >
                  <span dir="ltr">/mode</span>
                </button>
                <button
                  type="button"
                  onClick={() => runCommand(game.lobbyOpen ? '/close' : '/open')}
                  className="shrink-0 rounded-lg bg-white/10 px-2.5 py-1 text-[11px] font-black text-white/80 hover:bg-white/20 cursor-pointer"
                >
                  <span dir="ltr">{game.lobbyOpen ? '/close' : '/open'}</span>
                </button>
                <button
                  type="button"
                  onClick={() => runCommand('/help')}
                  className="shrink-0 rounded-lg bg-white/10 px-2.5 py-1 text-[11px] font-black text-sky-300 hover:bg-white/20 cursor-pointer"
                >
                  <span dir="ltr">/help</span>
                </button>
              </>
            ) : game.phase === 'ended' ? (
              <button
                type="button"
                onClick={() => runCommand('/new')}
                className="flex shrink-0 items-center gap-1 rounded-lg bg-emerald-600 px-3 py-1 text-[11px] font-black text-white hover:bg-emerald-500 cursor-pointer"
              >
                <RotateCcw className="h-3 w-3" /> <span dir="ltr">/new</span>
              </button>
            ) : (
              <>
                <button
                  type="button"
                  onClick={() => runCommand('/skip')}
                  className="shrink-0 rounded-lg bg-white/10 px-2.5 py-1 text-[11px] font-black text-amber-300 hover:bg-white/20 cursor-pointer"
                >
                  <span dir="ltr">/skip</span>
                </button>
                <button
                  type="button"
                  onClick={() => runCommand('/kill')}
                  className="shrink-0 rounded-lg bg-rose-500/20 px-2.5 py-1 text-[11px] font-black text-rose-300 hover:bg-rose-500/35 cursor-pointer"
                >
                  <span dir="ltr">/kill</span>
                </button>
                <button
                  type="button"
                  onClick={() => runCommand('/stickers')}
                  className="shrink-0 rounded-lg bg-white/10 px-2.5 py-1 text-[11px] font-black text-sky-300 hover:bg-white/20 cursor-pointer"
                >
                  <span dir="ltr">/stickers</span>
                </button>
                <button
                  type="button"
                  onClick={() => runCommand('/help')}
                  className="shrink-0 rounded-lg bg-white/10 px-2.5 py-1 text-[11px] font-black text-white/80 hover:bg-white/20 cursor-pointer"
                >
                  <span dir="ltr">/help</span>
                </button>
              </>
            )}
          </div>

          {/* Command Input Bar */}
          <form
            onSubmit={(e) => {
              e.preventDefault();
              runCommand(cmdInput);
              setCmdInput('');
            }}
            className="flex items-center gap-2 border-t border-white/10 bg-[#17212b] px-3 py-2"
          >
            <input
              type="text"
              dir="ltr"
              value={cmdInput}
              onChange={(e) => setCmdInput(e.target.value)}
              placeholder="/new  /join  /start  /mode  /lang en"
              className="flex-1 bg-transparent text-xs font-bold text-white placeholder-white/40 outline-none"
            />
            <button
              type="submit"
              className="flex h-8 w-8 items-center justify-center rounded-full bg-sky-600 text-white hover:bg-sky-500 cursor-pointer"
            >
              <Send className="h-3.5 w-3.5" />
            </button>
          </form>
        </div>
      ) : (
        /* ================== 114 STICKERS GALLERY ================== */
        <div className="rounded-2xl border border-white/15 bg-[#12161d] p-3">
          <div className="mb-2.5">
            <div className="text-sm font-black text-white">
              {lang === 'ar'
                ? 'حزمة ملصقات أونو (114 ملصق)'
                : 'UNO Sticker Pack (114 PNGs)'}
            </div>
            <div className="text-[11px] font-bold text-white/60">
              {lang === 'ar'
                ? '54 ورقة ملونة + 54 ورقة رمادية + 6 أيقونات للعب'
                : '54 classic cards + 54 low-sat cards + 6 action icons'}
            </div>
          </div>

          <div className="mb-3 flex gap-1.5 overflow-x-auto pb-1">
            {(
              [
                { id: 'all', ar: 'الكل (114)', en: 'All (114)' },
                { id: 'active', ar: 'ملونة (52)', en: 'Classic (52)' },
                { id: 'wild', ar: 'خاصة (2)', en: 'Special (2)' },
                { id: 'grayed', ar: 'رمادية (54)', en: 'Lowsat (54)' },
                { id: 'action', ar: 'الخيارات (6)', en: 'Options (6)' },
              ] as const
            ).map((tab) => (
              <button
                key={tab.id}
                type="button"
                onClick={() => setStickerFilter(tab.id)}
                className={`shrink-0 rounded-xl px-2.5 py-1.5 text-[11px] font-black transition cursor-pointer ${
                  stickerFilter === tab.id
                    ? 'bg-blue-600 text-white'
                    : 'bg-white/10 text-white/70 hover:text-white'
                }`}
              >
                {lang === 'ar' ? tab.ar : tab.en}
              </button>
            ))}
          </div>

          <div className="grid max-h-[340px] grid-cols-5 gap-2 overflow-y-auto pr-1 sm:grid-cols-6">
            {filteredStickers.map((spec) => (
              <button
                key={spec.id}
                type="button"
                onClick={() => setSelectedSticker(spec)}
                title={lang === 'ar' ? spec.labelAr : spec.labelEn}
                className={`flex flex-col items-center justify-center rounded-xl border p-1.5 transition hover:scale-105 cursor-pointer ${
                  selectedSticker?.id === spec.id
                    ? 'border-amber-400 bg-[#2a3140]'
                    : 'border-white/10 bg-[#222834] hover:bg-[#2a3140]'
                }`}
              >
                <StickerThumb spec={spec} lang={lang} className="h-14 w-12" />
              </button>
            ))}
          </div>

          {selectedSticker && (
            <div className="mt-3 flex items-center justify-between gap-3 rounded-xl border border-white/15 bg-black/40 p-2.5">
              <div className="flex items-center gap-3">
                <StickerThumb spec={selectedSticker} lang={lang} className="h-14 w-12" />
                <div>
                  <div className="text-xs font-black text-white">
                    {lang === 'ar' ? selectedSticker.labelAr : selectedSticker.labelEn}
                  </div>
                  <div className="text-[10px] font-bold text-white/55" dir="ltr">
                    images/{selectedSticker.imageFile}
                  </div>
                </div>
              </div>
              <a
                href={selectedSticker.imageUrl}
                download={`${selectedSticker.id}.png`}
                className="flex items-center gap-1.5 rounded-xl bg-blue-600 px-3 py-2 text-[11px] font-black text-white no-underline hover:bg-blue-500"
              >
                <Download className="h-3.5 w-3.5" />
                <span>PNG</span>
              </a>
            </div>
          )}
        </div>
      )}
    </div>
  );
};
