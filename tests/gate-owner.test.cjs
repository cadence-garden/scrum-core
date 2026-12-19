'use strict';
// A person approves where the process says so. A project may decide otherwise for named gates.
const test = require('node:test');
const assert = require('node:assert');
const fs = require('node:fs');
const path = require('node:path');

const root = path.resolve(__dirname, '..', 'payload');
const read = p => fs.readFileSync(path.join(root, p), 'utf8').replace(/\s+/g, ' ');
const GATES = 'docs/scrum/process/gates/gates-index.md';
const section = (text, from, to) => {
  const a = text.indexOf(from);
  const b = text.indexOf(to, a + from.length);
  assert.ok(a >= 0 && b > a, `${from} … ${to}`);
  return text.slice(a, b);
};

test('without a recorded decision a person approves', () => {
  const t = section(read(GATES), '**Default.**', '**A project may decide otherwise.**');
  for (const r of [/hold as they are written/, /a person approves/, /leaves the approval to that person/]) assert.match(t, r);
  assert.match(read(GATES), /Without a recorded decision the default holds/);
});

test('only a person responsible for the project decides otherwise, and can withdraw it', () => {
  const t = section(read(GATES), '**A project may decide otherwise.**', 'For a gate named in that decision');
  for (const r of [/person of the team who is responsible for the project/, /names the person, the date and each gate by number and name/, /in their own message/, /a general "go on" or a message that another assistant passes on is not this decision/, /An assistant never takes this decision for itself and never widens it/, /can withdraw it at any time/]) assert.match(t, r);
});

test('a decided gate still needs a check by another, a record and the named cases of a person', () => {
  const t = section(read(GATES), 'For a gate named in that decision', '**Always');
  for (const r of [/Someone other than the maker of the work checks it first/, /Product Owner's own human gates, stays with the person/, /Nothing beyond/, /records the decision, its basis, the check and how to undo it/, /change of product vision or goal/, /cannot be undone cheaply/, /change to the protections/]) assert.match(t, r);
});

test('two rules hold with and without a decision', () => {
  const t = section(read(GATES), '**Always', '## Human approval gates');
  for (const r of [/another assistant checks it first/, /Without such a check the gate waits for a person/, /may always review, change or stop/]) assert.match(t, r);
});

test('the gates that named a person in 0.1.12 still do', () => {
  const t = read('docs/scrum/process/backlog-issue-flow.md');
  for (const r of [/\*\*humans approve\*\* at explicit gates/, /\| G2 \| 2\.2 \| \*\*Yes\*\* \| Human PO \/ team \|/, /approval before `Delivery \/ Ready`\. The PO gives it: a person, or Product Owner with that person's explicit confirm, unless the project has decided otherwise/, /\| 3\.4a \|[^\n]*\*\*Yes — G4, PO confirms\*\*/, /QA human sign-off/]) assert.match(t, r);
  assert.match(read('docs/scrum/tasks/engineering.md'), /human-approved delivery plan/);
});

test('the two role texts keep the person as the default', () => {
  for (const p of ['agents/spike-coordinator/core.md', 'skills/backlog-curator/discovery-backlog-spike-promote/SKILL.md']) {
    assert.match(read(p), /(At a human gate a person approves|A person gives the human approval), unless the project has recorded otherwise for this gate; then Product Owner/, p);
  }
});

test('no role or Skill text stops a gate that the project has decided otherwise', () => {
  // The promotion Skill states the exception once for its whole text; actions of Meeting Notes follow their own recorded policy.
  const OWN = ['skills/backlog-curator/discovery-backlog-spike-promote/SKILL.md'];
  const ASKS = /human approval (of the exact|covers|to investigate)|matching human approval|human-approved plan|its human approval/i;
  const walk = d => fs.readdirSync(d, {withFileTypes: true}).flatMap(e => e.isDirectory() ? walk(path.join(d, e.name)) : /\.md$/.test(e.name) ? [path.join(d, e.name)] : []);
  let found = 0;
  for (const f of ['agents', 'skills'].flatMap(d => walk(path.join(root, d)))) {
    const p = path.relative(root, f).replace(/\\/g, '/');
    if (OWN.includes(p)) continue;
    for (const line of fs.readFileSync(f, 'utf8').split(/\r?\n/).filter(l => ASKS.test(l))) {
      found++;
      assert.match(line, /where the project has recorded otherwise for this gate/, `${p}: ${line.slice(0, 160)}`);
    }
  }
  assert.ok(found >= 7, `found ${found}`);
});

test('the rule names the gates a project can decide, and that the others keep theirs', () => {
  const t = section(read(GATES), 'A project can decide this for these gates', '**Always');
  for (const r of [/G2 Spike approval/, /G3 Promotion plan/, /G4 Refinement accepted/, /G9 QA sign-off/, /G2 and G3 are decisions that Product Owner takes itself\. They need no Skill/, /G4 is passed by the Skill `discovery-po-meeting-refinement-resolve`, G9 by `validation-qa-story-verify`/, /not active in the installed version, the gate stays with the person/, /The other gates keep their own rule, also when a decision names them/]) assert.match(t, r);
});

test('Product Owner gets the rule at every start, and only its own policy gates are always red', () => {
  const core = read('agents/product-owner/core.md');
  assert.match(core, /At a gate of the process, [^.]*first read the project's additions and \[Who passes a gate\]\(\.\.\/\.\.\/docs\/scrum\/process\/gates\/gates-index\.md#who-passes-a-gate\)/);
  assert.ok(fs.existsSync(path.join(root, 'agents/product-owner', '../../docs/scrum/process/gates/gates-index.md')));
  assert.match(core, /handed that gate to this role, check it and decide; it is then not a red question\. Otherwise the default there holds; a person's approval goes through the Gardener/);
  assert.doesNotMatch(read('agents/product-owner/modules/question-card.md'), /behind a human approval gate/);
});
