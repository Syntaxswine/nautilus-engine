// Exact accepted Artist helper 11ae7ad85c80213cc4412cb91093d7e6898f7c4f:tools/art-authoring-references/native-measure.js; sole adaptation: package-relative Three import.
// Review-only measurements of the real indexed, skinned native surfaces.
// Do not compute/cache bounds on borrowed meshes or change their attributes.
import * as T from '../render-effects/three.js';
export function nativeRig(root){
 let skeleton;const meshes=[];root.traverse(node=>{if(node.isSkinnedMesh){skeleton??=node.skeleton;if(node.skeleton===skeleton)meshes.push(node);}});
 if(!skeleton)throw Error('REFERENCE_RIG: expected the actual native skinned model.');
 return {root,skeleton,meshes,bones:Object.fromEntries(skeleton.bones.map(b=>[b.name,b]))};
}
export function skinnedPoints(root,{part=()=>true}={}){
 const rig=nativeRig(root),points=[];root.updateWorldMatrix(true,false);root.updateMatrixWorld(true);rig.skeleton.update();
 for(const mesh of rig.meshes){if(!part(mesh.name))continue;const p=mesh.geometry.attributes.position,used=mesh.geometry.index?new Set(mesh.geometry.index.array):Array.from({length:p.count},(_,i)=>i);
  for(const i of used){const v=new T.Vector3().fromBufferAttribute(p,i);mesh.applyBoneTransform(i,v);v.applyMatrix4(mesh.matrixWorld);points.push({part:mesh.name,index:i,point:v});}}
 return points;
}
export function nativeMeasurements(root){
 const rig=nativeRig(root),points=skinnedPoints(root),box=new T.Box3();for(const {point} of points)box.expandByPoint(point);
 const joints=Object.fromEntries(Object.entries(rig.bones).map(([id,b])=>[id,b.getWorldPosition(new T.Vector3()).toArray()]));
 const soles=Object.fromEntries([-1,1].map(side=>{const values=points.filter(p=>p.part==='exposed cloven hoof '+side).map(p=>p.point.y);return [side,Math.min(...values)];}));
 return {boundsThree:{min:box.min.toArray(),max:box.max.toArray()},heightM:box.max.y-box.min.y,joints,soles,boneLengths:Object.fromEntries([-1,1].map(side=>[side,{thigh:new T.Vector3(...joints['thigh'+side]).distanceTo(new T.Vector3(...joints['shin'+side])),shin:new T.Vector3(...joints['shin'+side]).distanceTo(new T.Vector3(...joints['hoof'+side]))}]))};
}
export function snapshotBorrowedPose(root){const rig=nativeRig(root);return {root:{position:root.position.toArray(),quaternion:root.quaternion.toArray(),scale:root.scale.toArray(),visible:root.visible},nodes:[...rig.skeleton.bones,...(()=>{const a=[];root.traverse(n=>{if(n.name==='worker rifle')a.push(n);});return a;})()].map(n=>({name:n.name,position:n.position.toArray(),quaternion:n.quaternion.toArray(),scale:n.scale.toArray(),visible:n.visible})),boneMatrices:Array.from(rig.skeleton.boneMatrices.slice(0,rig.skeleton.bones.length*16))};}
