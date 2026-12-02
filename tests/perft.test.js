import test from 'node:test';
import assert from 'node:assert/strict';
import { Position } from '../src/engine/position.js';

const CASES = [
  { name: 'startpos',
    fen: 'rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1',
    counts: [20, 400, 8902, 197281], deep: [4865609] },
  { name: 'kiwipete',
    fen: 'r3k2r/p1ppqpb1/bn2pnp1/3PN3/1p2P3/2N2Q1p/PPPBBPPP/R3K2R w KQkq - 0 1',
    counts: [48, 2039, 97862], deep: [4085603] },
  { name: 'position 3',
    fen: '8/2p5/3p4/KP5r/1R3p1k/8/4P1P1/8 w - - 0 1',
    counts: [14, 191, 2812, 43238], deep: [674624] },
  { name: 'position 4',
    fen: 'r3k2r/Pppp1ppp/1b3nbN/nP6/BBP1P3/q4N2/Pp1P2PP/R2Q1RK1 w kq - 0 1',
    counts: [6, 264, 9467, 422333] },
  { name: 'position 5',
    fen: 'rnbq1k1r/pp1Pbppp/2p5/8/2B5/8/PPP1NnPP/RNBQK2R w KQ - 1 8',
    counts: [44, 1486, 62379], deep: [2103487] },
];

for (const c of CASES) {
  const counts = process.env.PERFT_DEEP ? [...c.counts, ...(c.deep ?? [])] : c.counts;
  counts.forEach((expected, i) => {
    test(`perft ${c.name} depth ${i + 1}`, () => {
      assert.equal(Position.fromFen(c.fen).perft(i + 1), expected);
    });
  });
}
