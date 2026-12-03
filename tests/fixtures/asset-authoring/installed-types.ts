import {createAuthoringRegistry,createAuthoringProject,createAuthoringService,createNativeWorldDocument,createWorkflowDraft,workflowContribution,lookupAuthoringAssets,type AuthoringCommand,type AuthoringProject,type EquipmentConfiguration} from '@nautilus-engine/map-core/authoring';
const registry=createAuthoringRegistry(),p=createAuthoringProject({assetKey:'equipment:pick'},registry);
const service=createAuthoringService({registry,project:p});service.dispatch({type:'preview',project:p});service.dispatch({type:'checks'});service.dispatch({type:'export'});
lookupAuthoringAssets({profile:'visual-prop-v1',provider:'shared'});
const draft=createWorkflowDraft({id:'local.integration',date:'2026-12-02',authorRole:'Coder'});draft.steps=['Use the fixed public imports.'];workflowContribution(draft,registry);
const command:AuthoringCommand={type:'workflow.open-draft',draft};service.dispatch(command);
const equipment:EquipmentConfiguration={main:null,off:null,articulation:{draw:.6,loaded:false},pose:{phase:'idle',progress:0,mode:'slash',guard:false,headingDeg:0}};
const read:AuthoringProject=service.session!.snapshot();read.recipe.referenceNotices[0].toUpperCase();
createNativeWorldDocument(read.world).snapshot();
type IsAny<T>=0 extends(1&T)?true:false;const noAny:false=null as unknown as IsAny<typeof read>;
// @ts-expect-error no invented profile
lookupAuthoringAssets({profile:'mesh-sculpting'});
// @ts-expect-error no gameplay action in the authoring protocol
service.dispatch({type:'attack',target:'defender'});
// @ts-expect-error no timer/clock option in the headless host
createAuthoringService({clock:()=>0});
// @ts-expect-error explicit author date, no hidden clock
createWorkflowDraft({id:'local.no-date'});
// @ts-expect-error a recipe has no arbitrary scale edit
createAuthoringProject({assetKey:'equipment:pick',configuration:{...equipment,scale:2}},registry);
// @ts-expect-error no native sit role is advertised
const phase:EquipmentConfiguration['pose']['phase']='sit';
// @ts-expect-error headless consumer intentionally compiles without DOM
document.createElement('canvas');
