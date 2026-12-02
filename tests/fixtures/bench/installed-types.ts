import {benchAsset,benchAssets,inspectBenchWorld,BENCH_VERSION,type BenchContentReference} from '@nautilus-engine/map-core/assets/bench';
import {createBenchModel,prepareBenchWorld} from '@nautilus-engine/map-core/assets/bench/three';
class HostObject {isObject3D=true;name='';visible=true;position={x:0,y:0,z:0,set(x:number,y:number,z:number){this.x=x;this.y=y;this.z=z;}};rotation={y:0};removeFromParent(){}}
class HostGroup extends HostObject {hostGroupFeature(){return 1;}}
class HostGeometry {constructor(public width:number,public height:number,public depth:number){}}
class HostMesh extends HostObject {constructor(public geometry:HostGeometry,public material:object){super();}hostMeshFeature(){return 'mesh';}}
class HostColor {constructor(public value:number){}}
const three={Group:HostGroup,BoxGeometry:HostGeometry,Mesh:HostMesh,Color:HostColor};
const wood={isMeshStandardMaterial:true,map:{isTexture:true},clone(){return this;}};
const content:BenchContentReference={id:'nautilus:wooden-bench:honey',version:BENCH_VERSION};
const model=createBenchModel(three,{content,woodMaterial:wood});
const numberResult:number=model.root.hostGroupFeature();const stringResult:string=model.parts['seat-front'].hostMeshFeature();
const world=inspectBenchWorld('{}').world;prepareBenchWorld(three,world,{woodMaterial:wood}).root.hostGroupFeature();benchAssets()[0].collision.role satisfies 'visual-only';benchAsset(content.id).parts[0].id;
type IsAny<T>=0 extends (1&T)?true:false;const rootIsNotAny:false=null as unknown as IsAny<typeof model.root>;
// @ts-expect-error unknown content identity
benchAsset('missing');
// @ts-expect-error unsupported content version
createBenchModel(three,{content:{id:'nautilus:wooden-bench:honey',version:'2'},woodMaterial:wood});
// @ts-expect-error borrow an explicit painted material
createBenchModel(three,{content});
// @ts-expect-error no scale option
createBenchModel(three,{content,woodMaterial:wood,scale:2});
// @ts-expect-error no invented semantic part
model.parts['seat-secret'];
// @ts-expect-error host root concrete type is retained
model.root.unknownHostFeature();
// @ts-expect-error host Three requires Color
createBenchModel({Group:HostGroup,BoxGeometry:HostGeometry,Mesh:HostMesh},{content,woodMaterial:wood});
// @ts-expect-error this consumer intentionally has no DOM library
document.createElement('canvas');
