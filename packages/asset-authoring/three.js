// Optional presentation borrows the existing SDK Three/renderer/scene. No clock,
// inventory or game command is created by a reference mesh or grip measurement.
import * as T from '../render-effects/three.js';
import {prepareNativeActor} from '../native-actors/three.js';
import {createNativeMeleeEquipmentView} from '../native-actors/melee-equipment-view.js';
import {createFantasyEquipmentModel} from '../fantasy-equipment-art/three.js';
import {createOwnedCleanup} from '../native-actors/owned-cleanup.js';
import {authoringCandidate,authoringInputKey,authoringInputs} from './recipe.js';
import {resolveRegistryReference} from './registry.js';
import {plain,copy,digest,insist} from './data.js';
import {applySeatedReference} from './reference-seated-reference.js';
import {nativeMeasurements} from './reference-native-measure.js';
import {inspectBenchReference} from './reference-bench-checks.js';
import {seatedFitFacts} from './reference-fit-facts.js';
function nativeFrame(THREE,scene){scene.updateWorldMatrix(true,false);const identity=new THREE.Matrix4();insist(scene.matrixWorld.elements.every((v,i)=>Math.abs(v-identity.elements[i])<1e-9),'AUTHORING_REFERENCE_FRAME','','Use an untransformed host scene in the declared native-metre frame; references are dedicated paused previews.');return true;}

export function measureNativeMesh(THREE,root){
 insist(root instanceof THREE.Object3D,'AUTHORING_MEASUREMENT','','Use the actual supplied native object.');root.updateWorldMatrix(true,true);const inverse=root.matrixWorld.clone().invert(),box=new THREE.Box3(),point=new THREE.Vector3();let vertices=0;
 root.traverse(node=>{
  if(!node.isMesh||!node.geometry?.attributes.position)return;
  for(let p=node;p&&p!==root;p=p.parent)if(!p.visible)return;
  if(node.isSkinnedMesh)node.skeleton.update();const attribute=node.geometry.attributes.position;insist(vertices+attribute.count<=500000,'AUTHORING_MEASUREMENT_LIMIT','','This reference profile measures at most 500,000 vertices.');
  const matrix=inverse.clone().multiply(node.matrixWorld);for(let i=0;i<attribute.count;i++){node.getVertexPosition(i,point);point.applyMatrix4(matrix);insist([point.x,point.y,point.z].every(Number.isFinite),'AUTHORING_MEASUREMENT','','The actual provider returned a non-finite vertex.');box.expandByPoint(point);}vertices+=attribute.count;
 });
 insist(vertices>0&&!box.isEmpty(),'AUTHORING_MEASUREMENT','','The actual selected model has no measurable native mesh.');return{bounds:{min:box.min.toArray(),max:box.max.toArray()},scale:root.getWorldScale(new THREE.Vector3()).toArray(),vertices};
}
const confirmed=(id,revision=0)=>({actorId:id,revision,position:{x:0,y:0,h:0},mode:'on-foot'});
const emptyFrame=id=>({actorId:id,actionId:null,headingDeg:0,equipment:{main:null,off:null},phase:'idle',progress:0,pose:'slash',guard:false,articulation:{draw:0,loaded:false}});
function frameFor(project,id){const c=project.recipe.configuration;return{actorId:id,actionId:null,headingDeg:c.pose.headingDeg,equipment:{main:c.main?{id:c.main.asset.key.slice('equipment:'.length),version:1}:null,off:c.off?{id:c.off.asset.key.slice('equipment:'.length),version:1}:null},phase:c.pose.phase,progress:c.pose.progress,pose:c.pose.mode,guard:c.pose.guard,articulation:copy(c.articulation)};}
function ruler(THREE,cleanup,height){
 const positions=[];for(let h=0;h<=Math.ceil(height*10)/10+.0001;h+=.1){const width=Math.abs(h-Math.round(h))<1e-5?.14:.06;positions.push(0,h,0,width,h,0);}positions.push(0,0,0,0,height,0);
 const geometry=cleanup.own(new THREE.BufferGeometry());geometry.setAttribute('position',new THREE.Float32BufferAttribute(positions,3));const material=cleanup.own(new THREE.LineBasicMaterial({color:0xe6d29b}));const line=new THREE.LineSegments(geometry,material);line.name='Native metre ruler · 0.1 m marks';return line;
}
// Equipment handles are new detached candidates. The caller's session owns
// source commit/history; this stage owns only native/reference allocations.
export function createEquipmentAuthoringStage(THREE,{renderer,scene,registry,onDraw=()=>{},fetchResource=globalThis.fetch,resourceURL=url=>url}={}){
 insist(THREE.Object3D===T.Object3D&&THREE.WebGLRenderer===T.WebGLRenderer&&renderer instanceof T.WebGLRenderer&&scene instanceof T.Scene,'AUTHORING_SHARED_RENDERER','','Supply the host existing Nautilus Three renderer and scene.');
 nativeFrame(THREE,scene);
 const records=new Set(),pendingControllers=new Set();let retired=false,current=null,preview=null;
 function notify(){onDraw();}
 function release(r){if(r.closed)return;r.closed=true;records.delete(r);if(preview===r){preview=null;if(current)current.root.visible=true;}if(current===r)current=null;r.cleanup.dispose();}
 return Object.freeze({
  async prepare(input,{signal,inputKey}={}){
   insist(!retired,'AUTHORING_RENDERER_RETIRED','','The borrowed reference stage retired.');const candidate=authoringCandidate(input,registry),project=candidate.project,key=authoringInputKey(project,registry);insist(project.recipe.profile.id==='held-equipment-v1','AUTHORING_RENDER_PROFILE','','Use the explicit equipment authoring route.');insist(!inputKey||inputKey===key,'AUTHORING_OBSERVATION_STALE','','Prepare the actual current candidate.');
   const controller=new AbortController(),cancel=()=>controller.abort();if(signal?.aborted)cancel();else signal?.addEventListener('abort',cancel,{once:true});pendingControllers.add(controller);
   const cleanup=createOwnedCleanup('Authoring reference cleanup failed.'),root=new THREE.Group(),record={root,cleanup,closed:false,inputKey:key,project};records.add(record);root.visible=false;root.name='Equipment authoring candidate';cleanup.defer(()=>root.removeFromParent());let actor,native,bodyFacts,presentation=emptyFrame('authoring-player');const models=new Map();
   try{
    native=await prepareNativeActor({renderer,model:'goat',actorId:'authoring-player',motion:'neutral-only',roles:['idle','walk'],signal:controller.signal,fetchResource,resourceURL});cleanup.defer(()=>actor?actor.dispose():native.dispose());insist(!controller.signal.aborted&&!retired&&!record.closed,'AUTHORING_CANCELLED','','Reference preparation was cancelled.');
    actor=createNativeMeleeEquipmentView({native,actorId:'authoring-player',readPresentation:()=>presentation,createModel:(namespace,{id})=>{const slot=[project.recipe.configuration.main,project.recipe.configuration.off].find(v=>v&&v.asset.key==='equipment:'+id);insist(slot,'AUTHORING_CANDIDATE_MISMATCH','','No declared selected model exists for this native hand.');const model=createFantasyEquipmentModel(namespace,{id,finish:slot.finish});models.set(id,model);return model;}});
    actor.setActive(true);actor.updateConfirmed(confirmed('authoring-player'));bodyFacts=measureNativeMesh(THREE,actor.root);presentation=frameFor(project,'authoring-player');actor.updateConfirmed(confirmed('authoring-player',1));root.add(actor.root);root.add(ruler(THREE,cleanup,bodyFacts.bounds.max[1]-bodyFacts.bounds.min[1]));root.children.at(-1).position.set(-.6,0,-.3);scene.add(root);
    const ready=()=>!retired&&!record.closed&&!controller.signal.aborted&&nativeFrame(THREE,scene);
    insist(ready(),'AUTHORING_CANCELLED','','Reference retired during attachment.');
    const handle=Object.freeze({root,canCommit:ready,showPreview(){insist(ready(),'AUTHORING_CANCELLED','','The prepared reference is stale.');preview=record;if(current)current.root.visible=false;root.visible=true;notify();},activate(){insist(ready(),'AUTHORING_CANCELLED','','The prepared reference is stale.');const old=current;current=record;preview=null;if(old)old.root.visible=false;root.visible=true;notify();},measure(){insist(ready(),'AUTHORING_MEASUREMENT','','The actual candidate retired.');const modelFacts=[project.recipe.configuration.main,project.recipe.configuration.off].filter(Boolean).map(slot=>{const model=models.get(slot.asset.key.slice('equipment:'.length));insist(model,'AUTHORING_CANDIDATE_MISMATCH','','The selected actual model was not instantiated.');const measured=measureNativeMesh(THREE,model.root);return{asset:copy(slot.asset),bounds:measured.bounds,scale:measured.scale};});return{kind:'nautilus-authoring-observation',version:1,inputKey:key,provider:'held-equipment-v1',models:modelFacts,body:{asset:copy(project.recipe.body),bounds:bodyFacts.bounds,scale:bodyFacts.scale,pose:'standing-native-rest'},reference:{...copy(project.recipe.reference),available:true,gripErrorM:actor.readPresentation()?.gripErrorM??null,poses:['standing','held-reference']}};},dispose(){if(record.closed)return;release(record);notify();}});record.observe=handle.measure;return handle;
   }catch(error){const errors=[error];controller.abort();try{release(record);}catch(e){errors.push(e);}if(errors.length>1)throw new AggregateError(errors,'Equipment reference preparation/rollback failed.');throw error;}
   finally{pendingControllers.delete(controller);signal?.removeEventListener('abort',cancel);}
  },
  measure(input,{inputKey}={}){const shown=preview||current;insist(shown&&!shown.closed&&shown.inputKey===inputKey,'AUTHORING_OBSERVATION_STALE','','Measure the actual displayed current candidate.');return shown.observe();},
  get displayed(){return preview||current;},
  dispose(){if(retired)return;retired=true;for(const controller of pendingControllers)controller.abort();const errors=[];for(const r of[...records])try{release(r);}catch(e){errors.push(e);}if(errors.length)throw new AggregateError(errors,'Reference stage retired with owned cleanup failures; borrowed host services survive.');}
 });
}

// Native-height host extension: borrow its actual selected bench model, renderer
// and scene. The calibrated seated declaration is accepted registry content.
export async function prepareBenchAuthoringReferences(THREE,{renderer,scene,registry,reference,body,signal,fetchResource=globalThis.fetch,resourceURL=url=>url}={}){
 insist(THREE.Object3D===T.Object3D&&THREE.WebGLRenderer===T.WebGLRenderer&&renderer instanceof T.WebGLRenderer&&scene instanceof T.Scene,'AUTHORING_SHARED_RENDERER','','Supply the native-height host existing Nautilus Three renderer and scene.');
 nativeFrame(THREE,scene);
 const definition=resolveRegistryReference(registry,'references',reference);insist(body.key==='native:goat','AUTHORING_REFERENCE_BODY','','This first reference provider uses the actual Night Ledger standing goat.');
 const cleanup=createOwnedCleanup('Bench/player reference cleanup failed.'),group=new THREE.Group();group.name='Actual native player comparison';group.visible=false;cleanup.defer(()=>group.removeFromParent());const views=[];let standingFacts=null,hasSeated=false;
 try{
  for(const name of['standing','seated-reference']){
   if(name==='seated-reference'&&!definition.pose)continue;let frame=emptyFrame('bench-reference-'+name);const native=await prepareNativeActor({renderer,model:'goat',actorId:frame.actorId,motion:'neutral-only',roles:['idle','walk'],signal,fetchResource,resourceURL});let view;cleanup.defer(()=>view?view.dispose():native.dispose());view=createNativeMeleeEquipmentView({native,actorId:frame.actorId,readPresentation:()=>frame,createModel:createFantasyEquipmentModel});view.setActive(true);view.updateConfirmed(confirmed(frame.actorId));
   if(name==='standing')standingFacts=measureNativeMesh(THREE,view.root);else{const borrowed=applySeatedReference(native,definition.pose);cleanup.defer(()=>borrowed.restore());hasSeated=true;view.root.position.z=-(definition.fixtures.comparison.seatedReference.actorPosition.x);}
   view.root.rotateY(Math.PI/2);
   insist(!signal?.aborted,'AUTHORING_CANCELLED','','Reference preparation was cancelled.');group.add(view.root);views.push({name,view});
  }
  const line=ruler(THREE,cleanup,standingFacts.bounds.max[1]-standingFacts.bounds.min[1]);line.position.set(-.95,0,-.25);group.add(line);insist(!signal?.aborted,'AUTHORING_CANCELLED','','Reference preparation was cancelled.');scene.add(group);insist(!signal?.aborted,'AUTHORING_CANCELLED','','Reference retired during attachment.');
  return Object.freeze({root:group,frameBounds(){const facts=measureNativeMesh(THREE,group);return new THREE.Box3(new THREE.Vector3(...facts.bounds.min),new THREE.Vector3(...facts.bounds.max)).applyMatrix4(group.matrixWorld);},poses:['standing',...(hasSeated?['seated-reference']:[])],updateAnchor(entity){group.position.set(entity?.position.x??0,entity?.position.h??0,entity?.position.y??0);group.rotation.y=-(entity?.yawRadians??0);const standing=views.find(v=>v.name==='standing');standing.view.root.position.set(-.8,0,-.05);group.updateWorldMatrix(true,true);},measure(project,{assetRoot,inputKey}={}){insist(inputKey===authoringInputKey(project,registry),'AUTHORING_OBSERVATION_STALE','','Measure the actual current project.');insist(assetRoot?.userData?.content?.id===project.recipe.asset.key.slice('shared:'.length),'AUTHORING_CANDIDATE_MISMATCH','','The displayed bench is not the selected edited asset.');const measured=measureNativeMesh(THREE,assetRoot),model={root:assetRoot,parts:Object.fromEntries(assetRoot.children.filter(n=>n.userData.partId).map(n=>[n.userData.partId,n]))},construction=inspectBenchReference(model),seated=views.find(v=>v.name==='seated-reference'),fit=seated?seatedFitFacts(seated.view.root,model,nativeMeasurements(seated.view.root)):null;return{kind:'nautilus-authoring-observation',version:1,inputKey,provider:'visual-prop-v1',models:[{asset:copy(project.recipe.asset),bounds:measured.bounds,scale:measured.scale}],body:{asset:copy(project.recipe.body),bounds:standingFacts.bounds,scale:standingFacts.scale,pose:'standing-native-rest'},reference:{...copy(reference),available:hasSeated,gripErrorM:null,coverage:hasSeated?'partial-seated-reference':'unavailable',construction,fit,poses:['standing',...(hasSeated?['seated-reference']:[])]}};},dispose:()=>cleanup.dispose()});
 }catch(error){const errors=[error];try{cleanup.dispose();}catch(e){errors.push(e);}if(errors.length>1)throw new AggregateError(errors,'Bench reference preparation/rollback failed.');throw error;}
}
