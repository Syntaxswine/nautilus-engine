// Curated public technical methods, not private conversations or executable jobs.
const repository='https://github.com/Syntaxswine/nautilus-engine';
const source=(commit,path,label)=>({repository,commit,path,label});
const card=(id,title,purpose,role,example,steps,pitfalls,checks,evidence,limits,extra={})=>({kind:'nautilus-workflow-note',version:1,id,revision:1,status:'reviewed-reference',title,purpose,applicability:extra.applicability||['integration'],example,steps,pitfalls,checks,evidence,author:{role,date:'2026-12-02'},supersedes:null,limits,...extra});
export const ESTABLISHED_WORKFLOWS=[
 card('coder.fixed-asset-checkpoint','Wire one exact reusable asset checkpoint','Preserve reviewed source, close public resources and prove a complete retained editor-to-installed-consumer workflow.','Coder',
  source('dfdb38a9ce76746b98ea333adce5326d8f1f723f','docs/reusable-bench.md','Accepted painted bench public workflow'),
  ['Start from an exact reviewed engine/content commit and inspect the existing owner and public seams.','Preserve original bytes and notices; register dependency/resource closure and historical preimages deliberately.','Use ordinary preview/apply/history/export/restore with the complete surrounding document.','Open that export through real public imports in a fresh offline installed archive.','Retire owned pending inputs, models and helpers; deliver one fixed passing commit with concise evidence.'],
  ['A new atlas was correctly rejected by a separate old image inventory; authenticate that exact resource without weakening the other image checks.','JSON loses signed zero; canonicalize only equivalent observation values, keeping raw geometry/UV hashes exact.','A plausible model is insufficient proof of complete world retention or native resource cleanup.'],
  ['content-identity','public-resource-closure','retained-document-round-trip','owned-retirement','required-engine-gates'],
  [source('dfdb38a9ce76746b98ea333adce5326d8f1f723f','docs/reviews/reusable-bench/painted-integration/README.md','Accepted integration and caught inventory failure')],
  ['The worked bench is visual-only; it adds no sitting, support or collision.','Installed example reuse is distinct from production game adoption.'],
  {applicability:['asset-integration','visual-prop-v1'],publicEntry:'./assets/bench',links:{assets:['shared:nautilus:wooden-bench:honey','shared:nautilus:wooden-bench:walnut'],profiles:['visual-prop-v1']}}),
 card('editor.complete-consumer-handoff','Keep the whole editor-to-consumer handoff','Use the existing tool and document owners, then preflight the complete consumer projection before Send.','Editor',
  source('5c60c131a5753c8189be64df477e4e00e6062b16','docs/foliage-night-ledger.md','Accepted PR67 foliage handoff'),
  ['Select fixed content and inspect units, reserved footprint and actual capabilities.','Use ordinary editor preview/apply, undo/redo, save/open and export.','Validate the complete target consumer state before Send.','Invalidate stale checks after changes while preserving existing pause and document ownership.'],
  ['Visual cover, blocking trunk cells and sight/shot geometry are separate policies.','Compare complete checkpoints, resources and native phase, not just a plausible pose.','Target intended primary controls; nested menu buttons and inherited details padding caused mobile overflow.'],
  ['whole-state-retention','consumer-capability-preflight','cancellation','primary-controls','keyboard-and-390px-bounds'],
  [source('5e9e5e0c229a078578a9781112a1797997638047','apps/test-ground/evidence/foliage-toolbar-fix/README.md','Responsive toolbar regression')],
  ['The source-backed former-Editor interview does not certify new current content.','Editor proof globals are not public agent APIs.'],
  {applicability:['editor','consumer-handoff'],publicEntry:'./assets',links:{assets:['shared:foliage:woodland-v1','shared:foliage:thicket-v1','shared:foliage:wetland-v1','shared:foliage:bog-v1']}}),
 card('architect.finished-integration-review','Review and integrate a fixed finished result','Review behavior and source-bound evidence with one accountable builder and a bounded interface.','Architect',
  source('364cc8bd90d6eb96bd71e69491311fef3cb4886b','docs/agent-primer.md','PR73 exact reviewed main tree'),
  ['Assign one owner, a bounded outcome and explicit shared interfaces.','Review the fixed finished commit against actual user behavior and appearance.','Return reproducible defects with expected results; keep optional ideas separate.','Verify affected installed/editor contracts and reuse evidence only when relevant inputs match.','Merge the exact reviewed head after checks; verify main tree, provenance and helper cleanup.'],
  ['An art signoff without a specific comparison missed the first bench construction problem.','Changing staging during a source-index invariant invalidated the first primer test run.'],
  ['fixed-head-identity','affected-contracts','exact-input-evidence-reuse','source-index-consistency','merged-tree-equality','helper-cleanup'],
  [source('f04dbc07f2dc60e10ef0e61cc5d49c90918690ec','docs/agent-primer.md','PR72 fixed primer source')],
  ['A technical integration method, not a universal permission gate.','No spatial fields apply to this workflow.'],
  {applicability:['integration','review']})
];
