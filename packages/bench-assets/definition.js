// Original native-metre recipe. Surface detail comes from the accepted wood paint.
const freeze=value=>{if(value&&typeof value==='object'){Object.values(value).forEach(freeze);Object.freeze(value);}return value;};
const box=(id,x0,x1,y0,y1,h0,h1,grainAxis='x',paintColumn=0)=>({id,bounds:{min:{x:x0,y:y0,h:h0},max:{x:x1,y:y1,h:h1}},grainAxis,paintColumn});
export const BENCH_FAMILY='nautilus:wooden-bench';
export const BENCH_VERSION='1.0.0';
export const BENCH_PROFILE='native-visual-bench-v1';
export const BENCH_BOUNDS=freeze({min:{x:-.5,y:-.25,h:0},max:{x:.5,y:.25,h:.88}});
export const BENCH_PARTS=freeze([
 box('seat-front',-.5,.5,-.25,-.10,.43,.48,'x',0),
 box('seat-middle',-.5,.5,-.085,.065,.43,.48,'x',1),
 box('seat-back',-.5,.5,.08,.23,.43,.48,'x',2),
 box('leg-front-left',-.44,-.38,-.20,-.14,0,.43,'h',1),
 box('leg-front-right',.38,.44,-.20,-.14,0,.43,'h',2),
 box('leg-back-left',-.44,-.38,.16,.22,0,.88,'h',0),
 box('leg-back-right',.38,.44,.16,.22,0,.88,'h',3),
 box('back-lower',-.5,.5,.21,.25,.58,.69,'x',2),
 box('back-upper',-.5,.5,.21,.25,.73,.86,'x',3),
 box('rail-left',-.43,-.39,-.20,.22,.17,.22,'y',1),
 box('rail-right',.39,.43,-.20,.22,.17,.22,'y',2),
 box('rail-front',-.4,.4,-.19,-.15,.20,.25,'x',0)
]);
export const BENCH_FINISHES=freeze([{id:'honey',label:'Honey wood',tint:0xffe7b5},{id:'walnut',label:'Walnut wood',tint:0x9c7864}]);
export const BENCH_WOOD=freeze({path:'vendor/farmyard-door-visuals/251bf8094b5f9ebe44208443084c1a6d6658512a/sites/tactical-animal/dist/aft/assets/environment/hybrid-surfaces/wood-factory-v2.png',repository:'https://github.com/Syntaxswine/farmyard-commando',commit:'251bf8094b5f9ebe44208443084c1a6d6658512a',originalPath:'sites/tactical-animal/dist/aft/assets/environment/hybrid-surfaces/wood-factory-v2.png',bytes:2757790,sha256:'fd84b8b6dffb4974ce19c51d8a8e0dbe7295a2dddcf8c262eaa94e542ed64021'});
