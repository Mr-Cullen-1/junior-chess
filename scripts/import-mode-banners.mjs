// Original generated PNGs are versioned under themes/mode-banners-generated.
// Resize/encode only: no recoloring, repainting or artwork cropping.
import sharp from 'sharp';
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { createHash } from 'node:crypto';
const out='src/ui/assets/mode-banners';
mkdirSync(out,{recursive:true});
const manifest=[];
for(const id of ['duel-dark','ai-dark','duel-light','ai-light']){
  const source=readFileSync(`themes/mode-banners-generated/${id}.png`);
  const output=`${out}/${id}.webp`;
  const data=await sharp(source).resize({width:1200,withoutEnlargement:true}).webp({quality:90,effort:6}).toBuffer();
  writeFileSync(output,data);
  const {width,height}=await sharp(data).metadata();
  manifest.push({id,output,width,height,bytes:data.length,sourceSha256:createHash('sha256').update(source).digest('hex')});
}
writeFileSync(`${out}/manifest.json`,JSON.stringify(manifest,null,2)+'\n');
console.log(JSON.stringify(manifest));
