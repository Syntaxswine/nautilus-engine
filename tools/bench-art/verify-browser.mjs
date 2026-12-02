import fs from 'node:fs';import path from 'node:path';
import {withArtReview,projectRoot} from '../art-review-browser.mjs';
await withArtReview('Bench painted atlas: two actual GPU instances, owned retirement and preserved borrowed paint',async({page,baseURL})=>{
 await page.goto(baseURL+'/tools/bench-art/viewer.html?mode=close&finish=honey');await page.waitForFunction(()=>window.benchArtReview?.ready);
 const proof=await page.evaluate(async()=>{
  const T=await import('/packages/render-effects/three.js'),{createBenchModel}=await import('/packages/bench-assets/three.js'),review=window.benchArtReview,v=review.views[0],borrowed=review.models[0].parts['seat-front'].material,map=borrowed.map;
  const counts=()=>({geometries:v.renderer.info.memory.geometries,textures:v.renderer.info.memory.textures}),before=counts(),original={color:borrowed.color.toArray(),repeat:map.repeat.toArray(),offset:map.offset.toArray(),flipY:map.flipY,colorSpace:map.colorSpace};
  let borrowedMaterialRetire=0,borrowedTextureRetire=0,materials=0,geometryEvents=0,lateEvents=0,reentered=false;
  borrowed.addEventListener('dispose',()=>borrowedMaterialRetire++);map.addEventListener('dispose',()=>borrowedTextureRetire++);
  const a=createBenchModel(T,{content:{id:'nautilus:wooden-bench:honey',version:'1.0.0'},woodMaterial:borrowed}),b=createBenchModel(T,{content:{id:'nautilus:wooden-bench:walnut',version:'1.0.0'},woodMaterial:borrowed});
  for(const m of [a,b]){for(const mesh of Object.values(m.parts))mesh.geometry.addEventListener('dispose',()=>geometryEvents++);m.parts['seat-front'].material.addEventListener('dispose',()=>materials++);}
  // Registered before GPU upload; the real renderer release hook comes later.
  a.parts['seat-front'].geometry.addEventListener('dispose',()=>{if(!reentered){reentered=true;a.dispose();throw Error('bounded art review observer');}});
  v.world.add(a.root,b.root);v.render();const allocated=counts();a.parts['seat-front'].geometry.addEventListener('dispose',()=>lateEvents++);
  let errors=0;try{a.dispose();}catch(error){if(!(error instanceof AggregateError))throw error;errors=error.errors.length;}a.dispose();v.render();const firstRetired=counts();if(b.root.parent!==v.world)throw Error('Other instance lost');b.dispose();b.dispose();v.render();const bothRetired=counts();
  const unchanged=JSON.stringify(original)===JSON.stringify({color:borrowed.color.toArray(),repeat:map.repeat.toArray(),offset:map.offset.toArray(),flipY:map.flipY,colorSpace:map.colorSpace});
  if(allocated.geometries!==before.geometries+24||allocated.textures!==before.textures||firstRetired.geometries!==before.geometries+12||bothRetired.geometries!==before.geometries||bothRetired.textures!==before.textures||geometryEvents!==24||materials!==2||lateEvents!==1||errors!==1||!unchanged||borrowedMaterialRetire||borrowedTextureRetire)throw Error('GPU/borrowed ownership assertion failed');
  const result={before,allocated,firstRetired,bothRetired,ownedGeometryRetireEvents:geometryEvents,ownedMaterialRetireEvents:materials,earlyObserverErrorsReported:errors,laterNativeListenerCalls:lateEvents,borrowedMaterialRetire,borrowedTextureRetire,borrowedStateUnchanged:unchanged,secondInstancePreserved:true};review.retire();review.retire();result.afterHostRetires=counts();if(result.afterHostRetires.geometries!==0||result.afterHostRetires.textures!==0)throw Error('Host review resources remain');return result;
 });
 fs.writeFileSync(path.join(projectRoot,'docs/reviews/reusable-bench/art-correction/resource-review.json'),JSON.stringify({actualSharedThree:true,actualPaintedPNG:true,sourceOnly:true,...proof},null,2)+'\n');
},{source:true,output:'bench-painted-art-review',owner:'01a18109-8bdd-73a2-b61a-3d2cd8f8fcb3',timeoutMs:120000});
console.log('Two painted GPU instances, reentrant/throwing disposal and borrowed map preservation passed. Browser/server closed.');
