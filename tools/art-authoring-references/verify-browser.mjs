import fs from 'node:fs';import path from 'node:path';import {withArtReview,projectRoot} from '../art-review-browser.mjs';
await withArtReview('Reference fixture GPU retirement with three real borrowed goat poses and a throwing/reentrant floor observer',async({page,baseURL})=>{
 await page.goto(baseURL+'/tools/art-authoring-references/viewer.html?mode=negative');await page.waitForFunction(()=>window.artReferences?.ready);
 const proof=await page.evaluate(()=>{
  const r=window.artReferences,count=()=>r.views.map(v=>({geometries:v.renderer.info.memory.geometries,textures:v.renderer.info.memory.textures})),before=count(),cameras=r.facts.map(f=>f.camera);
  if(cameras.some(c=>JSON.stringify(c)!==JSON.stringify(cameras[0])))throw Error('Control cameras differ');
  if(JSON.stringify(r.facts.map(f=>f.bench.constructionPass))!==JSON.stringify([true,false,false]))throw Error('Negative controls failed to distinguish construction');
  if(r.facts.some(f=>JSON.stringify(f.native)!==JSON.stringify(r.facts[0].native)))throw Error('Player pose/scale differs across controls');
  let late=0;const floor=r.views[0].world.getObjectByName('review floor').geometry;floor.addEventListener('dispose',()=>{r.retire();throw Error('bounded reference observer');});floor.addEventListener('dispose',()=>late++);
  const messages=[];function collect(error){if(error instanceof AggregateError)for(const e of error.errors)collect(e);else messages.push(error.message);}
  try{r.retire();}catch(error){collect(error);}r.retire();const after=count();if(messages.length!==1||messages[0]!=='bounded reference observer'||late!==1||r.restorations.length!==3||r.restorations.some(x=>!x.restored)||after.some(c=>c.geometries||c.textures))throw Error('Reference cleanup/borrowed restoration failed: '+JSON.stringify({before,after,messages,late,restorations:r.restorations}));
  return {before,after,reportedObserverErrors:messages,laterListenerCalls:late,restorations:r.restorations,negativeConstruction:[true,false,false],identicalControlCameras:true,identicalPlayerPoseAcrossControls:true,acceptedAssetScale:1};
 });
 await page.goto(baseURL+'/tools/art-authoring-references/viewer.html?mode=game');await page.waitForFunction(()=>window.artReferences?.ready);
 const cameraProof=await page.evaluate(()=>{const r=window.artReferences,v=r.views[0],c=v.lastCamera,d=Math.hypot(c.position.x,c.position.z);if(c!==v.camera||!c.isPerspectiveCamera||Math.abs(d-11)>1e-10)throw Error('Actual game render camera differs from declared perspective/distance');const result={actualRenderUsedDeclaredCamera:true,cameraType:c.type,horizontalDistanceM:d,position:c.position.toArray(),fovDegrees:c.fov,actorScale:1};r.retire();if(r.restorations.some(r=>!r.restored))throw Error('Game fixture failed restoration');return result;});
 fs.writeFileSync(path.join(projectRoot,'docs/reviews/art-authoring-references/resource-review.json'),JSON.stringify({source:true,actualNativeModelAndPaint:true,...proof,gameCamera:cameraProof},null,2)+'\n');
},{source:true,output:'art-authoring-reference-review',owner:'01a18109-8bdd-73a2-b61a-3d2cd8f8fcb3',timeoutMs:120000});
console.log('Actual reference instances retired to zero GPU geometry/texture counts; borrowed poses restored despite a throwing/reentrant observer.');
