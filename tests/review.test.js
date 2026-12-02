import test from 'node:test';
import assert from 'node:assert/strict';
import { Position } from '../src/engine/position.js';
import { viewAt } from '../src/ui/review.js';

function play(sans) {
  const pos = Position.fromFen();
  return { pos, moves: sans.map((s) => pos.makeMove(s)) };
}

test('viewAt: 0 — boshlang\'ich pozitsiya, 32 dona, oq yuradi, oxirgi yurish yo\'q', () => {
  const { moves } = play(['e4', 'e5', 'Nf3']);
  const v = viewAt(moves, 0);
  assert.equal(Object.keys(v.board).length, 32);
  assert.equal(v.turn, 'w');
  assert.equal(v.last, null);
  assert.equal(v.fen, Position.fromFen().toFen());
});

test('viewAt: har ply uchun FEN qayta o\'ynalgan pozitsiyaga teng; oxirgi yurish va navbat to\'g\'ri', () => {
  const sans = ['e4', 'e5', 'Nf3', 'Nc6', 'Bb5', 'a6', 'Bxc6', 'dxc6', 'O-O'];
  const { moves } = play(sans);
  const ref = Position.fromFen();
  for (let ply = 0; ply <= sans.length; ply++) {
    const v = viewAt(moves, ply);
    assert.equal(v.fen, ref.toFen(), `ply ${ply}`);
    assert.equal(v.turn, ply % 2 === 0 ? 'w' : 'b');
    assert.equal(v.last ? v.last.san : null, ply ? sans[ply - 1] : null);
    assert.equal(v.moves.length, ply);
    if (ply < sans.length) ref.makeMove(sans[ply]);
  }
});

test('viewAt: shoh ostidagi shoh katagi (checkSq) va mot; ply chegaradan oshsa qisqartiriladi', () => {
  const { moves } = play(['f3', 'e5', 'g4', 'Qh4#']);
  const v = viewAt(moves, 4);
  assert.equal(v.inCheck, true);
  assert.equal(v.checkSq, 'e1');
  assert.equal(viewAt(moves, 3).inCheck, false);
  assert.equal(viewAt(moves, 99).fen, v.fen);
  assert.equal(viewAt(moves, -5).moves.length, 0);
});

test('viewAt: promotion, urish va rokirovka yurishlari to\'g\'ri qayta o\'ynaladi', () => {
  const { moves } = play(['a4', 'b5', 'axb5', 'a6', 'bxa6', 'e6', 'a7', 'e5', 'axb8=Q']);
  const v = viewAt(moves, moves.length);
  assert.equal(v.board.b8.type, 'q');
  assert.equal(v.board.b8.color, 'w');
  assert.equal(v.board.a7, undefined);
});
