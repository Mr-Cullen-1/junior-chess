import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, existsSync } from 'node:fs';
import { COLLECTIONS, IMPORTED_BOARD_THEMES } from '../src/ui/collectionCatalog.js';
import { I18N } from '../src/ui/i18n.js';

test('five added collections preserve the originals and contain all twelve piece assets',()=>{
  const manifest=JSON.parse(readFileSync(new URL('../src/ui/assets/collections-manifest.json',import.meta.url)));
  assert.equal(COLLECTIONS.length,6);
  assert.equal(COLLECTIONS[0].id,'origins');
  for(const c of COLLECTIONS.slice(1)){
    const pieces=manifest.filter(a=>a.source.startsWith(`${c.id}/pieces/`));
    assert.equal(pieces.length,12,c.id);
    assert.equal(new Set(pieces.map(a=>a.output)).size,12);
    for(const a of pieces){assert.ok(existsSync(a.output));assert.match(a.sourceSha256,/^[a-f0-9]{64}$/);}
  }
  assert.equal(manifest.filter(a=>a.source.endsWith('/board.png')||a.source.endsWith('/chessboard.png')).length,10);
  assert.ok(manifest.reduce((sum,a)=>sum+a.bytes,0)<3*1024*1024);
});

test('imported boards and collection names are available in all three languages',()=>{
  assert.equal(Object.keys(IMPORTED_BOARD_THEMES).length,10);
  for(const c of COLLECTIONS) for(const lang of ['uz','ru','en']) assert.ok(I18N[lang][c.nameKey]);
  for(const b of Object.values(IMPORTED_BOARD_THEMES)){
    assert.equal(b.artwork,true);
    for(const key of ['light','dark','frame','accent','coordLight','coordDark']) assert.match(b[key],/^#[0-9a-f]{6}$/i);
  }
});
