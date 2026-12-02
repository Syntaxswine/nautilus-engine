// Original native-metre recipe. Small joinery, grain and wear live in the painted skin.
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
 box('leg-back-left',-.44,-.38,.19,.25,0,.88,'h',0),
 box('leg-back-right',.38,.44,.19,.25,0,.88,'h',3),
 box('back-lower',-.5,.5,.15,.19,.58,.69,'x',2),
 box('back-upper',-.5,.5,.15,.19,.73,.86,'x',3),
 box('rail-left',-.43,-.39,-.20,.22,.38,.43,'y',1),
 box('rail-right',.39,.43,-.20,.22,.38,.43,'y',2),
 box('rail-front',-.4,.4,-.19,-.15,.20,.25,'x',0)
]);
// The original atlas carries both full palettes; preserve the host's colour.
export const BENCH_FINISHES=freeze([{id:'honey',label:'Honey wood',tint:0xffffff},{id:'walnut',label:'Walnut wood',tint:0xffffff}]);
// Empty import commit: original in-tree art, pinned by this digest and its enclosing
// reviewed Nautilus commit, rather than falsely claiming a donor/source commit.
export const BENCH_WOOD=freeze({path:'assets/benches/painted-v1/bench-atlas.png',repository:'https://github.com/Syntaxswine/nautilus-engine',commit:'',originalPath:'assets/benches/painted-v1/source/bench-master.png',bytes:1599049,sha256:'3571c3cea8126579ba0e079f4aa076f9572355991fbe7244c831c075a876adbe'});
