import test from 'node:test';
import assert from 'node:assert/strict';
import { UI_THEMES, BOARD_THEMES, DEFAULT_UI_THEME, JUNIOR, themeVars } from '../src/ui/theme.js';

const hex = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));
const lum = (rgb) => {
  const [r, g, b] = rgb.map((v) => { const c = v / 255; return c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4; });
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
};
const contrast = (a, b) => { const [x, y] = [lum(hex(a)), lum(hex(b))].sort((p, q) => q - p); return (x + 0.05) / (y + 0.05); };

test('Junior rasmiy palitrasi (foydalanuvchi bergan 5 rang) ozgarmagan va ishlatiladi', () => {
  assert.deepEqual(JUNIOR, { orange: '#FA4F28', purple: '#6C47FF', green: '#2FA84F', salmon: '#FF8B71', navy: '#1E1B39' });
  const l = themeVars('wood', 'light');
  assert.equal(l['--brand'], '#FA4F28');                       // asosiy aksent
  assert.equal(l['--text'], '#1E1B39');                        // och mavzuda matn — indigo
  assert.equal(l['--normal'], '#6C47FF');                      // Normal daraja — binafsha
  assert.equal(themeVars('wood', 'dark')['--stage-bg'], '#16191D');   // Chess Origins graphite
  assert.equal(themeVars('wood', 'dark')['--hard'], '#FF8B71');       // qorong'i mavzuda Hard — marjon
  assert.match(l['--font-ui'], /^Aeonik,/);                     // Aeonik o'rnatilgan bo'lsa ishlatiladi, aks holda tizim shrifti
});

test('standart UI mavzusi — Chess Origins; och Junior mavzusi ham mavjud', () => {
  assert.equal(DEFAULT_UI_THEME, 'dark');
  assert.ok(UI_THEMES.light && UI_THEMES.dark);
  assert.ok(lum(hex(UI_THEMES.light.bg)) > 0.8, 'och mavzu foni yorug\' bo\'lishi kerak');
  assert.ok(lum(hex(UI_THEMES.dark.bg)) < 0.05);
});

for (const id of ['light', 'dark']) {
  test(`kontrast (${id}): asosiy matn >= 7, ikkilamchi matn >= 4.5 (fon va karta ustida)`, () => {
    const th = UI_THEMES[id];
    for (const bg of [th.bg, th.bg2, th.surfaceSolid, th.surface2]) {
      assert.ok(contrast(th.text, bg) >= 7, `text/${bg}: ${contrast(th.text, bg).toFixed(2)}`);
      assert.ok(contrast(th.textDim, bg) >= 4.5, `textDim/${bg}: ${contrast(th.textDim, bg).toFixed(2)}`);
    }
  });

  test(`kontrast (${id}): ma'no ranglari (matn sifatida) kartada >= 4.5; shoh xavfi (yirik/qalin raqam) >= 3`, () => {
    const th = UI_THEMES[id];
    for (const k of ['easy', 'normal', 'hard', 'ok', 'warn', 'turn']) {
      const c = contrast(th[k], th.surfaceSolid);
      assert.ok(c >= 4.5, `${k}: ${c.toFixed(2)}`);
    }
    assert.ok(contrast(th.check, th.surfaceSolid) >= 3, `check: ${contrast(th.check, th.surfaceSolid).toFixed(2)}`);
  });

  test(`kontrast (${id}): tugma matni brend fonda va "shoh" belgisida >= 4.5`, () => {
    const th = UI_THEMES[id];
    assert.ok(contrast(th.brandInk, '#FF512B') >= 4.5, `brandInk/brand ${contrast(th.brandInk, '#FF512B').toFixed(2)}`);
    assert.ok(contrast(th.onCheck, th.check) >= 4.5, `onCheck/check ${contrast(th.onCheck, th.check).toFixed(2)}`);
    assert.ok(contrast(th.onAccent, th.accent) >= 4.5, `onAccent/accent ${contrast(th.onAccent, th.accent).toFixed(2)}`);
  });
}

test('themeVars: UI mavzusi o\'zgaruvchilari; taxta mavzusi mustaqil; qorong\'i mavzuda sahna foni taxta mavzusidan', () => {
  const l = themeVars('wood', 'light');
  const d = themeVars('wood', 'dark');
  assert.equal(l['--text'], UI_THEMES.light.text);
  assert.equal(d['--text'], UI_THEMES.dark.text);
  assert.equal(l['--stage-bg'], UI_THEMES.light.bg);
  assert.equal(d['--stage-bg'], UI_THEMES.dark.bg);
  assert.equal(themeVars('marble', 'light')['--sq-light'], BOARD_THEMES.marble.light);
  assert.equal(themeVars('marble', 'light')['--stage-bg'], UI_THEMES.light.bg);        // och mavzuda taxta mavzusi foni o'zgartirmaydi
  assert.equal(themeVars()['--text'], UI_THEMES.dark.text);
  for (const k of ['--hover', '--track', '--stripe', '--knob-off', '--overlay', '--shadow', '--card-shadow', '--chip', '--deco', '--on-check', '--blob-a', '--blob-b', '--deco-piece', '--stage-bg2', '--easy-bg', '--normal-bg', '--hard-bg']) {
    assert.ok(l[k] && d[k], k);
  }
  assert.equal(themeVars('nope', 'nope')['--text'], UI_THEMES.dark.text);
});
