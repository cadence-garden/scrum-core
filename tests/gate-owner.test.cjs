'use strict';
// The role that owns a gate passes it. A person is asked only for the cases the gates index names.
const test = require('node:test');
const assert = require('node:assert');
const fs = require('node:fs');
const path = require('node:path');

const root = path.resolve(__dirname, '..', 'payload');
const read = p => fs.readFileSync(path.join(root, p), 'utf8').replace(/\s+/g, ' ');
const walk = d => fs.readdirSync(d, {withFileTypes: true}).flatMap(e => e.isDirectory() ? walk(path.join(d, e.name)) : /\.md$/.test(e.name) ? [path.join(d, e.name)] : []);

test('no process document brings back a removed human stop', () => {
  const REMOVED = [/actions a human approve/i, /human approval (of the exact|covers)/i, /matching human approval/i, /human-approved/i, /inferred needs, changed policy/i];
  for (const f of walk(path.join(root, 'docs'))) {
    const t = fs.readFileSync(f, 'utf8').replace(/\s+/g, ' ');
    for (const r of REMOVED) assert.doesNotMatch(t, r, path.relative(root, f));
  }
});

test('the gates index says who passes a gate and when a person is asked', () => {
  const t = read('docs/scrum/process/gates/gates-index.md');
  for (const r of [/passed by the role that owns it/, /change of product vision or goal/, /irreversible or outside effect/, /change to the protections/, /independent review/, /someone other than the maker of the work/, /Without such a check the gate waits for a person/, /In doubt, a step counts as irreversible/]) assert.match(t, r);
});
