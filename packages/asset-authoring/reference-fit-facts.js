// Exact accepted Artist helper 11ae7ad85c80213cc4412cb91093d7e6898f7c4f:tools/art-authoring-references/fit-facts.js; sole adaptation: package-relative Three import.
// Limited surface/joint observations for the declared review fixture only.
// A positive sampled overlap is evidence; zero samples is not collision proof.
import * as T from '../render-effects/three.js';
import {skinnedPoints} from './reference-native-measure.js';
import {benchPartBounds} from './reference-bench-checks.js';
export function seatedFitFacts(actorRoot,model,measurement){
 model.root.updateMatrixWorld(true);const inverse=model.root.matrixWorld.clone().invert(),parts=benchPartBounds(model),seats=['seat-front','seat-middle','seat-back'].map(id=>parts[id]);
 const points=skinnedPoints(actorRoot,{part:name=>name.includes('overalls')||name.includes('shirt')});
 const local=p=>new T.Vector3(...p).applyMatrix4(inverse),native=v=>({x:v.x,y:v.z,h:v.y});
 const inside=(p,b)=>p.x>=b.min.x&&p.x<=b.max.x&&p.y>=b.min.y&&p.y<=b.max.y;
 const samples=points.map(record=>({...record,local:native(record.point.clone().applyMatrix4(inverse))}));
 const overlaps=samples.filter(p=>seats.some(b=>inside(p.local,b)&&p.local.h>b.min.h+1e-6&&p.local.h<b.max.h-1e-6));
 const below=samples.filter(p=>p.part.includes('overalls')&&seats.some(b=>inside(p.local,b)&&p.local.h<b.min.h&&p.local.h>.20));
 const hip=native(local(measurement.joints.hips)),knee=native(local(measurement.joints.shin1)),seatTop=parts['seat-middle'].max.h;
 return {scope:'goat / native-mammal-walk-v1 / authored seated study only; indexed vertex samples, not triangle/solid collision certification',hipHeightM:hip.h,seatTopM:seatTop,hipAboveSeatM:hip.h-seatTop,kneeHeightM:knee.h,kneeAboveSeatM:knee.h-seatTop,kneeBeyondFrontM:parts['seat-front'].min.y-knee.y,solesM:measurement.soles,walkingSkinSeatVolumeVertexCount:overlaps.length,walkingSkinSeatSamples:overlaps.slice(0,5).map(p=>({part:p.part,index:p.index,positionNative:p.local})),lowestPantsVertexUnderSeatM:below.length?Math.min(...below.map(p=>p.local.h)):null,referenceCoverage:overlaps.length?'Joint/scale/sole comparison usable; walking skin overlaps seat, so surface fit remains unresolved. No production sitting/ergonomic pass.':'Joint/scale/sole comparison usable; absence of sampled vertices is not a sitting/ergonomic pass.',benchDefectEstablished:false};
}
