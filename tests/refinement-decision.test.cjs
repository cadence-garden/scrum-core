'use strict';
// What follows Product Owner's decision on a refined item stands in one place.
const test = require('node:test');
const assert = require('node:assert');
const fs = require('node:fs');
const path = require('node:path');

const payload = path.resolve(__dirname, '..', 'payload');
const POLICY = 'docs/scrum/tasks/refinement.md';
const read = p => fs.readFileSync(path.join(payload, p), 'utf8');

// A sentence or table cell that names a decision on a refined item and also a result for the item.
const DECISION = /\b(accept(ed|s)?|revise[sd]?|defer(s|red)?|(its|recorded|own) decision|decision is recorded)\b/i;
const RESULT = /Refinement \/ Done|stays? in `?refinement|keeps? (the item )?in `?refinement|no status (is|write)|writes no status|ready for dev|ready_for_dev|cancelled|on[ _]hold|icebox|freeze/i;
// Other decisions with the same words.
const OTHER = /spike|sprint|\bPR\b|notes|outcome|checkpoint|research|classif|partial|`(accepted|blocked|failed)`/i;
function results(dir, skip = []) {
  const found = [];
  const walk = d => fs.readdirSync(d, {withFileTypes: true}).forEach(e => {
    const p = path.join(d, e.name), name = path.relative(dir, p).replace(/\\/g, '/');
    if (e.isDirectory()) return walk(p);
    if (!/\.(md|json|ya?ml)$/.test(e.name) || skip.includes(name)) return;
    // Lines of one paragraph belong together; a list item, a table cell and a diagram line stand alone.
    const text = fs.readFileSync(p, 'utf8').replace(/\n(?=[ ]*[a-z`(])(?![ ]*(- |\w+(\[|\{| -->| -\.)|\w+:))/g, ' ');
    for (const part of text.split(/(?<=\.) |\n/)) if (DECISION.test(part) && RESULT.test(part) && !OTHER.test(part)) found.push(`${name}: ${part.trim().slice(0, 200)}`);
  });
  walk(dir);
  return found;
}

test('the refinement policy has one result for each decision', () => {
  const policy = read(POLICY);
  assert.strictEqual(policy.split("\n## What follows Product Owner's decision\n").length, 2);
  const section = policy.split("\n## What follows Product Owner's decision\n")[1].split('\n## ')[0];
  const row = name => { const r = section.split('\n').filter(l => l.startsWith(`| **${name}**`)); assert.strictEqual(r.length, 1, name); return r[0].split('|').map(c => c.trim()).slice(1, 4); };
  const [when, item, then] = row('accept');
  assert.match(when, /only when no open question can still change what is built or how it is checked\. If one can, the decision is revise/);
  assert.match(item, /^Is refined\..*No further question and no person is needed for this$/);
  assert.match(then, /G4.*a later step/);
  assert.strictEqual(row('revise')[1], 'Stays in refinement');
  assert.strictEqual(row('defer')[1], 'Stays in refinement; no status is written');
});

test('no other text gives a result for a decision on a refined item', () => {
  // The scan finds the sentences that stood in several texts before there was one place.
  const dir = fs.mkdtempSync(path.join(require('node:os').tmpdir(), 'one-place-'));
  const old = ["`Refinement / Done` only when the item's decision is recorded and read back.", '| Status | `Refinement / Done` on a recorded accept |', 'On revise or defer the item stays in Refinement.', '   - **defer** leaves the item where it is; no status is written.', '  D_REF -->|defer| STORY_X[Story cancelled]', '  ready_for_refinement --> ready_for_dev: Accept', 'An issue held by a missing answer or a `revise`\ndecision stays in `Refinement / In Progress`.'];
  for (const line of old) { fs.writeFileSync(path.join(dir, 'a.md'), line + '\n'); assert.strictEqual(results(dir).length, 1, line); }
  assert.deepStrictEqual(results(payload, [POLICY]), []);
});

test('each text that takes or carries out the decision names the place', () => {
  for (const p of ['agents/product-owner/modules/coordinate.md', 'agents/product-owner/modules/refinement-resolve.md', 'agents/refinement-coordinator/modules/refine.md', 'skills/refinement-coordinator/discovery-meeting-refinement-hold/SKILL.md', 'skills/refinement-coordinator/discovery-meeting-refinement-hold/ticket.md', 'skills/product-owner/discovery-po-meeting-refinement-resolve/SKILL.md', 'skills/flows/refine-backlog/SKILL.md', 'docs/scrum/process/backlog-issue-flow.md']) assert.match(read(p), /tasks\/refinement\.md#what-follows-product-owners-decision/, p);
  // Product Owner gets the place with both ways in which the decision reaches this role.
  const {modules} = JSON.parse(read('agents/product-owner/context-map.json'));
  assert.deepStrictEqual(modules.find(m => m.id === 'product-owner.refinement-policy').resources, [POLICY]);
  for (const id of ['product-owner.coordinate', 'product-owner.refinement-resolve']) assert.ok(modules.find(m => m.id === id).requires.includes('product-owner.refinement-policy'), id);
});

test('each module of a role stands unchanged in the package list, or the role does not load', () => {
  const {contextualConduct} = JSON.parse(fs.readFileSync(path.resolve(payload, '..', 'package-manifest.json'), 'utf8'));
  const listed = new Set(contextualConduct.modules.map(m => JSON.stringify(m)));
  const roles = fs.readdirSync(path.join(payload, 'agents')), wrong = [];
  for (const role of roles) for (const m of JSON.parse(read(`agents/${role}/context-map.json`)).modules) if (!listed.has(JSON.stringify(m))) wrong.push(m.id);
  assert.ok(roles.length >= 15, `found ${roles.length}`);
  assert.deepStrictEqual(wrong, []);
});

test('each decision can be carried out: a later round, the route after an accept and a result for the caller', () => {
  const flat = p => read(p).replace(/\s+/g, ' ');
  const policy = flat(POLICY), hold = flat('skills/refinement-coordinator/discovery-meeting-refinement-hold/SKILL.md');
  // Revise and defer: the item can come back from where it stands, and Product Owner's decision leads.
  assert.match(policy, /\*\*Later round\.\*\* An item still in refinement gets a later round/);
  assert.match(policy, /every change and answer that a revise or a `needed` verdict names, or after a defer only Product Owner's word that the item is looked at again/);
  assert.match(policy, /selected where it stands, at `Refinement \/ Ready` or `Refinement \/ In Progress`/);
  assert.doesNotMatch(policy, /latest verdict decides/i);
  assert.match(flat('skills/flows/refine-backlog/SKILL.md'), /An item with an earlier round is selected only for a later round of the \[refinement policy\]/);
  // Accept: an open question card does not send the item elsewhere.
  assert.match(hold, /sends a planning-eligible Story to Planning\. An open question card does not change that route/);
  assert.doesNotMatch(hold, /open question cards to Questions/);
  // Revise and defer have a result of their own, beside `incomplete` for a missing contribution.
  for (const p of ['skills/refinement-coordinator/discovery-meeting-refinement-hold/ticket.md', 'agents/refinement-coordinator/modules/refine.md', 'skills/flows/refine-backlog/SKILL.md']) assert.match(read(p), /`held`/, p);
  assert.match(hold, /\*\*held\*\*: Product Owner decided revise or defer/);
});

test('there is one way back: only a revised item waits for question cards, and its resume is the later round', () => {
  const flat = p => read(p).replace(/\s+/g, ' ');
  const policy = flat(POLICY);
  assert.match(policy, /Only a revised item waits for question cards\. Its run resumes once from the checkpoint, and that resume is the later round: Dev and QA assess again, then Product Owner decides\. After an accept or a defer, answered cards alone bring nothing back\./);
  // Each text of refinement that speaks of the resume names the later round, and none gives it to every held item.
  for (const p of ['skills/refinement-coordinator/discovery-meeting-refinement-hold/SKILL.md', 'agents/refinement-coordinator/modules/refine.md', 'skills/flows/refine-backlog/SKILL.md']) {
    assert.match(flat(p), /resumes? once, as the later round of (the \[refinement policy\]|that policy)/, p);
    assert.doesNotMatch(flat(p), /held (item|issue|run) resumes|The issue resumes once/i, p);
  }
});
