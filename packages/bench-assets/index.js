import {openWorld} from '../world-core/index.js';
import {inputData,fields} from '../world-core/validation.js';
import {BENCH_FAMILY,BENCH_VERSION,BENCH_PROFILE,BENCH_BOUNDS,BENCH_PARTS,BENCH_FINISHES,BENCH_WOOD} from './definition.js';
export {BENCH_FAMILY,BENCH_VERSION,BENCH_PROFILE};
export class BenchError extends TypeError{constructor(code,path,message){super(message);this.name='BenchError';this.code=code;this.diagnostics=[{code,path,message,action:'Select the exact supported bench content/version and native placement; the accepted world is preserved.'}];}}
const fail=(code,path,message)=>{throw new BenchError(code,path,message);},copy=value=>structuredClone(value);
export function isBenchContentId(id){return typeof id==='string'&&(id===BENCH_FAMILY||id.startsWith(BENCH_FAMILY+':'));}
export function benchAssets(){return BENCH_FINISHES.map(finish=>({id:BENCH_FAMILY+':'+finish.id,family:BENCH_FAMILY,version:BENCH_VERSION,name:'Wooden bench · '+finish.label,category:'Props',finish:finish.id,profile:BENCH_PROFILE,
 dimensions:{width:1,depth:.5,height:.88,metresPerUnit:1},frame:{coordinates:'x/y horizontal; h up; Three (x,h,y)',origin:'ground-centre',front:'negative-y',yaw:'world x/y radians; quarter turns only'},bounds:copy(BENCH_BOUNDS),parts:copy(BENCH_PARTS),
 collision:{role:'visual-only',solid:false,support:false,sitting:false},supportedEdits:['position-x-y','working-floor','quarter-turn','finish'],
 source:{project:'nautilus',contentVersion:BENCH_VERSION,path:'packages/bench-assets/definition.js',notice:'packages/bench-assets/NOTICE.md',wood:copy(BENCH_WOOD)},
 availability:'shared-bench-renderer',entry:'./assets/bench',renderEntry:'./assets/bench/three',factory:'createBenchModel',usageCard:'packages/bench-assets/usage-card.json',guide:'docs/reusable-bench.md',editor:{entry:'examples/extended-world.html',name:'Native-height workshop'},
 note:'Native visual content. No collider, support or sitting behavior. The separate native-height workshop preserves its exact content placement.'}));}
export function benchAsset(id){if(typeof id!=='string')fail('BENCH_UNKNOWN_CONTENT','/content/id','Use an explicit string bench identity.');const asset=benchAssets().find(record=>record.id===id);if(!asset)fail('BENCH_UNKNOWN_CONTENT','/content/id','Unknown bench content: '+id);return asset;}
export function benchContent(input){const content=inputData(input);fields(content,['id','version'],'/content');const asset=benchAsset(content.id);if(content.version!==asset.version)fail('BENCH_CONTENT_VERSION','/content/version','Bench content requires exact version '+asset.version+'.');return asset;}
const QUARTERS=[-Math.PI,-Math.PI/2,0,Math.PI/2,Math.PI];
function placedBounds(entity){const quarter=Math.abs(entity.yawRadians)===Math.PI/2,w=quarter ? .5 : 1,d=quarter ? 1 : .5;return {min:{x:entity.position.x-w/2,y:entity.position.y-d/2,h:entity.position.h},max:{x:entity.position.x+w/2,y:entity.position.y+d/2,h:entity.position.h+.88}};}
export function inspectBenchWorld(input){
 const world=openWorld(input),benches=[],proxies=[];
 for(const entity of world.entities){
  if(entity.kind!=='content'||!isBenchContentId(entity.content.id)){proxies.push(copy(entity));continue;}
  const asset=benchContent(entity.content);
  if(!QUARTERS.includes(entity.yawRadians))fail('BENCH_TRANSFORM_UNSUPPORTED','/entities/'+entity.id+'/yawRadians','The bench profile supports exact quarter turns, with native scale.');
  const floor=world.floors.find(value=>value.id===entity.floorId);
  if(entity.position.h!==floor.elevationM)fail('BENCH_FLOOR_HEIGHT','/entities/'+entity.id+'/position/h','The bench ground-centre must lie on its declared working-floor elevation.');
  const bounds=placedBounds(entity);
  if(bounds.min.x<0||bounds.min.y<0||bounds.max.x>world.bounds.widthM||bounds.max.y>world.bounds.depthM||bounds.max.h>world.bounds.heightM)fail('BENCH_OUTSIDE_WORLD','/entities/'+entity.id+'/position','The complete native bench must fit within the world bounds.');
  benches.push({entity:copy(entity),asset,bounds});
 }
 if(benches.length>64)fail('BENCH_INSTANCE_LIMIT','/entities','This small visual profile supports at most 64 bench instances.');
 return {world,benches,proxies,profile:BENCH_PROFILE,proxyScope:'Other content/actors are preserved anchors, not loaded models.'};
}
export function benchUsageCard(){return {id:BENCH_FAMILY,version:1,contentVersion:BENCH_VERSION,status:'candidate',entry:'./assets/bench',renderEntry:'./assets/bench/three',guide:'docs/reusable-bench.md',example:'examples/bench-consumer/index.html',editor:'examples/extended-world.html',profile:BENCH_PROFILE,requires:['exact content id/version','host Three','borrowed painted MeshStandardMaterial'],provides:['native bench metadata/parts','detached painted models','world-v1 content inspection'],hostDecisions:['renderer and material loading','all gameplay/collision/support/sitting policies','durable document adoption'],collisionRole:'visual-only'};}
