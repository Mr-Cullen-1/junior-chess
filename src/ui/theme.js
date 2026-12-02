// Dizayn tokenlari. Manba va izohlar: docs/DESIGN.md §3.
// Rang/radius/shrift qiymatlari FAQAT shu yerda o'zgartiriladi; komponentlar CSS o'zgaruvchilaridan foydalanadi.
// Sof JS (React/DOM importi yo'q) — testlarda ham ishlatsa bo'ladi.

// 1) Brend qatlami — Junior (logo #FF512B, mascot: krem + to'q ko'k + to'q sariq + cyan ko'zlar)
export const BRAND = {
  bg: '#12141C',                      // sahna foni (ko'kimtir grafit; logo yozuvi #13141D ga yaqin)
  surface: 'rgba(30, 34, 52, 0.72)',  // HUD "shisha" kartasi
  surfaceSolid: '#1E2234',            // backdrop-filter yo'q qurilmalar uchun zaxira
  surface2: '#2A2F45',                // ichki panel, tugma (mascot kozlogi ko'kiga yaqin)
  stroke: 'rgba(255, 255, 255, 0.10)',
  text: '#F7EBDB',                    // mascot dubulg'asi kremi
  textDim: '#A3A8BC',
  brand: '#FF512B',                   // Junior logo (asosiy tugma, faol aksent)
  brandHover: '#FF6A47',
  brandPressed: '#E5431F',
  brandInk: '#13141D',                // brand fon ustidagi matn (kontrast 5.64:1; oq matn 3.25:1 — kichik matnga yaramaydi)
  focus: '#64FAFC',                   // mascot ko'zlari cyan; klaviatura fokus halqasi
  gold: '#FFCF27',                    // yulduz, kubok ikonlari
  radius: '16px',
  radiusSm: '10px',
  fontUi: "system-ui, -apple-system, 'Segoe UI', Roboto, 'Helvetica Neue', Arial, sans-serif",
  fontMono: "ui-monospace, 'SF Mono', Consolas, 'Liberation Mono', monospace",
};

// 2) Semantik qatlam — ma'no rangi. Rang yolg'iz signal emas: har birining shakl/ikon/matn jufti bor.
export const SEMANTIC = {
  easy: '#34D399',
  normal: '#60A5FA',
  hard: '#F59E0B',
  check: '#F43F5E',     // brend to'q sarig'idan (#FF512B) ajralib turishi uchun pushti-qizil
  legal: '#A3E635',     // legal yurish nuqtasi, hint, tanlangan katak
  capture: '#F59E0B',   // urish mumkin (halqa)
  lastMove: 'rgba(255, 207, 39, 0.35)',
  turn: '#34D399',      // faol o'yinchi kartasi
  warn: '#F59E0B',      // "Navbatda" (queued)
  ok: '#34D399',        // "Saqlandi"
};

// 3) Taxta mavzulari. Faqat taxta va sahna foniga ta'sir qiladi.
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
export function themeVars(boardThemeId = DEFAULT_BOARD_THEME) {
  const t = BOARD_THEMES[boardThemeId] || BOARD_THEMES[DEFAULT_BOARD_THEME];
  const vars = {};
  for (const [k, v] of Object.entries(BRAND)) vars[`--${kebab(k)}`] = v;
  for (const [k, v] of Object.entries(SEMANTIC)) vars[`--${kebab(k)}`] = v;
  vars['--sq-light'] = t.light;
  vars['--sq-dark'] = t.dark;
  vars['--board-frame'] = t.frame;
  vars['--board-accent'] = t.accent;
  vars['--piece-white'] = t.white;
  vars['--piece-black'] = t.black;
  vars['--stage-bg'] = t.stageBg;
  vars['--coord-on-light'] = t.coordLight;   // koordinata rangi: och / to'q katak ustida
  vars['--coord-on-dark'] = t.coordDark;
  return vars;
}
