#!/usr/bin/env node
// JSONL agent host for the same headless session used by the shipped studio.
// File selection/stdin/stdout belong to this CLI; notes never execute commands.
import fs from'node:fs';import readline from'node:readline';
import{createAuthoringRegistry,createAuthoringService}from'../packages/asset-authoring/index.js';
const args=process.argv.slice(2),option=name=>{const i=args.indexOf(name);return i<0?undefined:args[i+1];};
if(args.some((v,i)=>i%2===0&&!['--project','--registry'].includes(v))||args.length%2)throw Error('Usage: nautilus-authoring [--project FILE] [--registry FILE] < commands.jsonl');
const registry=createAuthoringRegistry(option('--registry')?JSON.parse(fs.readFileSync(option('--registry'),'utf8')):undefined),file=option('--project'),service=createAuthoringService({registry,...(file?{project:fs.readFileSync(file,'utf8')}: {})});
const lines=readline.createInterface({input:process.stdin,crlfDelay:Infinity});
try{for await(const line of lines){if(!line.trim())continue;let result;try{result=await service.dispatch(JSON.parse(line));}catch(error){result={ok:false,code:error.code||'AUTHORING_CLI_INPUT',message:error.message,diagnostics:error.diagnostics||[]};}process.stdout.write(JSON.stringify(result)+'\n');}}
finally{await service.dispose();lines.close();}
