import {openWorld} from '../world-core/index.js';
import {benchAsset,inspectBenchWorld} from '../bench-assets/index.js';
import {validateEquipment} from '../melee-core/equipment.js';
import {openWorkflowDraft,workflowReference} from './knowledge.js';
import {authoringAsset,assetReference,resolveAssetReference,AUTHORING_PROFILES} from './discovery.js';
import {resolveRegistryReference,registryReference} from './registry.js';
import {AUTHORING_CONTRACT,plain,fields,text,id,integer,finite,copy,digest,insist} from './data.js';
const quarters=[0,Math.PI/2,Math.PI,-Math.PI/2];
function slot(value,path){if(value===null)return null;fields(value,['asset','finish'],[],path);const a=resolveAssetReference(value.asset,path+'/asset');insist(a.provider==='equipment','AUTHORING_EQUIPMENT',path,'Use actual public fantasy equipment.');insist(a.metadata.finishes.includes(value.finish),'AUTHORING_FINISH',path+'/finish','Choose a declared finish.');return a;}
export function openAuthoringProject(input,registry){
 const p=plain(input);fields(p,['kind','version','id','name','recipe','world','drafts']);insist(p.kind===AUTHORING_CONTRACT.projectKind&&p.version===1,'AUTHORING_PROJECT_VERSION','/version','Use the version-one optional authoring project.');id(p.id,'/id');text(p.name,'/name',160);
 const r=p.recipe;fields(r,['profile','asset','decision','template','checkProfile','reference','referenceNotices','body','configuration','workflows']);fields(r.profile,['id','version']);const profile=AUTHORING_PROFILES[r.profile.id];insist(profile&&r.profile.version===profile.version,'AUTHORING_PROFILE','/recipe/profile','Choose a supported exact profile.');const a=resolveAssetReference(r.asset);
 insist(a.profiles.includes(profile.id),'AUTHORING_TARGET_UNSUPPORTED','/recipe/asset','This asset has no provider for the selected authoring profile; keep its existing library route.');fields(r.decision,['kind','reason']);insist(['reuse','adapt','create'].includes(r.decision.kind),'AUTHORING_DECISION','/recipe/decision','Choose reuse, adapt or create a template-based instance/configuration.');text(r.decision.reason,'/recipe/decision/reason',500);
 const template=resolveRegistryReference(registry,'templates',r.template),checks=resolveRegistryReference(registry,'checkProfiles',r.checkProfile),reference=resolveRegistryReference(registry,'references',r.reference);
 insist(digest(r.referenceNotices)===digest(reference.limits),'AUTHORING_REFERENCE_NOTICES','/recipe/referenceNotices','Preserve the selected reference coverage and unresolved warnings in exports.');
 insist([template,checks,reference].every(v=>v.profile===profile.id)&&template.checkProfile.id===checks.id&&template.checkProfile.version===checks.version&&template.reference.id===reference.id&&template.reference.version===reference.version,'AUTHORING_TEMPLATE_PROFILE','/recipe/template','Bind this template to its actual check/reference profile.');
 const body=resolveAssetReference(r.body,'/recipe/body');insist(body.provider==='native'&&reference.bodyModels.includes(body.id)&&(!template.constraints.bodyModels||template.constraints.bodyModels.includes(body.id)),'AUTHORING_BODY','/recipe/body','Use the declared actual native player without rescaling.');
 if(template.constraints.allowedDecisions)insist(template.constraints.allowedDecisions.includes(r.decision.kind),'AUTHORING_DECISION','/recipe/decision','The selected template does not support that decision.');
 if(p.world!==null)p.world=openWorld(p.world);const c=r.configuration;
 if(profile.id==='visual-prop-v1'){
  insist(p.world!==null,'AUTHORING_WORLD_REQUIRED','/world','Preserve the complete native-height world for this route.');fields(c,['instanceId','floorId','position','quarterTurns','finish']);id(c.instanceId,'/configuration/instanceId');id(c.floorId,'/configuration/floorId');fields(c.position,['x','y']);finite(c.position.x,'/configuration/position/x',0);finite(c.position.y,'/configuration/position/y',0);integer(c.quarterTurns,'/configuration/quarterTurns',0,3);insist(c.finish===a.metadata.finish,'AUTHORING_FINISH','/configuration/finish','The bench finish must match its explicit content ID.');
  const floor=p.world.floors.find(f=>f.id===c.floorId);insist(floor,'AUTHORING_FLOOR_MISSING','/configuration/floorId','Choose an existing working floor.');inspectBenchWorld(p.world);
 }else{
  fields(c,['main','off','articulation','pose']);const main=slot(c.main,'/configuration/main'),off=slot(c.off,'/configuration/off');
  validateEquipment({main:main?{id:main.id,version:1}:null,off:off?{id:off.id,version:1}:null});insist([main?.key,off?.key].includes(a.key),'AUTHORING_CANDIDATE_MISMATCH','/recipe/asset','Measure/preview the selected asset, not a separate baseline.');
  insist(body.id==='goat','AUTHORING_BODY','/recipe/body','The existing held-pose provider supports the actual standing goat only.');fields(c.articulation,['draw','loaded']);finite(c.articulation.draw,'/configuration/articulation/draw',0,1);insist(typeof c.articulation.loaded==='boolean','AUTHORING_ARTICULATION','/configuration/articulation/loaded','Use a boolean loaded state.');
  insist(main?.metadata.articulation.fields.draw||c.articulation.draw===0&&!c.articulation.loaded,'AUTHORING_ARTICULATION','/configuration/articulation','Static/empty hands have no draw/load articulation.');
  fields(c.pose,['phase','progress','mode','guard','headingDeg']);insist(['idle','windup','impact','recovery'].includes(c.pose.phase)&&['slash','thrust','heavy-blunt'].includes(c.pose.mode),'AUTHORING_POSE','/configuration/pose','Use an existing held-pose reference sample.');finite(c.pose.progress,'/configuration/pose/progress',0,1);finite(c.pose.headingDeg,'/configuration/pose/headingDeg',-180,180);insist(typeof c.pose.guard==='boolean'&&(!c.pose.guard||off),'AUTHORING_POSE','/configuration/pose/guard','A shield pose requires an actual off-hand shield.');
 }
 insist(Array.isArray(r.workflows)&&r.workflows.length<=16,'AUTHORING_WORKFLOW','/recipe/workflows','Choose a bounded list of established method references.');
 for(const ref of r.workflows){fields(ref,['id','revision','digest']);const w=registry.workflows.find(w=>w.id===ref.id&&w.revision===ref.revision);insist(w,'AUTHORING_WORKFLOW_MISSING','/recipe/workflows','The referenced method revision is unavailable.');insist(digest(w)===ref.digest,'AUTHORING_WORKFLOW_STALE','/recipe/workflows','The selected method content changed; inspect its current reference.');}
 insist(Array.isArray(p.drafts)&&p.drafts.length<=AUTHORING_CONTRACT.maxDrafts,'AUTHORING_DRAFT_LIMIT','/drafts','Keep at most sixteen local notes.');p.drafts=p.drafts.map(openWorkflowDraft);return p;
}
export function createAuthoringProject(options={},registry){
 const o=plain(options);fields(o,['assetKey'],['id','name','profileId','templateId','templateVersion','world','configuration','decision','bodyKey']);if(o.templateVersion!==undefined)integer(o.templateVersion,'/templateVersion');let{id:projectId='asset-project',name='Asset authoring',assetKey,profileId,templateId,templateVersion,world=null,configuration,decision={kind:'reuse',reason:'Reuse the existing supported asset and its declared constraints.'},bodyKey='native:goat'}=o;
 const a=authoringAsset(assetKey),profile=profileId||a.profiles[0],template=registry.templates.find(t=>t.profile===profile&&(!templateId||t.id===templateId)&&(templateVersion===undefined||t.version===templateVersion));insist(template,'AUTHORING_TEMPLATE_MISSING','/template','No accepted template is loaded for this profile.');const checks=registry.checkProfiles.find(c=>c.id===template.checkProfile.id&&c.version===template.checkProfile.version),reference=registry.references.find(c=>c.id===template.reference.id&&c.version===template.reference.version);
 if(configuration===undefined){if(profile==='visual-prop-v1'){const w=openWorld(world),floor=w.floors[0];configuration={instanceId:'bench-1',floorId:floor.id,position:{x:Math.min(2,w.bounds.widthM/2),y:Math.min(2,w.bounds.depthM/2)},quarterTurns:0,finish:a.metadata.finish};}else{const held={asset:assetReference(a.key),finish:'standard'},off=a.constraints.handUse.slot==='off';configuration={main:off?null:held,off:off?held:null,articulation:{draw:0,loaded:false},pose:{phase:'idle',progress:0,mode:'slash',guard:false,headingDeg:0}};}}
 const workflows=registry.workflows.filter(w=>w.links?.assets?.includes(a.key)||w.links?.profiles?.includes(profile)).map(workflowReference);
 return openAuthoringProject({kind:AUTHORING_CONTRACT.projectKind,version:1,id:projectId,name,recipe:{profile:{id:profile,version:1},asset:assetReference(a.key),decision,template:registryReference(template),checkProfile:registryReference(checks),reference:registryReference(reference),referenceNotices:copy(reference.limits),body:assetReference(bodyKey),configuration,workflows},world,drafts:[]},registry);
}
export const serializeAuthoringProject=(input,registry)=>JSON.stringify(openAuthoringProject(input,registry),null,2);
export function authoringCandidate(input,registry){
 const p=openAuthoringProject(input,registry);let command=null;
 if(p.recipe.profile.id==='visual-prop-v1'){
  const c=p.recipe.configuration,floor=p.world.floors.find(f=>f.id===c.floorId),old=p.world.entities.find(e=>e.id===c.instanceId);
  insist(!old||old.kind==='content'&&old.content.id.startsWith('nautilus:wooden-bench:'),'AUTHORING_INSTANCE_COLLISION','/configuration/instanceId','Preserve the surrounding actor/content identity; choose a free bench ID.');
  const asset=benchAsset(p.recipe.asset.key.slice('shared:'.length)),entity={id:c.instanceId,kind:'content',content:{id:asset.id,version:asset.version},floorId:floor.id,position:{x:c.position.x,y:c.position.y,h:floor.elevationM},yawRadians:quarters[c.quarterTurns],supportSurfaceId:old?.supportSurfaceId??null};
  command={type:'put-content',entity};const world=copy(p.world),i=world.entities.findIndex(e=>e.id===entity.id);if(i<0)world.entities.push(entity);else world.entities[i]=entity;p.world=inspectBenchWorld(world).world;
 }
 return{project:p,command,inputKey:authoringInputKey(p,registry)};
}
export function authoringInputs(input,registry){const p=openAuthoringProject(input,registry),r=p.recipe;return{candidate:digest({id:p.id,recipe:r,world:p.world}),profile:copy(r.profile),asset:copy(r.asset),template:copy(r.template),checkProfile:copy(r.checkProfile),body:copy(r.body),reference:copy(r.reference),additionalAssets:r.profile.id==='held-equipment-v1'?[r.configuration.main?.asset,r.configuration.off?.asset].filter(Boolean):[]};}
export const authoringInputKey=(input,registry)=>digest(authoringInputs(input,registry));
