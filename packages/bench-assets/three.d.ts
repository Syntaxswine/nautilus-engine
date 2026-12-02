import type {BenchAsset,BenchContentReference,BenchPartID,BenchPlacement,WorldEntity} from './index.js';
export interface BenchObject3D {readonly isObject3D:boolean;name:string;visible:boolean;position:{x:number;y:number;z:number;set(x:number,y:number,z:number):unknown};rotation:{y:number};removeFromParent():unknown;}
/** Structural borrowed namespace; no Three import or second instance. */
export interface BenchThree {Group:new()=>BenchObject3D;Mesh:new(...args:never[])=>BenchObject3D;BoxGeometry:new(...args:never[])=>object;Color:new(...args:never[])=>object;}
export interface BenchPaintMaterial {readonly isMeshStandardMaterial:boolean;map?:{readonly isTexture:boolean}|null;clone():unknown;}
export interface BenchModel<Root=BenchObject3D,Mesh=BenchObject3D> {root:Root;parts:Record<BenchPartID,Mesh>;asset:BenchAsset;/** Terminal; drains owned geometries/material despite observers. Borrowed paint survives. */dispose():void;}
export interface PreparedBenchWorld<Root=BenchObject3D,Mesh=BenchObject3D> {root:Root;placements:BenchPlacement[];proxies:WorldEntity[];models:Array<{instanceId:string;model:BenchModel<Root,Mesh>}>;dispose():void;}
/** Available in renderer/compatibility profiles; installed-relative accepted wood. */
export function benchResourceURLs():{wood:string};
export function createBenchModel<Host extends BenchThree>(THREE:Host,options:{content:BenchContentReference;woodMaterial:BenchPaintMaterial}):BenchModel<InstanceType<Host['Group']>,InstanceType<Host['Mesh']>>;
export function prepareBenchWorld<Host extends BenchThree>(THREE:Host,input:unknown,options?:{woodMaterial?:BenchPaintMaterial}):PreparedBenchWorld<InstanceType<Host['Group']>,InstanceType<Host['Mesh']>>;
