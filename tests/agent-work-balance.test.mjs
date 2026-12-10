import {test} from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import {spawn} from 'node:child_process';
import {fileURLToPath} from 'node:url';
import {recordWork, workStatus, validateRecord, runCLI} from '../tools/agent-work-balance.mjs';

const cli = fileURLToPath(new URL('../tools/agent-work-balance.mjs', import.meta.url));
const block = (changes = {}) => ({schemaVersion: 1, type: 'work', agent: 'architect', block: 'first', date: '2026-12-09', category: 'project', minutes: 20, basis: 'estimated', activity: 'Review shared tooling', ...changes});
function scratch(t) {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'agent-work-balance-'));
  t.after(() => fs.rmSync(dir, {recursive: true, force: true}));
  return dir;
}
function child(file, store) {
  return new Promise((resolve, reject) => {
    const p = spawn(process.execPath, [cli, 'record', '--file', file, '--store', store], {windowsHide: true, stdio: ['ignore', 'pipe', 'pipe']});
    let out = '', err = '';
    p.stdout.on('data', b => out += b); p.stderr.on('data', b => err += b);
    p.on('error', reject); p.on('close', code => code === 0 ? resolve(JSON.parse(out)) : reject(Error(err)));
  });
}

test('unknown history stays unknown and the 2:1 target is per agent across sessions', t => {
  const store = scratch(t);
  assert.equal(workStatus(store, 'architect').agents[0].personalShare, null);
  recordWork(block(), store);
  recordWork(block({block: 'creative', category: 'personal', minutes: 10, date: '2026-12-10', activity: 'Original drawing'}), store);
  recordWork(block({agent: 'artist', minutes: 90}), store);
  const report = workStatus(store), a = report.agents.find(r => r.agent === 'architect');
  assert.equal(a.projectMinutes, 20); assert.equal(a.personalMinutes, 10);
  assert.equal(a.personalShare, 1 / 3); assert.equal(a.personalMinutesToTarget, 0);
  assert.equal(a.estimatedMinutes, 30); assert.equal(a.measuredMinutes, 0);
  assert.match(report.historicalBaseline, /unknown/);
  assert.equal(report.agents.find(r => r.agent === 'artist').personalMinutesToTarget, 45);
});

test('strict records refuse invented schemas, traversal, invalid dates and overnight durations before writes', t => {
  const store = path.join(scratch(t), 'absent');
  for (const change of [{minutes: 0}, {minutes: 241}, {minutes: 1.5}, {minutes: NaN}, {category: 'waiting'}, {basis: 'automatic'}, {agent: '../other'}, {agent: 'Artist'}, {block: '../escape'}, {date: '2026-02-30'}, {schemaVersion: 2}, {extra: true}, {activity: 'secret\nlog'}]) {
    assert.throws(() => recordWork(block(change), store));
  }
  assert.equal(fs.existsSync(store), false);
  assert.throws(() => validateRecord(null));
});

test('duplicate requests are idempotent, conflicting reuse refuses, and voids preserve the original', t => {
  const store = scratch(t), input = block();
  assert.equal(recordWork(input, store).status, 'recorded');
  assert.equal(recordWork(input, store).status, 'already-recorded');
  assert.throws(() => recordWork(block({minutes: 30}), store), /different content/);
  const original = fs.readFileSync(path.join(store, 'v1/agent-architect/block-first.json'));
  const cancel = {schemaVersion: 1, type: 'void', agent: 'architect', block: 'first', reason: 'Included an idle wait; replace with a corrected block.'};
  recordWork(cancel, store); recordWork(cancel, store);
  assert.equal(workStatus(store, 'architect').agents[0].projectMinutes, 0);
  assert.ok(fs.readFileSync(path.join(store, 'v1/agent-architect/block-first.json')).equals(original));
  recordWork(block({block: 'corrected', minutes: 15}), store);
  assert.equal(workStatus(store, 'architect').agents[0].projectMinutes, 15);
  assert.throws(() => recordWork({...cancel, block: 'missing'}, store), /ENOENT/);
});

test('actual CLI processes can write concurrently without losing or doubling blocks', async t => {
  const dir = scratch(t), store = path.join(dir, 'store'), files = [];
  for (let i = 0; i < 8; i++) {
    const file = path.join(dir, i + '.json');
    fs.writeFileSync(file, JSON.stringify(block({agent: i % 2 ? 'artist' : 'coder', block: 'block-' + i, minutes: 5})));
    files.push(file);
  }
  const results = await Promise.all([...files, files[0], files[0]].map(file => child(file, store)));
  assert.equal(results.filter(r => r.status === 'recorded').length, 8);
  assert.equal(results.filter(r => r.status === 'already-recorded').length, 2);
  assert.deepEqual(workStatus(store).agents.map(a => [a.recordedBlocks, a.projectMinutes]), [[4, 20], [4, 20]]);
  for (const owner of ['artist', 'coder']) assert.equal(fs.readdirSync(path.join(store, 'v1', 'agent-' + owner)).some(f => f.startsWith('.pending-')), false);
});

test('reports refuse damaged or misidentified stored data rather than silently undercounting', t => {
  const store = scratch(t); recordWork(block(), store);
  const file = path.join(store, 'v1/agent-architect/block-first.json');
  fs.writeFileSync(file, JSON.stringify(block({agent: 'someone-else'})));
  assert.throws(() => workStatus(store), /identity/);
  fs.writeFileSync(file, '{'); assert.throws(() => workStatus(store));
});

test('CLI rejects misspelled options and exposes only explicit manual operations', () => {
  assert.throws(() => runCLI(['start']), /Unknown command/);
  assert.throws(() => runCLI(['record']), /requires --file/);
  assert.throws(() => runCLI(['status', '--store', 'one', '--store', 'two']), /duplicate option/);
  assert.throws(() => runCLI(['status', '--agen', 'artist']), /Invalid/);
  assert.match(runCLI(['--help']).note, /No background timer/);
});
