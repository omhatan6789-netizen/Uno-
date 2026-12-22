import {
  UNO_COLORS,
  getUnoCardLabel,
  getUnoColorEmoji,
  type UnoCardColor,
  type UnoCardValue,
  type UnoColor,
} from './unoStickers';

export type UnoLang = 'ar' | 'en';
export type UnoMode = 'classic' | 'fast' | 'wild' | 'text';

export interface UnoCard {
  id: string;
  color: UnoCardColor;
  value: UnoCardValue;
}

export interface UnoPlayer {
  id: string;
  name: string;
  isBot: boolean;
  hand: UnoCard[];
  score: number;
  saidUno: boolean;
  waitingTime?: number;
}

export interface UnoPendingBluff {
  actorId: string;
  actorName: string;
  prevColor: UnoColor;
  hadMatchingColor: boolean;
}

export interface UnoGameState {
  phase: 'lobby' | 'playing' | 'choose_color' | 'ended';
  lang: UnoLang;
  mode: UnoMode;
  lobbyOpen: boolean;
  players: UnoPlayer[];
  deck: UnoCard[];
  discard: UnoCard[];
  activeColor: UnoColor;
  currentIndex: number;
  direction: 1 | -1;
  drawCounter: number;
  pendingWildPlayerId: string | null;
  pendingBluff: UnoPendingBluff | null;
  lastDrawnCardId: string | null;
  turnCount: number;
  winnerId: string | null;
  winnerName: string | null;
  lastEvent: string;
}

export const UNO_COMMANDS = [
  '/new',
  '/join',
  '/start',
  '/leave',
  '/kill',
  '/skip',
  '/open',
  '/close',
  '/mode',
  '/lang',
  '/help',
  '/stickers',
  '/notify_me',
] as const;

export const UNO_TEXT: Record<
  UnoLang,
  {
    botName: string;
    newGameCreated: () => string;
    joined: (name: string, count: number) => string;
    left: (name: string) => string;
    alreadyJoined: string;
    lobbyClosed: string;
    lobbyOpened: string;
    needTwoPlayers: string;
    gameStarted: (first: string) => string;
    gameKilled: string;
    chooseColorPrompt: () => string;
    colorChosen: (name: string, color: string) => string;
    playedCard: (name: string, card: string) => string;
    drewCard: (name: string, count: number) => string;
    passedTurn: (name: string) => string;
    skippedTurn: (name: string, next: string) => string;
    unoWarning: () => string;
    bluffCaught: (challenger: string, actor: string) => string;
    bluffFailed: (challenger: string, actor: string) => string;
    winnerMsg: (name: string) => string;
    currentTurn: (name: string) => string;
    drawStackWarn: (count: number) => string;
    inlineBtn: string;
    drawLabel: string;
    passLabel: string;
    callBluffLabel: string;
    modeLabels: Record<UnoMode, string>;
    modeChosen: Record<UnoMode, string>;
    helpText: string;
    stickersInfo: string;
  }
> = {
  en: {
    botName: 'UNO Bot',
    newGameCreated: () =>
      'Created a new game! Join the game with /join and start the game with /start',
    joined: (name) => `${name} — Joined the game`,
    left: (name) => `${name} left the game before it started.`,
    alreadyJoined: 'You already joined the game. Start the game with /start',
    lobbyClosed: 'Closed the lobby. No more players can join this game.',
    lobbyOpened: 'Opened the lobby. New players may /join the game.',
    needTwoPlayers: 'At least 2 players must /join the game before you can start it',
    gameStarted: (first) =>
      `First player: ${first}\nUse /close to stop people from joining the game.\nEnable multi-translations with /enable_translations`,
    gameKilled: 'Game ended!',
    chooseColorPrompt: () => 'Please choose a color',
    colorChosen: (_name, color) => `${color}`,
    playedCard: (_name, card) => `Card Played: ${card}`,
    drewCard: (_name, count) => `Drawing ${count} card${count === 1 ? '' : 's'}`,
    passedTurn: () => 'Pass',
    skippedTurn: (name, next) => `${name} was skipped!\nNext player: ${next}`,
    unoWarning: () => 'UNO!',
    bluffCaught: (_challenger, actor) => `Bluff called! Giving 4 cards to ${actor}`,
    bluffFailed: (challenger, actor) => `${actor} didn't bluff! Giving 6 cards to ${challenger}`,
    winnerMsg: (name) => `${name} won!\nGame ended!`,
    currentTurn: (name) => `Next player: ${name}`,
    drawStackWarn: (count) => `Drawing ${count} cards`,
    inlineBtn: 'Make your choice!',
    drawLabel: 'Draw',
    passLabel: 'Pass',
    callBluffLabel: "I'm calling your bluff!",
    modeLabels: {
      classic: '🎻 Classic mode',
      fast: '🚀 Sanic mode',
      wild: '🐉 Wild mode',
      text: '✍️ Text mode',
    },
    modeChosen: {
      classic: 'Classic 🎻',
      fast: 'Gotta go fast! 🚀',
      wild: 'Into the Wild~ 🐉',
      text: 'Text ✍️',
    },
    helpText:
      'Commands:\n/new - Create a new game\n/join - Join the game\n/start - Start the game\n/leave - Leave the game\n/kill - End the game\n/skip - Skip current player\n/open - Open the lobby\n/close - Close the lobby\n/mode - Change game mode\n/lang en|ar - Language\n/stickers - Sticker pack',
    stickersInfo: 'UNO sticker pack (114 PNGs): colored cards + grayed cards + action icons.',
  },
  ar: {
    botName: 'UNO Bot',
    newGameCreated: () => 'تم إنشاء لعبة جديدة! انضم عبر /join وابدأ اللعبة عبر /start',
    joined: (name, count) => `انضم ${name} إلى اللعبة (${count})`,
    left: (name) => `غادر ${name} اللعبة.`,
    alreadyJoined: 'لقد انضممت بالفعل إلى اللعبة. ابدأ عبر /start',
    lobbyClosed: 'تم إغلاق اللوبي. لا يمكن انضمام لاعبين جدد.',
    lobbyOpened: 'تم فتح اللوبي للانضمام عبر /join.',
    needTwoPlayers: 'يجب انضمام لاعبين اثنين على الأقل عبر /join قبل البدء.',
    gameStarted: (first) => `أول لاعب: ${first}`,
    gameKilled: 'انتهت اللعبة!',
    chooseColorPrompt: () => 'يرجى اختيار لون',
    colorChosen: (_name, color) => `${color}`,
    playedCard: (_name, card) => `تم لعب البطاقة: ${card}`,
    drewCard: (_name, count) => `سحب ${count === 1 ? 'ورقة واحدة' : `${count} أوراق`}`,
    passedTurn: () => 'تخطي',
    skippedTurn: (name, next) => `تم تخطي ${name}!\nاللاعب التالي: ${next}`,
    unoWarning: () => 'UNO!',
    bluffCaught: (_challenger, actor) => `تم كشف الكذب! سحب 4 أوراق لـ ${actor}`,
    bluffFailed: (challenger, actor) => `${actor} لم يكذب! سحب 6 أوراق لـ ${challenger}`,
    winnerMsg: (name) => `${name} فاز!\nانتهت اللعبة!`,
    currentTurn: (name) => `اللاعب التالي: ${name}`,
    drawStackWarn: (count) => `سحب متراكم: +${count}`,
    inlineBtn: 'اختر ورقتك!',
    drawLabel: 'سحب',
    passLabel: 'تخطي',
    callBluffLabel: 'كشف الكذب!',
    modeLabels: {
      classic: '🎻 كلاسيك',
      fast: '🚀 سريع',
      wild: '🐉 وايلد',
      text: '✍️ نصي',
    },
    modeChosen: {
      classic: 'Classic 🎻',
      fast: 'Gotta go fast! 🚀',
      wild: 'Into the Wild~ 🐉',
      text: 'Text ✍️',
    },
    helpText:
      'الأوامر:\n/new لعبة جديدة\n/join انضمام\n/start بدء\n/leave خروج\n/kill إنهاء\n/skip تخطي\n/open فتح اللوبي\n/close إغلاق اللوبي\n/mode تغيير الوضع\n/lang ar|en تغيير اللغة\n/stickers عرض الصور',
    stickersInfo: 'حزمة ملصقات أونو (114 صورة PNG): ملونة + رمادية + أيقونات السحب والتخطي وكشف الكذب.',
  },
};

export function createUnoDeck(mode: UnoMode = 'classic'): UnoCard[] {
  const deck: UnoCard[] = [];
  let seq = 1;
  const push = (color: UnoCardColor, value: UnoCardValue) => {
    deck.push({ id: `c_${seq++}`, color, value });
  };

  if (mode === 'wild') {
    const wildVals: UnoCardValue[] = ['1', '2', '3', '4', '5', 'draw2', 'reverse', 'skip'];
    for (const color of UNO_COLORS) {
      for (const val of wildVals) {
        for (let i = 0; i < 4; i++) push(color, val);
      }
    }
    for (let i = 0; i < 6; i++) {
      push('wild', 'wild');
      push('wild', 'wild_draw4');
    }
    return shuffleArray(deck);
  }

  // Standard 108-card deck
  for (const color of UNO_COLORS) {
    push(color, '0');
    for (const num of ['1', '2', '3', '4', '5', '6', '7', '8', '9', 'draw2', 'reverse', 'skip'] as UnoCardValue[]) {
      push(color, num);
      push(color, num);
    }
  }
  for (let i = 0; i < 4; i++) {
    push('wild', 'wild');
    push('wild', 'wild_draw4');
  }
  return shuffleArray(deck);
}

export function shuffleArray<T>(arr: T[]): T[] {
  const copy = [...arr];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

export function getTopCard(state: UnoGameState): UnoCard {
  return state.discard[state.discard.length - 1];
}

export function drawFromDeck(state: UnoGameState, count: number): UnoCard[] {
  const drawn: UnoCard[] = [];
  for (let i = 0; i < count; i++) {
    if (state.deck.length === 0) {
      if (state.discard.length <= 1) break;
      const top = state.discard.pop()!;
      state.deck = shuffleArray(state.discard);
      state.discard = [top];
    }
    const card = state.deck.pop();
    if (card) drawn.push(card);
  }
  return drawn;
}

/** Checks whether a card can currently be played */
export function isCardPlayable(state: UnoGameState, card: UnoCard, playerId?: string): boolean {
  if (state.phase !== 'playing') return false;
  const current = state.players[state.currentIndex];
  if (!current) return false;
  if (playerId && current.id !== playerId) return false;

  // Rule: You may not play a colorchooser or +4 as your last card
  if (current.hand.length === 1 && current.hand[0].color === 'wild') return false;

  // Rule: If player already drew this turn, only the last drawn card may be played
  if (state.lastDrawnCardId && card.id !== state.lastDrawnCardId) return false;

  const top = getTopCard(state);
  if (!top) return true;

  if (card.color !== state.activeColor && card.value !== top.value && card.color !== 'wild') {
    return false;
  }
  if (top.value === 'draw2' && card.value !== 'draw2' && state.drawCounter > 0) {
    return false;
  }
  if (top.value === 'wild_draw4' && card.value !== 'wild_draw4' && state.drawCounter > 0) {
    return false;
  }
  // Rule: Can't play colorchooser/+4 on another colorchooser/+4
  if (top.color === 'wild' && card.color === 'wild') {
    return false;
  }
  return true;
}

export function calculateHandPoints(cards: UnoCard[]): number {
  return cards.reduce((sum, c) => {
    if (c.color === 'wild') return sum + 50;
    if (c.value === 'draw2' || c.value === 'reverse' || c.value === 'skip') return sum + 20;
    return sum + Number(c.value);
  }, 0);
}

export function createUnoLobby(hostId: string, hostName: string, lang: UnoLang = 'en', mode: UnoMode = 'classic'): UnoGameState {
  const t = UNO_TEXT[lang];
  return {
    phase: 'lobby',
    lang,
    mode,
    lobbyOpen: true,
    players: [{ id: hostId, name: hostName, isBot: false, hand: [], score: 0, saidUno: false }],
    deck: [],
    discard: [],
    activeColor: 'red',
    currentIndex: 0,
    direction: 1,
    drawCounter: 0,
    pendingWildPlayerId: null,
    pendingBluff: null,
    lastDrawnCardId: null,
    turnCount: 0,
    winnerId: null,
    winnerName: null,
    lastEvent: t.newGameCreated(),
  };
}

export function startUnoGame(state: UnoGameState): UnoGameState {
  const t = UNO_TEXT[state.lang];
  if (state.players.length < 2) {
    return { ...state, lastEvent: t.needTwoPlayers };
  }

  const deck = createUnoDeck(state.mode);
  const players: UnoPlayer[] = state.players.map((p) => ({
    ...p,
    hand: deck.splice(0, 7),
    saidUno: false,
    waitingTime: state.mode === 'fast' ? 30 : undefined,
  }));

  // Exact _first_card_(): first card must not be a special (colorchooser or draw_four)
  let starterIdx = deck.findIndex((c) => c.color !== 'wild');
  if (starterIdx === -1) starterIdx = 0;
  const [starter] = deck.splice(starterIdx, 1);

  const next: UnoGameState = {
    ...state,
    phase: 'playing',
    players,
    deck,
    discard: [starter],
    activeColor: starter.color === 'wild' ? 'red' : starter.color,
    currentIndex: 0,
    direction: 1,
    drawCounter: starter.value === 'draw2' ? 2 : 0,
    pendingWildPlayerId: null,
    pendingBluff: null,
    lastDrawnCardId: null,
    turnCount: 1,
    winnerId: null,
    winnerName: null,
    lastEvent: '',
  };

  if (starter.value === 'skip') {
    next.currentIndex = advanceIndex(next, 1);
  } else if (starter.value === 'reverse') {
    if (players.length === 2) {
      next.currentIndex = advanceIndex(next, 1);
    } else {
      next.direction = -1;
    }
  }

  next.lastEvent = t.gameStarted(players[next.currentIndex].name);
  return next;
}

function advanceIndex(state: UnoGameState, steps = 1): number {
  const n = state.players.length;
  return (state.currentIndex + state.direction * steps + n * 4) % n;
}

function finishGame(state: UnoGameState, winner: UnoPlayer): UnoGameState {
  const t = UNO_TEXT[state.lang];
  const pts = state.players
    .filter((p) => p.id !== winner.id)
    .reduce((sum, p) => sum + calculateHandPoints(p.hand), 0);
  winner.score += pts;
  return {
    ...state,
    phase: 'ended',
    winnerId: winner.id,
    winnerName: winner.name,
    pendingBluff: null,
    pendingWildPlayerId: null,
    lastDrawnCardId: null,
    lastEvent: t.winnerMsg(winner.name),
  };
}

export function playUnoCard(state: UnoGameState, playerId: string, cardId: string): { next: UnoGameState; messages: string[] } {
  const copy: UnoGameState = structuredClone(state);
  const t = UNO_TEXT[copy.lang];
  const messages: string[] = [];
  const player = copy.players[copy.currentIndex];
  if (!player || player.id !== playerId) return { next: state, messages };

  const cardIdx = player.hand.findIndex((c) => c.id === cardId);
  if (cardIdx === -1) return { next: state, messages };
  const card = player.hand[cardIdx];
  if (!isCardPlayable(copy, card, playerId)) return { next: state, messages };

  const prevColor = copy.activeColor;
  const hadMatchingColor = player.hand.some((c) => c.id !== card.id && c.color === prevColor);

  player.hand.splice(cardIdx, 1);
  copy.discard.push(card);
  copy.lastDrawnCardId = null;
  copy.pendingBluff = null;

  if (copy.mode === 'text') {
    messages.push(t.playedCard(player.name, getUnoCardLabel(card.color, card.value, copy.lang)));
  }

  if (player.hand.length === 1) {
    player.saidUno = true;
    messages.push(t.unoWarning());
  }

  if (player.hand.length === 0) {
    const done = finishGame(copy, player);
    messages.push(done.lastEvent);
    return { next: done, messages };
  }

  if (card.color === 'wild') {
    if (card.value === 'wild_draw4') {
      copy.drawCounter += 4;
      copy.pendingBluff = {
        actorId: player.id,
        actorName: player.name,
        prevColor,
        hadMatchingColor,
      };
    }
    copy.phase = 'choose_color';
    copy.pendingWildPlayerId = player.id;
    copy.lastEvent = t.chooseColorPrompt();
    messages.push(copy.lastEvent);
    return { next: copy, messages };
  }

  copy.activeColor = card.color;
  copy.turnCount += 1;

  if (card.value === 'reverse') {
    if (copy.players.length === 2) {
      copy.currentIndex = advanceIndex(copy, 2);
    } else {
      copy.direction = copy.direction === 1 ? -1 : 1;
      copy.currentIndex = advanceIndex(copy, 1);
    }
  } else if (card.value === 'skip') {
    copy.currentIndex = advanceIndex(copy, 2);
  } else if (card.value === 'draw2') {
    copy.drawCounter += 2;
    copy.currentIndex = advanceIndex(copy, 1);
  } else {
    copy.currentIndex = advanceIndex(copy, 1);
  }

  const nextP = copy.players[copy.currentIndex];
  const nextMsg = t.currentTurn(nextP.name);
  copy.lastEvent = nextMsg;
  messages.push(nextMsg);
  return { next: copy, messages };
}

export function chooseUnoColor(state: UnoGameState, playerId: string, color: UnoColor): { next: UnoGameState; messages: string[] } {
  const copy: UnoGameState = structuredClone(state);
  const t = UNO_TEXT[copy.lang];
  const messages: string[] = [];
  if (copy.phase !== 'choose_color' || copy.pendingWildPlayerId !== playerId) {
    return { next: state, messages };
  }
  const actor = copy.players.find((p) => p.id === playerId);
  copy.activeColor = color;
  copy.phase = 'playing';
  copy.pendingWildPlayerId = null;
  copy.turnCount += 1;
  copy.currentIndex = advanceIndex(copy, 1);

  const label = `${getUnoColorEmoji(color)} ${color.charAt(0).toUpperCase() + color.slice(1)}`;
  messages.push(t.colorChosen(actor?.name || '', label));
  const nextMsg = t.currentTurn(copy.players[copy.currentIndex].name);
  messages.push(nextMsg);
  copy.lastEvent = nextMsg;
  return { next: copy, messages };
}

export function drawUnoCards(state: UnoGameState, playerId: string): { next: UnoGameState; messages: string[] } {
  const copy: UnoGameState = structuredClone(state);
  const t = UNO_TEXT[copy.lang];
  const messages: string[] = [];
  const player = copy.players[copy.currentIndex];
  if (!player || player.id !== playerId || copy.phase !== 'playing') {
    return { next: state, messages };
  }

  const top = getTopCard(copy);
  const drawCounterBefore = copy.drawCounter;

  if (drawCounterBefore > 0) {
    const cards = drawFromDeck(copy, drawCounterBefore);
    player.hand.push(...cards);
    copy.drawCounter = 0;
    copy.pendingBluff = null;
    copy.lastDrawnCardId = null;
    if (top && (top.value === 'draw2' || top.value === 'wild_draw4')) {
      copy.currentIndex = advanceIndex(copy, 1);
    }
    messages.push(t.drewCard(player.name, cards.length));
    const nextMsg = t.currentTurn(copy.players[copy.currentIndex].name);
    messages.push(nextMsg);
    copy.lastEvent = nextMsg;
    return { next: copy, messages };
  }

  // Draw 1 card; stay on turn so player can play it or tap Pass
  const [card] = drawFromDeck(copy, 1);
  if (!card) return { next: state, messages };
  player.hand.push(card);
  player.saidUno = false;
  copy.lastDrawnCardId = card.id;
  const msg = t.drewCard(player.name, 1);
  messages.push(msg);
  copy.lastEvent = msg;
  return { next: copy, messages };
}

export function passUnoTurn(state: UnoGameState, playerId: string): { next: UnoGameState; messages: string[] } {
  const copy: UnoGameState = structuredClone(state);
  const t = UNO_TEXT[copy.lang];
  const player = copy.players[copy.currentIndex];
  if (!player || player.id !== playerId || !copy.lastDrawnCardId) {
    return { next: state, messages: [] };
  }
  copy.lastDrawnCardId = null;
  copy.currentIndex = advanceIndex(copy, 1);
  const nextMsg = t.currentTurn(copy.players[copy.currentIndex].name);
  copy.lastEvent = nextMsg;
  return { next: copy, messages: [t.passedTurn(player.name), nextMsg] };
}

export function callUnoBluff(state: UnoGameState, challengerId: string): { next: UnoGameState; messages: string[] } {
  const copy: UnoGameState = structuredClone(state);
  const t = UNO_TEXT[copy.lang];
  const challenger = copy.players[copy.currentIndex];
  if (!copy.pendingBluff || !challenger || challenger.id !== challengerId) {
    return { next: state, messages: [] };
  }

  const actor = copy.players.find((p) => p.id === copy.pendingBluff!.actorId);
  const bluff = copy.pendingBluff;
  copy.pendingBluff = null;
  copy.drawCounter = 0;

  let msg: string;
  if (bluff.hadMatchingColor && actor) {
    actor.hand.push(...drawFromDeck(copy, 4));
    msg = t.bluffCaught(challenger.name, actor.name);
  } else {
    challenger.hand.push(...drawFromDeck(copy, 6));
    msg = t.bluffFailed(challenger.name, bluff.actorName);
  }
  // Exact actions.py line 183: game.turn() after both outcomes
  copy.currentIndex = advanceIndex(copy, 1);
  const nextMsg = t.currentTurn(copy.players[copy.currentIndex].name);
  copy.lastEvent = nextMsg;
  return { next: copy, messages: [msg, nextMsg] };
}

export function pickBotUnoAction(
  state: UnoGameState,
  botId: string
): { action: 'play' | 'draw' | 'pass' | 'color' | 'bluff'; cardId?: string; color?: UnoColor } {
  const bot = state.players.find((p) => p.id === botId);
  if (!bot) return { action: 'draw' };

  if (state.phase === 'choose_color' && state.pendingWildPlayerId === botId) {
    const counts: Record<UnoColor, number> = { red: 0, yellow: 0, blue: 0, green: 0 };
    for (const c of bot.hand) {
      if (c.color !== 'wild') counts[c.color] += 1;
    }
    const best = (Object.entries(counts).sort((a, b) => b[1] - a[1])[0]?.[0] || 'red') as UnoColor;
    return { action: 'color', color: best };
  }

  if (state.pendingBluff && Math.random() < 0.25 && state.drawCounter === 4) {
    return { action: 'bluff' };
  }

  const playable = bot.hand.filter((c) => isCardPlayable(state, c, botId));
  if (playable.length > 0) {
    playable.sort((a, b) => {
      const score = (c: UnoCard) => {
        if (c.value === 'draw2') return 4;
        if (c.value === 'skip' || c.value === 'reverse') return 3;
        if (c.color !== 'wild') return 2;
        if (c.value === 'wild') return 1;
        return 0;
      };
      return score(b) - score(a);
    });
    return { action: 'play', cardId: playable[0].id };
  }

  if (state.lastDrawnCardId) return { action: 'pass' };
  return { action: 'draw' };
}

export function applyUnoFastTimeout(
  state: UnoGameState,
  reductionSec = 10
): { next: UnoGameState; message: string; removed: boolean } {
  const copy: UnoGameState = structuredClone(state);
  const t = UNO_TEXT[copy.lang];
  if (copy.mode !== 'fast' || (copy.phase !== 'playing' && copy.phase !== 'choose_color')) {
    return { next: state, message: '', removed: false };
  }

  const targetId =
    copy.phase === 'choose_color' ? copy.pendingWildPlayerId : copy.players[copy.currentIndex]?.id;
  const targetIdx = copy.players.findIndex((p) => p.id === targetId);
  if (targetIdx === -1) return { next: state, message: '', removed: false };

  const timedOut = copy.players[targetIdx];
  const currentWait = timedOut.waitingTime ?? 30;
  copy.lastDrawnCardId = null;

  if (copy.phase === 'choose_color') {
    copy.phase = 'playing';
    copy.pendingWildPlayerId = null;
  }

  if (currentWait > reductionSec) {
    timedOut.waitingTime = Math.max(0, currentWait - reductionSec);
    const penalty = drawFromDeck(copy, 1);
    timedOut.hand.push(...penalty);
    copy.currentIndex = (targetIdx + copy.direction + copy.players.length * 4) % copy.players.length;
    const nextName = copy.players[copy.currentIndex].name;
    const msg =
      copy.lang === 'ar'
        ? `⏱️ انتهى وقت ${timedOut.name}! تم سحب ورقة وتقليص وقته إلى ${timedOut.waitingTime} ثانية.\nاللاعب التالي: ${nextName}`
        : `Waiting time to skip ${timedOut.name} has been reduced to ${timedOut.waitingTime} seconds.\nNext player: ${nextName}`;
    copy.lastEvent = msg;
    return { next: copy, message: msg, removed: false };
  }

  // Waiting time depleted -> remove player from the game
  copy.players.splice(targetIdx, 1);
  if (copy.players.length < 2) {
    copy.phase = 'ended';
    copy.pendingBluff = null;
    copy.winnerId = copy.players[0]?.id || null;
    copy.winnerName = copy.players[0]?.name || null;
    const msg =
      copy.lang === 'ar'
        ? `⏱️ نفد وقت ${timedOut.name} وتم استبعاده من اللعبة!\nانتهت اللعبة!`
        : `${timedOut.name} ran out of time and has been removed from the game!\nThe game ended.`;
    copy.lastEvent = msg;
    return { next: copy, message: msg, removed: true };
  }

  const normalizedIdx = targetIdx % copy.players.length;
  copy.currentIndex = normalizedIdx;
  const nextName = copy.players[normalizedIdx].name;
  const msg =
    copy.lang === 'ar'
      ? `⏱️ نفد وقت ${timedOut.name} وتم استبعاده من اللعبة!\nاللاعب التالي: ${nextName}`
      : `${timedOut.name} ran out of time and has been removed from the game!\nNext player: ${nextName}`;
  copy.lastEvent = msg;
  void t;
  return { next: copy, message: msg, removed: true };
}
