import {TOOLKIT_RUNTIME_FILES} from './toolkit-branding.mjs';
import fs from 'node:fs';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
import {createHash} from 'node:crypto';
import {execFileSync} from 'node:child_process';
import {exampleYard} from '../packages/map-core/example.js';
import {adaptWallEditor} from './editor-wall-adapter.mjs';
import {LAUNCH_PLAYTEST, SEND_CLICK} from './editor-game-handoff.mjs';
import {editorAssets} from '../apps/editor/asset-catalog.js';
import {adaptEditorPrefabs} from './editor-prefab-adapter.mjs';
import {adaptEditorRoofs} from './editor-roof-adapter.mjs';
import {BUILDING_ASSETS,GROSS_BUILDING_ASSETS,PREFAB_CATALOGUE,COMBINED_PREFAB_CATALOGUE,ORIGINAL_BUILDING_SOURCE} from '../packages/prefab-core/index.js';
import {verifyBuild} from './verify-build.mjs';
import {checkFarmyardDoors} from './check-farmyard-doors.mjs';
import {checkDoorVisuals} from './check-door-visuals.mjs';
import {FARMYARD_DOOR_VISUAL_SOURCE,FARMYARD_DOOR_VISUAL_RESOURCE_PATHS} from '../packages/door-visuals/three.js';
import {BASIC_PROGRESSION_PROFILE} from '../packages/rules-core/progression.js';
import {WORLD_CONTRACT} from '../packages/world-core/index.js';
import {MODULE_CONTRACT} from '../packages/runtime-core/index.js';
import {GRENADE_CONTRACT,FARMYARD_GRENADE_PROFILE} from '../packages/grenades-core/profile.js';
import {FARMYARD_DOOR_CONTRACT,FARMYARD_DOOR_PROFILE} from '../packages/adapters/farmyard/doors/profile.js';
import {PARTS_CONTRACT,PARTS_RUNTIME_PROFILE} from '../packages/parts-core/index.js';
import {moduleReferenceGraph} from './module-references.mjs';
import {trainStaticResourcePaths} from './train-registration.mjs';
import {playerSetupBuildPath,playerSetupStaticResourcePaths,playerSetupStaticMetadataPaths,playerSetupBuildProvenance} from './player-setup-registration.mjs';
import {vehicleStaticFiles} from './vehicle-package.mjs';
import {writeTestGroundEntry} from './test-ground-entry.mjs';
import {writeFantasyMeleeEntry} from './fantasy-melee-entry.mjs';
import {writeAssetWorkflowEntry} from './asset-workflow-entry.mjs';
import {sharedArtworkPayloadPaths} from '../packages/assets/artwork.js';
import {benchStaticFiles} from './bench-package.mjs';
import './build-building-assets.mjs';
const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const output = path.join(root, 'dist');
if (path.dirname(output) !== root || path.basename(output) !== 'dist') throw Error('Invalid build directory.');
const sources = JSON.parse(fs.readFileSync(path.join(root, 'upstream.json')));
const version = JSON.parse(fs.readFileSync(path.join(root, 'package.json'))).version;
fs.rmSync(output, {recursive: true, force: true}); fs.mkdirSync(output, {recursive: true});
function write(name, data) {const dest = path.join(output, name);fs.mkdirSync(path.dirname(dest), {recursive: true});fs.writeFileSync(dest, data);}
const patches = [];
const storage = [
  ['animal-factory-tactics-3d-designs-v1','nautilus-engine-designs-v1'],
  ['animal-factory-tactics-3d-saves-v1','nautilus-engine-playtests-v1'],
  ['animal-factory-campaign-saves-v1','nautilus-engine-campaigns-v1'],
  ['animal-factory-tactics-3d:options:v1','nautilus-engine:options:v1'],
  ['animal-factory-environment-preview-v1','nautilus-engine-environment-preview-v1'],
  ['animal-factory-overmap-sketch-v1','nautilus-engine-overmap-sketch-v1'],
  ['aft-map-library-folder','nautilus-engine-map-library-folder'],
  ['animal-factory-maps','nautilus-engine-maps']
];
function once(text, needle, replacement, label) {if (!text.includes(needle)) throw Error('Upstream changed: ' + label);return text.replace(needle, replacement);}
for (const donor of ['aft', 'farmyard', 'aftAssets', 'tinderboxPrefabs']) {
  const folder = sources[donor].root, manifest = JSON.parse(fs.readFileSync(path.join(root, folder, 'provenance.json')));
  for (const entry of manifest.files) {
    if (entry.path.startsWith('tests/')) continue;
    const source = fs.readFileSync(path.join(root, folder, entry.path)); let data = source;
    if (/\.js$/.test(entry.path)) {
      let text = source.toString();
      for (const [original, replacement] of storage) text = text.replaceAll(original, replacement);
      if (donor === 'aft' && entry.path.endsWith('/editor-playtest.js')) text = LAUNCH_PLAYTEST;
      if (donor === 'aft' && entry.path.endsWith('/editor-3d-tools.js')) {
        text = once(text, 'Playtest ↗', 'Send to game', 'game handoff button');
        text = once(text, "$('playtest').disabled=!!d.block", "$('playtest').disabled=!!d.block||!window.nautilus?.hasGameAdapter", 'game handoff availability');
      }
      if (donor === 'aft' && entry.path.endsWith('/editor-workbench.js')) {
        text = once(text, '▶ Playtest', 'Send to game', 'workbench handoff button');
        text = once(text, "import {tilePreview} from './editor-tool-previews.js';", "import {terrainSwatch} from '../../../../../app/asset-swatches.js';", 'shared terrain swatch adapter');
        text = once(text, "const img=new Image();img.src=tilePreview(item.id);img.alt='';", "const img=terrainSwatch(item.id);", 'atlas-backed biome swatches');
      }
      if (donor === 'aft' && entry.path.endsWith('/factory-machine-paint.js')) text = once(text, "'../assets/environment/factory-machines/'", "new URL('../../../../../" + sources.aftAssets.root + "/dist/assets/environment/factory-machines/',import.meta.url).href", 'supplemental factory machine paint');
      if (donor === 'aft' && entry.path.endsWith('/editor-3d.js')) text = once(text, "await open(JSON.stringify(blankMap('New design')));return;", "const response=await fetch('./nautilus-example.json');if(!response.ok)throw Error('Example yard could not load.');await open(await response.text());return;", 'opening example');
      if (donor === 'aft') text = adaptWallEditor(entry.path, text, once);
      if (donor === 'aft') text = adaptEditorPrefabs(entry.path,text,once);
      if (donor === 'aft') text = adaptEditorRoofs(entry.path,text,once);
      // The deployed Send click is the text tests/editor-host-bridge.test.mjs runs.
      if (donor === 'aft' && (entry.path.endsWith('/editor-playtest.js') ? text !== LAUNCH_PLAYTEST : entry.path.endsWith('/editor-3d-tools.js') && text.split(SEND_CLICK).length !== 2)) throw Error('The deployed Send click differs from the tested one: ' + entry.path);
      data = Buffer.from(text);
    }
    if (!data.equals(source)) patches.push({path:folder + '/' + entry.path, sourceSha256:entry.sha256, builtSha256:createHash('sha256').update(data).digest('hex')});
    write(folder + '/' + entry.path, data);
  }
  write(folder + '/provenance.json', JSON.stringify(manifest, null, 2));
}
for(const file of [...Object.values(FARMYARD_DOOR_VISUAL_RESOURCE_PATHS),sources.farmyardDoorVisuals.manifest,sources.farmyardDoorVisuals.root+'/NOTICE.md'])write(file,fs.readFileSync(path.join(root,file)));
fs.cpSync(path.join(root, 'packages'), path.join(output, 'packages'), {recursive: true, filter: source => playerSetupBuildPath(path.relative(path.join(root, 'packages'), source).split(path.sep).join('/'))});
for (const file of trainStaticResourcePaths()) write(file, fs.readFileSync(path.join(root, file)));
for(const file of [...playerSetupStaticResourcePaths(),...playerSetupStaticMetadataPaths()])write(file,fs.readFileSync(path.join(root,file)));
for(const file of vehicleStaticFiles())write(file,fs.readFileSync(path.join(root,file)));
const sourceGit=args=>execFileSync('git',args,{cwd:root,encoding:'utf8',windowsHide:true}).trim();
write('package-provenance.json',JSON.stringify({schemaVersion:1,profile:'static-preview',version,source:{kind:'git-worktree',commit:sourceGit(['rev-parse','HEAD']),tree:sourceGit(['rev-parse','HEAD^{tree}']),dirty:!!sourceGit(['status','--porcelain'])},scope:'Static preview source identity; complete installed payload hashes are recorded by packProfile.'},null,2));
fs.cpSync(path.join(root, 'schemas'), path.join(output, 'schemas'), {recursive: true});
// Keep Node review tools and the bench's source art study outside static runtime.
fs.cpSync(path.join(root, 'docs'), path.join(output, 'docs'), {recursive: true,filter:source=>!source.endsWith('.mjs')&&!['docs/reviews/reusable-bench/art-correction','docs/reviews/art-authoring-references'].some(prefix=>path.relative(root,source).split(path.sep).join('/').startsWith(prefix))});
fs.cpSync(path.join(root, 'examples'), path.join(output, 'examples'), {recursive: true});
// Isolated Smart Tile reference host keeps its application-relative closure;
// this does not mount it in or change the inherited map workshop.
fs.cpSync(path.join(root,'apps/editor/smart-tile'),path.join(output,'apps/editor/smart-tile'),{recursive:true});
fs.cpSync(path.join(root,'apps/editor/tile-stack'),path.join(output,'apps/editor/tile-stack'),{recursive:true});
fs.cpSync(path.join(root,'apps/editor/tile-authoring'),path.join(output,'apps/editor/tile-authoring'),{recursive:true});
const haloManifest=JSON.parse(fs.readFileSync(path.join(root,sources.searchHalo.root,'provenance.json')));
write(sources.searchHalo.root+'/provenance.json',JSON.stringify(haloManifest,null,2));
const renderEffects={sourceCommit:sources.searchHalo.commit,referenceManifest:sources.searchHalo.root+'/provenance.json',examples:fs.readdirSync(path.join(root,'examples'),{recursive:true}).filter(name=>fs.statSync(path.join(root,'examples',name)).isFile()).map(name=>({path:'examples/'+name.replaceAll('\\','/'),sha256:createHash('sha256').update(fs.readFileSync(path.join(root,'examples',name))).digest('hex')})),files:fs.readdirSync(path.join(root,'packages/render-effects')).map(name=>({path:'packages/render-effects/'+name,sha256:createHash('sha256').update(fs.readFileSync(path.join(root,'packages/render-effects',name))).digest('hex')}))};
fs.cpSync(path.join(root, 'assets/buildings'), path.join(output, 'assets/buildings'), {recursive: true});
for(const file of sharedArtworkPayloadPaths())write(file,fs.readFileSync(path.join(root,file)));
for(const file of benchStaticFiles())write(file,fs.readFileSync(path.join(root,file)));
for(const file of TOOLKIT_RUNTIME_FILES)write(file,fs.readFileSync(path.join(root,file)));
write('docs/branding.md',fs.readFileSync(path.join(root,'docs/branding.md')));
fs.cpSync(path.join(root, 'apps/buildings'), path.join(output, 'buildings'), {recursive: true});
write('buildings/references.json', fs.readFileSync(path.join(root, 'art/buildings/reference-register.json')));
write('upstream.json', JSON.stringify(sources, null, 2));
write('.openai/hosting.json', fs.readFileSync(path.join(root, '.openai/hosting.json')));
write('NOTICE.md', fs.readFileSync(path.join(root, 'NOTICE.md')));
const base = sources.aft.root + '/dist/tactics/';
const toRoot = '../../../../../';
let html = fs.readFileSync(path.join(root, base, 'editor-3d.html'), 'utf8');
html = once(html, '<head>', '<head><base href="./' + base + '">', 'document base');
html = html.replace(/<title>.*?<\/title>/, '<title>Nautilus Toolkit · Map Workshop</title>');
html = html.replace(/<link[^>]*rel=["'](?:shortcut )?icon["'][^>]*>/gi,'');
html = once(html,'</head>','<meta name="description" content="Nautilus Toolkit — a home that grows with you. Map authoring, reusable assets and optional game systems."><link rel="icon" type="image/png" href="'+toRoot+'assets/branding/nautilus-toolkit/emblem.png"></head>','Toolkit page metadata');
html = html.replace(/<header>[\s\S]*?<\/header>/, `<header class="nautilus-header"><a class="engine-brand" href="#" aria-label="Nautilus Toolkit"><img src="${toRoot}assets/branding/nautilus-toolkit/emblem.png" alt="" width="48" height="48"><span><strong>Nautilus Toolkit</strong><small>a home that grows with you.</small></span></a><span class="engine-edition">Map workshop</span><nav aria-label="Workshop actions"><button id="nautilus-example">Example yard</button><button id="nautilus-options" aria-controls="nautilus-properties" aria-expanded="false">Tool options</button><button id="nautilus-help">About & shortcuts</button><span class="engine-version">v${version}</span></nav></header>`);
html = once(html, '</head>', '<link rel="stylesheet" href="' + toRoot + 'app/editor.css"><script src="' + toRoot + 'app/runtime-errors.js"></script></head>', 'Nautilus theme and failure reporting');
html = once(html, '</body>', '<script type="module" src="' + toRoot + 'app/editor.js"></script></body>', 'Nautilus host bridge');
write('index.html', html);
write(base + 'nautilus-example.json', JSON.stringify(exampleYard()));
for (const name of fs.readdirSync(path.join(root, 'apps/editor')).filter(name => /\.(js|css)$/.test(name))) write('app/' + name, fs.readFileSync(path.join(root, 'apps/editor', name), 'utf8').replaceAll('../../vendor/', '../vendor/').replaceAll('../../packages/', '../packages/').replaceAll('../../apps/asset-studio/', '../apps/asset-studio/').replaceAll('__AFT__', sources.aft.root).replaceAll('__FARMYARD__', sources.farmyard.root + '/sites/tactical-animal/dist'));
const assets = editorAssets();
write('editor-assets.json', JSON.stringify({schemaVersion:1, sources:{aft:sources.aft.commit,farmyard:sources.farmyard.commit,aftAssets:sources.aftAssets.commit}, assets}, null, 2));
write('building-prefabs.json',JSON.stringify({schemaVersion:2,catalogue:COMBINED_PREFAB_CATALOGUE,catalogues:[{id:PREFAB_CATALOGUE,source:sources.tinderboxPrefabs,assets:GROSS_BUILDING_ASSETS.map(a=>a.id)},{id:COMBINED_PREFAB_CATALOGUE,sources:{gross:sources.tinderboxPrefabs,original:ORIGINAL_BUILDING_SOURCE},assets:BUILDING_ASSETS.map(a=>a.id)}],assets:BUILDING_ASSETS},null,2));
const itemRuntime=['packages/items-core','packages/item-visuals'].flatMap(folder=>fs.readdirSync(path.join(root,folder)).filter(name=>name.endsWith('.js')).map(name=>{const file=folder+'/'+name,data=fs.readFileSync(path.join(root,file));return {path:file,bytes:data.length,sha256:createHash('sha256').update(data).digest('hex')};}));
const grenadeRuntime=['packages/grenades-core','packages/grenade-ui','packages/grenade-visuals'].flatMap(folder=>fs.readdirSync(path.join(root,folder)).filter(name=>/\.(?:js|css|json)$/.test(name)).map(name=>{const file=folder+'/'+name,data=fs.readFileSync(path.join(root,file));return {path:file,bytes:data.length,sha256:createHash('sha256').update(data).digest('hex')};}));
const progressionRuntime=['packages/rules-core/progression.js','packages/rules-core/characters.js'].map(file=>{const data=fs.readFileSync(path.join(root,file));return {path:file,bytes:data.length,sha256:createHash('sha256').update(data).digest('hex')};});
const gameKitRuntime=['packages/interactions','packages/game-ui'].flatMap(folder=>fs.readdirSync(path.join(root,folder)).map(name=>{const file=folder+'/'+name,data=fs.readFileSync(path.join(root,file));return {path:file,bytes:data.length,sha256:createHash('sha256').update(data).digest('hex')};}));
const modularRuntime=['packages/runtime-core','packages/world-core','packages/floor-navigation','packages/adapters/farmyard'].flatMap(folder=>fs.readdirSync(path.join(root,folder)).filter(name=>/\.(?:js|json|css)$/.test(name)).map(name=>{const file=folder+'/'+name,data=fs.readFileSync(path.join(root,file));return {path:file,bytes:data.length,sha256:createHash('sha256').update(data).digest('hex')};}));
function runtimeRecords(entries){return moduleReferenceGraph(entries.map(file=>path.join(root,file)),{root}).map(({filename})=>{const data=fs.readFileSync(filename);return {path:path.relative(root,filename).replaceAll('\\','/'),bytes:data.length,sha256:createHash('sha256').update(data).digest('hex')};});}
const partsRuntime=runtimeRecords(['packages/parts-core/index.js','packages/parts-core/fixtures.js']);
const doorRuntime=runtimeRecords(['packages/adapters/farmyard/doors.js']);
const doorSchemas=['door-state-v1.schema.json','door-host-save-v1.schema.json'].map(name=>{const file='packages/adapters/farmyard/doors/'+name,data=fs.readFileSync(path.join(root,file));return {path:file,bytes:data.length,sha256:createHash('sha256').update(data).digest('hex')};});
write('build-provenance.json', JSON.stringify({engineVersion: version, sources, renderEffects, playerSetup:playerSetupBuildProvenance(root), sharedArtwork:{source:'packages/assets/artwork-source.json',files:sharedArtworkPayloadPaths().map(file=>{const b=fs.readFileSync(path.join(root,file));return {path:file,bytes:b.length,sha256:createHash('sha256').update(b).digest('hex')};})}, farmyardDoorVisuals:{source:FARMYARD_DOOR_VISUAL_SOURCE,referenceManifest:sources.farmyardDoorVisuals.manifest,files:['packages/door-visuals/three.js',...Object.values(FARMYARD_DOOR_VISUAL_RESOURCE_PATHS)].map(file=>{const raw=fs.readFileSync(path.join(root,file));return {path:file,bytes:raw.length,sha256:createHash('sha256').update(raw).digest('hex')};})}, functionalParts:{contract:PARTS_CONTRACT,runtimeProfile:PARTS_RUNTIME_PROFILE,files:partsRuntime}, farmyardDoors:{contract:FARMYARD_DOOR_CONTRACT,profile:FARMYARD_DOOR_PROFILE,sourceCommit:sources.farmyardDoors.commit,sourceSnapshotDistributed:false,files:doorRuntime,schemas:doorSchemas}, gameKit:{interactionSchema:'nautilus-standard-interactions',version:1,profile:'bounded-kinematic-v1',scope:'Optional standard door/stair behavior and title UI; no consumer adoption',files:gameKitRuntime}, modularFoundation:{configuration:{id:MODULE_CONTRACT.schemaId,version:MODULE_CONTRACT.configurationVersion},world:{id:WORLD_CONTRACT.schemaId,version:WORLD_CONTRACT.version},nativeKitStoryHeightM:WORLD_CONTRACT.standardStoryHeightM,maximumFloorPositions:WORLD_CONTRACT.limits.floors,scope:'Optional composition, static authored AABB world, floor UI and Farmyard calculation seam; no game pin or live movement adoption',files:modularRuntime}, progression:{schema:'nautilus-progression',version:1,profile:BASIC_PROGRESSION_PROFILE,files:progressionRuntime}, items:{capability:'nautilus-rock-items-v1',version:1,files:itemRuntime}, grenades:{contract:GRENADE_CONTRACT,profile:FARMYARD_GRENADE_PROFILE,sourceCommit:sources.farmyardGrenades.commit,sourceSnapshotDistributed:false,visualSourceCommit:sources.farmyardGrenadeVisuals.commit,visualResources:['tactics/horse-10k-data.json','assets/characters/lowpoly-proof/horse-worker-model-paint-v1.png','assets/equipment/painted-ui/grenade-surface.png'].map(file=>sources.aft.root+'/dist/'+file),files:grenadeRuntime}, editorAssets:{catalog:'editor-assets.json',count:assets.length}, buildingPrefabs:{catalog:'building-prefabs.json',count:BUILDING_ASSETS.length,catalogues:[PREFAB_CATALOGUE,COMBINED_PREFAB_CATALOGUE],originalSourceCommit:ORIGINAL_BUILDING_SOURCE.commit}, adaptations:['Nautilus title and navigation','Isolated browser storage namespaces','Game-adapter handoff instead of bundled combat runtime','Authored opening yard','Farmyard switch and map-frame materials','Portable native-scale wall runs, measured wall tools, oriented preview and block preservation','Optional reviewed golden contour effect and standalone example','Catalog-derived asset library with inspection-scene previews','Biome swatches sample the pinned ground atlas','Whole-building prefab references, native shared-renderer assemblies and deterministic lot placement'], patches}, null, 2));
writeTestGroundEntry(output);
writeFantasyMeleeEntry(output);
writeAssetWorkflowEntry(output);
checkFarmyardDoors(root,{output});
checkDoorVisuals(root,{output});
const modules=await verifyBuild(output,patches);
console.log('Built Nautilus Toolkit ' + version + ': independent editor, headless map, rules/progression and item cores, ' + patches.length + ' recorded deployment patches; '+modules+' module paths checked and own/adapted scripts syntax-checked.');
