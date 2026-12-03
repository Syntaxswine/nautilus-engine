import type {NativeWorld,BenchFinish} from '../bench-assets/index.js';
import type {NativeModel} from '../native-actors/index.js';
import type {FantasyEquipmentFinish} from '../fantasy-equipment-art/catalogue.js';
export type Json = null|boolean|number|string|Json[]|{[key:string]:Json};
export type ProfileID = 'visual-prop-v1'|'held-equipment-v1';
export interface VersionReference {id:string;version:number;digest:string}
export interface AssetReference {key:string;version:string;digest:string}
export interface WorkflowReference {id:string;revision:number;digest:string}
export interface SourceReference {repository:string;commit:string;path:string;label?:string}
export interface Diagnostic {code:string;path:string;message:string;action?:string}
export interface AuthoringFailure {ok:false;code:string;message:string;diagnostics:Diagnostic[]}
export class AuthoringError extends TypeError {code:string;diagnostics:Diagnostic[]}
export const AUTHORING_CONTRACT:Readonly<{id:'nautilus-asset-authoring';version:1;projectKind:'nautilus-asset-authoring-project';recipeVersion:1;units:'metres';maxBytes:8000000;maxDrafts:16}>;
export interface AuthoringProfile {id:ProfileID;version:1;editor:string;name:string;capabilities:string[];unsupported:string[]}
export const AUTHORING_PROFILES:Readonly<Record<ProfileID,AuthoringProfile>>;
export interface DiscoveredAsset {key:string;provider:'shared'|'native'|'equipment'|'parts';id:string;name:string;category:string;version:string;digest:string;publicEntry:string;source:Json;constraints:Record<string,Json>;route:{entry:string;action:string;placeable:boolean;limit:string};profiles:ProfileID[];metadata:Record<string,Json>}
export interface LookupOptions {query?:string;provider?:DiscoveredAsset['provider'];profile?:ProfileID;limit?:number}
export function lookupAuthoringAssets(options?:LookupOptions):DiscoveredAsset[];
export function authoringAsset(key:string):DiscoveredAsset;
export function assetReference(key:string):AssetReference;
export interface AuthoringTemplate {id:string;version:number;label:string;profile:ProfileID;checkProfile:{id:string;version:number};reference:{id:string;version:number};constraints:{bodyModels?:NativeModel[];allowedDecisions?:Decision['kind'][]};limits:string[];workflowIds?:string[];source?:SourceReference}
export interface CheckDefinition {id:string;kind:'machine'|'provider'|'review';capability:string;label:string}
export interface CheckProfile {id:string;version:number;label:string;profile:ProfileID;checks:CheckDefinition[];source?:SourceReference}
export interface ReviewReference {id:string;version:number;label:string;profile:ProfileID;bodyModels:NativeModel[];limits:string[];source?:SourceReference;pose?:Json;criteria?:Json[];fixtures?:Json}
export interface WorkflowNote {kind:'nautilus-workflow-note';version:1;id:string;revision:number;status:'draft'|'reviewed-reference';title:string;purpose:string;applicability:string[];example:SourceReference|null;steps:string[];pitfalls:string[];checks:string[];evidence:SourceReference[];author:{role:string;date:string};supersedes:WorkflowReference|null;limits:string[];publicEntry?:string;links?:{assets?:string[];profiles?:ProfileID[];templates?:Array<{id:string;version:number}>}}
export type WorkflowDraft = WorkflowNote & {status:'draft'};
export type EstablishedWorkflow = WorkflowNote & {status:'reviewed-reference'};
export interface RegistryContent {version:number;templates:AuthoringTemplate[];checkProfiles:CheckProfile[];references:ReviewReference[];workflows:EstablishedWorkflow[]}
export interface AuthoringRegistry extends RegistryContent {readonly digest:string}
/** Copies and deeply freezes content. Relevant records are versioned independently. */
export function createAuthoringRegistry(content?:RegistryContent):AuthoringRegistry;
export function registryReference(value:{id:string;version:number}):VersionReference;
export function authoringTemplates(registry:AuthoringRegistry,profile?:ProfileID):Array<AuthoringTemplate&{ref:VersionReference}>;
export function authoringWorkflows(registry:AuthoringRegistry,options?:{assetKey?:string;profile?:ProfileID;query?:string}):Array<EstablishedWorkflow&{ref:WorkflowReference;referenceIssues:Diagnostic[]}>;
export interface Decision {kind:'reuse'|'adapt'|'create';reason:string}
export interface BenchConfiguration {instanceId:string;floorId:string;position:{x:number;y:number};quarterTurns:0|1|2|3;finish:BenchFinish}
export interface EquipmentSlot {asset:AssetReference;finish:FantasyEquipmentFinish}
export interface EquipmentConfiguration {main:EquipmentSlot|null;off:EquipmentSlot|null;articulation:{draw:number;loaded:boolean};pose:{phase:'idle'|'windup'|'impact'|'recovery';progress:number;mode:'slash'|'thrust'|'heavy-blunt';guard:boolean;headingDeg:number}}
export interface AuthoringRecipe {profile:{id:ProfileID;version:1};asset:AssetReference;decision:Decision;template:VersionReference;checkProfile:VersionReference;reference:VersionReference;referenceNotices:string[];body:AssetReference;configuration:BenchConfiguration|EquipmentConfiguration;workflows:WorkflowReference[]}
export interface AuthoringProject {kind:'nautilus-asset-authoring-project';version:1;id:string;name:string;recipe:AuthoringRecipe;world:NativeWorld|null;drafts:WorkflowDraft[]}
export interface CreateProjectOptions {id?:string;name?:string;assetKey:string;profileId?:ProfileID;templateId?:string;templateVersion?:number;world?:NativeWorld|null;configuration?:BenchConfiguration|EquipmentConfiguration;decision?:Decision;bodyKey?:`native:${NativeModel}`}
/** Runtime refuses missing/stale content and unsupported slot/pose combinations. */
export function createAuthoringProject(options:CreateProjectOptions,registry:AuthoringRegistry):AuthoringProject;
export function openAuthoringProject(input:unknown,registry:AuthoringRegistry):AuthoringProject;
export function serializeAuthoringProject(input:unknown,registry:AuthoringRegistry):string;
export interface Candidate {project:AuthoringProject;command:{type:'put-content';entity:NativeWorld['entities'][number]}|null;inputKey:string}
export function authoringCandidate(input:unknown,registry:AuthoringRegistry):Candidate;
export interface CheckInputs {candidate:string;profile:{id:ProfileID;version:1};asset:AssetReference;template:VersionReference;checkProfile:VersionReference;body:AssetReference;reference:VersionReference;additionalAssets:AssetReference[]}
export function authoringInputs(input:unknown,registry:AuthoringRegistry):CheckInputs;
export function authoringInputKey(input:unknown,registry:AuthoringRegistry):string;
export type Triple = [number,number,number];
export interface MeshBounds {min:Triple;max:Triple}
export interface AuthoringObservation {kind:'nautilus-authoring-observation';version:1;inputKey:string;provider:ProfileID;models:Array<{asset:AssetReference;bounds:MeshBounds;scale:Triple;resources?:Json}>;body:{asset:AssetReference;bounds:MeshBounds;scale:Triple;pose:'standing-native-rest'};reference:VersionReference&{available:boolean;gripErrorM:number|null;poses:string[];construction?:Record<string,Json>;fit?:Record<string,Json>|null;coverage?:string}}
export function openAuthoringObservation(input:unknown,expected:{inputKey:string;project:AuthoringProject;inputs:CheckInputs}):AuthoringObservation;
export interface CheckResult extends CheckDefinition {status:'passed'|'error'|'measured'|'unavailable'|'needs-review';message:string;facts?:Json;criteria?:Json[]}
export interface CheckReport {ok:boolean;kind:'nautilus-authoring-check-report';version:1;completion:'incompatible'|'provider-unavailable'|'needs-review'|'evaluated';scope:string;referenceNotices:string[];inputKey:string;inputs:CheckInputs;checks:CheckResult[];unperformedVisualChecks:string[]}
export function checkAuthoringProject(input:unknown,registry:AuthoringRegistry,options?:{observation?:AuthoringObservation}):CheckReport|AuthoringFailure;
/** Portable signal shape keeps the headless declaration free of DOM types. */
export interface AuthoringSignal {readonly aborted:boolean;addEventListener(type:'abort',listener:()=>void,options?:{once?:boolean}):void;removeEventListener(type:'abort',listener:()=>void):void}
export interface PreparedAuthoringView {canCommit?():boolean;showPreview?():void;activate?():void;dispose():void}
export interface WorldResult {ok:boolean;code?:string;message?:string;token?:number;changed?:boolean;diagnostics?:Diagnostic[];presentationErrors?:string[]}
export interface NativeWorldDocument {readonly revision:number;readonly history:{undo:number;redo:number};readonly previewState:{token:number;world:NativeWorld}|null;readonly presentationErrors:string[];snapshot():NativeWorld;export():string;preview(command:unknown):WorldResult;commitPreview(token:number):WorldResult;cancelPreview():void;undo():boolean;redo():boolean;replace(world:unknown):WorldResult}
export interface OwnedNativeWorldDocument extends NativeWorldDocument {apply(command:unknown):WorldResult;readonly lastResult:WorldResult|null;dispose():void}
export function createNativeWorldDocument(input:unknown,options?:{maxHistoryEntries?:number;maxHistoryBytes?:number;presentation?:{prepare(world:NativeWorld):PreparedAuthoringView}|null}):OwnedNativeWorldDocument;
export interface SessionOptions {worldDocument?:NativeWorldDocument;prepare?:(project:AuthoringProject,context:{signal:AuthoringSignal;inputKey:string})=>Promise<PreparedAuthoringView|null>|PreparedAuthoringView|null;cancelPreparation?:()=>void;measure?:(project:AuthoringProject,context:{inputKey:string})=>Promise<AuthoringObservation>|AuthoringObservation|null;onChange?:()=>void;maxHistory?:number}
export type WorkflowCommand = {type:'workflow.draft';options?:{id?:string;authorRole?:string;date:string;from?:EstablishedWorkflow|null}}|{type:'workflow.open-draft'|'workflow.validate'|'workflow.export'|'workflow.contribute'|'workflow.keep';draft:WorkflowDraft}|{type:'workflow.open-contribution';contribution:unknown};
export type AuthoringCommand = WorkflowCommand|{type:'lookup';options?:LookupOptions}|{type:'templates';profile?:ProfileID}|{type:'workflows';options?:{assetKey?:string;profile?:ProfileID;query?:string}}|{type:'create';options:CreateProjectOptions}|{type:'preview'|'open';project:unknown}|{type:'commit';token:number}|{type:'inspect';key?:string}|{type:'select-instance';id:string}|{type:'cancel'|'invalidate-checks'|'undo'|'redo'|'checks'|'export'};
export type CommandResult = AuthoringFailure|CheckReport|{ok:true;assets?:DiscoveredAsset[];asset?:DiscoveredAsset;templates?:Array<AuthoringTemplate&{ref:VersionReference}>;workflows?:Array<EstablishedWorkflow&{ref:WorkflowReference;referenceIssues:Diagnostic[]}>;project?:AuthoringProject;token?:number;inputKey?:string;phase?:'preview';revision?:number;opened?:boolean;committed?:boolean;changed?:boolean;cancelled?:boolean;invalidated?:boolean;presentationErrors?:string[];json?:string;draft?:WorkflowDraft;contribution?:WorkflowContribution;status?:string;diagnostics?:Diagnostic[]};
export interface AuthoringSession {dispatch(command:AuthoringCommand):Promise<CommandResult>;snapshot():AuthoringProject;readonly registry:AuthoringRegistry;readonly worldDocument:NativeWorldDocument|null;readonly state:{profile:ProfileID;revision:number;pending:{token:number;inputKey:string}|null;checks:CheckReport|null;history:{undo:number;redo:number};retired:boolean;presentationErrors:string[]};dispose():Promise<void>}
export function createAuthoringSession(options:{project:AuthoringProject;registry?:AuthoringRegistry}&SessionOptions):AuthoringSession;
export interface AuthoringService {readonly session:AuthoringSession|null;readonly registry:AuthoringRegistry;dispatch(command:AuthoringCommand):Promise<CommandResult>;dispose():Promise<void>}
export function createAuthoringService(options?:{registry?:AuthoringRegistry;project?:AuthoringProject;sessionOptions?:SessionOptions}):AuthoringService;
export interface WorkflowValidation {ok:boolean;status:'incomplete'|'ready-to-propose';diagnostics:Diagnostic[]}
export interface WorkflowContribution {kind:'nautilus-workflow-contribution';version:1;status:'proposed';baseRegistry:{version:number;digest:string};draft:WorkflowDraft;validation:WorkflowValidation;publication:string;originalBaseRegistry?:{version:number;digest:string};registryChanged?:boolean}
export function createWorkflowDraft(options:{id?:string;authorRole?:string;date:string;from?:EstablishedWorkflow|null}):WorkflowDraft;
export function openWorkflowDraft(input:unknown):WorkflowDraft;
export function validateWorkflowDraft(input:unknown,registry:AuthoringRegistry):WorkflowValidation|AuthoringFailure;
export function workflowContribution(input:unknown,registry:AuthoringRegistry):WorkflowContribution;
export function openWorkflowContribution(input:unknown,registry:AuthoringRegistry):WorkflowContribution;
export function workflowReference(card:WorkflowNote):WorkflowReference;
