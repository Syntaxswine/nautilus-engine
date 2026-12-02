import fs from'node:fs';import path from'node:path';import{execFileSync}from'node:child_process';import{fileURLToPath}from'node:url';
const root=fileURLToPath(new URL('../',import.meta.url));
export function writeAssetWorkflowEntry(outputRoot,{source=false}={}){
 const folder=path.join(outputRoot,source?'artifacts/asset-workflow-source':'apps/asset-studio');fs.mkdirSync(folder,{recursive:true});
 const files=fs.readdirSync(path.join(root,'apps/asset-studio')).filter(p=>/\.(?:js|css)$/.test(p));for(const file of files){let body=fs.readFileSync(path.join(root,'apps/asset-studio',file),'utf8');if(file==='profile.js')body=body.replace("'../editor/extended-world.js'",source?"'../../apps/editor/extended-world.js'":"'../../app/extended-world.js'");fs.writeFileSync(path.join(folder,file),body);}
 const pkg=JSON.parse(fs.readFileSync(path.join(root,'package.json'))),imports=Object.fromEntries(Object.entries(pkg.exports).map(([key,value])=>[pkg.name+(key==='.'?'':key.slice(1)),'../../'+value.slice(2)]));
 fs.writeFileSync(path.join(folder,'index.html'),fs.readFileSync(path.join(root,'apps/asset-studio/index.template.html'),'utf8').replace('<!-- IMPORTMAP -->','<script type="importmap">'+JSON.stringify({imports})+'</script>'));
 const git=(...args)=>execFileSync('git',args,{cwd:root,windowsHide:true,encoding:'utf8'}).trim();fs.writeFileSync(path.join(folder,'installation.json'),JSON.stringify({kind:'nautilus-asset-workflow-installation',version:1,engineBase:'../../',mode:source?'source':'built',source:{commit:git('rev-parse','HEAD'),tree:git('rev-parse','HEAD^{tree}'),dirty:!!git('status','--porcelain')}},null,2)+'\n');return{folder,route:source?'/artifacts/asset-workflow-source/':'/apps/asset-studio/'};
}
if(process.argv.includes('--source'))console.log(JSON.stringify(writeAssetWorkflowEntry(root,{source:true})));
