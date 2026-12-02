import {openWorld,serializeWorld,compileWorld,reportLegacyRepresentability} from '../../packages/world-core/index.js';
import {inputData} from '../../packages/world-core/validation.js';
import {inspectBenchWorld,isBenchContentId,BenchError} from '../../packages/bench-assets/index.js';

const bytes=value=>new TextEncoder().encode(value).length;
const own=(error,key)=>{try{return Object.getOwnPropertyDescriptor(error||{},key)?.value;}catch{return undefined;}};
const failure=error=>({ok:false,code:typeof own(error,'code')==='string'?own(error,'code'):'INVALID_EDIT',message:typeof error==='string'?error:typeof own(error,'message')==='string'?own(error,'message'):'The preparation failed.',diagnostics:Array.isArray(own(error,'diagnostics'))?own(error,'diagnostics'):[]});
const fields=(value,expected)=>{
  if(!value||Object.getPrototypeOf(value)!==Object.prototype||Object.keys(value).length!==expected.length||expected.some(key=>!Object.hasOwn(value,key)))throw Error('Supply exactly '+expected.join(', ')+'.');
};

// The world contract owns validation/serde/queries. This editor facade adds
// bounded snapshot history and revision-bound previews, without a second schema.
export function createExtendedWorldDocument(input,{maxHistoryEntries=64,maxHistoryBytes=16_000_000,presentation=null}={}) {
  if(!Number.isSafeInteger(maxHistoryEntries)||maxHistoryEntries<1||maxHistoryEntries>256||!Number.isSafeInteger(maxHistoryBytes)||maxHistoryBytes<1||maxHistoryBytes>64_000_000)throw Error('Choose a finite editor history budget.');
  if(presentation!==null&&typeof presentation.prepare!=='function')throw Error('Supply the retained editor presentation preparation binding.');
  let json=serializeWorld(inspectBenchWorld(input).world),queries=compileWorld(JSON.parse(json)),revision=0,ticket=0,pending=null,past=[],future=[],busy=false,cancelled=false,closed=false,presentationErrors=[],lastResult=null;
  const note=error=>{const value=Object.getOwnPropertyDescriptor(error||{},'message')?.value;presentationErrors.push(typeof value==='string'?value.slice(0,512):'Presentation cleanup/observer failed.');presentationErrors=presentationErrors.slice(-64);};
  const retire=candidate=>{try{candidate?.visual?.dispose();}catch(error){note(error);}};
  function discardPending(){const old=pending;pending=null;retire(old);}
  function ready(candidate){if(cancelled||candidate.visual?.canCommit?.()===false)throw new BenchError('STALE_PREPARED_VIEW','/preview','Presentation preparation was cancelled or retired before commit.');}
  function prepared(text){let candidate;try{const world=inspectBenchWorld(JSON.parse(text)).world;candidate={json:serializeWorld(world),queries:compileWorld(world),visual:presentation?.prepare(world)||null};ready(candidate);return candidate;}catch(error){retire(candidate);throw error;}}
  const activate=candidate=>{try{candidate.visual?.activate();}catch(error){note(error);}};
  function run(callback){if(busy||closed)return {ok:false,code:closed?'EDITOR_RETIRED':'EDITOR_BUSY',message:closed?'The editor document was retired.':'An editor transaction is already preparing or committing.',diagnostics:[]};busy=true;cancelled=false;presentationErrors=[];try{const result=callback();lastResult=presentationErrors.length?{...result,presentationErrors:[...presentationErrors]}:result;return lastResult;}catch(error){lastResult={...failure(error),...(presentationErrors.length?{presentationErrors:[...presentationErrors]}:{})};return lastResult;}finally{busy=false;}}
  const record=text=>({json:text,bytes:bytes(text)});
  const historyBytes=()=>[...past,...future].reduce((sum,item)=>sum+item.bytes,0);
  const trim=()=>{
    // Keep each direction contiguous: evict the oldest undo first, then the
    // farthest redo. A single oversized redo may leave no retained history.
    while(past.length+future.length&&(past.length+future.length>maxHistoryEntries||historyBytes()>maxHistoryBytes)) {
      if(past.length)past.shift();else future.shift();
    }
  };
  function prepare(command) {
    command=inputData(command);
    const world=JSON.parse(json);
    if(command?.type==='put-surface') {
      fields(command,['type','surface']);
      const next=structuredClone(command.surface),index=world.surfaces.findIndex(surface=>surface.id===next?.id);
      if(index<0)world.surfaces.push(next);else world.surfaces[index]=next;
    } else if(command?.type==='remove-surface') {
      fields(command,['type','id']);
      const index=world.surfaces.findIndex(surface=>surface.id===command.id);
      if(index<0)throw Error('The selected surface no longer exists.');
      world.surfaces.splice(index,1);
    } else if(command?.type==='put-content') {
      fields(command,['type','entity']);const next=structuredClone(command.entity),index=world.entities.findIndex(entity=>entity.id===next?.id);
      if(next?.kind!=='content'||!isBenchContentId(next.content?.id))throw new BenchError('BENCH_SELECTION','/entity','This narrow content command places a declared wooden bench.');
      if(index>=0&&(world.entities[index].kind!=='content'||!isBenchContentId(world.entities[index].content.id)))throw new BenchError('BENCH_ID_COLLISION','/entity/id','Preserve the existing actor/content anchor; choose another instance identity.');
      if(index<0)world.entities.push(next);else world.entities[index]=next;
    } else if(command?.type==='remove-content') {
      fields(command,['type','id']);const index=world.entities.findIndex(entity=>entity.id===command.id);
      if(index<0||world.entities[index].kind!=='content'||!isBenchContentId(world.entities[index].content.id))throw new BenchError('BENCH_SELECTION','/id','Select an existing bench instance to remove.');
      world.entities.splice(index,1);
    } else throw Error('Use a surface command or a declared bench content placement/removal.');
    const next=serializeWorld(world);
    return prepared(next);
  }
  function commit(candidate) {
    ready(candidate);pending=null;
    if(candidate.json===json){retire(candidate);return {ok:true,changed:false,revision};}
    past.push(record(json));future=[];trim();json=candidate.json;queries=candidate.queries;revision++;
    // Candidate attachments/readiness completed before this source/history
    // commit. Native retirement observers run only after ownership transfers.
    activate(candidate);
    return {ok:true,changed:true,revision};
  }
  const api={
    get revision(){return revision;},
    get history(){return {undo:past.length,redo:future.length,bytes:historyBytes(),maxHistoryEntries,maxHistoryBytes};},
    get queries(){return queries;},
    get presentationErrors(){return [...presentationErrors];},
    get lastResult(){return structuredClone(lastResult);},
    get previewState(){return pending?{token:pending.token,baseRevision:pending.baseRevision,commandType:pending.commandType,world:pending.queries.snapshot()}:null;},
    snapshot(){return queries.snapshot();},
    export(){return json;},
    preview(command) {
      // Invalidate an older preview even when the replacement is invalid; the
      // previous ghost must never remain armed behind an invalid form.
      return run(()=>{discardPending();const candidate=prepare(command);try{candidate.visual?.showPreview();ready(candidate);}catch(error){retire(candidate);throw error;}pending={...candidate,commandType:command.type,token:++ticket,baseRevision:revision};return {ok:true,token:pending.token,changed:candidate.json!==json};});
    },
    commitPreview(token) {
      return run(()=>{if(!pending||pending.token!==token||pending.baseRevision!==revision)return {ok:false,code:'STALE_PREVIEW',message:'Preview was cancelled or superseded. Preview again before applying.',diagnostics:[]};const candidate=pending;try{return commit(candidate);}catch(error){discardPending();throw error;}});
    },
    cancelPreview(){if(busy){cancelled=true;return !!pending;}const existed=!!pending;run(()=>{discardPending();return {ok:true};});return existed;},
    apply(command){return run(()=>{discardPending();return commit(prepare(command));});},
    undo() {
      const result=run(()=>{discardPending();if(!past.length)return {ok:true,changed:false};const candidate=prepared(past.at(-1).json);ready(candidate);past.pop();future.push(record(json));trim();json=candidate.json;queries=candidate.queries;revision++;activate(candidate);return {ok:true,changed:true};});return result.ok&&result.changed;
    },
    redo() {
      const result=run(()=>{discardPending();if(!future.length)return {ok:true,changed:false};const candidate=prepared(future.at(-1).json);ready(candidate);future.pop();past.push(record(json));trim();json=candidate.json;queries=candidate.queries;revision++;activate(candidate);return {ok:true,changed:true};});return result.ok&&result.changed;
    },
    replace(next) {
      return run(()=>{discardPending();const candidate=prepared(serializeWorld(openWorld(next)));ready(candidate);json=candidate.json;queries=candidate.queries;past=[];future=[];revision++;activate(candidate);return {ok:true,revision};});
    },
    legacyReport(target='aft-map-v2') {return reportLegacyRepresentability(JSON.parse(json),{target,sourceProfile:'aft-render-v1'});},
    dispose(){if(closed)return;if(busy){closed=true;cancelled=true;return;}api.cancelPreview();closed=true;}
  };
  if(presentation){const result=run(()=>{const candidate=prepared(json);activate(candidate);return {ok:true};});if(!result.ok)throw Object.assign(new Error(result.message),result);}
  return Object.freeze(api);
}
