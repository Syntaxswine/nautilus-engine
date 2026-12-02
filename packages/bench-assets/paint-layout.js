// Original bench-specific atlas layout, in top-left pixel coordinates.
// No tiling, texture transforms, cloned textures, shader or renderer service.
export const BENCH_PAINT_SIZE=1024;
const boards={'seat-front':0,'seat-middle':1,'seat-back':2,'back-lower':3,'back-upper':4};
const posts={'leg-front-left':0,'leg-front-right':1,'leg-back-left':2,'leg-back-right':3};
const rails={'rail-left':0,'rail-right':1,'rail-front':2};
export function benchPaintFace(part,finish,faceAxis){
 const half=finish==='honey'?0:512,grain=['x','h','y'].indexOf(part.grainAxis);
 if(faceAxis===grain){const cap=part.paintColumn;return {x:half+cap*128,y:896,w:128,h:128,vertical:false,kind:'end-grain'};}
 if(Object.hasOwn(boards,part.id)){
  const y=boards[part.id]*128,isSeat=part.id.startsWith('seat-'),broad=isSeat?faceAxis===1:faceAxis===2;
  // Broad sitting/backrest faces get their complete individual painted board.
  // Narrow edges use a quieter off-centre band, avoiding duplicated fixing pins.
  return {x:half,y:y+(broad?0:18),w:512,h:broad?128:28,vertical:false,kind:broad?'board':'board-edge'};
 }
 if(Object.hasOwn(posts,part.id))return {x:half+posts[part.id]*128,y:640,w:128,h:128,vertical:true,kind:'post'};
 const column=rails[part.id],x=[0,170,341][column],w=[170,171,171][column];
 return {x:half+x,y:768,w,h:128,vertical:false,kind:'rail'};
}
export function benchPaintUV(geometry,part,finish){
 const positions=geometry.attributes.position,normals=geometry.attributes.normal,uv=geometry.attributes.uv;
 const grain=['x','h','y'].indexOf(part.grainAxis),lengths=[part.bounds.max.x-part.bounds.min.x,part.bounds.max.h-part.bounds.min.h,part.bounds.max.y-part.bounds.min.y];
 for(let i=0;i<uv.count;i++){
  const p=[positions.getX(i),positions.getY(i),positions.getZ(i)],normal=[normals.getX(i),normals.getY(i),normals.getZ(i)],face=normal.findIndex(value=>Math.abs(value)>.5),region=benchPaintFace(part,finish,face);
  const tangent=[0,1,2].filter(axis=>axis!==face),along=face===grain?tangent[0]:grain,across=tangent.find(axis=>axis!==along);
  const a=p[along]/lengths[along]+.5,b=p[across]/lengths[across]+.5;
  const u=region.vertical?b:a,v=region.vertical?a:b,pad=4;
  // TextureLoader's standard flipY convention; never change the borrowed map.
  uv.setXY(i,(region.x+pad+u*(region.w-2*pad))/BENCH_PAINT_SIZE,1-(region.y+pad+(1-v)*(region.h-2*pad))/BENCH_PAINT_SIZE);
 }uv.needsUpdate=true;
}
