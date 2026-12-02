// Host-supplied Three and material only. No fetch, timer, renderer or texture owner.
import {benchContent,inspectBenchWorld,BenchError} from './index.js';
import {BENCH_PARTS,BENCH_FINISHES,BENCH_WOOD} from './definition.js';
export function benchResourceURLs(){return {wood:new URL('../../'+BENCH_WOOD.path,import.meta.url).href};}
const aggregate=errors=>{if(errors.length)throw new AggregateError(errors,'Bench retirement failed for '+errors.length+' owned cleanup action(s).');};
function lifetime(){let retired=false;const cleanups=[];return {own(value){cleanups.push(()=>value.dispose());return value;},defer(fn){cleanups.push(fn);},get retired(){return retired;},dispose(){if(retired)return;retired=true;const work=cleanups.splice(0).reverse(),errors=[];for(const fn of work)try{fn();}catch(error){errors.push(error);}aggregate(errors);}};}
function optionsData(input,allowed,required=[]){if(!input||Object.getPrototypeOf(input)!==Object.prototype||Reflect.ownKeys(input).some(key=>typeof key!=='string'||!allowed.includes(key)))throw new BenchError('BENCH_MODEL_OPTIONS','/options','Supply only the declared bench presentation options.');const descriptors=Object.getOwnPropertyDescriptors(input);if(required.some(key=>!Object.hasOwn(descriptors,key))||Object.values(descriptors).some(value=>!value.enumerable||!Object.hasOwn(value,'value')))throw new BenchError('BENCH_MODEL_OPTIONS','/options','Supply explicit own option values without accessors.');return Object.fromEntries(Object.entries(descriptors).map(([key,value])=>[key,value.value]));}
function paintUV(geometry,part){
 const positions=geometry.attributes.position,normals=geometry.attributes.normal,uv=geometry.attributes.uv,axes=['x','h','y'],grain=axes.indexOf(part.grainAxis),lengths=[part.bounds.max.x-part.bounds.min.x,part.bounds.max.h-part.bounds.min.h,part.bounds.max.y-part.bounds.min.y];
 for(let i=0;i<uv.count;i++){
  const p=[positions.getX(i),positions.getY(i),positions.getZ(i)],normal=[normals.getX(i),normals.getY(i),normals.getZ(i)],face=normal.findIndex(value=>Math.abs(value)>.5);
  const other=[0,1,2].filter(axis=>axis!==face),along=face===grain?other[1]:grain,cross=other.find(axis=>axis!==along);
  const u=p[cross]/lengths[cross]+.5,v=p[along]/lengths[along]+.5;
  uv.setXY(i,part.paintColumn*.25+.02+u*.21,.03+v*.94);
 }uv.needsUpdate=true;
}
export function createBenchModel(THREE,options){
 const {content,woodMaterial}=optionsData(options,['content','woodMaterial'],['content','woodMaterial']);
 const asset=benchContent(content);if(!THREE?.Group||!THREE?.BoxGeometry||!THREE?.Mesh)throw new TypeError('Supply the host Three namespace.');
 if(!woodMaterial?.isMeshStandardMaterial||!woodMaterial.map?.isTexture)throw new TypeError('Supply a borrowed painted MeshStandardMaterial; its texture/material remain host-owned.');
 const owned=lifetime();let root;
 try{
  root=new THREE.Group();root.name='bench:'+asset.finish;root.userData={content:{id:asset.id,version:asset.version},collisionRole:'visual-only'};
  const material=owned.own(woodMaterial.clone()),finish=BENCH_FINISHES.find(value=>value.id===asset.finish);material.color.multiply(new THREE.Color(finish.tint));
  const parts={};for(const part of BENCH_PARTS){
   const {min,max}=part.bounds,geometry=owned.own(new THREE.BoxGeometry(max.x-min.x,max.h-min.h,max.y-min.y));paintUV(geometry,part);
   const mesh=new THREE.Mesh(geometry,material);mesh.name=part.id;mesh.userData={partId:part.id,collisionRole:'visual-only'};mesh.position.set((min.x+max.x)/2,(min.h+max.h)/2,(min.y+max.y)/2);root.add(mesh);parts[part.id]=mesh;
  }
  owned.defer(()=>root.removeFromParent());
  return {root,parts,asset,dispose:()=>owned.dispose()};
 }catch(error){const errors=[error];if(root)try{root.removeFromParent();}catch(e){errors.push(e);}try{owned.dispose();}catch(e){errors.push(e);}if(errors.length>1)throw new AggregateError(errors,'Bench allocation failed; owned cleanup was attempted.');throw error;}
}
export function prepareBenchWorld(THREE,input,options={}){
 const {woodMaterial}=optionsData(options,['woodMaterial']);
 const inspected=inspectBenchWorld(input),owned=lifetime(),root=new THREE.Group(),models=[];root.name='native-visual-benches';
 try{
  for(const placement of inspected.benches){const model=createBenchModel(THREE,{content:placement.entity.content,woodMaterial});owned.defer(()=>model.dispose());const entity=placement.entity;model.root.position.set(entity.position.x,entity.position.h,entity.position.y);model.root.rotation.y=-entity.yawRadians;model.root.userData.instanceId=entity.id;root.add(model.root);models.push({instanceId:entity.id,model});}
  owned.defer(()=>root.removeFromParent());return {root,placements:inspected.benches,proxies:inspected.proxies,models,dispose:()=>owned.dispose()};
 }catch(error){const errors=[error];try{root.removeFromParent();}catch(e){errors.push(e);}try{owned.dispose();}catch(e){errors.push(e);}if(errors.length>1)throw new AggregateError(errors,'Bench world preparation failed; owned cleanup was attempted.');throw error;}
}
