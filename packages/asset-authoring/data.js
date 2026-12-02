// Engine-owned bounded plain-data contracts. No renderer, storage, timers or I/O.
import {sha256} from '../parts-core/hash.js';
const utf8=new TextEncoder();
export const AUTHORING_CONTRACT=Object.freeze({id:'nautilus-asset-authoring',version:1,projectKind:'nautilus-asset-authoring-project',recipeVersion:1,units:'metres',maxBytes:8_000_000,maxDrafts:16});
export class AuthoringError extends TypeError {
 constructor(code,path,message){super(message);this.name='AuthoringError';this.code=code;this.diagnostics=[{code,path,message,action:'Keep the accepted state; select supported current content and retry.'}];}
}
export const fail=(code,path,message)=>{throw new AuthoringError(code,path,message);};
export const insist=(value,code,path,message)=>{if(!value)fail(code,path,message);};
export function plain(input){
 if(typeof input==='string'){insist(new TextEncoder().encode(input).length<=AUTHORING_CONTRACT.maxBytes,'AUTHORING_BYTES','','Use a project under 8 MB.');try{input=JSON.parse(input);}catch{fail('AUTHORING_JSON','','Use valid JSON.');}}
 const seen=new Set();let nodes=0,characters=0;
 function copy(v,depth,path){
  insist(++nodes<=200000&&depth<=40,'AUTHORING_LIMIT',path,'The plain-data budget was exceeded.');
  if(v===null||typeof v==='boolean')return v;
  if(typeof v==='string'){characters+=utf8.encode(v).length;insist(characters<=AUTHORING_CONTRACT.maxBytes,'AUTHORING_LIMIT',path,'Text exceeds the data budget.');return v;}
  if(typeof v==='number'){insist(Number.isFinite(v),'AUTHORING_NUMBER',path,'Use finite numbers.');return Object.is(v,-0)?0:v;}
  insist(v&&typeof v==='object'&&(Array.isArray(v)||Object.getPrototypeOf(v)===Object.prototype),'AUTHORING_DATA',path,'Use JSON records and arrays, without functions or special objects.');
  insist(!seen.has(v),'AUTHORING_DATA',path,'Cyclic data is unsupported.');seen.add(v);const out=Array.isArray(v)?[]:{};
  for(const key of Reflect.ownKeys(v)){
   if(Array.isArray(v)&&key==='length')continue;
   insist(typeof key==='string'&&key.length<=512&&!['__proto__','prototype','constructor'].includes(key),'AUTHORING_DATA',path,'Use ordinary safe data keys.');characters+=key.length;insist(characters<=AUTHORING_CONTRACT.maxBytes,'AUTHORING_LIMIT',path,'Keys exceed the data budget.');
   const d=Object.getOwnPropertyDescriptor(v,key);insist(d&&'value'in d&&d.enumerable,'AUTHORING_ACCESSOR',path+'/'+key,'Accessors and hidden fields are unsupported.');
   out[key]=copy(d.value,depth+1,path+'/'+key);
  }
  if(Array.isArray(v))insist(Object.keys(out).length===v.length&&Object.keys(out).every((k,i)=>k===String(i)),'AUTHORING_DATA',path,'Use dense arrays without extra fields.');
  seen.delete(v);return out;
 }
 return copy(input,0,'');
}
export function fields(value,required,optional=[],path=''){
 insist(value&&Object.getPrototypeOf(value)===Object.prototype,'AUTHORING_RECORD',path,'Use a plain record.');
 insist(required.every(k=>Object.hasOwn(value,k))&&Object.keys(value).every(k=>required.includes(k)||optional.includes(k)),'AUTHORING_FIELDS',path,'Expected '+required.join(', ')+(optional.length?'; optional '+optional.join(', '):'')+'.');
}
export function text(v,path,max=2000,{empty=false}={}){insist(typeof v==='string'&&v.length<=max&&(empty||v.trim().length>0)&&!/[\u0000-\u0008\u000b\u000c\u000e-\u001f]/.test(v),'AUTHORING_TEXT',path,'Use bounded readable text.');return v;}
export function id(v,path){text(v,path,160);insist(/^[a-zA-Z0-9][a-zA-Z0-9:._/-]*$/.test(v),'AUTHORING_ID',path,'Use a stable technical identity.');return v;}
export function integer(v,path,min=1,max=100000){insist(Number.isSafeInteger(v)&&v>=min&&v<=max,'AUTHORING_INTEGER',path,'Use an integer in '+min+'..'+max+'.');return v;}
export function finite(v,path,min=-100000,max=100000){insist(Number.isFinite(v)&&v>=min&&v<=max,'AUTHORING_NUMBER',path,'Use a finite number in '+min+'..'+max+'.');return v;}
export function canonical(value){return JSON.stringify(sort(plain(value)));}
function sort(v){if(Array.isArray(v))return v.map(sort);if(v&&typeof v==='object')return Object.fromEntries(Object.keys(v).sort().map(k=>[k,sort(v[k])]));return v;}
export const digest=value=>sha256(canonical(value));
export const copy=value=>structuredClone(value);
export function freeze(value){if(value&&typeof value==='object'&&!Object.isFrozen(value)){for(const child of Object.values(value))freeze(child);Object.freeze(value);}return value;}
export function sourceRef(value,path='source'){
 const v=plain(value);fields(v,['repository','commit','path'],['label'],path);text(v.repository,path+'/repository',200);insist(/^https:\/\/github\.com\/[A-Za-z0-9_.-]+\/[A-Za-z0-9_.-]+$/.test(v.repository),'AUTHORING_SOURCE',path,'Use a public GitHub repository and immutable source.');
 insist(/^[a-f0-9]{40}$/.test(v.commit),'AUTHORING_SOURCE',path+'/commit','Use a full immutable Git commit.');text(v.path,path+'/path',300);insist(!v.path.startsWith('/')&&!v.path.includes('\\')&&!v.path.split('/').some(p=>!p||p==='.'||p==='..')&&!/[?#%:]/.test(v.path),'AUTHORING_SOURCE',path+'/path','Use a repository-relative source path.');if(v.label!==undefined)text(v.label,path+'/label',160);return v;
}
export function failureDetails(error){
 const own=key=>{try{return Object.getOwnPropertyDescriptor(error||{},key)?.value;}catch{return undefined;}};
 const code=own('code'),message=own('message');let diagnostics=[];
 try{const value=own('diagnostics');if(Array.isArray(value))diagnostics=plain(value);}catch{/* A failing observer cannot inject accessors into a failure receipt. */}
 return{code:typeof code==='string'?code:'AUTHORING_FAILURE',message:typeof message==='string'?message.slice(0,2000):typeof error==='string'?error.slice(0,2000):'Authoring failed.',diagnostics};
}
export const outcome=error=>({ok:false,...failureDetails(error)});
