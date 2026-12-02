export const BENCH_FAMILY:'nautilus:wooden-bench';
export const BENCH_VERSION:'1.0.0';
export const BENCH_PROFILE:'native-visual-bench-v1';
export type BenchFinish='honey'|'walnut';
export type BenchContentID=`nautilus:wooden-bench:${BenchFinish}`;
export interface BenchContentReference {id:BenchContentID;version:'1.0.0';}
export interface NativePoint {x:number;y:number;h:number;}
export interface NativeBounds {min:NativePoint;max:NativePoint;}
export type BenchPartID='seat-front'|'seat-middle'|'seat-back'|'leg-front-left'|'leg-front-right'|'leg-back-left'|'leg-back-right'|'back-lower'|'back-upper'|'rail-left'|'rail-right'|'rail-front';
export interface BenchPart {id:BenchPartID;bounds:NativeBounds;grainAxis:'x'|'y'|'h';paintColumn:number;}
export interface WorldEntity {id:string;kind:'actor'|'content';content:{id:string;version:string};floorId:string;position:NativePoint;yawRadians:number;supportSurfaceId:string|null;}
export interface BenchAsset {id:BenchContentID;family:typeof BENCH_FAMILY;version:typeof BENCH_VERSION;name:string;category:'Props';finish:BenchFinish;profile:typeof BENCH_PROFILE;dimensions:{width:1;depth:.5;height:.88;metresPerUnit:1};frame:{coordinates:string;origin:'ground-centre';front:'negative-y';yaw:string};bounds:NativeBounds;parts:BenchPart[];collision:{role:'visual-only';solid:false;support:false;sitting:false};supportedEdits:string[];source:{project:'nautilus';contentVersion:typeof BENCH_VERSION;path:string;notice:string;wood:{path:string;repository:string;commit:string;originalPath:string;bytes:number;sha256:string}};availability:'shared-bench-renderer';entry:string;renderEntry:string;factory:string;usageCard:string;guide:string;editor:{entry:string;name:string};note:string;}
export interface BenchPlacement {entity:WorldEntity;asset:BenchAsset;bounds:NativeBounds;}
export interface NativeWorld {kind:'nautilus-extended-world';version:1;id:string;name:string;profileId:'native-metres-v1';bounds:{widthM:number;depthM:number;minHeightM:number;heightM:number};floors:Array<{id:string;index:number;label:string;elevationM:number}>;surfaces:Array<{id:string;floorId:string;role:'floor'|'roof'|'solid';bounds:NativeBounds;supports:boolean;supportFloorId:string|null}>;entities:WorldEntity[];links:Array<{id:string;kind:'stairs'|'ladder'|'ramp';from:{floorId:string;surfaceId:string;position:NativePoint};to:{floorId:string;surfaceId:string;position:NativePoint};bidirectional:boolean}>;}
export interface BenchWorldInspection {world:NativeWorld;benches:BenchPlacement[];proxies:WorldEntity[];profile:typeof BENCH_PROFILE;proxyScope:string;}
export class BenchError extends TypeError {code:string;diagnostics:Array<{code:string;path:string;message:string;action:string}>;}
export function isBenchContentId(id:unknown):boolean;
export function benchAssets():BenchAsset[];
export function benchAsset(id:BenchContentID):BenchAsset;
export function benchContent(input:unknown):BenchAsset;
export function inspectBenchWorld(input:unknown):BenchWorldInspection;
export function benchUsageCard():{id:typeof BENCH_FAMILY;version:1;contentVersion:typeof BENCH_VERSION;status:string;entry:string;renderEntry:string;guide:string;example:string;editor:string;profile:typeof BENCH_PROFILE;requires:string[];provides:string[];hostDecisions:string[];collisionRole:'visual-only'};
