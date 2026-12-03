// Native SVG clipping geometry only; the original logo image/RGB values are untouched.
import sharp from 'sharp';
import { writeFileSync } from 'node:fs';
const {data,info}=await sharp('src/ui/assets/logo.png').ensureAlpha().raw().toBuffer({resolveWithObject:true});
const {width:w,height:h}=info;
const white=i=>data[i*4]>=248&&data[i*4+1]>=248&&data[i*4+2]>=248;
const outside=new Uint8Array(w*h), queue=[];
const add=i=>{if(i>=0&&i<w*h&&!outside[i]&&white(i)){outside[i]=1;queue.push(i);}};
for(let x=0;x<w;x++){add(x);add((h-1)*w+x);}for(let y=0;y<h;y++){add(y*w);add(y*w+w-1);}
for(let n=0;n<queue.length;n++){const i=queue[n],x=i%w; if(x>0)add(i-1);if(x<w-1)add(i+1);add(i-w);add(i+w);}
// White eyes/mouth inside the orange mark are artwork, while lettering counters are background.
const keep=(x,y)=>!white(y*w+x)||(x<56&&!outside[y*w+x]);
let path='';
for(let y=0;y<h;y++) for(let x=0;x<w;){if(!keep(x,y)){x++;continue;}const left=x;while(x<w&&keep(x,y))x++;path+=`M${left} ${y}h${x-left}v1h-${x-left}z`;}
writeFileSync('src/ui/assets/brand-mask.js',`// Generated native SVG clip; source logo colors remain original.\nexport const BRAND_MASK=${JSON.stringify(path)};\n`);
console.log('Original-color Junior SVG clip created.');
