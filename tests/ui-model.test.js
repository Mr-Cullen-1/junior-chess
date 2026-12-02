import test from 'node:test';
import assert from 'node:assert/strict';
import { Position } from '../src/engine/position.js';
import {
  squaresInOrder, squareAt, screenPos, squareFromPoint, groupTargets, capturedSummary, materialShare,
  moveRows, promotionStack, moveFocus, isCapture, hintArrow,
} from '../src/ui/gameModel.js';

test('squaresInOrder: oq pastda a8 chap-yuqorida, flip da h1', () => {
  const a = squaresInOrder(false);
  const b = squaresInOrder(true);
  assert.equal(a.length, 64);
  assert.equal(new Set(a).size, 64);
  assert.equal(a[0], 'a8'); assert.equal(a[7], 'h8'); assert.equal(a[56], 'a1'); assert.equal(a[63], 'h1');
  assert.equal(b[0], 'h1'); assert.equal(b[7], 'a1'); assert.equal(b[56], 'h8'); assert.equal(b[63], 'a8');
  assert.deepEqual(b, [...a].reverse());
});

test('squareAt / screenPos o\'zaro teskari (ikkala yo\'nalishda)', () => {
  for (const flipped of [false, true]) {
    for (const sq of squaresInOrder(false)) {
      const { col, row } = screenPos(sq, flipped);
      assert.equal(squareAt(col, row, flipped), sq);
    }
  }
});

test('squareFromPoint: katak chegaralari va tashqi nuqta', () => {
  const size = 400; // katak 50 px
  assert.equal(squareFromPoint(0, 0, size, false), 'a8');
  assert.equal(squareFromPoint(49.9, 49.9, size, false), 'a8');
  assert.equal(squareFromPoint(50, 0, size, false), 'b8');
  assert.equal(squareFromPoint(399.9, 399.9, size, false), 'h1');
  assert.equal(squareFromPoint(0, 0, size, true), 'h1');
  assert.equal(squareFromPoint(399.9, 399.9, size, true), 'a8');
  assert.equal(squareFromPoint(-1, 10, size, false), null);
  assert.equal(squareFromPoint(400, 10, size, false), null);
  assert.equal(squareFromPoint(10, 400, size, false), null);
  assert.equal(squareFromPoint(10, 10, 0, false), null);
  // e2 (4-ustun, 7-qator) markazi
  assert.equal(squareFromPoint(4 * 50 + 25, 6 * 50 + 25, size, false), 'e2');
});

test('groupTargets: promotion da bitta katakka 4 yurish; boshqalarda 1 tadan', () => {
  const pos = Position.fromFen('1n2k3/P7/8/8/8/8/8/4K3 w - - 0 1');
  const g = groupTargets(pos.legalMovesFrom('a7'));
  assert.deepEqual([...g.keys()].sort(), ['a8', 'b8']);
  assert.equal(g.get('a8').length, 4);
  assert.equal(g.get('b8').length, 4);
  assert.ok(g.get('b8').every(isCapture));
  assert.ok(!g.get('a8').some(isCapture));
  const start = groupTargets(Position.fromFen().legalMovesFrom('e2'));
  assert.deepEqual([...start.keys()].sort(), ['e3', 'e4']);
});

test('isCapture: en passant ham urish hisoblanadi', () => {
  const pos = Position.fromFen('4k3/8/8/3pP3/8/8/8/4K3 w - d6 0 1');
  const ep = pos.legalMovesFrom('e5').find((m) => m.to === 'd6');
  assert.ok(isCapture(ep));
});

test('capturedSummary: kim nimani urgani va material farqi', () => {
  const pos = Position.fromFen();
  const moves = ['e4', 'd5', 'exd5', 'Qxd5', 'Nc3', 'Qxd2+'].map((m) => pos.makeMove(m));
  // oq: d5 piyoda; qora: d5 piyoda (oq e-piyoda), d2 piyoda
  const s = capturedSummary(moves);
  assert.deepEqual(s.w, ['p']);
  assert.deepEqual(s.b, ['p', 'p']);
  assert.equal(s.diff, -1);
  assert.deepEqual(capturedSummary([]), { w: [], b: [], diff: 0 });
});

test('capturedSummary: qiymat bo\'yicha tartib (katta dona oldin)', () => {
  const pos = Position.fromFen('4k3/8/8/p1q5/R7/8/8/4K3 w - - 0 1');
  const moves = ['Rxa5', 'Kd7', 'Rxc5'].map((m) => pos.makeMove(m));
  const s = capturedSummary(moves);
  assert.deepEqual(s.w, ['q', 'p']);   // birinchi piyoda urildi, lekin farzin oldin ko'rsatiladi
  assert.deepEqual(s.b, []);
  assert.equal(s.diff, 10);
});

test('materialShare: 0 farqda 0.5, monoton, [0,1] ichida', () => {
  assert.equal(materialShare(0), 0.5);
  let prev = -1;
  for (let d = -40; d <= 40; d += 2) {
    const v = materialShare(d);
    assert.ok(v > 0 && v < 1);
    assert.ok(v > prev);
    prev = v;
  }
  assert.ok(Math.abs(materialShare(5) + materialShare(-5) - 1) < 1e-12);
});

test('moveRows: toq/juft sonli yarim yurishlar', () => {
  assert.deepEqual(moveRows([]), []);
  assert.deepEqual(moveRows(['e4']), [{ n: 1, w: 'e4', b: undefined }]);
  assert.deepEqual(moveRows(['e4', 'e5', 'Nf3']), [{ n: 1, w: 'e4', b: 'e5' }, { n: 2, w: 'Nf3', b: undefined }]);
});

test('promotionStack: tepa/pastki qatordan qaysi tomonga ochiladi (flip bilan)', () => {
  // oq pastda: e8 ekranning tepasida -> pastga; e1 pastda -> yuqoriga
  assert.deepEqual(promotionStack('e8', false), { col: 4, row: 0, dir: 1 });
  assert.deepEqual(promotionStack('e1', false), { col: 4, row: 7, dir: -1 });
  // flip: e8 pastda, e1 tepada
  assert.deepEqual(promotionStack('e8', true), { col: 3, row: 7, dir: -1 });
  assert.deepEqual(promotionStack('e1', true), { col: 3, row: 0, dir: 1 });
});

test('moveFocus: strelkalar ekran bo\'yicha, chetda to\'xtaydi, flip da ham', () => {
  assert.equal(moveFocus('e4', 'ArrowUp', false), 'e5');
  assert.equal(moveFocus('e4', 'ArrowUp', true), 'e3');
  assert.equal(moveFocus('e4', 'ArrowRight', false), 'f4');
  assert.equal(moveFocus('e4', 'ArrowRight', true), 'd4');
  assert.equal(moveFocus('a1', 'ArrowLeft', false), 'a1');
  assert.equal(moveFocus('a1', 'ArrowDown', false), 'a1');
  assert.equal(moveFocus('h8', 'ArrowUp', false), 'h8');
  assert.equal(moveFocus('e4', 'Home', false), 'a4');
  assert.equal(moveFocus('e4', 'End', false), 'h4');
});

test('hintArrow: markazdan markazga, flip da ko\'zguda; uchi to\'g\'ri tomonda', () => {
  const a = hintArrow('e2', 'e4', false);          // e2 = (4, 6), e4 = (4, 4)
  assert.equal(a.x1, 4.5); assert.equal(a.y1, 6.5);
  assert.deepEqual(a.head[0], [4.5, 4.5]);          // uchi e4 markazida
  assert.ok(Math.abs(a.x2 - 4.5) < 1e-9 && Math.abs(a.y2 - 4.9) < 1e-9);   // chiziq uchburchak asosigacha
  const f = hintArrow('e2', 'e4', true);            // flip: e2 = (3, 1), e4 = (3, 3)
  assert.equal(f.x1, 3.5); assert.equal(f.y1, 1.5);
  assert.deepEqual(f.head[0], [3.5, 3.5]);
  const n = hintArrow('g1', 'f3', false);           // ot yurishi: diagonal emas, baribir chekli
  for (const v of [n.x1, n.y1, n.x2, n.y2, ...n.head.flat()]) assert.ok(Number.isFinite(v));
  const [tip, l, r] = n.head;
  assert.ok(Math.abs(Math.hypot(l[0] - r[0], l[1] - r[1]) - 0.48) < 1e-9);   // uchburchak eni 2 * half
  assert.ok(tip[0] > 5 && tip[0] < 6);
});
