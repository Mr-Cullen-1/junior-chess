// Dizayn tokenlari. Manba va izohlar: docs/DESIGN.md §3.
// Rang/radius/shrift qiymatlari FAQAT shu yerda o'zgartiriladi; komponentlar CSS o'zgaruvchilaridan foydalanadi.
// Sof JS (React/DOM importi yo'q) — testlarda ham ishlatsa bo'ladi.
//
// Ikki qatlam bir-biridan mustaqil:
//   UI mavzusi (UI_THEMES): sahna foni, kartalar, matn — "light" (standart: Junior kabi och pastel) yoki "dark".
//   Taxta mavzusi (BOARD_THEMES): faqat taxta katagi/ramka/koordinata (wood / marble / cyber).

// Junior rasmiy palitrasi (foydalanuvchi taqdim etgan): to'q sariq, binafsha, yashil, marjon (salmon), to'q indigo.
export const JUNIOR = {
  orange: '#FA4F28',
  purple: '#6C47FF',
  green: '#2FA84F',
  salmon: '#FF8B71',
  navy: '#1E1B39',
};

// 1) Ikkala UI mavzusida bir xil
const COMMON = {
  brand: JUNIOR.orange,               // Junior brendi: bosh CTA ("O'yinni boshlash"), faol aksent, logotip
  brandHover: '#FB6A47',
  brandPressed: '#D9401D',
  brandEdge: '#BE3515',
  brandSoft: 'rgba(250, 79, 40, 0.13)',   // tanlangan vaqt chipi foni               // 3D tugmaning pastki qirrasi (bosh CTA)
  violet: JUNIOR.purple,              // oddiy asosiy tugma, tanlov, taxta halqasi
  violetEdge: '#4A2BD0',              // 3D qirra
  onViolet: '#FFFFFF',
  gold: '#FFCF27',                    // yulduz, kubok, "g'olib"
  legal: '#2FBF6B',                   // legal yurish nuqtasi, hint, tanlangan katak (taxta ustida)
  capture: '#F59E0B',                 // urish mumkin (halqa)
  lastMove: 'rgba(255, 207, 39, 0.35)',
  radius: '16px',
  radiusSm: '10px',
  // Junior shrifti Aeonik (Bold/Regular) — tijoriy, shrift faylini ichiga joylash kontrakt bo'yicha mumkin emas, shuning uchun
  // qurilmada o'rnatilgan bo'lsa ishlatiladi, aks holda tizim shrifti.
  fontUi: "Aeonik, system-ui, -apple-system, 'Segoe UI', Roboto, 'Helvetica Neue', Arial, sans-serif",
  fontMono: "ui-monospace, 'SF Mono', Consolas, 'Liberation Mono', monospace",
};

// 2) UI mavzulari. `bg`/`bg2` — sahna gradienti; ma'no ranglari (easy/normal/hard/check/ok/warn/turn) matn sifatida
//    ishlatiladi, shuning uchun mavzuga qarab kontrastli qiymat tanlangan (WCAG AA ≥ 4.5 kichik matn uchun).
//    Daraja ranglari: Easy — Junior yashili, Normal — Junior binafshasi, Hard — to'q indigo (qorong'i mavzuda — marjon).
export const UI_THEMES = {
  light: {
    id: 'light',
    accent: '#805F28', accentSoft: '#F5EBDD', accentEdge: '#B18A48', onAccent: '#FFFFFF',
    bg: '#FFF1EB',                    // marjondan olingan pastel krem
    bg2: '#EEEAFF',                   // binafshadan olingan pastel lavanda
    surface: 'rgba(255, 255, 255, 0.86)',
    surfaceSolid: '#FFFFFF',
    surface2: '#F7F0F2',              // ichki panel, tugma
    stroke: 'rgba(30, 27, 57, 0.13)',
    text: JUNIOR.navy,
    textDim: '#5A5778',
    brandInk: JUNIOR.navy,            // brend fon ustidagi matn (≈4.7:1)
    focus: JUNIOR.purple,
    hover: '#EDE3E8',
    track: 'rgba(30, 27, 57, 0.10)',
    stripe: 'rgba(30, 27, 57, 0.045)',
    knobOff: '#CFC6D3',
    violetSoft: '#EEE9FF',            // tanlangan element / pufak foni
    glow: 'rgba(255, 255, 255, 0.55)',   // taxta orqasidagi yorug' dog'
    clockBg: '#ECE9F6', clockFg: JUNIOR.navy,
    disabledBg: '#ECEBF5', disabledFg: '#7D7A99',
    edge: '#DAD3F3',                  // oq karta / ikkilamchi tugma pastki qirrasi (3D)
    edgeStrong: '#BFB5EA',
    ring: 'rgba(108, 71, 255, 0.35)', // taxta atrofidagi nur
    overlay: 'rgba(30, 27, 57, 0.45)',
    shadow: 'rgba(60, 40, 90, 0.24)',
    cardShadow: 'rgba(60, 40, 90, 0.10)',
    chip: 'rgba(30, 27, 57, 0.07)',
    deco: 'rgba(250, 79, 40, 0.08)',  // fon shaxmat naqshi
    blobA: 'rgba(250, 79, 40, 0.20)',   // fon "nur" dog'lari (o'yin atmosferasi)
    blobB: 'rgba(108, 71, 255, 0.20)',
    decoPiece: '0.17',                // fondagi katta dona siluetlari shaxmat shaffofligi
    onCheck: '#FFFFFF',
    easy: '#1B7F3B', normal: JUNIOR.purple, hard: JUNIOR.navy, check: '#E11D48',
    easyBg: 'rgba(47, 168, 79, 0.16)', normalBg: 'rgba(108, 71, 255, 0.13)', hardBg: 'rgba(30, 27, 57, 0.10)',
    turn: '#1B7F3B', warn: '#B45309', ok: '#1B7F3B',
  },
  dark: {
    id: 'dark',
    accent: '#D8BC83', accentSoft: 'rgba(216,188,131,.12)', accentEdge: '#8B744A', onAccent: '#171A1F',
    bg: '#16191D',
    bg2: '#0C1014',
    surface: 'rgba(39,43,48,.82)',
    surfaceSolid: '#252A30',
    surface2: '#2C3138',
    stroke: 'rgba(255, 255, 255, 0.12)',
    text: '#F7EBDB',
    textDim: '#B6B9BE',
    brandInk: JUNIOR.navy,
    focus: '#E6C98E',
    hover: '#363D44',
    track: 'rgba(255, 255, 255, 0.10)',
    stripe: 'rgba(255, 255, 255, 0.045)',
    knobOff: '#5A5590',
    violetSoft: 'rgba(216,188,131,.12)',
    glow: 'rgba(216,188,131,.08)',
    clockBg: '#191E23', clockFg: '#F7EBDB',
    disabledBg: '#21262C', disabledFg: '#858B93',
    edge: '#3C4147',
    edgeStrong: '#555A60',
    ring: 'rgba(216,188,131,.22)',
    overlay: 'rgba(6,9,12,.76)',
    shadow: 'rgba(0, 0, 0, 0.5)',
    cardShadow: 'rgba(0, 0, 0, 0.25)',
    chip: 'rgba(255, 255, 255, 0.09)',
    deco: 'rgba(216,188,131,.025)',
    blobA: 'rgba(216,188,131,.09)',
    blobB: 'rgba(98,126,155,.07)',
    decoPiece: '0.06',
    onCheck: JUNIOR.navy,
    easy: '#5BD07A', normal: '#A794FF', hard: JUNIOR.salmon, check: '#FB7185',
    easyBg: 'rgba(91, 208, 122, 0.18)', normalBg: 'rgba(167, 148, 255, 0.18)', hardBg: 'rgba(255, 139, 113, 0.18)',
    turn: '#5BD07A', warn: '#FBBF24', ok: '#5BD07A',
  },
};
export const DEFAULT_UI_THEME = 'dark';

// 3) Taxta mavzulari. Faqat taxtaga ta'sir qiladi (sahna foni UI mavzusidan).
export const BOARD_THEMES = {
  cream: {                            // standart (o'yin maketi): krem va karamel kataklar, krem ramka, indigo asos
    id: 'cream', light: '#F8EED6', dark: '#C98C50', frame: '#F2E4C3', accent: '#C98C50',
    white: '#F3ECD8', black: '#24211E', texture: false,
    coordLight: '#B06F32', coordDark: '#FBF1DC', lastMove: 'rgba(255, 207, 39, 0.34)',
  },
  royal: {                            // standart: binafsha-lavanda taxta (Junior GameLab uslubi), ramka atrofida nur
    id: 'royal', light: '#EEE9FF', dark: '#8A74F2', frame: '#3B2A9E', accent: '#A794FF',
    white: '#F3ECD8', black: '#24211E', texture: false,
    coordLight: '#5A3FD0', coordDark: '#F1EEFF', lastMove: 'rgba(255, 207, 39, 0.3)',
  },
  wood: {
    id: 'wood', light: '#EED9B7', dark: '#7B4B2A', frame: '#3D2516', accent: '#D8B98A',
    white: '#F3ECD8', black: '#24211E', texture: true,
    coordLight: '#7B4B2A', coordDark: '#EED9B7',
  },
  marble: {
    id: 'marble', light: '#EAECEF', dark: '#2E333B', frame: '#1A1D24', accent: '#D4AF37',
    white: '#F7F8FA', black: '#1A1D24', texture: true,
    coordLight: '#5B6270', coordDark: '#A8AEB9',
  },
  cyber: {
    id: 'cyber', light: '#363E4F', dark: '#1E232E', frame: '#14171F', accent: '#00D4FF',
    white: '#F0F6FC', black: '#14171F', texture: false,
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
  vars['--last-move'] = t.lastMove || COMMON.lastMove;   // oxirgi yurish ajratmasi: taxta rangiga qarab
  vars['--board-frame'] = t.frame;
  vars['--board-accent'] = t.accent;
  vars['--piece-white'] = t.white;
  vars['--piece-black'] = t.black;
  vars['--coord-on-light'] = t.coordLight;   // koordinata rangi: och / to'q katak ustida
  vars['--coord-on-dark'] = t.coordDark;
  vars['--stage-bg'] = ui.bg;
  vars['--stage-bg2'] = ui.bg2;
  return vars;
}
