export type UnoColor = 'red' | 'yellow' | 'blue' | 'green';
export type UnoCardColor = UnoColor | 'wild';
export type UnoCardValue =
  | '0'
  | '1'
  | '2'
  | '3'
  | '4'
  | '5'
  | '6'
  | '7'
  | '8'
  | '9'
  | 'draw2'
  | 'reverse'
  | 'skip'
  | 'wild'
  | 'wild_draw4';

export type UnoStickerCategory = 'active' | 'grayed' | 'wild' | 'action';

export interface UnoStickerSpec {
  id: string;
  /** Relative filename inside assets/uno/ */
  imageFile: string;
  /** Public URL path served from /public/assets/uno/ */
  imageUrl: string;
  category: UnoStickerCategory;
  emoji: string;
  labelAr: string;
  labelEn: string;
  cardColor?: UnoCardColor;
  cardValue?: UnoCardValue;
  muted?: boolean;
  actionKey?:
    | 'option_draw2'
    | 'option_pass2'
    | 'option_draw'
    | 'option_pass'
    | 'option_bluff'
    | 'option_info';
}

export const UNO_COLORS: UnoColor[] = ['red', 'yellow', 'blue', 'green'];
export const UNO_COLOR_VALUES: UnoCardValue[] = [
  '0',
  '1',
  '2',
  '3',
  '4',
  '5',
  '6',
  '7',
  '8',
  '9',
  'draw2',
  'reverse',
  'skip',
];

const COLOR_META: Record<UnoColor, { short: string; emoji: string; ar: string; en: string }> = {
  red: { short: 'r', emoji: '❤️', ar: 'أحمر', en: 'Red' },
  yellow: { short: 'y', emoji: '💛', ar: 'أصفر', en: 'Yellow' },
  blue: { short: 'b', emoji: '💙', ar: 'أزرق', en: 'Blue' },
  green: { short: 'g', emoji: '💚', ar: 'أخضر', en: 'Green' },
};

const VALUE_META: Record<UnoCardValue, { file: string; ar: string; en: string; emoji: string }> = {
  '0': { file: '0', ar: '٠', en: '0', emoji: '0️⃣' },
  '1': { file: '1', ar: '١', en: '1', emoji: '1️⃣' },
  '2': { file: '2', ar: '٢', en: '2', emoji: '2️⃣' },
  '3': { file: '3', ar: '٣', en: '3', emoji: '3️⃣' },
  '4': { file: '4', ar: '٤', en: '4', emoji: '4️⃣' },
  '5': { file: '5', ar: '٥', en: '5', emoji: '5️⃣' },
  '6': { file: '6', ar: '٦', en: '6', emoji: '6️⃣' },
  '7': { file: '7', ar: '٧', en: '7', emoji: '7️⃣' },
  '8': { file: '8', ar: '٨', en: '8', emoji: '8️⃣' },
  '9': { file: '9', ar: '٩', en: '9', emoji: '9️⃣' },
  draw2: { file: 'draw', ar: 'سحب +2', en: 'Draw', emoji: '➕' },
  reverse: { file: 'reverse', ar: 'عكس', en: 'Reverse', emoji: '🔄' },
  skip: { file: 'skip', ar: 'تخطي', en: 'Skip', emoji: '🚫' },
  wild: { file: 'colorchooser', ar: 'تغيير لون', en: 'Colorchooser', emoji: '🌈' },
  wild_draw4: { file: 'draw_four', ar: 'سحب +4', en: 'Draw Four', emoji: '💥' },
};

/** Complete 114-image UNO sticker pack (54 colored + 54 low-sat + 6 action icons) */
export const UNO_STICKER_PACK: UnoStickerSpec[] = (() => {
  const list: UnoStickerSpec[] = [];

  // 1) Active classic cards (52 colored)
  for (const color of UNO_COLORS) {
    const cm = COLOR_META[color];
    for (const val of UNO_COLOR_VALUES) {
      const vm = VALUE_META[val];
      const file = `classic/${cm.short}_${vm.file}.png`;
      list.push({
        id: `${cm.short}_${vm.file}`,
        imageFile: file,
        imageUrl: `assets/uno/${file}`,
        category: 'active',
        emoji: cm.emoji,
        labelAr: `${cm.ar} ${vm.ar}`,
        labelEn: `${cm.emoji} ${cm.en} ${vm.en}`,
        cardColor: color,
        cardValue: val,
        muted: false,
      });
    }
  }

  // 2) Active special wild cards (2)
  list.push(
    {
      id: 'colorchooser',
      imageFile: 'classic/colorchooser.png',
      imageUrl: 'assets/uno/classic/colorchooser.png',
      category: 'wild',
      emoji: '⬛️',
      labelAr: 'تغيير اللون',
      labelEn: '⬛️ Colorchooser',
      cardColor: 'wild',
      cardValue: 'wild',
      muted: false,
    },
    {
      id: 'draw_four',
      imageFile: 'classic/draw_four.png',
      imageUrl: 'assets/uno/classic/draw_four.png',
      category: 'wild',
      emoji: '⬛️',
      labelAr: 'سحب +4',
      labelEn: '⬛️ Draw Four',
      cardColor: 'wild',
      cardValue: 'wild_draw4',
      muted: false,
    }
  );

  // 3) Low-saturation (unplayable) cards (54)
  for (const color of UNO_COLORS) {
    const cm = COLOR_META[color];
    for (const val of UNO_COLOR_VALUES) {
      const vm = VALUE_META[val];
      const file = `classic_lowsat/${cm.short}_${vm.file}.png`;
      list.push({
        id: `gray_${cm.short}_${vm.file}`,
        imageFile: file,
        imageUrl: `assets/uno/${file}`,
        category: 'grayed',
        emoji: '⬜',
        labelAr: `${cm.ar} ${vm.ar} (غير متاح)`,
        labelEn: `${cm.en} ${vm.en} (Not playable)`,
        cardColor: color,
        cardValue: val,
        muted: true,
      });
    }
  }
  list.push(
    {
      id: 'gray_colorchooser',
      imageFile: 'classic_lowsat/colorchooser.png',
      imageUrl: 'assets/uno/classic_lowsat/colorchooser.png',
      category: 'grayed',
      emoji: '⬛',
      labelAr: 'تغيير اللون (غير متاح)',
      labelEn: 'Colorchooser (Not playable)',
      cardColor: 'wild',
      cardValue: 'wild',
      muted: true,
    },
    {
      id: 'gray_draw_four',
      imageFile: 'classic_lowsat/draw_four.png',
      imageUrl: 'assets/uno/classic_lowsat/draw_four.png',
      category: 'grayed',
      emoji: '⬛',
      labelAr: 'سحب +4 (غير متاح)',
      labelEn: 'Draw Four (Not playable)',
      cardColor: 'wild',
      cardValue: 'wild_draw4',
      muted: true,
    }
  );

  // 4) All 6 official option icons from images/options/png/
  list.push(
    {
      id: 'option_draw2',
      imageFile: 'options/option_draw2.png',
      imageUrl: 'assets/uno/options/option_draw2.png',
      category: 'action',
      emoji: '🃏',
      labelAr: 'سحب ورقة (الأيقونة)',
      labelEn: 'Draw (Card stack icon)',
      actionKey: 'option_draw2',
    },
    {
      id: 'option_pass2',
      imageFile: 'options/option_pass2.png',
      imageUrl: 'assets/uno/options/option_pass2.png',
      category: 'action',
      emoji: '⏭️',
      labelAr: 'تخطي الدور (الأيقونة)',
      labelEn: 'Pass (Players icon)',
      actionKey: 'option_pass2',
    },
    {
      id: 'option_bluff',
      imageFile: 'options/option_bluff.png',
      imageUrl: 'assets/uno/options/option_bluff.png',
      category: 'action',
      emoji: '🕵️',
      labelAr: 'كشف الكذب (CALL BLUFF)',
      labelEn: 'CALL BLUFF',
      actionKey: 'option_bluff',
    },
    {
      id: 'option_info',
      imageFile: 'options/option_info.png',
      imageUrl: 'assets/uno/options/option_info.png',
      category: 'action',
      emoji: '❓',
      labelAr: 'حالة اللعبة (?)',
      labelEn: 'Game State (?)',
      actionKey: 'option_info',
    },
    {
      id: 'option_draw',
      imageFile: 'options/option_draw.png',
      imageUrl: 'assets/uno/options/option_draw.png',
      category: 'action',
      emoji: '🃏',
      labelAr: 'DRAW (نص)',
      labelEn: 'DRAW (text)',
      actionKey: 'option_draw',
    },
    {
      id: 'option_pass',
      imageFile: 'options/option_pass.png',
      imageUrl: 'assets/uno/options/option_pass.png',
      category: 'action',
      emoji: '⏭️',
      labelAr: 'PASS (نص)',
      labelEn: 'PASS (text)',
      actionKey: 'option_pass',
    }
  );

  return list;
})();

export function getUnoColorEmoji(color: UnoCardColor): string {
  return color === 'wild' ? '⬛️' : COLOR_META[color]?.emoji || '⚪';
}

export function getUnoCardLabel(color: UnoCardColor, value: UnoCardValue, lang: 'ar' | 'en' = 'en'): string {
  if (color === 'wild') {
    return lang === 'ar' ? VALUE_META[value].ar : `⬛️${VALUE_META[value].en}`;
  }
  return lang === 'ar'
    ? `${COLOR_META[color].ar} ${VALUE_META[value].ar}`
    : `${COLOR_META[color].emoji}${VALUE_META[value].en}`;
}

export function getUnoStickerById(id: string): UnoStickerSpec | undefined {
  return UNO_STICKER_PACK.find((s) => s.id === id);
}

export function getUnoStickerByCard(color: UnoCardColor, value: UnoCardValue, muted = false): UnoStickerSpec {
  const id =
    color === 'wild'
      ? `${muted ? 'gray_' : ''}${VALUE_META[value].file}`
      : `${muted ? 'gray_' : ''}${COLOR_META[color].short}_${VALUE_META[value].file}`;
  return UNO_STICKER_PACK.find((s) => s.id === id) || UNO_STICKER_PACK[0];
}
