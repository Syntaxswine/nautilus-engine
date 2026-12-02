// Exact accepted Artist helper 11ae7ad85c80213cc4412cb91093d7e6898f7c4f:tools/art-authoring-references/seated-reference.js; sole adaptation: package-relative Three import.
// An authored, reversible REVIEW pose on the borrowed native goat skeleton.
// Not a provider, animation role, sitting action, collider or ergonomic solver.
import * as T from '../render-effects/three.js';
import {nativeRig,nativeMeasurements} from './reference-native-measure.js';
export const SEATED_REFERENCE=Object.freeze({id:'goat-seated-reference-study-v1',model:'goat',hipDropM:.23,footForwardM:.34,handForwardM:.20,handHeightM:.60});
const V=(x=0,y=0,z=0)=>new T.Vector3(x,y,z),point=b=>b.getWorldPosition(V());
function rotation(bone,q){const parent=bone.parent.getWorldQuaternion(new T.Quaternion());bone.quaternion.copy(parent.invert().multiply(q));bone.updateWorldMatrix(true,true);}
function plan(upper,middle,end,target,pole){
 const a=point(upper),b=point(middle),c=point(end),l1=a.distanceTo(b),l2=b.distanceTo(c),axis=target.clone().sub(a),d=axis.length();
 if(d>=l1+l2-1e-7||d<=Math.abs(l1-l2)+1e-7)throw Error('REFERENCE_REACH: target is outside the unchanged native chain.');
 axis.normalize();const bend=pole.clone().addScaledVector(axis,-pole.dot(axis));if(bend.lengthSq()<1e-10)throw Error('REFERENCE_POLE: choose an unambiguous bend plane.');bend.normalize();
 const along=(l1*l1-l2*l2+d*d)/(2*d),desired=a.clone().addScaledVector(axis,along).addScaledVector(bend,Math.sqrt(Math.max(0,l1*l1-along*along)));
 return {upper,middle,end,target:target.clone(),desired,start:a,originalMiddle:b,originalEnd:c,originalUpperQ:upper.getWorldQuaternion(new T.Quaternion()),endQ:end.getWorldQuaternion(new T.Quaternion()),lengths:[l1,l2]};
}
function apply(p){rotation(p.upper,new T.Quaternion().setFromUnitVectors(p.originalMiddle.clone().sub(p.start).normalize(),p.desired.clone().sub(p.start).normalize()).multiply(p.originalUpperQ));const middle=point(p.middle),end=point(p.end);rotation(p.middle,new T.Quaternion().setFromUnitVectors(end.sub(middle).normalize(),p.target.clone().sub(middle).normalize()).multiply(p.middle.getWorldQuaternion(new T.Quaternion())));rotation(p.end,p.endQ);}
export function applySeatedReference(native,options=SEATED_REFERENCE){
 if(native?.spec?.id!=='goat'||native.spec.nativeScale!==1||!native.root?.isObject3D)throw Error('REFERENCE_PROFILE: borrow the actual declared native goat view.');
 const {root}=native;
 const {bones,skeleton}=nativeRig(root),required=['hips','spine','head',...[-1,1].flatMap(s=>['thigh','shin','hoof','upperArm','forearm','hand'].map(n=>n+s))];
 if(required.some(name=>!bones[name]))throw Error('REFERENCE_PROFILE: use the declared native goat chains.');
 for(const value of [options.hipDropM,options.footForwardM,options.handForwardM,options.handHeightM])if(!Number.isFinite(value))throw Error('REFERENCE_POSE: finite authored pose values required.');
 if(options.model!=='goat'||options.hipDropM<=0||options.hipDropM>.4)throw Error('REFERENCE_PROFILE: this study is only the declared goat pose.');
 if(root.getWorldScale(V()).distanceTo(V(1,1,1))>1e-9||skeleton.bones.some(b=>b.scale.distanceTo(V(1,1,1))>1e-9))throw Error('REFERENCE_SCALE: preserve native scale and limb lengths.');
 // Forward is the supplied neutral native goat's +X. Do not silently reinterpret
 // an already turned/crouched actor as this authored reference.
 if(Math.abs(root.getWorldQuaternion(new T.Quaternion()).dot(new T.Quaternion()))<1-1e-9)throw Error('REFERENCE_FRAME: start with the neutral +X actor frame.');
 root.updateWorldMatrix(true,true);skeleton.update();
 const nodes=[root,...skeleton.bones],rifles=[];root.traverse(n=>{if(n.name==='worker rifle'){rifles.push(n);nodes.push(n);}});
 const saved=nodes.map(node=>({node,position:node.position.clone(),quaternion:node.quaternion.clone(),scale:node.scale.clone(),visible:node.visible}));let restored=false;
 function restore(){if(restored)return;restored=true;for(const s of saved){s.node.position.copy(s.position);s.node.quaternion.copy(s.quaternion);s.node.scale.copy(s.scale);s.node.visible=s.visible;}root.updateWorldMatrix(true,true);skeleton.update();}
 try{
  const standing=nativeMeasurements(root),origin=root.getWorldPosition(V());if(Math.abs(standing.heightM-native.spec.heightM)>1e-6)throw Error('REFERENCE_PROFILE: start with the measured neutral native goat.');root.position.y-=options.hipDropM;root.updateWorldMatrix(true,true);
  const plans=[];for(const side of [-1,1]){
   const ankle=new T.Vector3(...standing.joints['hoof'+side]);ankle.x=origin.x+options.footForwardM;
   plans.push(plan(bones['thigh'+side],bones['shin'+side],bones['hoof'+side],ankle,V(1,0,0)));
   plans.push(plan(bones['upperArm'+side],bones['forearm'+side],bones['hand'+side],V(origin.x+options.handForwardM,origin.y+options.handHeightM,origin.z+side*.235),V(0,0,side)));
  }
  for(const p of plans)apply(p);for(const rifle of rifles)rifle.visible=false;root.updateWorldMatrix(true,true);skeleton.update();
  const seated=nativeMeasurements(root);return {id:options.id,assumptions:{...options},standing,seated,chainErrorsM:plans.map(p=>point(p.end).distanceTo(p.target)),restore};
 }catch(error){restore();throw error;}
}
