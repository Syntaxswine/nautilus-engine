import {BenchError} from '../../packages/bench-assets/index.js';
import {benchResourceURLs} from '../../packages/bench-assets/three.js';
import {createBenchPresentation} from './bench-presentation.js';
const aborted=()=>Object.assign(new Error('Bench paint preparation was cancelled.'),{name:'AbortError',code:'BENCH_PREPARATION_CANCELLED'});
const message=error=>{if(typeof error==='string')return error.slice(0,512);try{const value=Object.getOwnPropertyDescriptor(error||{},'message')?.value;return typeof value==='string'?value.slice(0,512):'Bench presentation failed.';}catch{return 'Bench presentation failed.';}};

// One optional editor viewport. The supplied loader transfers its returned/
// successful textures to this owner. No shared texture pool or renderer service.
export function createBenchViewport(THREE,{textureLoader,createRenderer=canvas=>new THREE.WebGLRenderer({canvas,antialias:true}),onStatus=()=>{},referenceFactory=null}={}){
 let current=null,disposed=false,retiring=false,focusId=null,selectedFloor=null,referenceView=0;const history=[],released=new WeakSet();
 const status=(phase,error)=>{try{onStatus(phase,error);}catch(e){if(current)current.errors.push(String(message(e)).slice(0,512));}};
 const release=(record,value)=>{if(!value||released.has(value))return;released.add(value);try{value.dispose();}catch(error){record.errors.push(String(message(error)).slice(0,512));record.failures.push(error);}};
 const own=(record,value)=>{if(value&&!record.owned.includes(value)){if(record.closed)release(record,value);else record.owned.push(value);}return value;};
 const presentation=createBenchPresentation(THREE,{onDraw:()=>draw()});
 function retire(record,reason){
  if(!record||record.closed)return;record.closed=true;if(current===record)current=null;retiring=true;
  record.controller.abort();const work=record.owned.splice(0).reverse();for(const value of work)release(record,value);
  record.phase='retired';const failure=record.failures.length?new AggregateError(record.failures,'Bench retirement failed for '+record.failures.length+' owned cleanup action(s).',{cause:reason}):null;record.reject(failure||reason||aborted());retiring=false;history.push({phase:record.phase,errors:record.errors});while(history.length>32)history.shift();return failure;
 }
 function draw(){
  const record=current;if(!record||record.phase!=='ready'||record.closed)return;
  const shown=presentation.displayed,placements=shown?.model?.placements||[],chosen=placements.find(p=>p.entity.id===focusId)||placements.find(p=>!selectedFloor||p.entity.floorId===selectedFloor.id),entity=chosen?.entity;
  for(const model of shown?.model?.models||[])model.model.root.visible=model.instanceId===entity?.id;
  const x=entity?.position.x??0,y=entity?.position.y??0,h=entity?.position.h??selectedFloor?.elevationM??0;
  record.lastEntityId=entity?.id||null;if(record.reference){record.reference.updateAnchor(entity);record.reference.root.visible=!!entity;}
  record.floor.position.set(x,h-.005,y);record.grid.position.set(x,h+.001,y);
  record.camera.position.set(x+1.35,h+1.12,y-1.65);record.camera.lookAt(x,h+.4,y);
  const width=Math.max(1,record.canvas.clientWidth||300),height=Math.max(1,record.canvas.clientHeight||240);record.renderer.setSize(width,height,false);record.camera.aspect=width/height;record.camera.updateProjectionMatrix();
  if(record.reference&&entity){const chosen=shown.model.models.find(m=>m.instanceId===entity.id),bounds=new THREE.Box3().setFromObject(chosen.model.root).union(record.reference.frameBounds?record.reference.frameBounds():new THREE.Box3().setFromObject(record.reference.root)),center=bounds.getCenter(new THREE.Vector3()),radius=Math.max(.8,bounds.getSize(new THREE.Vector3()).length()/2),fov=Math.atan(Math.tan(record.camera.fov*Math.PI/360)*Math.min(1,record.camera.aspect)),distance=radius/Math.sin(fov)*1.1;record.camera.position.copy(center).add((referenceView===0?new THREE.Vector3(1,.6,-1.3):referenceView===1?new THREE.Vector3(0,.03,-1):new THREE.Vector3(1,.03,0)).applyAxisAngle(new THREE.Vector3(0,1,0),-entity.yawRadians).normalize().multiplyScalar(distance));record.camera.lookAt(center);}
  record.renderer.render(record.scene,record.camera);
 }
 function safeDraw(){try{draw();}catch(error){if(current){current.errors.push(message(error));current.errors.splice(0,Math.max(0,current.errors.length-64));}status('render-error',error);}}
 function ensure(canvas){
  if(disposed)return Promise.reject(new BenchError('BENCH_VIEW_RETIRED','/view','The editor viewport has retired.'));
  if(retiring)return Promise.reject(new BenchError('BENCH_VIEW_BUSY','/view','Finish retiring the cancelled paint generation before retrying.'));
  if(current)return current.promise;
  let resolve,reject;const promise=new Promise((yes,no)=>{resolve=yes;reject=no;}),record={promise,resolve,reject,owned:[],closed:false,phase:'loading',errors:[],failures:[],canvas,texture:null,controller:new AbortController(),reference:null};current=record;
  try{
   record.renderer=own(record,createRenderer(canvas));record.renderer.setPixelRatio(Math.min(canvas.ownerDocument?.defaultView?.devicePixelRatio||1,2));record.renderer.outputColorSpace=THREE.SRGBColorSpace;record.renderer.toneMapping=THREE.ACESFilmicToneMapping;record.renderer.setClearColor(0x34483f);
   record.scene=new THREE.Scene();record.camera=new THREE.PerspectiveCamera(43,1,.01,100);record.scene.add(new THREE.HemisphereLight(0xffefce,0x526349,2.2));const light=new THREE.DirectionalLight(0xffe8c8,3.2);light.position.set(2,5,-4);record.scene.add(light);
   record.floor=new THREE.Mesh(own(record,new THREE.PlaneGeometry(3,3)),own(record,new THREE.MeshStandardMaterial({color:0x65745b,roughness:1})));record.floor.rotation.x=-Math.PI/2;record.scene.add(record.floor);
   record.grid=new THREE.GridHelper(3,3,0x9b9e77,0x536e5c);own(record,record.grid.geometry);for(const material of Array.isArray(record.grid.material)?record.grid.material:[record.grid.material])own(record,material);record.scene.add(record.grid);
   status('loading');
   const loaded=async texture=>{
    if(record.closed||current!==record){release(record,texture);return;}
    try{
     if(!texture?.isTexture)throw Error('The paint loader must transfer a Texture.');
     own(record,texture);record.texture=texture;texture.colorSpace=THREE.SRGBColorSpace;
     const material=own(record,new THREE.MeshStandardMaterial({map:texture,color:0xffffff,roughness:.92}));
     // Check the owned renderer before publishing its material binding. The
     // accepted source is still unchanged and bench content remains disabled.
     record.renderer.setSize(Math.max(1,canvas.clientWidth||300),Math.max(1,canvas.clientHeight||240),false);record.camera.position.set(1.35,1.12,-1.65);record.camera.lookAt(0,.4,0);record.renderer.render(record.scene,record.camera);
     if(referenceFactory){const reference=await referenceFactory({renderer:record.renderer,scene:record.scene,signal:record.controller.signal});if(record.closed||current!==record){release(record,reference);return;}record.reference=own(record,reference);}
     presentation.bind({scene:record.scene,woodMaterial:material});record.phase='ready';resolve();status('ready');
    }catch(error){retire(record,error);status('error',error);}
   };
   const failed=error=>{if(record.closed||current!==record)return;const failure=error instanceof Error?error:Error('The bench paint could not load.');retire(record,failure);status('error',failure);};
   if(textureLoader)own(record,textureLoader.load(benchResourceURLs().wood,loaded,undefined,failed));
   else{
    // The editor owns the native image input as well as its Texture. Disposing
    // only a Texture does not cancel an ImageLoader request; a held input can
    // then obstruct a same-URL retry. Detach that input before acquisition can
    // resume. This is local preparation, with no cache or shared loader owner.
    const image=canvas.ownerDocument.createElement('img'),texture=own(record,new THREE.Texture(image));let pending=true;
    const detach=()=>{image.removeEventListener('load',success);image.removeEventListener('error',failure);};
    const success=()=>{if(!pending)return;pending=false;detach();texture.needsUpdate=true;loaded(texture);};
    const failure=()=>{if(!pending)return;pending=false;detach();failed(Error('The bench paint could not load.'));};
    texture.addEventListener('dispose',()=>{if(pending){pending=false;detach();image.removeAttribute('src');}});
    image.addEventListener('load',success);image.addEventListener('error',failure);image.src=benchResourceURLs().wood;
   }
  }catch(error){retire(record,error);status('error',error);}
  return promise;
 }
 return Object.freeze({presentation,ensure,
  measure(project,context){const record=current,id=project.recipe.configuration.instanceId,shown=presentation.displayed,model=shown?.model?.models.find(m=>m.instanceId===id);if(!record||record.phase!=='ready'||!record.reference||!model||record.lastEntityId!==id)throw new BenchError('AUTHORING_REFERENCE_UNAVAILABLE','/reference','Preview/select the actual recipe bench with the native reference provider before measuring it.');return record.reference.measure(project,{...context,assetRoot:model.model.root});},
  cancel(){if(current?.phase==='loading'){const failure=retire(current,aborted());status('cancelled',failure);if(failure)throw failure;return true;}return false;},
  turnReference(){referenceView=(referenceView+1)%3;safeDraw();return['three-quarter','front','side'][referenceView];},
  focus(id,floor){focusId=id;selectedFloor=floor;safeDraw();},draw:safeDraw,
  snapshot(){const shown=presentation.displayed;return {phase:current?.phase||'idle',retired:disposed,view:presentation.snapshot(),focusId,paint:current?.texture?{width:current.texture.image?.width||0,height:current.texture.image?.height||0,url:benchResourceURLs().wood}:null,models:(shown?.model?.models||[]).map(({instanceId,model})=>({instanceId,content:model.root.userData.content,position:model.root.position.toArray(),rotationY:model.root.rotation.y,parts:Object.keys(model.parts),materialColor:model.root.children[0].material.color.getHex(),textureUUID:model.root.children[0].material.map.uuid})),errors:[...(current?.errors||[]),...history.flatMap(r=>r.errors)]};},
  dispose(){if(disposed)return;disposed=true;const errors=[];try{presentation.dispose();}catch(error){errors.push(error);}if(current){const failure=retire(current,aborted());if(failure)errors.push(failure);}if(errors.length)throw new AggregateError(errors,'Bench model retirement failed; viewport resources were still drained.');}
 });
}
