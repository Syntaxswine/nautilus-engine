import {createAuthoringRegistry,authoringTemplates,authoringWorkflows} from './registry.js';
import {lookupAuthoringAssets} from './discovery.js';
import {createAuthoringProject,openAuthoringProject} from './recipe.js';
import {createAuthoringSession} from './session.js';
import {dispatchWorkflowCommand} from './knowledge.js';
import {plain,fields,insist,outcome} from './data.js';
// The browser and JSONL host share this exact protocol, including pre-document
// discovery. No browser globals or separate agent planner enter this boundary.
export function createAuthoringService({registry=createAuthoringRegistry(),project,sessionOptions={}}={}){
 let session=project?createAuthoringSession({...sessionOptions,project,registry}):null,closed=false;
 return Object.freeze({get session(){return session;},get registry(){return registry;},async dispatch(input){try{
  insist(!closed,'AUTHORING_RETIRED','','The authoring service retired.');const c=plain(input);
  if(session)return await session.dispatch(c);
  const workflow=dispatchWorkflowCommand(c,registry);if(workflow)return workflow;
  switch(c?.type){
   case'lookup':fields(c,['type'],['options']);return{ok:true,assets:lookupAuthoringAssets(c.options||{})};
   case'templates':fields(c,['type'],['profile']);return{ok:true,templates:authoringTemplates(registry,c.profile)};
   case'workflows':fields(c,['type'],['options']);return{ok:true,workflows:authoringWorkflows(registry,c.options||{})};
   case'create':fields(c,['type','options']);session=createAuthoringSession({...sessionOptions,registry,project:createAuthoringProject(c.options,registry)});return{ok:true,project:session.snapshot()};
   case'open':fields(c,['type','project']);session=createAuthoringSession({...sessionOptions,registry,project:openAuthoringProject(c.project,registry)});return{ok:true,project:session.snapshot()};
   default:insist(false,'AUTHORING_COMMAND','','Lookup or create/open a supported recipe first.');
  }
 }catch(error){return outcome(error);}},async dispose(){if(closed)return;closed=true;await session?.dispose();}});
}
