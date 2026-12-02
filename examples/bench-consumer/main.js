import * as THREE from '@nautilus-engine/map-core/render-effects/three';
import {listSharedAssets} from '@nautilus-engine/map-core/assets';
import {inspectBenchWorld} from '@nautilus-engine/map-core/assets/bench';
import {prepareBenchWorld,benchResourceURLs} from '@nautilus-engine/map-core/assets/bench/three';
const $=id=>document.getElementById(id),events=new AbortController(),scene=new THREE.Scene(),camera=new THREE.PerspectiveCamera(43,1,.01,100),renderer=new THREE.WebGLRenderer({canvas:$('scene'),antialias:true});
renderer.setPixelRatio(Math.min(devicePixelRatio,2));renderer.outputColorSpace=THREE.SRGBColorSpace;renderer.toneMapping=THREE.ACESFilmicToneMapping;renderer.setClearColor(0x34483f);scene.add(new THREE.HemisphereLight(0xffefce,0x526349,2.2));const light=new THREE.DirectionalLight(0xffe8c8,3.2);light.position.set(2,5,-4);scene.add(light);
const floor=new THREE.Mesh(new THREE.PlaneGeometry(3,3),new THREE.MeshStandardMaterial({color:0x65745b,roughness:1}));floor.rotation.x=-Math.PI/2;scene.add(floor);const grid=new THREE.GridHelper(3,3,0x9b9e77,0x536e5c);scene.add(grid);
let accepted=null,closed=false,request=0,fileRequest=0,revision=0,paintPromise=null,paint=null,texture=null,rejectPaint=null,selected=null;
const released=new WeakSet(),watchedTextures=new WeakSet(),errors=[],counts={textureDisposals:0,materialDisposals:0,modelGeometryDisposals:0};
const text=error=>{try{const value=Object.getOwnPropertyDescriptor(error||{},'message')?.value;return typeof value==='string'?value:'Consumer preparation failed.';}catch{return 'Consumer preparation failed.';}};
function release(value){if(!value||released.has(value))return;released.add(value);try{value.dispose();}catch(error){errors.push(text(error));}}
function watchTexture(value){if(value&&!watchedTextures.has(value)){watchedTextures.add(value);value.addEventListener('dispose',()=>counts.textureDisposals++);}return value;}
function retire(candidate){try{candidate?.dispose();}catch(error){errors.push(text(error));}}
function draw(){if(closed)return;const placements=accepted?.candidate.placements||[],choice=placements.find(p=>p.entity.id===selected)||placements[0],entity=choice?.entity;for(const entry of accepted?.candidate.models||[])entry.model.root.visible=entry.instanceId===entity?.id;const x=entity?.position.x||0,y=entity?.position.y||0,h=entity?.position.h||0;floor.position.set(x,h-.005,y);grid.position.set(x,h+.001,y);camera.position.set(x+1.35,h+1.12,y-1.65);camera.lookAt(x,h+.4,y);const width=Math.max(1,$('scene').clientWidth),height=Math.max(1,$('scene').clientHeight);renderer.setSize(width,height,false);camera.aspect=width/height;camera.updateProjectionMatrix();renderer.render(scene,camera);$('details').textContent=entity?JSON.stringify({instance:entity,parts:choice.asset.parts.map(p=>p.id),collision:choice.asset.collision,proxyAnchors:accepted.candidate.proxies.length},null,2):'No bench selected.';}
function ensurePaint(){
 if(paint)return Promise.resolve(paint);if(paintPromise)return paintPromise;
 let resolve,reject,returned;const pending=new Promise((yes,no)=>{resolve=yes;reject=no;});paintPromise=pending;rejectPaint=reject;
 const failed=error=>{if(paintPromise!==pending)return;release(returned);texture=null;paintPromise=null;reject(error);};
 try{
  // This host owns the pending input too. Texture disposal alone cannot detach
  // a held ImageLoader request. Clear/unload keeps warm paint; final teardown
  // disposes this Texture and detaches its pending native image before return.
  const image=document.createElement('img');returned=watchTexture(new THREE.Texture(image));texture=returned;let loading=true;
  const detach=()=>{image.removeEventListener('load',loaded);image.removeEventListener('error',failure);};
  const loaded=()=>{if(!loading)return;loading=false;detach();if(closed||paintPromise!==pending){release(returned);return;}try{returned.needsUpdate=true;returned.colorSpace=THREE.SRGBColorSpace;paint=new THREE.MeshStandardMaterial({map:returned,color:0xffffff,roughness:.92});paint.addEventListener('dispose',()=>counts.materialDisposals++);resolve(paint);}catch(error){failed(error);}};
  const failure=()=>{if(!loading)return;loading=false;detach();failed(Error('Accepted wood paint could not load.'));};
  returned.addEventListener('dispose',()=>{if(loading){loading=false;detach();image.removeAttribute('src');}});
  image.addEventListener('load',loaded);image.addEventListener('error',failure);image.src=benchResourceURLs().wood;
 }catch(error){failed(error);}return pending;
}
async function load(input){
 if(closed)return {ok:false,code:'CONSUMER_RETIRED'};const ticket=++request,baseRevision=revision;let candidate,committed=false;
 try{
  const inspected=inspectBenchWorld(input),material=inspected.benches.length?await ensurePaint():undefined;if(closed||ticket!==request||revision!==baseRevision)return {ok:false,code:'STALE_CONSUMER_PREPARATION'};
  candidate=prepareBenchWorld(THREE,inspected.world,{woodMaterial:material});candidate.root.visible=false;scene.add(candidate.root);
  if(closed||ticket!==request||revision!==baseRevision){retire(candidate);return {ok:false,code:'STALE_CONSUMER_PREPARATION'};}
  for(const {model} of candidate.models)for(const mesh of model.root.children)mesh.geometry.addEventListener('dispose',()=>counts.modelGeometryDisposals++);
  const previous=accepted;accepted={world:inspected.world,candidate};candidate.root.visible=true;revision++;committed=true;selected=candidate.placements[0]?.entity.id||null;retire(previous?.candidate);
  $('instance').replaceChildren(...candidate.placements.map(p=>new Option(p.entity.id+' · '+p.asset.finish,p.entity.id)));$('instance').value=selected||'';draw();$('status').textContent='Opened complete world · '+candidate.placements.length+' native bench(es) · other anchors retained as proxies.';
  return {ok:true,revision,presentationErrors:[...errors]};
 }catch(error){if(committed){errors.push(text(error));$('status').textContent='World committed; presentation reported: '+text(error);return {ok:true,revision,presentationErrors:[...errors]};}if(candidate&&accepted?.candidate!==candidate)retire(candidate);if(closed||ticket!==request)return {ok:false,code:'STALE_CONSUMER_PREPARATION'};$('status').textContent=text(error)+' Accepted state retained.';return {ok:false,code:error.code||'CONSUMER_PREPARATION_FAILED',message:text(error)};}
}
function clear(){request++;fileRequest++;const old=accepted;accepted=null;selected=null;revision++;retire(old?.candidate);$('instance').replaceChildren();draw();$('status').textContent='View unloaded. Host paint remains available for another export.';}
function dispose(){if(closed)return {ok:errors.length===0,errors:[...errors]};closed=true;request++;fileRequest++;events.abort();const old=accepted;accepted=null;retire(old?.candidate);rejectPaint?.(Object.assign(Error('Consumer retired during paint preparation.'),{name:'AbortError'}));for(const value of [paint,texture,floor.geometry,floor.material,grid.geometry,...(Array.isArray(grid.material)?grid.material:[grid.material]),renderer])release(value);return {ok:errors.length===0,errors:[...errors],counts:{...counts}};}
async function paintPixels(){if(!texture?.image)return null;const canvas=document.createElement('canvas');canvas.width=texture.image.width;canvas.height=texture.image.height;const context=canvas.getContext('2d');context.drawImage(texture.image,0,0);const data=context.getImageData(0,0,canvas.width,canvas.height).data,hash=[...new Uint8Array(await crypto.subtle.digest('SHA-256',data))].map(v=>v.toString(16).padStart(2,'0')).join('');return {width:canvas.width,height:canvas.height,sha256:hash};}
$('world-file').addEventListener('change',async()=>{const file=$('world-file').files?.[0];if(!file)return;const ticket=++fileRequest;try{if(file.size>8_000_000)throw Error('Choose a bounded world JSON under 8 MB.');const value=await file.text();if(!closed&&ticket===fileRequest)await load(value);}catch(error){$('status').textContent=text(error);}}, {signal:events.signal});$('instance').addEventListener('change',()=>{selected=$('instance').value;draw();},{signal:events.signal});$('clear').addEventListener('click',clear,{signal:events.signal});addEventListener('resize',draw,{signal:events.signal});addEventListener('pagehide',event=>{if(!event.persisted)dispose();},{once:true});
const ready=(async()=>{const name=new URL(location.href).searchParams.get('world');if(!name){draw();return;}const url=new URL(name,location.href);if(url.origin!==location.origin)throw Error('Use a same-host exported world.');const response=await fetch(url);if(!response.ok)throw Error('Exported world could not load.');return load(await response.text());})().catch(error=>{if(!closed)$('status').textContent=text(error);});
window.nautilusBenchConsumer=Object.freeze({ready,load,clear,dispose,paintPixels,read:()=>({world:accepted?structuredClone(accepted.world):null,placements:structuredClone(accepted?.candidate.placements||[]),proxies:structuredClone(accepted?.candidate.proxies||[]),models:(accepted?.candidate.models||[]).map(({instanceId,model})=>({instanceId,content:model.root.userData.content,position:model.root.position.toArray(),rotationY:model.root.rotation.y,parts:Object.keys(model.parts),materialColor:model.root.children[0].material.color.getHex()})),discovery:listSharedAssets({category:'Props'}),revision,closed,counts:{...counts},errors:[...errors],woodURL:benchResourceURLs().wood})});
