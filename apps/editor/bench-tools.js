import {benchAssets,benchContent,isBenchContentId} from '../../packages/bench-assets/index.js';

// Ordinary controls for one supported content family. The parent retains the
// document, working floor, preview token, history, saves and import authority.
export function installBenchTools({root,document,viewport,getFloor,cancelPreview,previewContent,applyContent,applyPreview,onSelect,onPlanTool,onError,signal}){
 const owner=root.ownerDocument,panel=owner.createElement('details');panel.className='ew-panel ew-bench-panel';
 panel.innerHTML=`<summary>Bench assets · visual only</summary><p class="ew-hint">One-metre wooden bench · 12 named parts. No collision, support or sitting behavior.</p>
 <label>Instance on this floor<select id="ew-bench-instance"></select></label>
 <form id="ew-bench-form"><label>Finish<select id="ew-bench-finish"></select></label><label>Stable instance<input id="ew-bench-id" readonly></label>
 <div class="ew-numbers"><label>X centre (m)<input id="ew-bench-x" type="number" step="0.1" required></label><label>Y centre (m)<input id="ew-bench-y" type="number" step="0.1" required></label></div>
 <label>Turn<select id="ew-bench-turn"><option value="0">0°</option><option value="1">90°</option><option value="2">180°</option><option value="3">270°</option></select></label>
 <div class="ew-action-pair"><button id="ew-bench-preview" type="submit">Preview placement</button><button id="ew-bench-apply" type="button" disabled>Apply preview</button></div></form>
 <div class="ew-action-pair"><button id="ew-bench-cancel" type="button">Cancel preview</button><button id="ew-bench-delete" type="button" disabled>Remove bench</button></div><button id="ew-bench-plan" type="button">Place in plan</button>
 <button id="ew-bench-cancel-load" type="button" hidden>Cancel paint loading</button><output id="ew-bench-status" role="status" aria-live="polite">Choose a finish and preview its placement.</output>
 <canvas id="ew-bench-canvas" class="ew-bench-canvas" aria-label="Selected bench at native scale; grid squares are one metre" tabindex="0"></canvas>
 <p id="ew-bench-content" class="ew-hint"></p><p class="ew-hint">This close view shows the selected bench. The world plan keeps every floor and its existing proxy anchors.</p>`;
 root.querySelector('aside').prepend(panel);const q=id=>panel.querySelector('#ew-bench-'+id),assets=benchAssets();for(const asset of assets)q('finish').append(new Option(asset.name,asset.finish));
 let selectedId=null,lastRevision=-1,lastFloor=null,request=0,disposed=false;
 const benches=()=>document.snapshot().entities.filter(e=>e.kind==='content'&&isBenchContentId(e.content.id)&&e.floorId===getFloor().id);
 const selected=()=>benches().find(e=>e.id===selectedId);
 function nextId(){const w=document.snapshot(),ids=new Set(['floors','surfaces','entities','links'].flatMap(key=>w[key].map(value=>value.id)));let n=1;while(ids.has('bench-'+n))n++;return 'bench-'+n;}
 function fill(){const entity=selected(),world=document.snapshot();q('id').value=entity?.id||nextId();q('finish').value=entity?benchContent(entity.content).finish:q('finish').value||'honey';q('x').value=String(entity?.position.x??Math.min(12,world.bounds.widthM/2));q('y').value=String(entity?.position.y??Math.min(10.5,world.bounds.depthM/2));q('turn').value=String(entity?((Math.round(entity.yawRadians/(Math.PI/2))%4)+4)%4:0);q('delete').disabled=!entity;viewport.focus(entity?.id||null,getFloor());}
 function render(){
  if(disposed)return;const floor=getFloor(),list=benches();
  if(lastRevision!==document.revision||lastFloor!==floor.id){lastRevision=document.revision;lastFloor=floor.id;if(!list.some(e=>e.id===selectedId))selectedId=null;q('instance').replaceChildren(new Option('New bench',''),...list.map(e=>new Option(e.id+' · '+benchContent(e.content).finish,e.id)));q('instance').value=selectedId||'';fill();if(viewport.snapshot().phase!=='loading')q('status').textContent=selectedId?'Selected '+selectedId+' · committed world content.':'Choose a finish and preview a new bench.';}
  const pending=document.previewState;q('apply').disabled=!pending||pending.commandType!=='put-content';
  const asset=assets.find(a=>a.finish===q('finish').value);q('content').textContent=asset.id+' · content '+asset.version+' · visual-only';
 }
 const listen=(element,type,fn)=>element.addEventListener(type,fn,{signal});
 function invalidate(){request++;cancelPreview();render();}
 async function preview(){
  if(!q('form').reportValidity())return;cancelPreview();const mine=++request,revision=document.revision,floor=getFloor(),previous=selected(),asset=assets.find(a=>a.finish===q('finish').value),turns=Number(q('turn').value);
  const entity={...(previous||{}),id:previous?.id||nextId(),kind:'content',content:{id:asset.id,version:asset.version},floorId:floor.id,position:{x:q('x').valueAsNumber,y:q('y').valueAsNumber,h:floor.elevationM},yawRadians:[0,Math.PI/2,Math.PI,-Math.PI/2][turns],supportSurfaceId:previous?.supportSurfaceId??null};
  try{q('cancel-load').hidden=false;q('status').textContent='Preparing accepted wood paint…';await viewport.ensure(q('canvas'));if(disposed||mine!==request)return;if(document.revision!==revision||getFloor().id!==floor.id){q('status').textContent='Placement cancelled because the document or working floor changed.';return;}viewport.focus(entity.id,floor);const result=previewContent({type:'put-content',entity});q('status').textContent=result.ok?'Preview only. Apply to place or edit this bench.':result.message;render();}
  catch(error){if(!disposed&&mine===request){q('status').textContent=error.name==='AbortError'?'Paint loading cancelled. The world is unchanged.':error.message;onError(error);}}
  finally{if(!disposed)q('cancel-load').hidden=viewport.snapshot().phase!=='loading';}
 }
 listen(q('form'),'submit',event=>{event.preventDefault();void preview();});listen(q('form'),'input',()=>{invalidate();q('status').textContent='Values changed. Preview before applying.';});listen(q('instance'),'change',()=>{invalidate();selectedId=q('instance').value||null;fill();onSelect(selectedId);});
 listen(q('apply'),'click',applyPreview);listen(q('cancel'),'click',()=>{invalidate();q('status').textContent='Preview cancelled. The world is unchanged.';});
 listen(q('delete'),'click',()=>{invalidate();const entity=selected();if(!entity)return;const result=applyContent({type:'remove-content',id:entity.id});if(result.ok){selectedId=null;lastRevision=-1;render();}else q('status').textContent=result.message;});
 listen(q('cancel-load'),'click',()=>{request++;cancelPreview();try{viewport.cancel();}catch(error){onError(error);}q('cancel-load').hidden=true;q('status').textContent='Paint loading cancelled. The world is unchanged.';});
 listen(q('plan'),'click',onPlanTool);
 return Object.freeze({render,
  get selectedId(){return selectedId;},
  select(id){selectedId=id;lastRevision=-1;panel.open=true;render();},
  clearSelection(){selectedId=null;lastRevision=-1;},
  committed(id){selectedId=id;lastRevision=-1;},
  opened(){request++;selectedId=benches()[0]?.id||null;lastRevision=-1;if(selectedId)panel.open=true;render();},
  place(point){panel.open=true;render();q('x').value=String(Math.round(point.x*100)/100);q('y').value=String(Math.round(point.y*100)/100);void preview();},
  invalidate(){request++;},
  async prepareFor(world){const hasBench=world.entities.some(e=>e.kind==='content'&&isBenchContentId(e.content.id));if(hasBench){panel.open=true;q('cancel-load').hidden=false;q('status').textContent='Preparing the imported bench paint…';try{await viewport.ensure(q('canvas'));}finally{if(!disposed)q('cancel-load').hidden=viewport.snapshot().phase!=='loading';}}},
  snapshot:()=>({selectedId,view:viewport.snapshot()}),
  dispose(){if(disposed)return;disposed=true;request++;viewport.cancel();}
 });
}
