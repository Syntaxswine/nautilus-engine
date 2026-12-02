import test from 'node:test';import assert from 'node:assert/strict';import fs from 'node:fs';import {createHash} from 'node:crypto';
import * as T from '../packages/render-effects/three.js';
import {benchAssets} from '../packages/bench-assets/index.js';
import {createBenchModel,benchResourceURLs} from '../packages/bench-assets/three.js';
import {BENCH_PARTS,BENCH_BOUNDS,BENCH_WOOD} from '../packages/bench-assets/definition.js';
import {benchPaintFace} from '../packages/bench-assets/paint-layout.js';
const previous=JSON.parse(fs.readFileSync(new URL('../assets/benches/painted-v1/source/previous-recipe.json',import.meta.url),'utf8'));
const content=finish=>({id:'nautilus:wooden-bench:'+finish,version:'1.0.0'});
function paint(){const map=new T.DataTexture(new Uint8Array([245,230,200,255]),1,1),material=new T.MeshStandardMaterial({map,color:0xf0eee8,roughness:.91});return {map,material,dispose(){material.dispose();map.dispose();}};}
const close=(a,b,message)=>assert(Math.abs(a-b)<1e-6,message);
test('fixed original recipe retains twelve IDs, full footprint, seat/bearers and all non-back structure',()=>{
 assert.equal(previous.commit,'5062fa1a1341b91bacab0d694854bbe669f9c069');assert.deepEqual(BENCH_BOUNDS,previous.bounds);assert.deepEqual(BENCH_PARTS.map(p=>p.id),previous.parts.map(p=>p.id));
 const changed=new Set(['leg-back-left','leg-back-right','back-lower','back-upper']);
 for(const part of BENCH_PARTS){const old=previous.parts.find(p=>p.id===part.id);if(!changed.has(part.id))assert.deepEqual(part,old);else{const copy=structuredClone(part);copy.bounds.min.y=old.bounds.min.y;copy.bounds.max.y=old.bounds.max.y;assert.deepEqual(copy,old);}}
 for(const asset of benchAssets()){assert.deepEqual(asset.supportedEdits,['position-x-y','working-floor','quarter-turn','finish']);assert.equal(asset.frame.front,'negative-y');assert.equal(asset.frame.origin,'ground-centre');assert.deepEqual(asset.collision,{role:'visual-only',solid:false,support:false,sitting:false});}
});
test('actual boards meet the sitting-side faces of both rear uprights without protruding supports',()=>{
 const host=paint(),model=createBenchModel(T,{content:content('honey'),woodMaterial:host.material});
 try{const boxes=Object.fromEntries(Object.entries(model.parts).map(([id,part])=>[id,new T.Box3().setFromObject(part)])),overlap=(a,b,key)=>Math.min(a.max[key],b.max[key])-Math.max(a.min[key],b.min[key]);
 for(const id of ['back-lower','back-upper'])for(const side of ['left','right']){const board=boxes[id],post=boxes['leg-back-'+side];close(board.max.z,post.min.z,id+' must meet the front face of '+side+' rear post');assert(board.min.z<post.min.z-.039);assert(overlap(board,post,'x')>.059);assert(overlap(board,post,'y')>.10);}
 for(const side of ['left','right']){const post=boxes['leg-back-'+side];assert(overlap(post,boxes['seat-back'],'z')>.039);assert(overlap(post,boxes['rail-'+side],'z')>.029);}
 const b=new T.Box3().setFromObject(model.root);close(b.max.z-b.min.z,.5);close(b.max.y-b.min.y,.88);close(b.max.x-b.min.x,1);
 }finally{model.dispose();host.dispose();}
});
test('each board/post/rail has its own painted region, ends use end grain, both palettes stay inside their UV half',()=>{
 const host=paint();try{for(const finish of ['honey','walnut']){const model=createBenchModel(T,{content:content(finish),woodMaterial:host.material});try{
 const broad=new Set();for(const part of BENCH_PARTS){const mesh=model.parts[part.id],uv=mesh.geometry.attributes.uv,n=mesh.geometry.attributes.normal,grain=['x','h','y'].indexOf(part.grainAxis);for(let i=0;i<uv.count;i++){const normal=[n.getX(i),n.getY(i),n.getZ(i)],face=normal.findIndex(x=>Math.abs(x)>.5),r=benchPaintFace(part,finish,face),px=uv.getX(i)*1024,py=(1-uv.getY(i))*1024;assert(px>=r.x+3.99&&px<=r.x+r.w-3.99);assert(py>=r.y+3.99&&py<=r.y+r.h-3.99);assert.equal(face===grain,r.kind==='end-grain');assert.equal(px<512,finish==='honey');}
 const face=part.id.startsWith('seat-')?1:part.id.startsWith('back-')?2:grain===1?2:0,r=benchPaintFace(part,finish,face),key=[r.x,r.y,r.w,r.h].join(':');assert(!broad.has(key),'A major part must have an intentional individual patch: '+part.id);broad.add(key);}
 assert.equal(broad.size,12);
 }finally{model.dispose();}}}finally{host.dispose();}
});
test('two instances are deterministic and independent; walnut selects artwork without darkening or editing host paint',()=>{
 const host=paint(),before={color:host.material.color.clone(),repeat:host.map.repeat.clone(),offset:host.map.offset.clone(),roughness:host.material.roughness};let textureRetire=0;host.map.addEventListener('dispose',()=>textureRetire++);
 const a=createBenchModel(T,{content:content('honey'),woodMaterial:host.material}),b=createBenchModel(T,{content:content('honey'),woodMaterial:host.material}),c=createBenchModel(T,{content:content('walnut'),woodMaterial:host.material});
 try{assert.notEqual(a.parts['seat-front'].geometry,b.parts['seat-front'].geometry);assert.notEqual(a.parts['seat-front'].material,b.parts['seat-front'].material);for(const part of BENCH_PARTS){const ag=a.parts[part.id].geometry,bg=b.parts[part.id].geometry,cg=c.parts[part.id].geometry;for(const attr of ['position','normal','uv'])assert.deepEqual(ag.attributes[attr].array,bg.attributes[attr].array);assert.deepEqual(ag.index.array,bg.index.array);for(let i=0;i<ag.attributes.uv.count;i++){close(cg.attributes.uv.getX(i)-ag.attributes.uv.getX(i),.5);close(cg.attributes.uv.getY(i),ag.attributes.uv.getY(i));}}
 for(const m of [a,b,c]){const material=m.parts['seat-front'].material;assert(material.color.equals(before.color));assert.equal(material.roughness,before.roughness);assert.equal(material.map,host.map);}a.dispose();a.dispose();assert.equal(b.root.children.length,12);assert.equal(textureRetire,0);assert(host.material.color.equals(before.color));assert(host.map.repeat.equals(before.repeat));assert(host.map.offset.equals(before.offset));
 }finally{a.dispose();b.dispose();c.dispose();host.dispose();}
});
test('retained master and runtime PNG match provenance; runtime is one original 1024 square atlas',()=>{
 const packing=JSON.parse(fs.readFileSync(new URL('../assets/benches/painted-v1/source/packing.json',import.meta.url),'utf8'));
 for(const record of [packing.source,packing.runtime]){const bytes=fs.readFileSync(new URL('../'+record.path,import.meta.url));assert.equal(bytes.length,record.bytes);assert.equal(createHash('sha256').update(bytes).digest('hex'),record.sha256);assert.equal(bytes.readUInt32BE(16),record.width);assert.equal(bytes.readUInt32BE(20),record.height);}
 assert.equal(packing.runtime.width,1024);assert.equal(packing.runtime.height,1024);assert.equal(packing.runtime.sha256,BENCH_WOOD.sha256);assert.equal(new URL(benchResourceURLs().wood).pathname.endsWith('/'+packing.runtime.path),true);
});
