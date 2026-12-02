// Application-only closure: explicit relative files plus this package's exact
// public exports. No new generic bare-import or external-dependency policy.
import fs from'node:fs';import path from'node:path';import{fileURLToPath}from'node:url';import{moduleReferencesBatch,resolveModuleFile}from'./module-references.mjs';
const root=path.resolve(fileURLToPath(new URL('../',import.meta.url)));
export function authoringApplicationClosure(read=p=>fs.readFileSync(path.join(root,p))){
 const pkg=JSON.parse(read('package.json')),seen=new Set(),pending=['apps/asset-studio/main.js'];
 while(pending.length){const batch=[...new Set(pending.splice(0))].filter(p=>!seen.has(p));batch.forEach(p=>seen.add(p));const records=batch.filter(p=>/\.m?js$/.test(p)).map(p=>({filename:path.join(root,p),source:read(p).toString()}));
  for(const record of moduleReferencesBatch(records))for(const specifier of record.specifiers){let target=resolveModuleFile(specifier,record.filename,{root});if(target===null){if(specifier!==pkg.name&&!specifier.startsWith(pkg.name+'/'))throw Error('Unknown studio dependency: '+specifier);const key='.'+specifier.slice(pkg.name.length),entry=pkg.exports[key];if(typeof entry!=='string'||!entry.startsWith('./'))throw Error('Unknown studio public entry: '+specifier);target=path.resolve(root,entry);}if(!target.startsWith(root+path.sep))throw Error('Studio dependency escapes engine.');const p=path.relative(root,target).replaceAll('\\','/');if(!seen.has(p))pending.push(p);}
 }
 return[...seen].sort();
}
