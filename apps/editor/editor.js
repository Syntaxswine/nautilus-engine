import {ENGINE_VERSION, MAP_CONTRACT, openDocument, describeBlueprint, engineManifest} from '../../packages/map-core/index.js';
import {exampleYard} from '../../packages/map-core/example.js';
import {createGameHandoff} from './game-handoff.js';
import {installAssetLibrary} from './assets.js';
import {installBuildingLibrary} from './buildings.js';
import {installEditorFloorNavigation} from './floor-navigation.js';

installAssetLibrary();
installBuildingLibrary();

let floorBinding = null;
const handoff = createGameHandoff({exportMap: () => window.nautilus.export(), onChange: () => refreshHandoff()});
const status = text => {document.getElementById('status').textContent = text;};
window.nautilus = {
  version: ENGINE_VERSION, contract: MAP_CONTRACT, manifest: engineManifest(),
  get floorNavigation() { return floorBinding; },
  get document() { return window.editor3d?.document; },
  get hasGameAdapter() { return handoff.hasGameAdapter; },
  export() {if (!this.document) throw Error('The editor is still loading.');return this.document.export();},
  async open(input) {const document = openDocument(input);await window.editor3d.open(document);return describeBlueprint(document.export());},
  connectGame: handoff.connectGame,
  preflightGame: handoff.preflight,
  sendToGame: handoff.sendToGame
};
const foliageActions=document.createElement('details');foliageActions.className='nautilus-foliage-handoff';const foliageSummary=document.createElement('summary');foliageSummary.textContent='Foliage playtest';foliageActions.append(foliageSummary);const foliageMenu=document.createElement('div');foliageActions.append(foliageMenu);
for(const [label,run]of [
  ['Open foliage test ground',()=>{const relative=import.meta.url.includes('/apps/editor/')?'../test-ground/':'../apps/test-ground/';const url=new URL(relative,import.meta.url);url.search='?foliage=1&editor=1';if(!window.open(url.href,'nautilus-foliage-ground'))throw Error('Allow the test-ground window to open.');}],
  ['Load connected foliage blueprint',async()=>{if(window.nautilus.document?.changed&&!confirm('Replace this design with the connected foliage blueprint? Export or save first.'))return;await window.nautilus.open(handoff.template());status('Foliage plot blueprint · paint local cells 0–15 at ground level, then preflight and Send.');}],
  ['Preflight connected game',async()=>{const r=await handoff.preflight();status(r.ok?'Blueprint is compatible with the connected plot.':r.reason);}]
]){const b=document.createElement('button');b.type='button';b.textContent=label;b.onclick=()=>Promise.resolve().then(run).then(()=>foliageActions.open=false).catch(e=>status(e.message));foliageMenu.append(b);}
document.getElementById('nautilus-options')?.parentNode.append(foliageActions);
function installSettingsFeedback() {
  const heading = document.querySelector('#editor-settings .settings-heading'), source = document.getElementById('status');
  if (!heading || !source || document.getElementById('nautilus-settings-feedback')) return;
  const feedback = document.createElement('p'); feedback.id = 'nautilus-settings-feedback';
  feedback.setAttribute('role', 'status'); feedback.setAttribute('aria-live', 'polite');
  heading.append(feedback);
  const reflect = () => {feedback.textContent = source.textContent;feedback.hidden = !feedback.textContent;};
  new MutationObserver(reflect).observe(source, {childList: true, subtree: true, characterData: true});
  reflect();
}
function installFloorControls() {
  if (floorBinding || !window.editor3d?.scene || !document.querySelector('#editor-bottom .altitude') || !document.getElementById('floor')) return;
  floorBinding = installEditorFloorNavigation({
    editor: window.editor3d,
    getLabel: option => String(Number(option.value) + 1),
    getHeight: id => Number(id) * 2.12
  });
}
function refreshHandoff() {
  installFloorControls();
  installSettingsFeedback();
  const button = document.getElementById('playtest');
  if (button) {const disabled = !handoff.hasGameAdapter || !!window.editor3d?.document?.block;if (button.disabled !== disabled) button.disabled = disabled;button.title = handoff.hasGameAdapter ?'Send a validated copy; keep the blueprint here.' : 'Export JSON for a game, or connect a game adapter.';}
  const quick = document.getElementById('quick-playtest');if (quick && button) {quick.disabled = button.disabled;quick.title = button.title;}
}
// Observe the tools once they are installed, rather than keeping a polling
// timer or changing the imported model/controller implementation.
const observer = new MutationObserver(() => {refreshHandoff();if (document.getElementById('playtest') && floorBinding) observer.disconnect();});
observer.observe(document.body, {childList: true, subtree: true}); refreshHandoff();
document.querySelector('.properties').id = 'nautilus-properties';
const optionsButton = document.getElementById('nautilus-options');
const showOptions = show => {document.body.classList.toggle('nautilus-options-open', show);optionsButton.setAttribute('aria-expanded', String(show));};
optionsButton.onclick = () => showOptions(!document.body.classList.contains('nautilus-options-open'));
document.addEventListener('keydown', event => {if (event.key === 'Escape') showOptions(false);});
const handoffState = new MutationObserver(refreshHandoff);
const originalHandoff = document.getElementById('playtest');
if (originalHandoff) handoffState.observe(originalHandoff, {attributes: true, attributeFilter: ['disabled']});
document.getElementById('nautilus-example').onclick = async () => {
  if (window.editor3d?.loading) return status('Wait for the current map to finish loading.');
  if (window.editor3d?.document?.changed && !confirm('Replace this design with the example yard? Export or save first to keep your edits.')) return;
  try {await window.nautilus.open(exampleYard());status('Example yard · edit freely, save a copy, or export JSON.');} catch (error) {status(error.message);}
};
const help = document.createElement('dialog'); help.className = 'nautilus-about';
help.innerHTML = `<form method="dialog"><button class="close-about" aria-label="Close">×</button></form><p class="eyebrow">MAP WORKSHOP ${ENGINE_VERSION}</p><img class="toolkit-lockup" src="${new URL('../../assets/branding/nautilus-toolkit/logo.png',import.meta.url).href}" width="1312" height="1199" alt=""><h1 class="toolkit-accessible">Nautilus Toolkit</h1><p class="toolkit-accessible">a home that grows with you.</p><p>Build a map, capture reusable blocks, and connect them into new places. The workshop preserves the existing AFT map and block JSON formats.</p><dl><dt>Build</dt><dd>Choose a tool, drag its preview, then release to place.</dd><dt>Navigate</dt><dd>Right-drag or WASD / arrows to pan. Scroll to zoom. Q / E turn the camera.</dd><dt>Floors</dt><dd>Use five floor labels, the arrows or Page Up / Page Down. Scroll over the selector to change floor; scroll over the scene to zoom. Floor changes cancel unfinished previews.</dd><dt>Edit</dt><dd>R rotates a placement. Ctrl / ⌘ Z undoes. Ctrl / ⌘ Shift Z redoes. Escape cancels.</dd><dt>Share</dt><dd>Export JSON for a portable backup. Browser saves belong to Nautilus Toolkit on this device.</dd><dt>Generate</dt><dd>Switch to Blocks, save designs with four connections, then generate a seeded map from the library.</dd></dl><p><a href="${new URL('../../examples/extended-world.html',import.meta.url).href}" target="_blank" rel="noopener">Open the native-height workshop ↗</a> for the separate fifteen-story authoring workflow and its reusable wooden bench example. Your current map stays open here.</p><p class="about-note">The first release keeps the inherited 240 × 240 map, 24 × 24 blocks, and layer rules. Game-specific playtesting connects through a separate adapter.</p><form method="dialog"><button class="about-continue">Back to the workshop</button></form>`;
document.body.append(help);
document.getElementById('nautilus-help').onclick = () => help.showModal();
help.addEventListener('click', event => {if (event.target === help) {const rect = help.getBoundingClientRect();if (event.clientX < rect.left || event.clientX > rect.right || event.clientY < rect.top || event.clientY > rect.bottom) help.close();}});

// Open the separate tile workspace while retaining the current map.
const tileWorkshopNavigation=document.getElementById('nautilus-help')?.parentNode;
if(tileWorkshopNavigation&&typeof tileWorkshopNavigation.insertBefore==='function'){
  const link=document.createElement('a');link.id='nautilus-tiles';
  link.href=new URL('../../../../../examples/tile-workshop.html',document.baseURI).href;
  link.target='_blank';link.rel='noopener';link.textContent='Tile workshop';
  tileWorkshopNavigation.insertBefore(link,document.getElementById('nautilus-help'));
}
