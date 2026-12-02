import {authoringCandidate,authoringInputs} from './recipe.js';
import {resolveRegistryReference} from './registry.js';
import {resolveAssetReference} from './discovery.js';
import {plain,fields,finite,copy,digest,insist,outcome} from './data.js';
const vector=(v,path)=>{insist(Array.isArray(v)&&v.length===3,'AUTHORING_OBSERVATION',path,'Use three native coordinates.');v.forEach((n,i)=>finite(n,path+'/'+i));};
function bounds(v,path){fields(v,['min','max']);vector(v.min,path+'/min');vector(v.max,path+'/max');insist(v.min.every((x,i)=>x<=v.max[i]),'AUTHORING_OBSERVATION',path,'Keep ordered native mesh bounds.');}
export function openAuthoringObservation(input,expected){
 const o=plain(input);fields(o,['kind','version','inputKey','provider','models','body','reference']);insist(o.kind==='nautilus-authoring-observation'&&o.version===1,'AUTHORING_OBSERVATION_VERSION','','Use an actual version-one provider observation.');insist(o.inputKey===expected.inputKey,'AUTHORING_OBSERVATION_STALE','/inputKey','The candidate/content/template/check/body/reference inputs changed. Measure the actual current candidate.');
 insist(o.provider===expected.project.recipe.profile.id,'AUTHORING_OBSERVATION_PROVIDER','/provider','Use the matching actual provider.');
 const expectedAssets=expected.project.recipe.profile.id==='visual-prop-v1'?[expected.project.recipe.asset]:expected.inputs.additionalAssets;
 insist(Array.isArray(o.models)&&o.models.length===expectedAssets.length,'AUTHORING_OBSERVATION_MODEL','/models','Measure every actual selected model.');const seen=new Set();
 for(const model of o.models){fields(model,['asset','bounds','scale'],['resources']);const ref=expectedAssets.find(a=>a.key===model.asset?.key);insist(ref&&digest(ref)===digest(model.asset)&&!seen.has(ref.key),'AUTHORING_OBSERVATION_MODEL','/models/asset','The measurement must identify the selected current asset, not a baseline.');seen.add(ref.key);bounds(model.bounds,'/models/bounds');vector(model.scale,'/models/scale');}
 fields(o.body,['asset','bounds','scale','pose']);insist(digest(o.body.asset)===digest(expected.project.recipe.body),'AUTHORING_OBSERVATION_BODY','/body/asset','Measure the selected actual player body.');bounds(o.body.bounds,'/body/bounds');vector(o.body.scale,'/body/scale');insist(o.body.pose==='standing-native-rest','AUTHORING_OBSERVATION_BODY','/body/pose','Keep the measured native rest body distinct from posed bounds.');
 fields(o.reference,['id','version','digest','available','gripErrorM','poses'],['construction','fit','coverage']);const ref=expected.project.recipe.reference;insist(o.reference.id===ref.id&&o.reference.version===ref.version&&o.reference.digest===ref.digest,'AUTHORING_OBSERVATION_REFERENCE','/reference','The selected reference fixture changed.');insist(typeof o.reference.available==='boolean'&&Array.isArray(o.reference.poses)&&o.reference.poses.every(v=>typeof v==='string'),'AUTHORING_OBSERVATION_REFERENCE','/reference','Declare the actual available poses.');if(o.reference.gripErrorM!==null)finite(o.reference.gripErrorM,'/reference/gripErrorM',0,100);return o;
}
function declaredBounds(asset){const b=asset.constraints.nativeBounds;if(!b)return null;return Array.isArray(b.min)?b:{min:[b.min.x,b.min.h,b.min.y],max:[b.max.x,b.max.h,b.max.y]};}
export function checkAuthoringProject(input,registry,{observation}={}){
 try{
  const candidate=authoringCandidate(input,registry),project=candidate.project,inputs=authoringInputs(project,registry),inputKey=digest(inputs),context={project,inputs,inputKey};
  const profile=resolveRegistryReference(registry,'checkProfiles',project.recipe.checkProfile),reference=resolveRegistryReference(registry,'references',project.recipe.reference),body=resolveAssetReference(project.recipe.body);
  const measured=observation===undefined?null:openAuthoringObservation(observation,context);
  const unavailable=label=>({status:'unavailable',message:label+' requires the actual current provider; declared catalogue numbers are not a measurement.'});
  const checks=profile.checks.map(check=>{
   let result;switch(check.capability){
    case'content-identity':case'configuration':result={status:'passed',message:'Exact current content/template/check/reference identities and supported configuration validated.'};break;
    case'collision-role':result={status:'passed',facts:{role:'visual-only',solid:false,support:false,sitting:false},message:'Visual appearance grants no gameplay collider, support or sitting.'};break;
    case'hand-use':result=project.recipe.profile.id==='held-equipment-v1'?{status:'passed',message:'The existing explicit equipment hand/slot definitions accept this configuration; no third hand.'}:{status:'unavailable',message:'Hand-use evaluation belongs to the held-equipment provider.'};break;
    case'mesh-bounds':{
     if(!measured){result=unavailable('Mesh bounds');break;}
     const models=measured.models.map(m=>{const a=resolveAssetReference(m.asset),declared=declaredBounds(a),within=declared&&m.bounds.min.every((n,i)=>n>=declared.min[i]-1e-5)&&m.bounds.max.every((n,i)=>n<=declared.max[i]+1e-5);return{asset:m.asset,measuredBounds:m.bounds,declaredEnvelope:declared,reservedFootprint:a.constraints.reservedFootprint,withinDeclaredEnvelope:!!within};});
     result={status:models.every(m=>m.withinDeclaredEnvelope)?'passed':'error',facts:{models},message:'Actual selected mesh bounds checked against its declared conservative envelope; reserved placement footprint is separate.'};break;
    }
    case'native-scale':case'native-player':{
     if(!measured){result=unavailable('Native asset/player scale');break;}
     const unit=v=>v.every(n=>Math.abs(n-1)<1e-6),height=measured.body.bounds.max[1]-measured.body.bounds.min[1];
     result={status:unit(measured.body.scale)&&measured.models.every(m=>unit(m.scale))&&Math.abs(height-body.constraints.declaredHeightM)<1e-5?'passed':'error',facts:{body:measured.body,actualStandingHeightM:height,declaredNativeHeightM:body.constraints.declaredHeightM,models:measured.models.map(m=>({asset:m.asset,scale:m.scale}))},message:'Actual native player and asset scale measured without resizing a mannequin; measured native rest height must match the selected real body.'};break;
    }
    case'hand-grip':result=!measured||measured.reference.gripErrorM===null?unavailable('Native hand grip'):{status:'measured',facts:{gripErrorM:measured.reference.gripErrorM},message:'Actual native held-pose provider measurement; fit remains a separate review.'};break;
    case'bench-construction':result=!measured?.reference.construction?unavailable('Actual bench construction'):{status:measured.reference.construction.constructionPass===true?'passed':'error',facts:copy(measured.reference.construction),message:'Current model parts measured: six seat/bearer and four seating-side board/post contacts. This grants no collision/support behavior.'};break;
    case'native-seated-reference':result=measured?.reference.available&&measured.reference.poses.includes('seated-reference')?{status:'needs-review',facts:{poses:measured.reference.poses,reference:project.recipe.reference,fit:measured.reference.fit||null,coverage:'partial'},message:'PARTIAL reference only. The walking garment skin intersects the seat; surface fit and sitting clearance remain unresolved. No bench defect or seating pass is established.'}:unavailable('Review-only native seated reference');break;
    case'visual-fit':case'appearance':result={status:'needs-review',message:'Compare the actual edited asset and native player/reference view. Appearance and human fit have not been machine-approved.',criteria:copy(reference.criteria||[])};break;
    default:result={status:'unavailable',message:'No supported evaluator for capability '+check.capability+'. Missing providers/poses are explicit.'};
   }
   return{id:check.id,label:check.label,kind:check.kind,capability:check.capability,...result};
  });
  return{ok:!checks.some(c=>c.status==='error'),kind:'nautilus-authoring-check-report',version:1,scope:'Prepared actual candidate; this report commits no document or gameplay state.',completion:checks.some(c=>c.status==='error')?'incompatible':checks.some(c=>c.status==='unavailable')?'provider-unavailable':checks.some(c=>c.status==='needs-review')?'needs-review':'evaluated',referenceNotices:copy(project.recipe.referenceNotices),inputKey,inputs,checks,unperformedVisualChecks:checks.filter(c=>c.status==='needs-review').map(c=>c.id)};
 }catch(error){return outcome(error);}
}
