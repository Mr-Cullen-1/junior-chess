// `npm run handoff`: topshiriladigan JSX ni yig'adi, tekshiradi va handoff/ ga nusxalaydi.
// handoff/ tarkibi: Chess-GameLab.jsx (shu skript), cover.png (`npm run cover`), description.md, memo.md, checklist.md, manual-test.md.
import { execSync } from 'node:child_process';
import { copyFileSync, existsSync, mkdirSync, readFileSync, statSync } from 'node:fs';
import { createHash } from 'node:crypto';

const run = (cmd) => execSync(cmd, { stdio: 'inherit' });
run('npm run build --silent');
run('npm run check --silent');
run('npm run test:dist --silent');
mkdirSync('handoff', { recursive: true });
copyFileSync('dist/chess.jsx', 'handoff/Chess-GameLab.jsx');
const buf = readFileSync('handoff/Chess-GameLab.jsx');
console.log(`\nhandoff/Chess-GameLab.jsx  ${(statSync('handoff/Chess-GameLab.jsx').size / 1024).toFixed(1)} KB  sha256 ${createHash('sha256').update(buf).digest('hex').slice(0, 16)}…`);
for (const f of ['cover.png', 'description.md', 'memo.md', 'checklist.md', 'manual-test.md']) {
  console.log(`handoff/${f}  ${existsSync(`handoff/${f}`) ? 'bor' : 'YO\'Q'}`);
}
