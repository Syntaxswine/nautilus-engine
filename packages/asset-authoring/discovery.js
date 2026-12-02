import {listSharedAssets} from '../assets/index.js';
import {benchAsset,isBenchContentId} from '../bench-assets/index.js';
import {listNativeActors} from '../native-actors/index.js';
import {listFantasyEquipmentArt} from '../fantasy-equipment-art/catalogue.js';
import {listMeleeEquipment} from '../melee-core/equipment.js';
import {discoverPartDefinitions} from '../parts-core/index.js';
import {partsConformanceFixture} from '../parts-core/fixtures.js';
import {copy,digest,plain,fields,text,integer,insist} from './data.js';

export const AUTHORING_PROFILES=Object.freeze({
 'visual-prop-v1':{id:'visual-prop-v1',version:1,editor:'examples/extended-world.html',name:'Native-height visual prop',capabilities:['bench-content','native-quarter-turn','finish','world-v1'],unsupported:['mesh sculpting','custom scale','collider','sitting','legacy map placement']},
 'held-equipment-v1':{id:'held-equipment-v1',version:1,editor:'apps/asset-studio/',name:'Standing native-goat equipment reference',capabilities:['equipment-art','native-goat-hands','finish','draw-load','pose-reference'],unsupported:['scene placement','inventory changes','attack or guard authority','new animation roles','ranged ballistics']}
});
let cached;
function make(provider,record,options){
 // Existing JS catalogues have optional undefined fields (static socket moves).
 // Preserve their JSON wire form; user-authored contracts remain strictly plain.
 const result=JSON.parse(JSON.stringify({key:provider+':'+record.id,provider,id:record.id,name:record.name||record.label,category:record.category||options.category,version:String(record.version??record.contentVersion??1),publicEntry:options.publicEntry,source:copy(options.source??record.source??{}),constraints:options.constraints,route:options.route,profiles:options.profiles||[],metadata:copy(record)}));
 result.digest=digest(result);return result;
}
function catalogue(){
 if(cached)return cached;
 const values=listSharedAssets().map(record=>{
  const bench=isBenchContentId(record.id),asset=bench?benchAsset(record.id):record;
  return make('shared',asset,{category:record.category,publicEntry:asset.entry||'./assets',profiles:bench?['visual-prop-v1']:[],
   route:bench?{entry:'examples/extended-world.html',action:'native-content',placeable:true,limit:'Native-height world-v1 only; visual content.'}:{entry:record.guide||(record.category==='Buildings'?'buildings/':record.category==='Items'?'docs/rock-distraction.md':record.category==='Artwork'?'docs/shared-artwork.md':'index.html'),action:'existing-library',placeable:false,limit:'No instantiation in this two-profile studio. Original provider availability is '+record.availability+'; use its documented host/library route.'},
   constraints:bench?{units:'metres',frame:asset.frame,nativeBounds:asset.bounds,reservedFootprint:null,parts:asset.parts,anchors:{origin:'ground-centre'},materials:{paint:asset.source.wood,ownership:'Host supplies paint; model owns its cloned material and geometry.'},collision:asset.collision,supportedEdits:asset.supportedEdits}:{units:record.dimensions?.metresPerUnit===1?'metres':'provider-declared',frame:null,nativeBounds:null,reservedFootprint:record.dimensions||null,anchors:null,materials:null,collision:{role:'provider-required'},note:'Declared catalogue dimensions/placement reservations are not measured mesh bounds.'}});
 });
 for(const actor of listNativeActors())values.push(make('native',actor,{category:'Native player reference',publicEntry:'./native-actors',source:{data:actor.data,paint:actor.paint,factory:actor.factory},route:{entry:'apps/asset-studio/',action:'inspect-reference',placeable:false,limit:'A native rig/reference, not a cast or spawn command. Native roles remain idle/walk.'},constraints:{units:'metres',frame:{up:'+Y',restForward:actor.restForward},nativeBounds:actor.bounds,reservedFootprint:null,anchors:{origin:'native ground root'},materials:{paint:actor.paint},collision:{role:'host-body-required'},nativeScale:actor.nativeScale,declaredHeightM:actor.heightM,roles:actor.roles}}));
 const definitions=new Map(listMeleeEquipment().map(v=>[v.id,v]));
 for(const art of listFantasyEquipmentArt())values.push(make('equipment',art,{category:'Held equipment',publicEntry:'./fantasy-equipment-art',source:{catalogue:'packages/fantasy-equipment-art/catalogue.js',provenance:art.handoff.provenance,artRevision:'painted-v2',acceptedArt:'700bc3e93de495400bb74a6b3b7618b1426fb1f3'},profiles:['held-equipment-v1'],route:{entry:'apps/asset-studio/',action:'equipment-reference',placeable:false,limit:'Native standing-goat visual authoring; no legacy Objects placement or gameplay action.'},constraints:{units:art.units,frame:art.axes,nativeBounds:art.bounds,reservedFootprint:null,anchors:art.sockets,grips:art.grip,materials:{finishes:art.finishes,texture:art.resources.textureSize,ownership:'Art handle owns its resources; host supplies the existing Three namespace.'},collision:{role:'visual-only',solid:false,support:false},handUse:{hands:definitions.get(art.id).hands,slot:definitions.get(art.id).slot},articulation:art.articulation}}));
 for(const part of discoverPartDefinitions(partsConformanceFixture().definitions))values.push(make('parts',part,{category:'Functional-part conformance',publicEntry:'./parts',source:part.source,route:{entry:'examples/game-starter.html',action:'public-guide',placeable:false,limit:'ABI conformance definition, not a reviewed visual kit or a supported studio placement.'},constraints:{units:'metres',frame:'world-x-y-h; native quarter turns',nativeBounds:null,reservedFootprint:null,anchors:null,materials:null,collision:{role:'explicit-compiler-provider'},parameters:part.parameters}}));
 cached=values.sort((a,b)=>a.key.localeCompare(b.key));return cached;
}
export function lookupAuthoringAssets(options={}){
 const o=plain(options);fields(o,[],['query','provider','profile','limit']);if(o.query!==undefined)text(o.query,'/query',200,{empty:true});if(o.provider!==undefined)insist(['shared','native','equipment','parts'].includes(o.provider),'AUTHORING_PROVIDER','/provider','Choose a discovered public provider.');if(o.profile!==undefined)insist(Object.hasOwn(AUTHORING_PROFILES,o.profile),'AUTHORING_PROFILE','/profile','Choose one of the two supported profiles.');const limit=o.limit??1000;integer(limit,'/limit',1,1000);const query=(o.query||'').trim().toLocaleLowerCase();return copy(catalogue().filter(v=>(!o.provider||v.provider===o.provider)&&(!o.profile||v.profiles.includes(o.profile))&&(!query||[v.key,v.name,v.category].some(t=>t.toLocaleLowerCase().includes(query)))).slice(0,limit));
}
export function authoringAsset(key){const asset=catalogue().find(v=>v.key===key);insist(asset,'AUTHORING_ASSET_MISSING','/asset/key','The selected public asset is missing: '+key);return copy(asset);}
export function assetReference(key){const a=authoringAsset(key);return{key:a.key,version:a.version,digest:a.digest};}
export function resolveAssetReference(value,path='/asset'){
 const ref=plain(value);fields(ref,['key','version','digest'],[],path);const a=authoringAsset(ref.key);insist(ref.version===a.version&&ref.digest===a.digest,'AUTHORING_ASSET_STALE',path,'The relevant content/constraints changed. Inspect and select the current asset explicitly.');return a;
}
