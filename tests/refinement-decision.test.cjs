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

// A text about refinement that writes its own condition for when an item comes back. Only the policy has one.
const OWN = /(every|each|all) (waited |its |question )*cards? (has|have|is|are|was|were)|waited card|stub_if_unanswered|gate label: then|skip rule does not apply|saved checkpoint resumes|when its question cards are answered/i;
const BACK = /\b(resumes?|comes? back|brings? .{0,30}back|selects? it again|is selected again)\b/i;
const WHEN = /\b(when|once|until|after|unless|if|as soon as)\b/i;
// Sentences that use the same words for something else, each with its reason.
const FINE = [
  /comes? back (unexecuted|untouched|as a gap)/i, // a card that was filled wrongly, not an item
  /policy\]\([^)]*#re-refinement-after-questions\)\s*says (when|whether)|that policy says when|refinement policy says when|later round is due by the \[refinement policy\]/i, // names the place
  /this run resumes it/, // who keeps the claim
  /interrupted mid-batch resumes/, // a pass that was cut off, not an item
];
function conditions(dir, skip = []) {
  const found = [];
  const walk = d => fs.readdirSync(d, {withFileTypes: true}).forEach(e => {
    const p = path.join(d, e.name), name = path.relative(dir, p).replace(/\\/g, '/');
    if (e.isDirectory()) return walk(p);
    if (!/\.(md|json|ya?ml)$/.test(e.name) || skip.includes(name)) return;
    const whole = /refine-backlog|refinement-(hold|facilitate|resolve)|modules\/(refine|facilitate|refinement-resolve)\.md|refinement\.md$/.test(name);
    for (const block of fs.readFileSync(p, 'utf8').replace(/\r/g, '').split(/\n\s*\n|\n(?=\||- |\d+\. )/)) {
      if (!whole && !/Refine Backlog|refined item|refinement round|ready-for-refinement/.test(block)) continue;
      for (const s of block.replace(/\s+/g, ' ').split(/(?<=[.;|]) /)) {
        if (!whole && /Break Down Stories|Refine Spikes|breakdown/.test(s) && !/Refine Backlog/.test(s)) continue;
        if (OWN.test(s) || BACK.test(s) && WHEN.test(s) && !FINE.some(f => f.test(s))) found.push(`${name}: ${s.slice(0, 220)}`);
      }
    }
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
  assert.match(policy, /\*\*Later round\.\*\* Only this section says when an item comes back to refinement\. An item still in refinement gets a later round/);
  assert.match(policy, /selected where it stands \(`Ready` or `In Progress`\)/);
  assert.doesNotMatch(policy, /latest verdict decides/i);
  assert.match(flat('skills/flows/refine-backlog/SKILL.md'), /An item with an earlier round is selected only for a later round of the \[refinement policy\]/);
  // Accept: an open question card does not send the item elsewhere.
  assert.match(hold, /sends a planning-eligible Story to Planning\. An open question card does not change that route/);
  assert.doesNotMatch(hold, /open question cards to Questions/);
  // Revise and defer have a result of their own, beside `incomplete` for a missing contribution.
  for (const p of ['skills/refinement-coordinator/discovery-meeting-refinement-hold/ticket.md', 'agents/refinement-coordinator/modules/refine.md', 'skills/flows/refine-backlog/SKILL.md']) assert.match(read(p), /`held`/, p);
  assert.match(hold, /\*\*held\*\*: Product Owner decided revise or defer/);
});

test('only the policy says when an item comes back', () => {
  // The search finds the conditions that stood in other texts before there was one place.
  const dir = fs.mkdtempSync(path.join(require('node:os').tmpdir(), 'one-way-back-'));
  fs.mkdirSync(path.join(dir, 'refine-backlog'));
  const old = ['The issue resumes once from it when every waited card has an answer at any level.', 'A held item resumes once when every card it waits on has an answer.', 'It is skipped, unless it was returned after Answer Questions removed its gate label: then its saved checkpoint resumes.', 'An item comes back after its answer.', 'Refine Backlog selects it again when the label is gone.'];
  for (const line of old) { fs.writeFileSync(path.join(dir, 'refine-backlog', 'a.md'), line + '\n'); assert.strictEqual(conditions(dir).length, 1, line); }
  assert.deepStrictEqual(conditions(payload, [POLICY]), []);
});

test('the policy gives the whole condition for coming back', () => {
  const policy = read(POLICY).replace(/\s+/g, ' ');
  assert.match(policy, /after a revise, or a `needed` verdict without a decision: every change and every answer that it names/);
  assert.match(policy, /after a defer: Product Owner's word that the item is looked at again, and nothing else/);
  assert.match(policy, /that resume is the later round: Dev and QA assess again, then Product Owner decides/);
  assert.match(policy, /\*\*revise\*\* \| Stays in refinement \| When every named change is made and every named question is answered/);
  for (const p of ['skills/refinement-coordinator/discovery-meeting-refinement-hold/SKILL.md', 'agents/refinement-coordinator/modules/refine.md', 'skills/flows/refine-backlog/SKILL.md']) assert.match(read(p).replace(/\s+/g, ' '), /policy(\]\([^)]*\))? says when an (item|issue) comes back/, p);
});
