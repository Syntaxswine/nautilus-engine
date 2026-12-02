import {createExtendedWorldDocument} from './world-document.js';
import {createAuthoringRegistry,authoringTemplates,authoringWorkflows} from './registry.js';
import {lookupAuthoringAssets,authoringAsset,assetReference} from './discovery.js';
import {openAuthoringProject,serializeAuthoringProject,authoringCandidate,authoringInputKey} from './recipe.js';
import {checkAuthoringProject} from './checks.js';
import {openWorkflowDraft,dispatchWorkflowCommand} from './knowledge.js';
import {plain,fields,copy,canonical,insist,outcome,failureDetails} from './data.js';
const cancellation=()=>Object.assign(new Error('Authoring preparation cancelled; accepted source is unchanged.'),{code:'AUTHORING_CANCELLED'});
function abortable(promise,signal,retireLate){
 return new Promise((resolve,reject)=>{let settled=false;const stop=()=>{if(!settled){settled=true;reject(cancellation());}};signal.addEventListener('abort',stop,{once:true});if(signal.aborted)stop();
  Promise.resolve(promise).then(value=>{signal.removeEventListener('abort',stop);if(settled||signal.aborted){retireLate(value);return;}settled=true;resolve(value);},error=>{signal.removeEventListener('abort',stop);if(!settled){settled=true;reject(error);}});
 });
}
// One recipe session. Native-height source/history stays in the existing retained
// document; equipment owns only its visual recipe history, never game inventory.
export function createAuthoringSession({project,registry=createAuthoringRegistry(),worldDocument,prepare=async()=>null,cancelPreparation=()=>{},measure=null,onChange=()=>{},maxHistory=32}={}){
 let current=openAuthoringProject(project,registry),closed=false,notifying=false,generation=0,checkEpoch=0,pending=null,acceptedVisual=null,controller=null,inflight=Promise.resolve(),lastChecks=null,reportRevision=-1,errors=[],revision=0,past=[],future=[];
 const profile=current.recipe.profile.id,isWorld=profile==='visual-prop-v1',ownsWorld=isWorld&&!worldDocument,document=isWorld?(worldDocument||createExtendedWorldDocument(current.world)):null;
 insist(Number.isInteger(maxHistory)&&maxHistory>=1&&maxHistory<=128,'AUTHORING_HISTORY','','Choose a bounded recipe history.');
 if(document)insist(canonical(document.snapshot())===canonical(current.world),'AUTHORING_WORLD_MISMATCH','','Bind the existing document with the same complete source world.');
 const note=e=>{errors.push(failureDetails(e).message.slice(0,512));errors=errors.slice(-32);};
 const retire=handle=>{try{handle?.dispose?.();}catch(error){note(error);}};
 const changed=()=>{lastChecks=null;checkEpoch++;if(notifying)return;notifying=true;try{onChange();}catch(error){note(error);}finally{notifying=false;}};
 function derive(project,world){
  const p=copy(project);p.world=world;const c=p.recipe.configuration,entity=world.entities.find(e=>e.id===c.instanceId);
  if(entity?.kind==='content'&&entity.content.id.startsWith('nautilus:wooden-bench:')){const a=authoringAsset('shared:'+entity.content.id);p.recipe.asset=assetReference(a.key);c.finish=a.metadata.finish;c.floorId=entity.floorId;c.position={x:entity.position.x,y:entity.position.y};c.quarterTurns=((Math.round(entity.yawRadians/(Math.PI/2))%4)+4)%4;}
  return p;
 }
 const snapshot=()=>document?derive(current,document.snapshot()):copy(current);
 const sourceRevision=()=>document?document.revision:revision;
 const clearPreview=()=>{const old=pending;pending=null;document?.cancelPreview();retire(old?.visual);};
 function abort(){const mine=++generation;controller?.abort();try{cancelPreparation();}catch(error){note(error);}clearPreview();changed();return mine;}
 function ready(handle,mine){insist(!closed&&mine===generation&&!controller?.signal.aborted,'AUTHORING_CANCELLED','','The candidate is no longer current.');const allowed=handle?.canCommit?.()!==false;insist(allowed&&!closed&&mine===generation&&!controller?.signal.aborted,'AUTHORING_CANCELLED','','A callback cancelled or superseded this candidate.');}
 function activate(handle){try{handle?.activate?.();}catch(error){note(error);}}
 async function prepareChange(value,opening){
  const mine=abort(),previous=inflight;
  const work=(async()=>{await previous.catch(()=>{});insist(!closed&&mine===generation,'AUTHORING_CANCELLED','','A newer operation superseded this candidate.');
   const proposed=openAuthoringProject(value,registry);insist(proposed.recipe.profile.id===profile,'AUTHORING_ROUTE_MISMATCH','/recipe/profile','Open the explicit other editor route; this retained session keeps its own profile.');
   const baseRevision=sourceRevision();if(document&&!opening)insist(canonical(proposed.world)===canonical(document.snapshot()),'AUTHORING_WORLD_STALE','/world','The complete world changed; rebuild the recipe from the retained document.');
   const candidate=opening?{project:proposed,command:null,inputKey:authoringInputKey(proposed,registry)}:authoringCandidate(proposed,registry);controller=new AbortController();let visual;
   try{
    visual=await abortable(prepare(copy(candidate.project),{signal:controller.signal,inputKey:candidate.inputKey}),controller.signal,retire);ready(visual,mine);insist(baseRevision===sourceRevision(),'AUTHORING_WORLD_STALE','','Source changed during preparation.');
    if(opening){
     if(document){const result=document.replace(candidate.project.world);insist(result.ok,result.code||'AUTHORING_OPEN_FAILED','/world',result.message||'The document refused replacement.');for(const error of result.presentationErrors||[])note(error);}
     current=candidate.project;past=[];future=[];revision++;const old=acceptedVisual;acceptedVisual=visual;visual=null;activate(acceptedVisual);retire(old);changed();return{ok:true,revision:sourceRevision(),opened:true};
    }
    let token=mine;if(document){const result=document.preview(candidate.command);insist(result.ok,result.code||'AUTHORING_PREVIEW_FAILED','','The retained document refused this preview: '+(result.message||''));token=result.token;}
    visual?.showPreview?.();ready(visual,mine);pending={project:candidate.project,visual,token,baseRevision,mine,inputKey:candidate.inputKey};visual=null;return{ok:true,token,inputKey:candidate.inputKey,phase:'preview'};
   }catch(error){retire(visual);if(document&&mine===generation)document.cancelPreview();throw error;}
  })();inflight=work;try{return await work;}catch(error){return outcome(error);}
 }
 async function dispatch(input){
  try{
   insist(!closed,'AUTHORING_RETIRED','','The authoring session retired.');const command=plain(input);insist(command&&typeof command.type==='string','AUTHORING_COMMAND','','Choose a supported authoring command.');
   const workflow=dispatchWorkflowCommand(command,registry);if(workflow)return workflow;
   switch(command.type){
    case'lookup':fields(command,['type'],['options']);return{ok:true,assets:lookupAuthoringAssets(command.options||{})};
    case'templates':fields(command,['type'],['profile']);return{ok:true,templates:authoringTemplates(registry,command.profile)};
    case'workflows':fields(command,['type'],['options']);return{ok:true,workflows:authoringWorkflows(registry,command.options||{})};
    case'inspect':fields(command,['type'],['key']);return{ok:true,asset:authoringAsset(command.key||snapshot().recipe.asset.key)};
    case'preview':fields(command,['type','project']);return await prepareChange(command.project,false);
    case'open':fields(command,['type','project']);return await prepareChange(command.project,true);
    case'cancel':fields(command,['type']);abort();await inflight.catch(()=>{});return{ok:true,cancelled:true};
    case'invalidate-checks':fields(command,['type']);lastChecks=null;checkEpoch++;return{ok:true,invalidated:true};
    case'select-instance':{fields(command,['type','id']);insist(document,'AUTHORING_ROUTE_MISMATCH','','Instance selection belongs to the native-height route.');const world=document.snapshot(),entity=world.entities.find(e=>e.id===command.id);insist(entity?.kind==='content'&&entity.content.id.startsWith('nautilus:wooden-bench:'),'AUTHORING_INSTANCE_MISSING','/id','Choose an existing supported bench instance.');abort();await inflight.catch(()=>{});current.recipe.configuration.instanceId=entity.id;current=derive(current,document.snapshot());changed();return{ok:true,project:snapshot()};}
    case'commit':{
     fields(command,['type','token']);const p=pending;insist(p&&p.token===command.token&&p.mine===generation&&p.baseRevision===sourceRevision()&&(!document||document.previewState?.token===p.token),'AUTHORING_PREVIEW_STALE','','Preview the current candidate before committing.');ready(p.visual,p.mine);
     pending=null;
     if(document){let result;try{result=document.commitPreview(p.token);insist(result.ok,result.code||'AUTHORING_COMMIT_FAILED','',result.message||'The retained document refused commit.');}catch(error){retire(p.visual);throw error;}for(const error of result.presentationErrors||[])note(error);}
     else{past.push(copy(current));if(past.length>maxHistory)past.shift();future=[];revision++;}
     pending=null;current=p.project;const old=acceptedVisual;acceptedVisual=p.visual;activate(acceptedVisual);retire(old);changed();return{ok:true,committed:true,revision:sourceRevision(),presentationErrors:copy(errors)};
    }
    case'undo':case'redo':{
     fields(command,['type']);abort();await inflight.catch(()=>{});
     if(document){const changedSource=document[command.type]();changed();return{ok:true,changed:changedSource,revision:sourceRevision()};}
     const from=command.type==='undo'?past:future,to=command.type==='undo'?future:past;if(!from.length)return{ok:true,changed:false};const target=copy(from.at(-1)),base=current,historyFrom=from,historyTo=to;
     const result=await prepareChange(target,false);if(!result.ok)return result;const visual=pending.visual;pending=null;historyFrom.pop();historyTo.push(copy(base));current=target;revision++;const old=acceptedVisual;acceptedVisual=visual;activate(visual);retire(old);changed();return{ok:true,changed:true,revision};
    }
    case'checks':{
     fields(command,['type']);const world=document?.previewState?.world,validPending=pending&&(!document||document.previewState?.token===pending.token),project=world?derive(validPending?pending.project:current,world):validPending?pending.project:snapshot(),candidate=authoringCandidate(project,registry),mine=generation,epoch=checkEpoch,base=sourceRevision();let observation;
     if(measure)observation=await measure(copy(candidate.project),{inputKey:candidate.inputKey});insist(mine===generation&&epoch===checkEpoch&&base===sourceRevision(),'AUTHORING_CHECK_STALE','','Source changed while the actual provider was measuring.');const report=checkAuthoringProject(candidate.project,registry,observation?{observation}:{});lastChecks=report;reportRevision=base;return report;
    }
    case'export':fields(command,['type']);return{ok:true,json:serializeAuthoringProject(snapshot(),registry)};
    case'workflow.keep':{fields(command,['type','draft']);const draft=openWorkflowDraft(command.draft);abort();await inflight.catch(()=>{});const next=copy(current),i=next.drafts.findIndex(d=>d.id===draft.id);if(i<0)next.drafts.push(draft);else next.drafts[i]=draft;current=openAuthoringProject(next,registry);changed();return{ok:true,draft:copy(draft)};}
    default:insist(false,'AUTHORING_COMMAND','','Unknown command. Use declared authoring/knowledge commands; notes never execute shell text.');
   }
  }catch(error){return outcome(error);}
 }
 return Object.freeze({dispatch,snapshot,get registry(){return registry;},get worldDocument(){return document;},get state(){const validPending=pending&&(!document||document.previewState?.token===pending.token);return{profile,revision:sourceRevision(),pending:validPending?{token:pending.token,inputKey:pending.inputKey}:null,checks:lastChecks&&reportRevision===sourceRevision()?copy(lastChecks):null,history:document?document.history:{undo:past.length,redo:future.length},retired:closed,presentationErrors:copy(errors)};},async dispose(){if(closed)return;closed=true;abort();await inflight.catch(()=>{});retire(acceptedVisual);acceptedVisual=null;if(ownsWorld)document.dispose();if(errors.length)throw new AggregateError(errors.map(m=>new Error(m)),'Authoring source retired; owned cleanup reported errors.');}});
}
