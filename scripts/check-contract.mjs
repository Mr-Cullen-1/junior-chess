// dist/chess.jsx ni GameLab-AUTHOR-GUIDE.md kontrakti bo'yicha tekshiradi. Xato bo'lsa exit 1.
import { readFileSync, statSync } from 'node:fs';

const FILE = process.argv[2] || 'dist/chess.jsx';
const src = readFileSync(FILE, 'utf8');
const errors = [];
const check = (ok, msg) => { if (!ok) errors.push(msg); };

check(src.startsWith('// @junior-gamecenter v1\n'), "birinchi qator '// @junior-gamecenter v1' emas");
check(statSync(FILE).size < 10 * 1024 * 1024, 'hajm 10 MiB dan oshdi');

// faqat `react` import
const imports = [...src.matchAll(/^\s*import\s[^;]*?from\s*['"]([^'"]+)['"]/gm)].map((m) => m[1]);
for (const i of imports) check(i === 'react', `ruxsat etilmagan import: ${i}`);
check(!/\bimport\s*\(/.test(src), 'dinamik import() ishlatilgan');
check(!/\bnew\s+Worker\b/.test(src), 'Web Worker ishlatilgan (runtime da yo`q)');
check(!/\b(localStorage|sessionStorage|indexedDB)\b/.test(src), 'localStorage/IndexedDB ishlatilgan');
check(!/\bfetch\s*\(/.test(src), 'fetch ishlatilgan');
check(!/@font-face/.test(src), '@font-face ishlatilgan');
check(!/https?:\/\//.test(src), 'tashqi URL (http/https) topildi — rasm/skript/shrift tashqi manbadan yuklanmasligi kerak');
check(!/\breact-dom\b/.test(src), 'react-dom ishlatilgan');

// default export va literal manifest
check(/^export default \w+;?\s*$/m.test(src), 'default export topilmadi');
const mm = src.match(/^export const gameCenterManifest = (\{[\s\S]*?\n\});/m);
check(!!mm, "literal 'export const gameCenterManifest = {...}' topilmadi");

if (mm) {
  let m;
  try { m = new Function(`return (${mm[1]})`)(); } catch { errors.push('manifest literal emas (hisoblanadigan ifoda bor)'); }
  if (m) {
    check(m.contractVersion === 1, 'contractVersion !== 1');
    check(/^[a-z0-9][a-z0-9-]{0,99}$/.test(m.gameId), 'gameId formati noto`g`ri');
    check(['level', 'endless', 'free', 'mixed'].includes(m.kind), 'kind noto`g`ri');
    check(['uz', 'ru', 'en'].every((l) => m.title?.[l]), 'title uz/ru/en to`liq emas');
    check(m.devices?.mobile === true, 'devices.mobile true bo`lishi shart');
    check(Array.isArray(m.modeIds) && m.modeIds.length > 0, 'modeIds bo`sh');
    check(Array.isArray(m.levelIds), 'levelIds massiv emas');
    check(m.kind !== 'level' || m.levelIds.length > 0, "kind='level' da levelIds bo`sh bo`lmasligi kerak");
    check(['endless', 'free'].includes(m.kind) ? m.levelIds.length === 0 : true, 'endless/free da levelIds [] bo`lishi kerak');
    check(Array.isArray(m.requiredCapabilities) && Array.isArray(m.dependencies), 'requiredCapabilities/dependencies massiv emas');
    check(Number.isInteger(m.scoreVersion) && m.scoreVersion > 0, 'scoreVersion musbat butun emas');
    check(m.metrics && typeof m.metrics === 'object', 'metrics yo`q');
    check('bestResult' in m, 'bestResult yo`q (null bo`lishi mumkin)');
  }
}

if (errors.length) {
  console.error('KONTRAKT XATOLARI:\n - ' + errors.join('\n - '));
  process.exit(1);
}
const kb = statSync(FILE).size / 1024;
if (kb > 1536) console.warn(`OGOHLANTIRISH: hajm ${kb.toFixed(0)} KB > 1.5 MB byudjeti (DESIGN.md §13); chegara 10 MiB`);
console.log(`kontrakt OK (${kb.toFixed(1)} KB)`);
