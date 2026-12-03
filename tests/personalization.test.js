import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, statSync } from 'node:fs';
import sharp from 'sharp';

test('personalization pack has all25 distinct usable assets with alpha frames and medals',async()=>{
  const manifest=JSON.parse(readFileSync('src/ui/assets/personalization-manifest.json'));
  assert.equal(manifest.length,25);assert.equal(new Set(manifest.map(a=>a.id)).size,25);
  for(const theme of ['classic','cyborg','knights','robotchalar','chelovechki']){
    for(const suffix of ['avatar-1','avatar-2','cover','frame','medal']){
      const asset=manifest.find(a=>a.id===`${theme}-${suffix}`);assert.ok(asset);
      assert.match(asset.sourceSha256,/^[a-f0-9]{64}$/);assert.equal(statSync(asset.output).size,asset.bytes);
      const meta=await sharp(asset.output).metadata();assert.ok(meta.width>=256&&meta.height>=256);
      if(suffix==='frame'||suffix==='medal')assert.ok(meta.hasAlpha);
    }
  }
});

test('imported pieces use the available canvas instead of shrinking inside transparent padding',async()=>{
  const pieces=JSON.parse(readFileSync('src/ui/assets/collections-manifest.json')).filter(a=>a.transparentPaddingCrop);
  assert.equal(pieces.length,60);
  for(const piece of pieces){
    const {data,info}=await sharp(piece.output).ensureAlpha().raw().toBuffer({resolveWithObject:true});
    let top=info.height,bottom=-1;
    for(let y=0;y<info.height;y++)for(let x=0;x<info.width;x++)if(data[(y*info.width+x)*4+3]>32){top=Math.min(top,y);bottom=Math.max(bottom,y);}
    assert.ok((bottom-top+1)/info.height>.85,`${piece.output}: visible height should fill canvas`);
  }
});
