// AI vs AI: ikki daraja bir-biriga qarshi N ta o'yin. Ishlatish:
//   node scripts/selfplay.mjs normal easy 10            # A=normal, B=easy, 10 o'yin (ranglar navbatma-navbat)
//   node scripts/selfplay.mjs normal easy 20 --seed 7 --open 4 --maxPly 300
//   node scripts/selfplay.mjs hard normal 10 --time 500   # Hard ga yurishiga 500 ms (standart 2000)
// Har yurish createSearch().step() orqali hisoblanadi (UI dagi yo'l bilan bir xil), step uzunliklari o'lchanadi.
import { Position } from '../src/engine/position.js';
import { createSearch } from '../src/ai/search.js';

const args = process.argv.slice(2);
const flag = (name, def) => { const i = args.indexOf(`--${name}`); return i >= 0 ? Number(args[i + 1]) : def; };
const pos3 = args.filter((a, i) => !a.startsWith('--') && !(i > 0 && args[i - 1].startsWith('--')));
const [A = 'normal', B = 'easy', N = '10'] = pos3;
const games = Number(N);
const seed = flag('seed', 1);
const openPlies = flag('open', 4);          // o'yin boshida tasodifiy yurishlar (xilma-xillik uchun)
const maxPly = flag('maxPly', 300);
const timeMs = flag('time', undefined);        // Hard uchun vaqt limiti (ms), masalan --time 500
const maxDepth = flag('depth', undefined);     // Hard uchun maksimal chuqurlik

function rng(s) {
  let a = s;
  return () => {
    a = (a + 0x6D2B79F5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const stats = { [A]: { moves: 0, ms: 0, maxMove: 0, steps: 0, maxStep: 0, nodes: 0 }, [B]: { moves: 0, ms: 0, maxMove: 0, steps: 0, maxStep: 0, nodes: 0 } };

function think(pos, level, r) {
  const s = createSearch(pos, level, { rng: r, ...(timeMs !== undefined ? { timeMs } : {}), ...(maxDepth !== undefined ? { maxDepth } : {}) });
  const st = stats[level];
  const t0 = performance.now();
  let res;
  for (;;) {
    const a = performance.now();
    res = s.step();
    const d = performance.now() - a;
    st.steps++;
    if (d > st.maxStep) st.maxStep = d;
    if (res.done) break;
  }
  const total = performance.now() - t0;
  st.moves++; st.ms += total; st.nodes += res.nodes;
  if (total > st.maxMove) st.maxMove = total;
  return res.move;
}

let wins = 0; let draws = 0; let losses = 0; let plies = 0;
const reasons = {};
for (let g = 0; g < games; g++) {
  const r = rng(seed * 1000 + g);
  const pos = Position.fromFen();
  const aWhite = g % 2 === 0;
  let ply = 0;
  let status = pos.status();
  while (!status.over && ply < maxPly) {
    let move;
    if (ply < openPlies) {
      const legal = pos.legalMoves();
      move = legal[Math.floor(r() * legal.length)];
    } else {
      const level = (pos.turn === 'w') === aWhite ? A : B;
      move = think(pos, level, r);
    }
    pos.makeMove(move.promotion ? move : { from: move.from, to: move.to });
    ply++;
    status = pos.status();
  }
  plies += ply;
  let outcome;
  if (!status.over) { outcome = 'draw'; reasons.maxPly = (reasons.maxPly || 0) + 1; }
  else {
    reasons[status.reason] = (reasons[status.reason] || 0) + 1;
    outcome = status.result === '1/2-1/2' ? 'draw' : (status.result === '1-0') === aWhite ? 'win' : 'loss';
  }
  if (outcome === 'win') wins++; else if (outcome === 'draw') draws++; else losses++;
  console.log(`o'yin ${String(g + 1).padStart(2)}: ${A} ${aWhite ? 'oq ' : 'qora'}  ${outcome.padEnd(4)}  ${status.over ? status.reason : 'maxPly'}  (${ply} yarim yurish)`);
}

const fmt = (x) => x.toFixed(1);
console.log(`\n${A} vs ${B}: ${wins} g'alaba, ${draws} durang, ${losses} mag'lubiyat  (${games} o'yin, o'rtacha ${fmt(plies / games)} yarim yurish)`);
console.log('tugash sabablari:', JSON.stringify(reasons));
for (const lv of [A, B]) {
  const s = stats[lv];
  if (!s.moves) continue;
  console.log(`${lv.padEnd(7)} yurish: ${s.moves}, o'rtacha ${fmt(s.ms / s.moves)} ms/yurish (eng uzun ${fmt(s.maxMove)} ms), o'rtacha ${Math.round(s.nodes / s.moves)} tugun; step: o'rtacha ${fmt(s.ms / s.steps)} ms, eng uzun ${fmt(s.maxStep)} ms`);
}
process.exit(0);
