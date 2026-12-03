import sharp from 'sharp';
import { createHash } from 'node:crypto';
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs';
const root='output/theme-source/profile-personalization', out='src/ui/assets/personalization';
const sourceManifest=JSON.parse(readFileSync(`${root}/manifest.json`,'utf8').replace(/^\uFEFF/,''));
const imports=[],entries=[],manifest=[];
mkdirSync(out,{recursive:true});
for(const [i,a] of sourceManifest.assets.entries()){
  const source=readFileSync(`${root}/${a.file}`);
  const width=a.category==='covers'?1100:a.category==='avatars'?256:320;
  const buf=await sharp(source).resize({width,withoutEnlargement:true}).webp({quality:91,alphaQuality:100,effort:5}).toBuffer();
  const filename=`${a.id}.webp`;
  writeFileSync(`${out}/${filename}`,buf);
  imports.push(`import image${i} from './personalization/${filename}';`);
  entries.push(`'${a.id}':{id:'${a.id}',theme:'${a.theme}',category:'${a.category}',image:image${i},hole:${a.safeHoleRadiusNormalized??.3}}`);
  manifest.push({id:a.id,source:a.file,sourceSha256:createHash('sha256').update(source).digest('hex'),output:`${out}/${filename}`,bytes:buf.length});
}
writeFileSync('src/ui/assets/personalization.js',`${imports.join('\n')}\nexport const PERSONALIZATION={${entries.join(',\n')}};\n`);
writeFileSync('src/ui/assets/personalization-manifest.json',JSON.stringify(manifest,null,2)+'\n');
console.log(`Imported ${manifest.length} personalization assets, ${(manifest.reduce((n,a)=>n+a.bytes,0)/1024).toFixed(1)} KiB.`);
