// Dizayn tokenlari. Manba va izohlar: docs/DESIGN.md §3.
// Rang/radius/shrift qiymatlari FAQAT shu yerda o'zgartiriladi; komponentlar CSS o'zgaruvchilaridan foydalanadi.
// Sof JS (React/DOM importi yo'q) — testlarda ham ishlatsa bo'ladi.
//
// Ikki qatlam bir-biridan mustaqil:
//   UI mavzusi (UI_THEMES): sahna foni, kartalar, matn — "light" (standart: Junior kabi och pastel) yoki "dark".
//   Taxta mavzusi (BOARD_THEMES): faqat taxta katagi/ramka/koordinata (wood / marble / cyber).

// 1) Ikkala UI mavzusida bir xil: Junior brendi (logo #FF512B, mascot: krem + to'q ko'k + to'q sariq + cyan ko'zlar)
const COMMON = {
  brand: '#FF512B',                   // Junior logo (asosiy tugma, faol aksent)
  brandHover: '#FF6A47',
  brandPressed: '#E5431F',
  gold: '#FFCF27',                    // yulduz, kubok, "g'olib"
  legal: '#A3E635',                   // legal yurish nuqtasi, hint, tanlangan katak (taxta ustida)
  capture: '#F59E0B',                 // urish mumkin (halqa)
  lastMove: 'rgba(255, 207, 39, 0.35)',
  radius: '16px',
  radiusSm: '10px',
  fontUi: "system-ui, -apple-system, 'Segoe UI', Roboto, 'Helvetica Neue', Arial, sans-serif",
  fontMono: "ui-monospace, 'SF Mono', Consolas, 'Liberation Mono', monospace",
};

// 2) UI mavzulari. `bg`/`bg2` — sahna gradienti; ma'no ranglari (easy/normal/hard/check/ok/warn/turn) matn sifatida
//    ishlatiladi, shuning uchun mavzuga qarab kontrastli qiymat tanlangan (WCAG AA ≥ 4.5 kichik matn uchun).
export const UI_THEMES = {
  light: {
    id: 'light',
    bg: '#FFF1E6',                    // issiq krem
    bg2: '#E6EDFF',                   // och havorang (pastel)
    surface: 'rgba(255, 255, 255, 0.86)',
    surfaceSolid: '#FFFFFF',
    surface2: '#F6EEE8',              // ichki panel, tugma
    stroke: 'rgba(31, 36, 55, 0.13)',
    text: '#1F2437',
    textDim: '#5C6381',
    brandInk: '#2B1006',              // brend fon ustidagi matn (≈5.3:1)
    focus: '#1D4ED8',
    hover: '#EBDFD5',
    track: 'rgba(31, 36, 55, 0.10)',
    stripe: 'rgba(31, 36, 55, 0.045)',
    knobOff: '#CFC4BB',
    overlay: 'rgba(40, 28, 24, 0.42)',
    shadow: 'rgba(90, 58, 40, 0.24)',
    cardShadow: 'rgba(90, 58, 40, 0.10)',
    chip: 'rgba(31, 36, 55, 0.07)',
    deco: 'rgba(255, 81, 43, 0.10)',  // fon shaxmat naqshi
    blobA: 'rgba(255, 81, 43, 0.20)',   // fon "nur" dog'lari (o'yin atmosferasi)
    blobB: 'rgba(96, 165, 250, 0.24)',
    decoPiece: '0.17',                // fondagi katta dona siluetlari shaffofligi
    onCheck: '#FFFFFF',
    easy: '#087A55', normal: '#2563EB', hard: '#B45309', check: '#E11D48',
    turn: '#087A55', warn: '#B45309', ok: '#087A55',
  },
  dark: {
    id: 'dark',
    bg: '#171A26',
    bg2: '#0D0F16',
    surface: 'rgba(30, 34, 52, 0.72)',
    surfaceSolid: '#1E2234',
    surface2: '#2A2F45',
    stroke: 'rgba(255, 255, 255, 0.10)',
    text: '#F7EBDB',
    textDim: '#A3A8BC',
    brandInk: '#13141D',
    focus: '#64FAFC',
    hover: '#343A55',
    track: 'rgba(255, 255, 255, 0.10)',
    stripe: 'rgba(255, 255, 255, 0.04)',
    knobOff: '#4A5070',
    overlay: 'rgba(8, 10, 16, 0.64)',
    shadow: 'rgba(0, 0, 0, 0.5)',
    cardShadow: 'rgba(0, 0, 0, 0.25)',
    chip: 'rgba(255, 255, 255, 0.08)',
    deco: 'rgba(255, 255, 255, 0.04)',
    blobA: 'rgba(255, 81, 43, 0.12)',
    blobB: 'rgba(96, 165, 250, 0.10)',
    decoPiece: '0.08',
    onCheck: '#13141D',
    easy: '#34D399', normal: '#60A5FA', hard: '#F59E0B', check: '#F43F5E',
    turn: '#34D399', warn: '#F59E0B', ok: '#34D399',
  },
};
export const DEFAULT_UI_THEME = 'light';

// 3) Taxta mavzulari. Faqat taxta va (qorong'i mavzuda) sahna foniga ta'sir qiladi.
export const BOARD_THEMES = {
  wood: {
    id: 'wood', light: '#EED9B7', dark: '#7B4B2A', frame: '#3D2516', accent: '#D8B98A',
    white: '#F3ECD8', black: '#24211E', stageBg: '#12141C', texture: true,
    coordLight: '#7B4B2A', coordDark: '#EED9B7',
  },
  marble: {
    id: 'marble', light: '#EAECEF', dark: '#2E333B', frame: '#1A1D24', accent: '#D4AF37',
    white: '#F7F8FA', black: '#1A1D24', stageBg: '#111318', texture: true,
    coordLight: '#5B6270', coordDark: '#A8AEB9',
  },
  cyber: {
    id: 'cyber', light: '#363E4F', dark: '#1E232E', frame: '#14171F', accent: '#00D4FF',
    white: '#F0F6FC', black: '#14171F', stageBg: '#0E1015', texture: false,
    coordLight: '#9FB3D1', coordDark: '#6F85A8',
  },
};
export const DEFAULT_BOARD_THEME = 'wood';

const kebab = (s) => s.replace(/[A-Z]/g, (m) => '-' + m.toLowerCase());

/** `.chess-app` ildiziga `style={...}` sifatida beriladigan CSS o'zgaruvchilar obyekti. */
export function themeVars(boardThemeId = DEFAULT_BOARD_THEME, uiThemeId = DEFAULT_UI_THEME) {
  const t = BOARD_THEMES[boardThemeId] || BOARD_THEMES[DEFAULT_BOARD_THEME];
  const ui = UI_THEMES[uiThemeId] || UI_THEMES[DEFAULT_UI_THEME];
  const vars = {};
  for (const [k, v] of Object.entries(COMMON)) vars[`--${kebab(k)}`] = v;
  for (const [k, v] of Object.entries(ui)) if (k !== 'id') vars[`--${kebab(k)}`] = v;
  vars['--sq-light'] = t.light;
  vars['--sq-dark'] = t.dark;
  vars['--board-frame'] = t.frame;
  vars['--board-accent'] = t.accent;
  vars['--piece-white'] = t.white;
  vars['--piece-black'] = t.black;
  vars['--coord-on-light'] = t.coordLight;   // koordinata rangi: och / to'q katak ustida
  vars['--coord-on-dark'] = t.coordDark;
  // Sahna foni: och mavzuda pastel gradient; qorong'i mavzuda taxta mavzusining foni (avvalgi ko'rinish)
  vars['--stage-bg'] = ui.id === 'dark' ? t.stageBg : ui.bg;
  vars['--stage-bg2'] = ui.bg2;
  return vars;
}
