// Authoring only. This layout is also the reproducible imagegen registration input.
import fs from 'node:fs';
import path from 'node:path';
import os from 'node:os';
import {createRequire} from 'node:module';
import {fileURLToPath} from 'node:url';
const root=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'../..');
let sharp;try{sharp=createRequire(import.meta.url)('sharp');}catch{sharp=createRequire(path.join(os.homedir(),'.cache/codex-runtimes/codex-primary-runtime/dependencies/node/node_modules/sharp/package.json'))('sharp');}
const out=path.join(root,'assets/benches/painted-v1/source');fs.mkdirSync(out,{recursive:true});
const names=['SEAT FRONT','SEAT MIDDLE','SEAT BACK','BACK LOWER','BACK UPPER'];
const rect=(x,y,w,h,fill,label)=>`<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${fill}" stroke="#664a34" stroke-width="2"/><text x="${x+w/2}" y="${y+h/2}" text-anchor="middle" dominant-baseline="middle" font-family="sans-serif" font-size="17" fill="#382a22">${label}</text>`;
let body='';for(let f=0;f<2;f++){const x=f*512,color=f?'#a77654':'#d6a35c';for(let row=0;row<5;row++)body+=rect(x,row*128,512,128,color,names[row]+' / '+(f?'WALNUT':'HONEY')+' / GRAIN →');for(let col=0;col<4;col++)body+=rect(x+col*128,640,128,128,color,['FRONT L','FRONT R','REAR L','REAR R'][col]+' ↑');for(let col=0;col<3;col++)body+=rect(x+[0,170,341][col],768,[170,171,171][col],128,color,['RAIL L →','RAIL R →','FRONT →'][col]);for(let col=0;col<4;col++)body+=rect(x+col*128,896,128,128,color,['END A','END B','END C','END D'][col]);}
const svg=`<svg xmlns="http://www.w3.org/2000/svg" width="1024" height="1024" viewBox="0 0 1024 1024">${body}</svg>`;
fs.writeFileSync(path.join(out,'uv-guide.svg'),svg);await sharp(Buffer.from(svg)).png().toFile(path.join(out,'uv-guide.png'));
console.log('Wrote original 1024² UV guide (two finish halves, eight rows).');
