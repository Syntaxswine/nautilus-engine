// Read fixed Git objects only. No checkout/donor mutation or moving branch input.
import fs from 'node:fs';import path from 'node:path';import {fileURLToPath} from 'node:url';import {execFileSync} from 'node:child_process';import {createHash} from 'node:crypto';
const root=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'../..');
export const baseline='5062fa1a1341b91bacab0d694854bbe669f9c069';
const read=name=>execFileSync('git',['show',baseline+':'+name],{cwd:root,windowsHide:true});
const directory=path.join(root,'artifacts/bench-painted-baseline');fs.mkdirSync(directory,{recursive:true});
const definition=read('packages/bench-assets/definition.js'),renderer=read('packages/bench-assets/three.js');
const data=await import('data:text/javascript;base64,'+definition.toString('base64'));
fs.writeFileSync(path.join(directory,'definition.js'),definition);
// Relocation-only rewrites for the original renderer. Geometry/UV/tint unchanged.
const relocated=renderer.toString().replace("from './index.js'","from '/packages/bench-assets/index.js'").replace("from '../native-actors/owned-cleanup.js'","from '/packages/native-actors/owned-cleanup.js'").replace("new URL('../../'+BENCH_WOOD.path,import.meta.url)","new URL('/'+BENCH_WOOD.path,import.meta.url)");
fs.writeFileSync(path.join(directory,'three.js'),relocated);
const record={commit:baseline,tree:execFileSync('git',['rev-parse',baseline+'^{tree}'],{cwd:root,encoding:'utf8',windowsHide:true}).trim(),recipe:{path:'packages/bench-assets/definition.js',sha256:createHash('sha256').update(definition).digest('hex')},renderer:{path:'packages/bench-assets/three.js',sha256:createHash('sha256').update(renderer).digest('hex')},bounds:data.BENCH_BOUNDS,parts:data.BENCH_PARTS,finishes:data.BENCH_FINISHES,wood:data.BENCH_WOOD};
const target=path.join(root,'assets/benches/painted-v1/source/previous-recipe.json');
if(process.argv.includes('--check')){if(JSON.stringify(record)!==JSON.stringify(JSON.parse(fs.readFileSync(target,'utf8'))))throw Error('Fixed baseline snapshot differs');}
else fs.writeFileSync(target,JSON.stringify(record,null,2)+'\n');
console.log('Prepared fixed baseline '+baseline+' with relocation-only imports.');
