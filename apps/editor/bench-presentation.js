// Private editor binding: prepare detached public models and attach invisibly
// before the document commits. This owns model records, not its host services.
import {inspectBenchWorld,BenchError} from '../../packages/bench-assets/index.js';
import {prepareBenchWorld} from '../../packages/bench-assets/three.js';
const drain=errors=>{if(errors.length)throw new AggregateError(errors,'Bench presentation reported '+errors.length+' failed action(s).');};
export function createBenchPresentation(THREE,{scene=null,woodMaterial=null,onDraw=()=>{}}={}){
 let retired=false,epoch=0,current=null,preview=null;const records=new Set();
 const ready=record=>!retired&&record.state!=='retired'&&(record.epoch===epoch||record.model===null);
 function release(record){
  if(!record||record.state==='retired')return;record.state='retired';records.delete(record);
  if(preview===record){preview=null;if(current?.model)current.model.root.visible=true;}
  if(current===record)current=null;
  record.model?.dispose();
 }
 const api={
  bind(binding){if(retired)throw new BenchError('BENCH_VIEW_RETIRED','/view','The bench view has retired.');if([...records].some(record=>record.model))throw Error('Retire the existing view before rebinding host resources.');scene=binding.scene;woodMaterial=binding.woodMaterial;epoch++;},
  prepare(input){
   if(retired)throw new BenchError('BENCH_VIEW_RETIRED','/view','The bench view has retired.');
   const inspected=inspectBenchWorld(input);
   if(inspected.benches.length&&(!scene||!woodMaterial))throw new BenchError('BENCH_PAINT_NOT_READY','/view','Prepare the bench paint before changing bench content.');
   const record={epoch,state:'prepared',world:inspected.world,model:null};records.add(record);
   try{
    if(scene){record.model=prepareBenchWorld(THREE,inspected.world,{woodMaterial});record.model.root.visible=false;scene.add(record.model.root);}
    if(!ready(record))throw new BenchError('BENCH_VIEW_RETIRED','/view','The view retired during preparation.');
   }catch(error){const errors=[error];try{release(record);}catch(e){errors.push(e);}if(errors.length>1)throw new AggregateError(errors,'Bench attachment and rollback failed.');throw error;}
   return {
    canCommit:()=>ready(record),
    showPreview(){if(!ready(record))throw new BenchError('STALE_PREPARED_VIEW','/view','The prepared view is stale.');preview=record;if(current?.model)current.model.root.visible=false;if(record.model)record.model.root.visible=true;onDraw();},
    activate(){
     if(!ready(record))throw new BenchError('STALE_PREPARED_VIEW','/view','The prepared view is stale.');
     const old=current;current=record;preview=null;record.state='accepted';if(record.model)record.model.root.visible=true;
     const errors=[];try{onDraw();}catch(error){errors.push(error);}try{release(old);}catch(error){errors.push(error);}drain(errors);
    },
    dispose(){if(record.state==='accepted')return;const errors=[];try{release(record);}catch(error){errors.push(error);}try{onDraw();}catch(error){errors.push(error);}drain(errors);}
   };
  },
  get displayed(){return preview||current;},
  snapshot(){return {ready:!!scene&&!!woodMaterial,retired,records:records.size,preview:!!preview,placements:structuredClone((preview||current)?.model?.placements||[])};},
  dispose(){if(retired)return;retired=true;epoch++;const work=[...records],errors=[];for(const record of work)try{release(record);}catch(error){errors.push(error);}drain(errors);}
 };return Object.freeze(api);
}
