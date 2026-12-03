import {createAuthoringRegistry,createAuthoringProject}from'@nautilus-engine/map-core/authoring';
import{createEquipmentAuthoringStage,measureNativeMesh,prepareBenchAuthoringReferences}from'@nautilus-engine/map-core/authoring/three';
class Object3D{isObject3D=true;name='';visible=true;position={x:0,y:0,z:0};quaternion={x:0,y:0,z:0,w:1};scale={x:1,y:1,z:1};updateMatrixWorld(force?:boolean){}removeFromParent(){}}
class Group extends Object3D{nativeGroupFeature(){return 1;}}
class Scene extends Group{}
class WebGLRenderer{isWebGLRenderer=true;hostRenderFeature(){return 2;}}
const host={Object3D,Group,Scene,WebGLRenderer},registry=createAuthoringRegistry(),renderer=new WebGLRenderer(),scene=new Scene(),project=createAuthoringProject({assetKey:'equipment:sword'},registry);
const stage=createEquipmentAuthoringStage(host,{renderer,scene,registry});
stage.prepare(project,{signal:new AbortController().signal}).then(view=>view.root.nativeGroupFeature());measureNativeMesh(host,scene).bounds.max[1].toFixed();
prepareBenchAuthoringReferences(host,{renderer,scene,registry,reference:project.recipe.reference,body:project.recipe.body}).then(view=>view.root.nativeGroupFeature());
type IsAny<T>=0 extends(1&T)?true:false;const noAny:false=null as unknown as IsAny<NonNullable<typeof stage.displayed>['root']>;
// @ts-expect-error a renderer is required from the existing host
createEquipmentAuthoringStage(host,{scene,registry});
// @ts-expect-error the concrete root is preserved
stage.displayed?.root.inventedMethod();
// @ts-expect-error no gameplay/timer option
createEquipmentAuthoringStage(host,{renderer,scene,registry,clock:()=>0});
