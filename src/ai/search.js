// AI qidiruvi: negamax (Easy: oddiy minimax, Normal: alpha-beta + urishlar tartibi + quiescence). Sof JS.
//
// Ikki API (CLAUDE.md, qoida 3 — Web Worker yo'q):
//   bestMove(pos, level, opts)      — sinxron, tugaguncha hisoblaydi (testlar va scripts/selfplay.mjs uchun)
//   createSearch(pos, level, opts)  — .step() har chaqiruvda ~sliceMs ishlaydi va { done, move?, progress } qaytaradi;
//                                     UI orasida brauzerga navbat beradi.
// Ikkalasi bitta kod yo'li: bestMove = createSearch + cheksiz bo'lak. Tasodif faqat YAKUNIY tanlovda (opts.rng),
// shuning uchun bir xil rng bilan ikkalasi ham aynan bir xil yurishni beradi.
//
// `pos` joyida o'zgartiriladi, lekin har step() oxirida va tugaganda aynan avvalgi holatda qoladi
// (UI ning o'sha payt pozitsiyani o'qishi xavfsiz).
import { isAttacked } from '../engine/board.js';
import { generatePseudo, moveFrom, moveTo, movePromo, moveFlags, F_CAPTURE, F_EP } from '../engine/movegen.js';
import { evaluate, VALUE } from './eval.js';
import { levelConfig } from './levels.js';

export const MATE = 30000;
const INF = 1000000;
const QS_MAX_DEPTH = 8;        // quiescence da urish zanjiri chegarasi

/** Yurish tartibi bahosi: MVV-LVA (qimmat donani arzon dona bilan urish oldin) + promotion. */
function orderScore(pos, m) {
  const flags = moveFlags(m);
  let s = 0;
  if (flags & F_CAPTURE) {
    const victim = flags & F_EP ? VALUE[1] : VALUE[pos.board[moveTo(m)] & 7];
    s = victim * 10 - (pos.board[moveFrom(m)] & 7);
  }
  const promo = movePromo(m);
  if (promo) s += VALUE[promo] * 10;
  return s;
}

class Searcher {
  constructor(pos, cfg) {
    this.pos = pos;
    this.cfg = cfg;
    this.nodes = 0;
    this.moves = [];     // har ply uchun yurishlar buferi (qayta ishlatiladi — GC yo'q)
    this.scores = [];
  }

  /** `ply` darajasi uchun psevdo-legal yurishlar; tartiblash kerak bo'lsa `scores` to'ldiriladi. */
  gen(ply, capturesOnly) {
    const moves = this.moves[ply] || (this.moves[ply] = []);
    const scores = this.scores[ply] || (this.scores[ply] = []);
    moves.length = 0;
    generatePseudo(this.pos, moves);
    if (capturesOnly) {
      let k = 0;
      for (let i = 0; i < moves.length; i++) {
        const m = moves[i];
        if (moveFlags(m) & F_CAPTURE || movePromo(m)) moves[k++] = m;
      }
      moves.length = k;
    }
    if (capturesOnly || this.cfg.ordering) {
      scores.length = moves.length;
      for (let i = 0; i < moves.length; i++) scores[i] = orderScore(this.pos, moves[i]);
    }
    return moves;
  }

  /** Tartiblangan ro'yxatdan i-chi eng yaxshi yurishni i-o'ringa chiqaradi (tanlash saralashi, kesilgan tugunlarda arzon). */
  pick(moves, scores, i) {
    let bi = i;
    let bs = scores[i];
    for (let j = i + 1; j < moves.length; j++) if (scores[j] > bs) { bs = scores[j]; bi = j; }
    if (bi !== i) {
      const tm = moves[i]; moves[i] = moves[bi]; moves[bi] = tm;
      scores[bi] = scores[i]; scores[i] = bs;
    }
    return moves[i];
  }

  negamax(depth, alpha, beta, ply) {
    this.nodes++;
    const pos = this.pos;
    const cfg = this.cfg;
    if (cfg.drawDetect && (pos.halfmove >= 100 || pos.repetitionCount() >= 2)) return 0;
    if (depth <= 0) return cfg.qs ? this.quiesce(alpha, beta, ply, 0) : evaluate(pos, cfg.eval);

    const moves = this.gen(ply, false);
    const scores = this.scores[ply];
    const ordered = cfg.ordering;
    const mover = pos.side;
    let best = -INF;
    let legal = 0;
    for (let i = 0; i < moves.length; i++) {
      const m = ordered ? this.pick(moves, scores, i) : moves[i];
      pos._make(m);
      if (isAttacked(pos.board, pos.kingSq[mover >> 3], pos.side)) { pos._unmake(); continue; }
      legal++;
      const score = -this.negamax(depth - 1, -beta, -alpha, ply + 1);
      pos._unmake();
      if (score > best) {
        best = score;
        if (cfg.alphaBeta) {
          if (score > alpha) alpha = score;
          if (alpha >= beta) break;
        }
      }
    }
    if (!legal) return pos.inCheck() ? -(MATE - ply) : 0;   // mot (yaqinroq mot yaxshiroq) yoki pat
    return best;
  }

  /** Faqat urishlar/promotionlar: "tinch" pozitsiyagacha. Shoh ostida ham tinch baho beriladi (oddiylashtirish). */
  quiesce(alpha, beta, ply, qd) {
    this.nodes++;
    const pos = this.pos;
    const stand = evaluate(pos, this.cfg.eval);
    if (qd >= QS_MAX_DEPTH || stand >= beta) return stand;
    if (stand > alpha) alpha = stand;
    const moves = this.gen(ply, true);
    const scores = this.scores[ply];
    const mover = pos.side;
    for (let i = 0; i < moves.length; i++) {
      const m = this.pick(moves, scores, i);
      pos._make(m);
      if (isAttacked(pos.board, pos.kingSq[mover >> 3], pos.side)) { pos._unmake(); continue; }
      const score = -this.quiesce(-beta, -alpha, ply + 1, qd + 1);
      pos._unmake();
      if (score >= beta) return score;
      if (score > alpha) alpha = score;
    }
    return alpha;
  }
}

/**
 * Ildiz yurishlari orasidan yakuniy tanlov (yagona tasodif manbai):
 *  1. mot topilgan bo'lsa — doim o'ynaladi (Easy ham "1 yurishlik motni ko'radi");
 *  2. `blunderRate` ehtimol bilan eng yaxshi `topN` tadan tasodifiy biri ("xato");
 *  3. aks holda eng yaxshi yurish; `tieMargin` ichidagilar orasidan tasodifiy (o'yin xilma-xil bo'lsin).
 * `scored` — ball bo'yicha kamayish tartibida (teng ballarda ildiz tartibi saqlanadi).
 */
export function chooseMove(scored, cfg, rng) {
  const best = scored[0];
  if (best.score >= MATE - 100) return best;
  if (cfg.blunderRate > 0 && scored.length > 1 && rng() < cfg.blunderRate) {
    const pool = scored.filter((s) => s.exact && s.score > best.score - cfg.blunderMargin).slice(0, cfg.topN);
    return pool[Math.floor(rng() * pool.length)];
  }
  const ties = scored.filter((s) => s.exact && s.score >= best.score - cfg.tieMargin);
  return ties[Math.floor(rng() * ties.length)];
}

/**
 * Bo'lakli qidiruv. `opts`: `rng` (standart Math.random), `now` (standart performance.now), `sliceMs`, `splitPlies`.
 * `step()` ~sliceMs davomida ishlaydi va `{ done:false, progress }` yoki
 * `{ done:true, move, score, nodes, progress:1 }` (`move` — { from, to, promotion?, san, ... } yoki yurish yo'q bo'lsa null) qaytaradi.
 *
 * Rekursiya ichida to'xtab bo'lmaydi, shuning uchun daraxtning TEPA `splitPlies` qatlami (ildiz + uning bolalari)
 * aniq stek (frames) bilan yuradi; shundan pastdagi pastki daraxtlar rekursiv va bir butun bajariladi. To'xtash faqat
 * shunday pastki daraxtlar orasida: bir bo'lak uzunligi ~sliceMs + bitta pastki daraxt vaqti.
 * To'xtaganda stekdagi yurishlar qaytariladi (pos asl holatda), davom ettirilganda qayta bajariladi.
 */
export function createSearch(pos, level, opts = {}) {
  const cfg = levelConfig(level);
  const rng = opts.rng || Math.random;
  const now = opts.now || (() => performance.now());
  const sliceMs = opts.sliceMs ?? cfg.sliceMs;
  const split = Math.max(1, Math.min(opts.splitPlies ?? cfg.splitPlies ?? 2, cfg.depth));
  // alpha-beta da ildizda oyna: eng yaxshidan `window` cp dan ko'p yomon yurishlarning aniq balli kerak emas
  const window = Number.isFinite(cfg.blunderMargin) ? Math.max(cfg.blunderMargin, cfg.tieMargin) : cfg.tieMargin;

  let searcher = null;
  let frames = null;
  let rootMoves = null;
  let suspended = false;
  let result = null;
  let best = -INF;
  const scored = [];

  const drawNow = () => cfg.drawDetect && (pos.halfmove >= 100 || pos.repetitionCount() >= 2);
  const makeFrame = (ply, depth, alpha, beta) => ({
    isRoot: false, ply, depth, alpha, beta, best: -INF, legal: 0, idx: 0, cur: -1, mover: pos.side, curAlpha: 0,
    moves: searcher.gen(ply, false), scores: searcher.scores[ply],
  });

  /** f ning joriy yurishi bahosi `v` (f nuqtai nazaridan) qaytdi. */
  function apply(f, v) {
    f.cur = -1;
    if (f.isRoot) {
      scored.push({ m: f.moves[f.idx - 1], score: v, exact: !cfg.alphaBeta || v > f.curAlpha });
      if (v > best) best = v;
      return;
    }
    if (v > f.best) {
      f.best = v;
      if (cfg.alphaBeta) {
        if (v > f.alpha) f.alpha = v;
        if (f.alpha >= f.beta) f.idx = f.moves.length;       // beta kesish: shu tugunning qolgan yurishlari kerak emas
      }
    }
  }

  function suspend() {
    for (let i = frames.length - 1; i >= 0; i--) if (frames[i].cur !== -1) pos._unmake();
    suspended = true;
  }
  function resume() {
    for (let i = 0; i < frames.length; i++) if (frames[i].cur !== -1) pos._make(frames[i].cur);
    suspended = false;
  }

  function finish() {
    const sorted = scored.map((s, i) => ({ ...s, i })).sort((x, y) => y.score - x.score || x.i - y.i);
    const pick = chooseMove(sorted, cfg, rng);
    return (result = { done: true, move: pos._toPublic(pick.m, rootMoves), score: pick.score, nodes: searcher.nodes, progress: 1 });
  }

  return {
    get nodes() { return searcher ? searcher.nodes : 0; },
    step() {
      if (result) return result;
      const t0 = now();
      if (!searcher) {
        let legal = pos._legal();
        if (!legal.length) return (result = { done: true, move: null, score: 0, nodes: 0, progress: 1 });
        if (cfg.ordering) {
          const ks = legal.map((m) => orderScore(pos, m));
          const order = legal.map((_, i) => i).sort((x, y) => ks[y] - ks[x] || x - y);
          legal = order.map((i) => legal[i]);
        }
        rootMoves = legal;
        searcher = new Searcher(pos, cfg);
        frames = [{ isRoot: true, ply: 0, depth: cfg.depth, moves: legal, idx: 0, cur: -1, curAlpha: -INF }];
      } else if (suspended) {
        resume();
      }

      for (;;) {
        const f = frames[frames.length - 1];
        if (f.idx >= f.moves.length) {                       // tugun tugadi
          if (f.isRoot) return finish();
          const value = f.legal ? f.best : (pos.inCheck() ? -(MATE - f.ply) : 0);   // mot (yaqinroq yaxshiroq) yoki pat
          frames.pop();
          pos._unmake();                                      // ota-yurishni qaytaramiz
          apply(frames[frames.length - 1], -value);
          continue;
        }
        const m = f.isRoot || !cfg.ordering ? f.moves[f.idx] : searcher.pick(f.moves, f.scores, f.idx);
        f.idx++;
        pos._make(m);
        if (!f.isRoot && isAttacked(pos.board, pos.kingSq[f.mover >> 3], pos.side)) { pos._unmake(); continue; }
        f.legal++;
        f.cur = m;
        // bola oynasi: (-beta, -alpha). Ildizda alpha — eng yaxshidan `window` past, beta cheksiz.
        let alpha;
        let beta;
        if (f.isRoot) {
          alpha = cfg.alphaBeta && scored.length ? best - window : -INF;
          beta = INF;
          f.curAlpha = alpha;
        } else {
          alpha = f.alpha;
          beta = f.beta;
        }
        const childDepth = f.depth - 1;
        if (f.ply + 1 < split && childDepth > 0 && !drawNow()) {
          frames.push(makeFrame(f.ply + 1, childDepth, -beta, -alpha));
          continue;
        }
        const v = -searcher.negamax(childDepth, -beta, -alpha, f.ply + 1);
        pos._unmake();
        apply(f, v);
        if (now() - t0 >= sliceMs) {
          const root = frames[0];
          const progress = Math.min(0.999, Math.max(0, root.idx - (frames.length > 1 ? 1 : 0)) / root.moves.length);
          suspend();
          return { done: false, progress };
        }
      }
    },
  };
}

/** Sinxron variant (testlar, selfplay): `createSearch` ni to'liq bajaradi. Yurish obyekti yoki null (yurish yo'q). */
export function bestMove(pos, level, opts = {}) {
  const s = createSearch(pos, level, { ...opts, sliceMs: Infinity });
  return s.step().move;
}
