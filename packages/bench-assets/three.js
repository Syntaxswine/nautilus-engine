// Host-supplied Three and material only. No fetch, timer, renderer or texture owner.
import {benchContent,inspectBenchWorld,BenchError} from './index.js';
import {BENCH_PARTS,BENCH_FINISHES,BENCH_WOOD} from './definition.js';
import {benchPaintUV} from './paint-layout.js';
import {createOwnedCleanup} from '../native-actors/owned-cleanup.js';
export function benchResourceURLs(){return {wood:new URL('../../'+BENCH_WOOD.path,import.meta.url).href};}
// Reuse the accepted engine-owned native lifetime. It isolates each dispose
// listener, including Three's lazily registered GPU release hooks, then reports
// aggregate failures after all resources drain. Borrowed paint never enters it.
const lifetime=()=>createOwnedCleanup('Bench retirement completed with owned cleanup failures.');
function optionsData(input,allowed,required=[]){if(!input||Object.getPrototypeOf(input)!==Object.prototype||Reflect.ownKeys(input).some(key=>typeof key!=='string'||!allowed.includes(key)))throw new BenchError('BENCH_MODEL_OPTIONS','/options','Supply only the declared bench presentation options.');const descriptors=Object.getOwnPropertyDescriptors(input);if(required.some(key=>!Object.hasOwn(descriptors,key))||Object.values(descriptors).some(value=>!value.enumerable||!Object.hasOwn(value,'value')))throw new BenchError('BENCH_MODEL_OPTIONS','/options','Supply explicit own option values without accessors.');return Object.fromEntries(Object.entries(descriptors).map(([key,value])=>[key,value.value]));}
export function createBenchModel(THREE,options){
 const {content,woodMaterial}=optionsData(options,['content','woodMaterial'],['content','woodMaterial']);
 const asset=benchContent(content);if(!THREE?.Group||!THREE?.BoxGeometry||!THREE?.Mesh)throw new TypeError('Supply the host Three namespace.');
 if(!woodMaterial?.isMeshStandardMaterial||!woodMaterial.map?.isTexture)throw new TypeError('Supply a borrowed painted MeshStandardMaterial; its texture/material remain host-owned.');
 const owned=lifetime();let root;
 try{
  root=new THREE.Group();root.name='bench:'+asset.finish;root.userData={content:{id:asset.id,version:asset.version},collisionRole:'visual-only'};
  const material=owned.own(woodMaterial.clone()),finish=BENCH_FINISHES.find(value=>value.id===asset.finish);material.color.multiply(new THREE.Color(finish.tint));
  const parts={};for(const part of BENCH_PARTS){
   const {min,max}=part.bounds,geometry=owned.own(new THREE.BoxGeometry(max.x-min.x,max.h-min.h,max.y-min.y));benchPaintUV(geometry,part,asset.finish);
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
