// Exact accepted Artist helper 11ae7ad85c80213cc4412cb91093d7e6898f7c4f:tools/art-authoring-references/bench-checks.js; sole adaptation: package-relative Three import.
// Role-specific review facts, not a collider or shared authoring contract.
import * as T from '../render-effects/three.js';
export function benchPartBounds(model){
 model.root.updateMatrixWorld(true);const inverse=model.root.matrixWorld.clone().invert(),out={};
 for(const [id,mesh] of Object.entries(model.parts)){const matrix=inverse.clone().multiply(mesh.matrixWorld),p=mesh.geometry.attributes.position,b=new T.Box3();for(let i=0;i<p.count;i++)b.expandByPoint(new T.Vector3().fromBufferAttribute(p,i).applyMatrix4(matrix));out[id]={min:{x:b.min.x,y:b.min.z,h:b.min.y},max:{x:b.max.x,y:b.max.z,h:b.max.y}};}return out;
}
export function inspectBenchReference(model){
 const parts=benchPartBounds(model),overlap=(a,b,k)=>Math.min(a.max[k],b.max[k])-Math.max(a.min[k],b.min[k]),seats=['seat-front','seat-middle','seat-back'],backs=['back-lower','back-upper'];
 const contacts=[];for(const id of seats)for(const side of ['left','right']){const seat=parts[id],rail=parts['rail-'+side];contacts.push({parts:[id,'rail-'+side],gapM:seat.min.h-rail.max.h,passes:Math.abs(seat.min.h-rail.max.h)<1e-6&&overlap(seat,rail,'x')>0&&overlap(seat,rail,'y')>0});}
 const backContacts=[];for(const id of backs)for(const side of ['left','right']){const board=parts[id],post=parts['leg-back-'+side];backContacts.push({parts:[id,'leg-back-'+side],gapM:post.min.y-board.max.y,passes:Math.abs(post.min.y-board.max.y)<1e-6&&board.min.y<post.min.y&&overlap(board,post,'x')>0&&overlap(board,post,'h')>0});}
 const all=Object.values(parts),bounds={min:{x:Math.min(...all.map(p=>p.min.x)),y:Math.min(...all.map(p=>p.min.y)),h:Math.min(...all.map(p=>p.min.h))},max:{x:Math.max(...all.map(p=>p.max.x)),y:Math.max(...all.map(p=>p.max.y)),h:Math.max(...all.map(p=>p.max.h))}};
 return {partCount:Object.keys(parts).length,parts,bounds,seatTopM:parts['seat-middle'].max.h,seatBearerContacts:contacts,backPostContacts:backContacts,constructionPass:contacts.every(c=>c.passes)&&backContacts.every(c=>c.passes),role:'visual-only',collider:false,support:false,sitting:false};
}
// Mutate only a fresh fixture-owned model, never the accepted recipe/provider.
export function applyNegativeControl(model,control){
 if(!['raised-seat','reversed-back'].includes(control?.id)||!Array.isArray(control.partTranslations))throw Error('REFERENCE_NEGATIVE: unknown control.');
 const edits=control.partTranslations.flatMap(row=>{if(!row.ids.every(id=>Object.hasOwn(model.parts,id))||!['x','y','h'].every(k=>Number.isFinite(row.deltaNative[k])))throw Error('REFERENCE_NEGATIVE: bad part transform.');return row.ids.map(id=>({mesh:model.parts[id],delta:row.deltaNative}));});
 for(const {mesh,delta} of edits){mesh.position.x+=delta.x;mesh.position.y+=delta.h;mesh.position.z+=delta.y;}
 model.root.updateMatrixWorld(true);return inspectBenchReference(model);
}
