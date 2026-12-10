#!/usr/bin/env node
// Manual active-work accounting. No timer, telemetry, network or background process.
import fs from 'node:fs';
import path from 'node:path';
import os from 'node:os';
import {randomUUID} from 'node:crypto';
import {fileURLToPath} from 'node:url';

export const DEFAULT_STORE = path.join(os.homedir(), '.agent-work-balance');
const ID = /^[a-z0-9][a-z0-9_-]{0,79}$/;
const fail = message => { throw new Error(message); };
const id = value => typeof value === 'string' && ID.test(value) || fail('IDs must be 1–80 lowercase letters, digits, underscores or hyphens.');
const text = value => typeof value === 'string' && value.trim() === value && value.length > 0 && value.length <= 240 && !/[\x00-\x1f\x7f]/.test(value) || fail('Activity/reason must be one nonempty line, at most 240 characters.');

export function validateRecord(input) {
  if (!input || typeof input !== 'object' || Array.isArray(input)) fail('Expected a record object.');
  const keys = input.type === 'void'
    ? ['schemaVersion', 'type', 'agent', 'block', 'reason']
    : ['schemaVersion', 'type', 'agent', 'block', 'date', 'category', 'minutes', 'basis', 'activity'];
  if (Object.keys(input).sort().join(',') !== keys.sort().join(',')) fail('Missing or unknown record fields.');
  if (input.schemaVersion !== 1 || !['work', 'void'].includes(input.type)) fail('Unsupported record schema/type.');
  id(input.agent); id(input.block);
  const common = {schemaVersion: 1, type: input.type, agent: input.agent, block: input.block};
  if (input.type === 'void') { text(input.reason); return {...common, reason: input.reason}; }
  if (typeof input.date !== 'string' || !/^20\d\d-\d\d-\d\d$/.test(input.date)) fail('Use a real local calendar date, YYYY-MM-DD.');
  const date = new Date(input.date + 'T00:00:00Z');
  if (!Number.isFinite(date.valueOf()) || date.toISOString().slice(0, 10) !== input.date) fail('Invalid calendar date.');
  if (!['project', 'personal'].includes(input.category)) fail('Category must be project or personal.');
  if (!Number.isInteger(input.minutes) || input.minutes < 1 || input.minutes > 240) fail('Use 1–240 whole active minutes; split longer blocks.');
  if (!['estimated', 'measured'].includes(input.basis)) fail('Basis must be estimated or measured.');
  text(input.activity);
  return {...common, date: input.date, category: input.category, minutes: input.minutes, basis: input.basis, activity: input.activity};
}

function read(file) {
  if (fs.statSync(file).size > 16384) fail('Record exceeds 16 KiB.');
  return validateRecord(JSON.parse(fs.readFileSync(file, 'utf8')));
}

// Fully write a unique sibling, then atomically publish without overwriting.
// Separate immutable blocks let independent agents share a store without a daemon/lock.
export function recordWork(input, store = DEFAULT_STORE) {
  const value = validateRecord(input), folder = path.join(store, 'v1', 'agent-' + value.agent);
  const file = path.join(folder, 'block-' + value.block + (value.type === 'void' ? '.void' : '') + '.json');
  fs.mkdirSync(folder, {recursive: true});
  if (value.type === 'void') {
    const original = read(path.join(folder, 'block-' + value.block + '.json'));
    if (original.type !== 'work' || original.agent !== value.agent || original.block !== value.block) fail('Void target does not match its original block.');
  }
  const bytes = JSON.stringify(value, null, 2) + '\n', temp = path.join(folder, '.pending-' + randomUUID());
  let duplicate = false;
  try {
    fs.writeFileSync(temp, bytes, {flag: 'wx', mode: 0o600});
    try { fs.linkSync(temp, file); }
    catch (error) {
      if (error.code !== 'EEXIST') throw error;
      if (JSON.stringify(read(file)) !== JSON.stringify(value)) fail('Block ID already exists with different content; void the old block and use a new ID.');
      duplicate = true;
    }
  } finally { if (fs.existsSync(temp)) fs.unlinkSync(temp); }
  return {status: duplicate ? 'already-recorded' : 'recorded', record: value};
}

export function workStatus(store = DEFAULT_STORE, agent) {
  if (agent !== undefined) id(agent);
  const base = path.join(store, 'v1'), records = [];
  const folders = fs.existsSync(base) ? fs.readdirSync(base).filter(f => f.startsWith('agent-')).sort() : [];
  for (const folder of folders) {
    const owner = folder.slice(6); id(owner);
    if (agent !== undefined && owner !== agent) continue;
    const work = new Map(), voids = new Set();
    for (const file of fs.readdirSync(path.join(base, folder)).filter(f => f.endsWith('.json')).sort()) {
      const value = read(path.join(base, folder, file));
      const expected = 'block-' + value.block + (value.type === 'void' ? '.void' : '') + '.json';
      if (value.agent !== owner || file !== expected) fail('Stored record identity does not match its path.');
      if (value.type === 'void') voids.add(value.block); else work.set(value.block, value);
    }
    for (const block of voids) if (!work.has(block)) fail('Stored void has no original work block.');
    records.push(...[...work.values()].filter(r => !voids.has(r.block)));
  }
  const owners = agent !== undefined ? [agent] : [...new Set(folders.map(f => f.slice(6)))];
  const agents = owners.map(owner => {
    const rows = records.filter(r => r.agent === owner);
    const sum = category => rows.filter(r => r.category === category).reduce((n, r) => n + r.minutes, 0);
    const project = sum('project'), personal = sum('personal'), total = project + personal;
    return {
      agent: owner, recordedBlocks: rows.length, projectMinutes: project, personalMinutes: personal,
      personalShare: total ? personal / total : null,
      personalMinutesToTarget: Math.max(0, project / 2 - personal),
      estimatedMinutes: rows.filter(r => r.basis === 'estimated').reduce((n, r) => n + r.minutes, 0),
      measuredMinutes: rows.filter(r => r.basis === 'measured').reduce((n, r) => n + r.minutes, 0),
      firstRecordedDate: rows.map(r => r.date).sort()[0] ?? null
    };
  });
  return {
    schemaVersion: 1, store: path.resolve(store), target: {project: 2, personal: 1},
    historicalBaseline: 'unknown; totals cover recorded blocks only',
    accounting: 'self-reported agent-minutes; estimates stay estimates; concurrent agents are separate',
    agents
  };
}

export function runCLI(args) {
  const command = args.shift(), options = {};
  if (command === '--help' || command === undefined) return {
    usage: ['record --file BLOCK.json [--store DIRECTORY]', 'status [--agent ID] [--store DIRECTORY]'],
    guide: 'docs/agent-work-balance.md', defaultStore: DEFAULT_STORE,
    note: 'Manual active-work blocks only. No background timer; do not count waiting.'
  };
  const allowed = command === 'record' ? ['--file', '--store'] : command === 'status' ? ['--agent', '--store'] : [];
  if (!allowed.length) fail('Unknown command; use --help.');
  while (args.length) {
    const option = args.shift(), value = args.shift();
    if (!allowed.includes(option) || !value || value.startsWith('--') || option in options) fail('Invalid, missing or duplicate option.');
    options[option] = value;
  }
  if (command === 'record') {
    if (!options['--file']) fail('record requires --file BLOCK.json.');
    return recordWork(read(options['--file']), options['--store']);
  }
  return workStatus(options['--store'], options['--agent']);
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  try { console.log(JSON.stringify(runCLI(process.argv.slice(2)), null, 2)); }
  catch (error) { console.error(JSON.stringify({error: error.message})); process.exitCode = 1; }
}
