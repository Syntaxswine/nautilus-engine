import {plain,fields,text,id,integer,sourceRef,copy,digest,insist,outcome} from './data.js';
import {authoringAsset,AUTHORING_PROFILES} from './discovery.js';
import {AUTHORING_PUBLIC_ENTRIES} from './public-entries.js';
export const WORKFLOW_NOTE_KIND='nautilus-workflow-note';
const list=(v,path,max=32)=>{insist(Array.isArray(v)&&v.length<=max,'WORKFLOW_LIST',path,'Use a bounded list.');return v;};
function note(input,status){
 const n=plain(input);fields(n,['kind','version','id','revision','status','title','purpose','applicability','example','steps','pitfalls','checks','evidence','author','supersedes','limits'],['publicEntry','links']);
 insist(n.kind===WORKFLOW_NOTE_KIND&&n.version===1,'WORKFLOW_VERSION','/version','Use workflow-note version 1.');insist(n.status===status,'WORKFLOW_STATUS','/status','Local drafts cannot claim reviewed registry status.');id(n.id,'/id');integer(n.revision,'/revision',1,65535);
 for(const key of['title','purpose'])text(n[key],'/'+key,key==='title'?160:2000,{empty:true});
 for(const key of['applicability','steps','pitfalls','checks','limits'])for(const [i,v]of list(n[key],'/'+key).entries())text(v,'/'+key+'/'+i,key==='steps'||key==='pitfalls'?2000:400,{empty:false});
 if(n.example!==null)n.example=sourceRef(n.example,'/example');n.evidence=list(n.evidence,'/evidence',16).map((v,i)=>sourceRef(v,'/evidence/'+i));
 fields(n.author,['role','date']);text(n.author.role,'/author/role',80,{empty:true});insist(/^\d{4}-\d{2}-\d{2}$/.test(n.author.date),'WORKFLOW_DATE','/author/date','Use an explicit ISO date.');
 if(n.supersedes!==null){fields(n.supersedes,['id','revision','digest']);id(n.supersedes.id,'/supersedes/id');integer(n.supersedes.revision,'/supersedes/revision',1,65535);insist(/^[a-f0-9]{64}$/.test(n.supersedes.digest),'WORKFLOW_REFERENCE','/supersedes/digest','Keep the exact prior revision reference.');}
 if(n.publicEntry!==undefined)insist(typeof n.publicEntry==='string'&&/^\.\/[a-zA-Z0-9./-]+$/.test(n.publicEntry),'WORKFLOW_ENTRY','/publicEntry','Use a public package entry reference, not executable code.');
 if(n.links!==undefined){fields(n.links,[],['assets','profiles','templates']);for(const [key,values]of Object.entries(n.links)){list(values,'/links/'+key);for(const v of values){if(key==='templates'){fields(v,['id','version']);id(v.id,'/links/templates/id');integer(v.version,'/links/templates/version');}else id(v,'/links/'+key);}}}
 return n;
}
export const openWorkflowDraft=input=>note(input,'draft');
export const openEstablishedWorkflow=input=>note(input,'reviewed-reference');
export function createWorkflowDraft({id:noteId='local.method',authorRole='',date,from=null}={}){
 if(from){const original=openEstablishedWorkflow(from);return openWorkflowDraft({...original,status:'draft',id:noteId,revision:noteId===original.id?original.revision+1:1,author:{role:authorRole,date},supersedes:noteId===original.id?workflowReference(original):null});}
 return openWorkflowDraft({kind:WORKFLOW_NOTE_KIND,version:1,id:noteId,revision:1,status:'draft',title:'',purpose:'',applicability:[],example:null,steps:[],pitfalls:[],checks:[],evidence:[],author:{role:authorRole,date},supersedes:null,limits:[]});
}
export const workflowReference=card=>({id:card.id,revision:card.revision,digest:digest(card)});
export function workflowReferences(note,registry){
 const issues=[];if(note.publicEntry&&!AUTHORING_PUBLIC_ENTRIES.includes(note.publicEntry))issues.push({code:'WORKFLOW_ENTRY_MISSING',path:'/publicEntry',message:'The referenced public entry is unavailable: '+note.publicEntry});for(const key of note.links?.assets||[])try{authoringAsset(key);}catch{issues.push({code:'WORKFLOW_ASSET_MISSING',path:'/links/assets',message:'Referenced asset is unavailable: '+key});}
 for(const profile of note.links?.profiles||[])if(!Object.hasOwn(AUTHORING_PROFILES,profile))issues.push({code:'WORKFLOW_PROFILE_MISSING',path:'/links/profiles',message:'Referenced profile is unavailable: '+profile});
 for(const ref of note.links?.templates||[])if(!registry.templates.some(t=>t.id===ref.id&&t.version===ref.version))issues.push({code:'WORKFLOW_TEMPLATE_MISSING',path:'/links/templates',message:'The exact referenced template is unavailable: '+ref.id});
 return issues;
}
export function validateWorkflowDraft(input,registry){
 try{const n=openWorkflowDraft(input),diagnostics=workflowReferences(n,registry);
  for(const key of['title','purpose'])if(!n[key].trim())diagnostics.push({code:'WORKFLOW_INCOMPLETE',path:'/'+key,message:'Complete '+key+'.'});
  for(const key of['applicability','steps','checks','limits'])if(!n[key].length)diagnostics.push({code:'WORKFLOW_INCOMPLETE',path:'/'+key,message:'Declare at least one '+key+' item.'});
  if(!n.example||!n.evidence.length||!n.author.role.trim())diagnostics.push({code:'WORKFLOW_INCOMPLETE',path:'/example',message:'Provide a fixed example, evidence and author role.'});
  const existing=registry.workflows.filter(w=>w.id===n.id).sort((a,b)=>b.revision-a.revision)[0];
  if(existing){if(n.revision!==existing.revision+1||digest(n.supersedes)!==digest(workflowReference(existing)))diagnostics.push({code:'WORKFLOW_REVISION_STALE',path:'/supersedes',message:'Revise the current established version and retain its exact reference.'});}
  else if(n.revision!==1||n.supersedes!==null)diagnostics.push({code:'WORKFLOW_REVISION_STALE',path:'/revision',message:'A new method starts at revision one without supersedes.'});
  return{ok:!diagnostics.length,status:diagnostics.length?'incomplete':'ready-to-propose',diagnostics};
 }catch(error){return outcome(error);}
}
export function workflowContribution(input,registry){const draft=openWorkflowDraft(input),report=validateWorkflowDraft(draft,registry);insist(report.ok,'WORKFLOW_CONTRIBUTION_INVALID','','Resolve draft validation issues before proposing it.');return{kind:'nautilus-workflow-contribution',version:1,status:'proposed',baseRegistry:{version:registry.version,digest:registry.digest},draft,validation:report,publication:'Local proposal only. Add a reviewed revision through the repository contribution process; this operation publishes nothing.'};}
export function openWorkflowContribution(input,registry){const p=plain(input);fields(p,['kind','version','status','baseRegistry','draft','validation','publication'],['originalBaseRegistry','registryChanged']);insist(p.kind==='nautilus-workflow-contribution'&&p.version===1&&p.status==='proposed','WORKFLOW_CONTRIBUTION_VERSION','','Use a version-one proposal.');fields(p.baseRegistry,['version','digest']);integer(p.baseRegistry.version,'/baseRegistry/version');insist(/^[a-f0-9]{64}$/.test(p.baseRegistry.digest),'WORKFLOW_REFERENCE','/baseRegistry/digest','Use a registry digest.');const next=workflowContribution(p.draft,registry);return{...next,originalBaseRegistry:copy(p.originalBaseRegistry||p.baseRegistry),registryChanged:p.baseRegistry.digest!==registry.digest};}
export function dispatchWorkflowCommand(command,registry){
 switch(command.type){
  case'workflow.draft':fields(command,['type'],['options']);return{ok:true,draft:createWorkflowDraft(command.options||{})};
  case'workflow.open-draft':fields(command,['type','draft']);return{ok:true,draft:openWorkflowDraft(command.draft)};
  case'workflow.validate':fields(command,['type','draft']);return validateWorkflowDraft(command.draft,registry);
  case'workflow.export':fields(command,['type','draft']);return{ok:true,json:JSON.stringify(openWorkflowDraft(command.draft),null,2)};
  case'workflow.contribute':fields(command,['type','draft']);return{ok:true,contribution:workflowContribution(command.draft,registry)};
  case'workflow.open-contribution':fields(command,['type','contribution']);return{ok:true,contribution:openWorkflowContribution(command.contribution,registry)};
  default:return null;
 }
}
