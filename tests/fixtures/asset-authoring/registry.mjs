// Synthetic schema fixtures only, never the shipped Artist templates/references.
import {createAuthoringRegistry} from '../../../packages/asset-authoring/index.js';
export function testRegistry(overrides={}){
 const profile=(id,kind)=>({id:'test.'+kind,version:1,label:'Synthetic '+kind,profile:id});
 const bench=profile('visual-prop-v1','bench'),held=profile('held-equipment-v1','held');
 const check=(id,kind,capability)=>({id,kind,capability,label:'Test '+id});
 return createAuthoringRegistry({version:1,templates:[bench,held].map(p=>({...p,checkProfile:{id:p.id+'.checks',version:1},reference:{id:p.id+'.reference',version:1},constraints:{bodyModels:['goat'],allowedDecisions:['reuse','adapt','create']},limits:['Synthetic test fixture.']})),checkProfiles:[{...bench,id:bench.id+'.checks',checks:[check('identity','machine','content-identity'),check('bounds','provider','mesh-bounds'),check('player','provider','native-player'),check('fit','review','visual-fit')]},{...held,id:held.id+'.checks',checks:[check('hands','machine','hand-use'),check('grip','provider','hand-grip'),check('appearance','review','appearance')]}],references:[bench,held].map(p=>({...p,id:p.id+'.reference',bodyModels:['goat'],limits:['No gameplay sitting.'],criteria:['Review the edited candidate.']})),workflows:[],...overrides});
}
