import test from 'node:test';
import assert from 'node:assert/strict';
import { I18N, LANGS, t, normLang, pieceName } from '../src/ui/i18n.js';

test('i18n: uz/ru/en kalitlari bir xil (hech bir til to\'liq emas bo\'lib qolmasin)', () => {
  const ref = Object.keys(I18N.en).sort();
  for (const l of LANGS) assert.deepEqual(Object.keys(I18N[l]).sort(), ref, l);
});

test('i18n: bo\'sh matn yo\'q, o\'rin belgilari 3 tilda bir xil', () => {
  const ph = (s) => (s.match(/\{\w+\}/g) || []).sort().join(',');
  for (const key of Object.keys(I18N.en)) {
    for (const l of LANGS) {
      assert.ok(I18N[l][key].trim().length > 0, `${l}.${key} bo'sh`);
      assert.equal(ph(I18N[l][key]), ph(I18N.en[key]), `${l}.${key} o'rin belgilari`);
    }
  }
});

test('t(): almashtirish, noma\'lum til -> en, noma\'lum kalit -> kalit', () => {
  assert.equal(t('en', 'turnOf', { side: 'White' }), 'White to move');
  assert.equal(t('uz', 'turnOf', { side: 'Oq' }), 'Oq yuradi');
  assert.equal(t('fr', 'check'), 'Check!');
  assert.equal(t(undefined, 'check'), 'Check!');
  assert.equal(t('en', 'yo\'qKalit'), 'yo\'qKalit');
  assert.equal(normLang('ru'), 'ru');
  assert.equal(pieceName('ru', 'q'), 'Ферзь');
});
