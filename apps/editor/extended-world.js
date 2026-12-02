import {openWorld,WORLD_CONTRACT} from '../../packages/world-core/index.js';
import {createFloorNavigation} from '../../packages/floor-navigation/index.js';
import {mountFloorNavigation} from '../../packages/floor-navigation/dom.js';
import {createExtendedWorldDocument} from './extended-world-document.js';
import {createExtendedWorldView} from './extended-world-view.js';
import * as THREE from '../../packages/render-effects/three.js';
import {inspectBenchWorld} from '../../packages/bench-assets/index.js';
import {createBenchViewport} from './bench-viewport.js';
import {installBenchTools} from './bench-tools.js';

export const EXTENDED_WORLD_STORAGE_KEY='nautilus-engine:extended-world-editor:1';
const round=value=>Number(value.toFixed(6));
const errorText=error=>error.diagnostics?.[0]?.message||error.message||'The operation was rejected.';

export function mountExtendedWorldEditor(root,{initialWorld,fixture=initialWorld,initialSelectedId=null,storage,benchTextureLoader,benchRendererFactory,benchReferenceFactory=null,onDocumentChange=()=>{}}={}) {
  const owner=root.ownerDocument,events=new AbortController(),viewport=createBenchViewport(THREE,{textureLoader:benchTextureLoader,createRenderer:benchRendererFactory,referenceFactory:benchReferenceFactory});
  const document=createExtendedWorldDocument(initialWorld,{presentation:viewport.presentation});
  let navigation,floorView,unsubscribe,benchTools=null,selectedSurfaceId=null,previewToken=null,previewId=null,previewKind=null,disposed=false,loadTicket=0,lastFloorId=null,savedJSON=null,authoringTargetFloor=null,authoringSeenRevision=0;
  let store=storage;
  if(store===undefined)try{store=owner.defaultView.localStorage;}catch{store=null;}
  root.innerHTML=`
    <div class="ew-intro"><p class="ew-eyebrow">EXTENDED WORLD · AUTHORING</p><h1 id="ew-title"></h1><p>Edit measured geometry at its native height. The opening fixture has fifteen occupied stories, a roof deck, and a lower neighbour.</p></div>
    <nav class="ew-toolbar" aria-label="World document actions">
      <button id="ew-new">Native fixture</button><button id="ew-import">Import world</button><button id="ew-export">Export world</button>
      <button id="ew-save">Save here</button><button id="ew-restore">Restore saved</button><button id="ew-undo">Undo</button><button id="ew-redo">Redo</button>
      <input id="ew-file" type="file" accept=".json,application/json" hidden>
    </nav>
    <div class="ew-save-line"><span id="ew-save-state"></span><span id="ew-history"></span></div>
    <div class="ew-layout"><section class="ew-workspace" aria-label="Native world geometry">
      <div class="ew-workspace-heading"><span>WORLD & WORKING FLOOR</span><span id="ew-working"></span></div>
      <div class="ew-views"><figure><figcaption>World overview <span>Height in metres</span></figcaption><svg id="ew-axon" role="img" aria-label="Measured world geometry, explicit floor datums and independent roofs"></svg></figure>
        <figure><figcaption>Working floor <span>Top view · X / Y metres</span></figcaption><svg id="ew-plan" role="img" tabindex="0" aria-label="Editable plan of the selected floor"></svg><p class="ew-plan-hint">Select a body to edit it, or drag a box and preview it.</p></figure></div>
      <div class="ew-workspace-bottom"><div id="ew-floor-control"></div><div class="ew-legend"><span>■ Working floor</span><span>■ Other floors</span><span>● Supported anchor</span><small>Gold dots mark declared stair landings.</small></div></div>
      <p id="ew-view-counts" class="ew-counts"></p>
    </section><aside>
      <section class="ew-panel"><p class="ew-eyebrow">GEOMETRY</p><h2>Edit a box</h2>
        <label>Plan tool<select id="ew-tool"><option value="select">Select geometry</option><option value="box">Draw a box preview</option><option value="bench">Place selected bench</option></select></label>
        <label>Surface on this floor<select id="ew-surface"></select></label><label>Stable identity<input id="ew-id" readonly></label>
        <form id="ew-measurements"><div class="ew-numbers">
          <label>X from (m)<input id="ew-min-x" type="number" step="any" required></label><label>X to (m)<input id="ew-max-x" type="number" step="any" required></label>
          <label>Y from (m)<input id="ew-min-y" type="number" step="any" required></label><label>Y to (m)<input id="ew-max-y" type="number" step="any" required></label>
          <label>Bottom h (m)<input id="ew-min-h" type="number" step="any" required></label><label>Top h (m)<input id="ew-max-h" type="number" step="any" required></label>
        </div><div class="ew-action-pair"><button id="ew-preview" type="submit">Preview geometry</button><button id="ew-apply" type="button" class="ew-primary" disabled>Apply preview</button></div></form>
        <div class="ew-action-pair"><button id="ew-cancel" disabled>Cancel preview</button><button id="ew-delete" disabled>Remove surface</button></div>
        <output id="ew-edit-status" role="status" aria-live="polite">Ready. Select a floor or preview a measured box.</output>
        <p id="ew-surface-info" class="ew-hint"></p><p class="ew-hint">Preview is temporary. Changing floors cancels it. Drawn coordinates snap to 0.01 m; typed coordinates stay explicit.</p>
      </section>
      <section class="ew-panel"><p class="ew-eyebrow">STATIC GEOMETRY QUERIES</p><h2>Inspect a contact</h2><p class="ew-hint">Probe the committed world at X 12 / Y 10.5, or trace across the room at 0.8 m above this floor. Hidden floors stay in the queries.</p>
        <div class="ew-action-pair"><button id="ew-support">Check support</button><button id="ew-trace">Trace room</button></div><output id="ew-query">No query yet.</output>
      </section>
      <section class="ew-panel"><p class="ew-eyebrow">COMPATIBILITY</p><h2>Preserve the whole world</h2><label>Legacy target<select id="ew-legacy-target"><option value="aft-map-v2">AFT map v2</option><option value="aft-block-v1">AFT block v1</option></select></label><button id="ew-legacy">Check legacy export</button><output id="ew-legacy-result">Export world keeps every floor. Legacy formats require a reviewed conversion.</output></section>
    </aside></div>
    <output id="ew-status">Ready. Select a floor or preview a measured box.</output>
    <p class="ew-boundary">Authoring and static AABB queries. Stair links declare supported endpoints; they do not execute movement. Actor marks are spawn/query proxies. No character simulation, combat, fire, dynamic doors or consumer-game adoption is included.</p>`;
  const q=id=>root.querySelector('#ew-'+id),listen=(element,type,callback)=>element.addEventListener(type,callback,{signal:events.signal});
  const status=(message,error=false)=>{for(const id of ['status','edit-status']){q(id).textContent=message;q(id).dataset.error=String(error);}};
  const fail=error=>status(errorText(error),true);
  const view=createExtendedWorldView({axon:q('axon'),plan:q('plan'),counts:q('view-counts')},{onSelect:selectSurface,onDraw:drawBox,onSelectContent:id=>{cancelPreview();benchTools.select(id);selectedSurfaceId=null;surfaceList();render();},onPlaceBench:point=>benchTools.place(point)});
  const currentFloor=()=>navigation.state.floors.find(floor=>floor.id===navigation.state.selectedId);
  function nextId() {
    const world=document.snapshot(),ids=new Set(['floors','surfaces','entities','links'].flatMap(key=>world[key].map(record=>record.id)));
    let index=1;while(ids.has('editor:box:'+index))index++;return 'editor:box:'+index;
  }
  function cancelPreview(message=null) {
    benchTools?.invalidate();const existed=document.cancelPreview(),dragged=view.cancelGesture();previewToken=null;previewId=null;previewKind=null;
    q('apply').disabled=true;q('cancel').disabled=true;
    if(message&&(existed||dragged))status(message);return existed||dragged;
  }
  function fillMeasurements() {
    const floor=currentFloor(),source=document.queries.recordsForFloor(floor.id).surfaces.find(surface=>surface.id===selectedSurfaceId);
    const bounds=source?.bounds||{min:{x:8,y:7,h:floor.elevationM},max:{x:11,y:7.16,h:round(floor.elevationM+2)}};
    q('id').value=source?.id||nextId();
    for(const side of ['min','max'])for(const axis of ['x','y','h'])q(side+'-'+axis).value=String(bounds[side][axis]);
    q('delete').disabled=!source;
    q('surface-info').textContent=source?source.role+' · '+(source.supports?'supporting top':'non-supporting box')+(source.supportFloorId?' · confirmed '+source.supportFloorId:''):'New solid box. Geometry alone does not create a playable floor.';
  }
  function surfaceList() {
    const surfaces=document.queries.recordsForFloor(currentFloor().id).surfaces;
    if(!surfaces.some(surface=>surface.id===selectedSurfaceId))selectedSurfaceId=null;
    q('surface').replaceChildren(new Option('New box', ''));
    for(const surface of surfaces)q('surface').append(new Option(surface.id,surface.id));
    q('surface').value=selectedSurfaceId||'';fillMeasurements();
  }
  function render() {
    if(disposed)return;
    const world=document.snapshot(),preview=document.previewState;
    view.render({world,floorId:currentFloor().id,preview:preview?.world,selectedSurfaceId:previewKind==='surface'?previewId:selectedSurfaceId,selectedContentId:previewKind==='content'?previewId:benchTools?.selectedId,tool:q('tool').value});
    q('title').textContent=world.name;q('working').textContent=currentFloor().id+' · '+currentFloor().elevationM+' m';
    q('undo').disabled=!document.history.undo;q('redo').disabled=!document.history.redo;
    q('history').textContent=document.history.undo+' undo · '+document.history.redo+' redo';
    q('save-state').textContent=document.export()===savedJSON?'Saved in this browser':'World has not been saved here';
    q('save').disabled=!store;q('restore').disabled=!store;
    benchTools?.render();viewport.focus(previewKind==='content'?previewId:benchTools?.selectedId,currentFloor());
    try{onDocumentChange();}catch(error){status('World/history retained; authoring observer reported: '+errorText(error));}
  }
  const prepareNavigation=(world,selectedId)=>createFloorNavigation({floors:world.floors,selectedId,
    cancelPreview:()=>{cancelPreview('Floor changed; uncommitted preview cancelled.');}});
  function installNavigation(candidate) {
    unsubscribe?.();floorView?.dispose();navigation?.dispose();lastFloorId=null;
    navigation=candidate;
    floorView=mountFloorNavigation(q('floor-control'),navigation,{showModes:false,label:'Working floor',onError:fail});
    unsubscribe=navigation.subscribe(state=>{
      if(state.selectedId!==lastFloorId){lastFloorId=state.selectedId;selectedSurfaceId=null;surfaceList();q('query').textContent='No query on this floor yet.';}
      render();
    });
  }
  function selectSurface(id) {
    cancelPreview();benchTools?.clearSelection();selectedSurfaceId=id;surfaceList();render();status('Selected '+id+'. Adjust its measured bounds, then preview.');
  }
  function commandFromForm() {
    const source=document.queries.recordsForFloor(currentFloor().id).surfaces.find(surface=>surface.id===selectedSurfaceId);
    const bounds={min:{},max:{}};
    for(const side of ['min','max'])for(const axis of ['x','y','h'])bounds[side][axis]=q(side+'-'+axis).valueAsNumber;
    return {type:'put-surface',surface:source?{...source,bounds}:{id:q('id').value,floorId:currentFloor().id,role:'solid',bounds,supports:false,supportFloorId:null}};
  }
  function previewGeometry() {
    if(!q('measurements').reportValidity())return false;
    const command=commandFromForm(),result=document.preview(command);
    previewToken=result.ok?result.token:null;previewId=result.ok?command.surface.id:null;previewKind=result.ok?'surface':null;
    q('apply').disabled=!result.ok;q('cancel').disabled=!result.ok;render();
    if(result.ok)status('Preview only · '+command.surface.id+'. Apply it to change the world.');else fail(result);
    return result;
  }
  function drawBox({from,to,floorId}) {
    if(disposed||navigation.state.selectedId!==floorId)return;
    const min={x:round(Math.round(Math.min(from.x,to.x)*100)/100),y:round(Math.round(Math.min(from.y,to.y)*100)/100)};
    const max={x:round(Math.round(Math.max(from.x,to.x)*100)/100),y:round(Math.round(Math.max(from.y,to.y)*100)/100)};
    if(max.x-min.x<.01||max.y-min.y<.01){status('Drag a rectangle with positive width and depth.');return;}
    cancelPreview();selectedSurfaceId=null;surfaceList();
    for(const [side,point]of [['min',min],['max',max]])for(const axis of ['x','y'])q(side+'-'+axis).value=String(point[axis]);
    previewGeometry();
  }
  function open(input,{selectedId}={}) {
    let committed=false,reported=[];
    try {
      const world=inspectBenchWorld(input).world,id=selectedId===undefined?world.floors[0].id:selectedId;
      if(typeof id!=='string'||!world.floors.some(floor=>floor.id===id))throw Error('The saved working floor is unavailable. The current world was preserved.');
      // World validation and this host's navigation have distinct contracts.
      // Stage a compatible controller before touching the live document/view.
      const candidate=prepareNavigation(world,id);
      const result=document.replace(world);if(!result.ok){candidate.dispose();return result;}committed=true;reported=result.presentationErrors||[];
      loadTicket++;previewToken=null;previewId=null;previewKind=null;view.cancelGesture();installNavigation(candidate);benchTools?.opened();q('apply').disabled=true;q('cancel').disabled=true;
      q('legacy-result').textContent='Export world keeps every floor. Legacy formats require a reviewed conversion.';
      return {ok:true,...(result.presentationErrors?.length?{presentationErrors:result.presentationErrors}:{})};
    }catch(error){if(committed)return {ok:true,presentationErrors:[...reported,errorText(error)]};return {ok:false,code:error.code||'INVALID_IMPORT',message:errorText(error),diagnostics:error.diagnostics||[]};}
  }
  async function openAsync(input,options={}) {
    const ticket=++loadTicket,revision=document.revision;cancelPreview();
    try{const world=inspectBenchWorld(input).world;await benchTools.prepareFor(world);if(disposed||ticket!==loadTicket||revision!==document.revision)return {ok:false,code:'STALE_IMPORT',message:'Import cancelled because the world changed during presentation preparation.'};return open(world,options);}catch(error){return {ok:false,code:error.code||'INVALID_IMPORT',message:errorText(error),diagnostics:error.diagnostics||[]};}
  }
  function save() {
    try {
      if(!store)throw Error('Browser storage is unavailable. Export the world as JSON.');
      const envelope={kind:'nautilus-extended-world-editor-save',version:1,selectedFloorId:navigation.state.selectedId,world:document.snapshot()};
      store.setItem(EXTENDED_WORLD_STORAGE_KEY,JSON.stringify(envelope));savedJSON=document.export();render();
      status('Saved the committed world and working-floor identity in this browser.');return {ok:true};
    }catch(error){fail(error);return {ok:false,message:error.message};}
  }
  function restore() {
    try {
      if(!store)throw Error('Browser storage is unavailable. Import an exported world instead.');
      const text=store.getItem(EXTENDED_WORLD_STORAGE_KEY);
      if(!text)throw Error('No extended world has been saved in this browser yet.');
      if(new TextEncoder().encode(text).length>WORLD_CONTRACT.limits.bytes+512)throw Error('Saved world exceeds the bounded storage budget.');
      const saved=JSON.parse(text);
      if(saved?.kind!=='nautilus-extended-world-editor-save'||saved.version!==1||Object.keys(saved).sort().join(',')!=='kind,selectedFloorId,version,world')throw Error('Unsupported editor save. The current world was preserved.');
      if(typeof saved.selectedFloorId!=='string')throw Error('A saved working floor must name an available floor ID. The current world was preserved.');
      const result=open(saved.world,{selectedId:saved.selectedFloorId});if(!result.ok)throw result;
      savedJSON=document.export();render();status('Restored the complete saved world and working floor.'+(result.presentationErrors?.length?' Presentation reported: '+result.presentationErrors.join('; '):''));return result;
    }catch(error){fail(error);return {ok:false,message:errorText(error)};}
  }
  async function restoreAsync(){
    try{if(!store)throw Error('Browser storage is unavailable. Import an exported world instead.');const text=store.getItem(EXTENDED_WORLD_STORAGE_KEY);if(!text)throw Error('No extended world has been saved in this browser yet.');if(new TextEncoder().encode(text).length>WORLD_CONTRACT.limits.bytes+512)throw Error('Saved world exceeds the bounded storage budget.');const saved=JSON.parse(text);if(saved?.kind!=='nautilus-extended-world-editor-save'||saved.version!==1||Object.keys(saved).sort().join(',')!=='kind,selectedFloorId,version,world')throw Error('Unsupported editor save. The current world was preserved.');const result=await openAsync(saved.world,{selectedId:saved.selectedFloorId});if(!result.ok)throw result;savedJSON=document.export();render();status('Restored the complete saved world, content and working floor.'+(result.presentationErrors?.length?' Presentation reported: '+result.presentationErrors.join('; '):''));return result;}catch(error){fail(error);return {ok:false,message:errorText(error)};}
  }
  function download() {
    cancelPreview('Uncommitted preview cancelled before export.');render();
    const url=URL.createObjectURL(new Blob([document.export()+'\n'],{type:'application/json'})),link=owner.createElement('a');
    link.href=url;link.download='nautilus-extended-world.json';owner.body.append(link);link.click();link.remove();
    owner.defaultView.setTimeout(()=>URL.revokeObjectURL(url),1000);status('Exported the complete extended world.');
  }
  listen(q('measurements'),'submit',event=>{event.preventDefault();previewGeometry();});
  listen(q('measurements'),'input',()=>{cancelPreview('Measurements changed; preview again before applying.');render();});
  listen(q('surface'),'change',()=>{cancelPreview();selectedSurfaceId=q('surface').value||null;fillMeasurements();render();});
  listen(q('tool'),'change',()=>{cancelPreview();render();});
  function applyPreview(){
    const id=previewId,kind=previewKind,result=document.commitPreview(previewToken);previewToken=null;previewId=null;previewKind=null;
    q('apply').disabled=true;q('cancel').disabled=true;
    if(result.ok){if(kind==='content'){benchTools.committed(id);selectedSurfaceId=null;}else selectedSurfaceId=id;surfaceList();if(result.changed)q('query').textContent='World changed; query again.';status((result.changed?'Applied '+id+'. Undo is available.':'The authored values were unchanged.')+(result.presentationErrors?.length?' Committed; presentation cleanup reported '+result.presentationErrors.length+' error(s).':''));}else fail(result);
    render();
  }
  listen(q('apply'),'click',applyPreview);
  listen(q('cancel'),'click',()=>{cancelPreview();render();status('Preview cancelled. The world is unchanged.');});
  listen(q('delete'),'click',()=>{
    cancelPreview();const id=selectedSurfaceId,result=document.apply({type:'remove-surface',id});
    if(result.ok){selectedSurfaceId=null;surfaceList();q('query').textContent='World changed; query again.';status('Removed '+id+'. Undo is available.');}else fail(result);render();
  });
  for(const action of ['undo','redo'])listen(q(action),'click',()=>{cancelPreview();if(document[action]()){surfaceList();q('query').textContent='World changed; query again.';status((action==='undo'?'Undid the last edit.':'Redid the edit.')+(document.presentationErrors.length?' Committed; presentation cleanup reported errors.':''));}else if(document.lastResult?.ok===false)fail(document.lastResult);render();});
  listen(q('save'),'click',save);listen(q('restore'),'click',()=>{void restoreAsync();});listen(q('export'),'click',download);
  listen(q('new'),'click',()=>{const result=open(fixture);if(result.ok)status('Loaded the native fifteen-story fixture. The saved world remains available.');else fail(result);});
  listen(q('import'),'click',()=>{q('file').value='';q('file').click();});
  listen(q('file'),'change',async()=>{
    const file=q('file').files?.[0];if(!file)return;
    const ticket=++loadTicket,revision=document.revision;
    try {
      if(file.size>WORLD_CONTRACT.limits.bytes)throw Error('Choose an extended-world JSON file under 8 MB.');
      const text=await file.text();if(disposed||ticket!==loadTicket)return;
      if(revision!==document.revision){status('Import cancelled because the world changed while the file was loading.');return;}
      const world=inspectBenchWorld(text).world;await benchTools.prepareFor(world);if(disposed||ticket!==loadTicket)return;if(revision!==document.revision){status('Import cancelled because the world changed during content preparation.');return;}const result=open(world);if(result.ok)status('Imported the complete extended world and versioned content.'+(result.presentationErrors?.length?' Presentation reported: '+result.presentationErrors.join('; '):''));else fail(result);
    }catch(error){if(!disposed&&ticket===loadTicket)fail(error);}
  });
  listen(q('support'),'click',()=>{
    const floor=currentFloor(),hit=document.queries.findSupport({position:{x:12,y:10.5,h:floor.elevationM+.05},maxDropM:1,requireFloor:true});
    q('query').textContent=hit?hit.surfaceId+' · '+hit.floorId+' · support at '+hit.point.h+' m':'No confirmed support within 1 m.';
  });
  listen(q('trace'),'click',()=>{
    const h=currentFloor().elevationM+.8,hit=document.queries.traceSegment({from:{x:8,y:10.5,h},to:{x:14,y:10.5,h}});
    q('query').textContent=hit?hit.surfaceId+' · anchor '+hit.anchorFloorId+' · contact at '+round(hit.point.h)+' m':'No static box contact across this room.';
  });
  listen(q('legacy'),'click',()=>{
    const report=document.legacyReport(q('legacy-target').value),floors=report.diagnostics.filter(item=>item.code==='UNREPRESENTABLE_FLOOR').length;
    q('legacy-result').textContent='Export refused. '+floors+' floor positions exceed the ordinary legacy range; surfaces, anchors and links require a semantic conversion. No legacy file was created. The extended world is preserved.';
    status('Legacy export refused; no geometry was truncated.');
  });
  benchTools=installBenchTools({root,document,viewport,getFloor:currentFloor,signal:events.signal,cancelPreview,
    previewContent(command){const result=document.preview(command);previewToken=result.ok?result.token:null;previewId=result.ok?command.entity.id:null;previewKind=result.ok?'content':null;q('apply').disabled=!result.ok;q('cancel').disabled=!result.ok;render();if(result.ok)status('Preview only · '+command.entity.id+' · visual-only content.');else fail(result);return result;},
    applyContent(command){cancelPreview();const result=document.apply(command);if(result.ok)status('Removed the bench instance. Undo is available.');else fail(result);render();return result;},applyPreview,
    onSelect(){selectedSurfaceId=null;surfaceList();render();},onPlanTool(){cancelPreview();q('tool').value='bench';render();q('plan').scrollIntoView({block:'center'});status('Tap or click the working floor to preview the selected bench.');},onError:fail});
  listen(owner.defaultView,'resize',()=>viewport.draw());
  const floors=document.snapshot().floors,selected=initialSelectedId??floors[0].id;
  installNavigation(prepareNavigation(document.snapshot(),selected));
  const authoringDocument=Object.freeze({get revision(){return document.revision;},get history(){return document.history;},get previewState(){return document.previewState;},get presentationErrors(){return document.presentationErrors;},snapshot:()=>document.snapshot(),export:()=>document.export(),preview:command=>document.preview(command),commitPreview:token=>document.commitPreview(token),cancelPreview:()=>document.cancelPreview(),undo:()=>document.undo(),redo:()=>document.redo(),replace:world=>open(world,{selectedId:authoringTargetFloor||world.floors[0].id})});
  return Object.freeze({document,get navigation(){return navigation;},open,openAsync,save,restore,restoreAsync,export:()=>document.export(),bench:{snapshot:()=>benchTools.snapshot()},
    authoring:{documentPort:authoringDocument,turnReference:()=>viewport.turnReference(),async prepare(world){await benchTools.prepareFor(world);if(viewport.snapshot().phase==='ready')q('bench-status').textContent='Actual native reference prepared. Preview/apply retains the complete world.';},cancelPreparation:()=>viewport.cancel(),focus(id,floorId){authoringTargetFloor=floorId||currentFloor().id;if(navigation.state.floors.some(f=>f.id===authoringTargetFloor)&&navigation.state.selectedId!==authoringTargetFloor)navigation.select(authoringTargetFloor);viewport.focus(id,currentFloor());},select:id=>benchTools.select(id),measure:(project,context)=>viewport.measure(project,context),get selectedId(){return benchTools.selectedId;},syncPreview({token,id}){previewToken=token;previewKind='content';previewId=id;render();},refresh(){if(!document.previewState){previewToken=null;previewId=null;previewKind=null;}if(authoringSeenRevision!==document.revision){authoringSeenRevision=document.revision;surfaceList();}render();}},
    dispose(){if(disposed)return;disposed=true;loadTicket++;const errors=[];for(const close of [()=>benchTools.dispose(),()=>events.abort(),()=>unsubscribe?.(),()=>floorView?.dispose(),()=>navigation?.dispose(),()=>document.dispose(),()=>viewport.dispose(),()=>view.dispose()])try{close();}catch(error){errors.push(error);}if(errors.length)throw new AggregateError(errors,'Editor retirement drained its owned resources with '+errors.length+' error(s).');}
  });
}
