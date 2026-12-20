'use strict';
// The package list and the text of a Skill name the same state.
const test = require('node:test');
const assert = require('node:assert');
const fs = require('node:fs');
const path = require('node:path');

const root = path.resolve(__dirname, '..');
const {capabilities} = JSON.parse(fs.readFileSync(path.join(root, 'package-manifest.json'), 'utf8'));
const skills = capabilities.filter(c => !c.aliasOf && /SKILL\.md$/.test(c.entry) && fs.existsSync(path.join(root, 'payload', c.entry)));
// What a text says about its own state: front matter, description, status line or row, readiness row.
const PLANNED = [/^status:\s*planned\b/m, /^description:.*\bplanned(; | \/ )not active/mi, /^(> )?\*\*Status: planned/m, /^\| `?status`? \| planned \|/mi, /^\| Readiness \| (\*\*)?(Status `?|catalog status )?planned\b/mi];
const says = c => { const t = fs.readFileSync(path.join(root, 'payload', c.entry), 'utf8'); return PLANNED.some(r => r.test(t)); };
// Listed as active while their text says planned: which of the two is right is not decided yet.
const OPEN = ['delivery-dev-pr-review-respond', 'delivery-evidence-judge-assess'];

test('a Skill whose text says planned is planned in the package list', () => {
  assert.ok(skills.length >= 60, `found ${skills.length}`);
  const wrong = skills.filter(c => says(c) && c.status !== 'planned').map(c => c.id).sort();
  assert.deepStrictEqual(wrong, OPEN);
});

test('the Skills that pass G4 and G9 are not active, as the rule on gates expects', () => {
  for (const id of ['discovery-po-meeting-refinement-resolve', 'validation-qa-story-verify']) {
    const c = skills.find(x => x.id === id);
    assert.strictEqual(c.status, 'planned', id);
    assert.ok(says(c), id);
  }
});

test('every Skill that a core names can be loaded by its role, or the core calls it planned', () => {
  const list = new Map(capabilities.map(c => [c.id, c]));
  const agents = path.join(root, 'payload', 'agents');
  let named = 0;
  for (const role of fs.readdirSync(agents)) {
    const lines = fs.readFileSync(path.join(agents, role, 'core.md'), 'utf8').split(/\r?\n/);
    const line = lines.find(l => l.startsWith('Owned capabilities:')) || '';
    for (const [, id, mark] of line.matchAll(/`([^`]+)`( \(planned\))?/g)) {
      const c = list.get(id);
      // An operation such as `product-owner.coordinate.requested` is no Skill.
      if (!c) { assert.match(id, /^[a-z-]+\.[a-z.-]+$/, `${role}: ${id}`); continue; }
      named += 1;
      assert.strictEqual(c.actor, role, id);
      assert.strictEqual(mark ? 'planned' : 'active', c.status, `${role}: ${id}`);
    }
  }
  assert.ok(named >= 60, `named ${named}`);
});

test('a planned decision Skill does not end a refinement: one way to Product Owner in every text', () => {
  const read = p => fs.readFileSync(path.join(root, 'payload', p), 'utf8').replace(/\s+/g, ' ');
  for (const p of ['skills/refinement-coordinator/discovery-meeting-refinement-hold/SKILL.md', 'skills/flows/refine-backlog/SKILL.md']) {
    assert.match(read(p), /is planned, do not start that Skill\. .*on its own card `po-refinement-resolution-card` .*operation `product-owner\.coordinate\.requested` .*Product Owner decides, and the item goes on with that decision\. Only an item without a decision stays `incomplete`/, p);
  }
  // Who sends, on which card, who decides: each text alone leads to the same place.
  for (const p of ['agents/refinement-coordinator/modules/refine.md', 'agents/product-owner/interface.md', 'skills/product-owner/discovery-po-meeting-refinement-resolve/SKILL.md', 'skills/product-owner/discovery-po-meeting-refinement-resolve/ticket.md']) assert.match(read(p), /planned.*`product-owner\.coordinate\.requested`|`product-owner\.coordinate\.requested`.*planned/, p);
  assert.match(read('agents/product-owner/modules/coordinate.md'), /accept, revise or defer each complete refinement set that arrives on `po-refinement-resolution-card`/);
  for (const p of ['agents/product-owner/interface.md', 'skills/product-owner/discovery-po-meeting-refinement-resolve/SKILL.md', 'skills/product-owner/discovery-po-meeting-refinement-resolve/ticket.md']) assert.doesNotMatch(read(p), /planned \/ not active/, p);
  for (const p of ['docs/scrum/process/gates/gates-index.md', 'docs/scrum/process/backlog-issue-flow.md']) assert.match(read(p), /accept, revise or defer,? on the card that Refinement Coordinator sends/, p);
});

test('every text in which a refined item is decided or closed keeps the same order', () => {
  // Contributions, then Product Owner's decision without a person, then Done on accept; G4 only before Delivery / Ready.
  const read = p => fs.readFileSync(path.join(root, 'payload', p), 'utf8').replace(/\s+/g, ' ');
  const flow = read('docs/scrum/process/backlog-issue-flow.md');
  assert.match(flow, /\| 3\.3 \| Product Owner reads the comments and decides: accept, revise or defer \|[^|]*\|[^|]*\|[^|]*\| No \|/);
  assert.match(flow, /\| 3\.4b \| Revise or defer \|[^|]*\|[^|]*\|[^|]*\| No \|/);
  assert.match(flow, /That decision needs no confirmation by a person\./);
  assert.match(read('docs/scrum/process/phases/discovery.md'), /Product Owner's decision on the item \(accept, revise or defer\) comes before it and needs no person/);
  assert.match(read('docs/scrum/tasks/refinement.md'), /goes to Product Owner, who decides accept, revise or defer\. Once an accept is recorded and read back, Refinement Coordinator requests Status Done/);
  assert.match(read('skills/refinement-coordinator/discovery-meeting-refinement-hold/SKILL.md'), /once an accept is recorded and verified it moves to `Refinement \/ Done`.*a `revise` or `defer` decision or an open question stays in `Refinement \/ In Progress`/);
  assert.match(read('skills/flows/refine-backlog/SKILL.md'), /3c Resolve \| Product Owner decides, with .* once it is released; until then see \*Resolution Skill planned\*/);
  // Nowhere the old order, in any shipped text.
  const walk = d => fs.readdirSync(d, {withFileTypes: true}).flatMap(e => e.isDirectory() ? walk(path.join(d, e.name)) : e.name.endsWith('.md') ? [path.join(d, e.name)] : []);
  for (const f of walk(path.join(root, 'payload'))) assert.doesNotMatch(fs.readFileSync(f, 'utf8').replace(/\s+/g, ' '), /decides 3\.4a vs 3\.4b|contributions, the facilitator requests Status Done|PO accepts after reading comments|Product Owner runs \[discovery-po-meeting-refinement-resolve\]/, f);
});

test('the list of roles in the process page shows each Skill with its real state', () => {
  const m = JSON.parse(fs.readFileSync(path.join(root, 'package-manifest.json'), 'utf8')), state = new Map(m.capabilities.map(c => [c.id, c.status]));
  const t = fs.readFileSync(path.join(root, 'payload/docs/scrum/process/backlog-issue-flow.md'), 'utf8'), wrong = [];
  let seen = 0;
  for (const line of t.slice(t.indexOf('generated:roster')).split(/\r?\n/).filter(l => l.startsWith('| '))) {
    const c = line.split('|').map(s => s.trim());
    for (const [i, want] of [[3, 'active'], [4, 'planned']]) for (const [, id] of (c[i] || '').matchAll(/`([a-z0-9-]+)`/g)) {
      if (!state.has(id)) continue;
      seen += 1;
      if ((state.get(id) === 'active') !== (want === 'active')) wrong.push(`${c[1]}: ${id} is ${state.get(id)}, shown as ${want}`);
    }
  }
  assert.ok(seen >= 50, `seen ${seen}`);
  assert.deepEqual(wrong, []);
});

test('a core that marks a Skill as planned says what that means, and nothing untrue', () => {
  const agents = path.join(root, 'payload', 'agents');
  let marked = 0;
  const closing = [];
  for (const role of fs.readdirSync(agents)) {
    const t = fs.readFileSync(path.join(agents, role, 'core.md'), 'utf8');
    // The role's module for a planned Skill loads and names the file of the Skill, which can be read.
    assert.doesNotMatch(t, /cannot be loaded/, role);
    if (!/^Owned capabilities:.*\(planned\)/m.test(t)) continue;
    marked += 1;
    // Only the meaning. What to do is the matter of the role's own rules: they differ, so a general order here would be wrong for some.
    assert.ok(t.includes('\nThe mark (planned) means: not released yet. The rules of this core and your module decide whether such a request is done or returned. Nothing counts as verified by it.\n'), role);
    const dir = path.join(agents, role, 'modules');
    const own = [t.split('The mark (planned) means')[0], ...fs.readdirSync(dir).map(f => fs.readFileSync(path.join(dir, f), 'utf8'))].join('\n');
    if (/return (?:the card unexecuted[^.]*)?`planned \/ not active`|returns? `planned \/ not active`|Until activated: `blocked`/.test(own)) closing.push(role);
  }
  assert.ok(marked >= 17, `marked ${marked}`);
  // Roles whose own rules return or refuse a card for a planned Skill. A new one here means: read the mark against its rules.
  assert.deepEqual(closing.sort(), ['architect', 'qa', 'spike-coordinator']);
});

test('every core and module stays within the size at which a role still loads', t => {
  // Counted as the loader does: all files of the core together, and all files of one module together.
  const agents = path.join(root, 'payload', 'agents'), over = [], left = [];
  const size = refs => refs.reduce((sum, ref) => sum + fs.statSync(path.join(root, 'payload', ref)).size, 0);
  for (const role of fs.readdirSync(agents)) {
    const map = JSON.parse(fs.readFileSync(path.join(agents, role, 'context-map.json'), 'utf8')), limit = map.budget?.maxCoreBytes;
    assert.ok(Number.isInteger(limit), `${role}: no size limit for the core`);
    const core = size(map.core);
    left.push([limit - core, `${role}: ${core} of ${limit} bytes, ${limit - core} left`]);
    if (core > limit) over.push(`${role}: core ${core - limit} bytes over ${limit}`);
    for (const m of map.budget.maxModuleBytes ? map.modules : []) {
      const n = size(m.resources);
      if (n > map.budget.maxModuleBytes) over.push(`${m.id}: ${n - map.budget.maxModuleBytes} bytes over ${map.budget.maxModuleBytes}`);
    }
  }
  for (const [, line] of left.sort((a, b) => a[0] - b[0])) t.diagnostic(line);
  assert.deepEqual(over, []);
});

test('every text that says when an item is refined asks for an accept', () => {
  // The rule stands in several files. A recorded revise or defer is a decision too, and it must not lead to Done.
  const wrong = [];
  let seen = 0;
  const walk = dir => fs.readdirSync(dir, {withFileTypes: true}).forEach(e => {
    const p = path.join(dir, e.name);
    if (e.isDirectory()) return walk(p);
    if (!/\.md$/.test(e.name)) return;
    for (const [, before, after] of fs.readFileSync(p, 'utf8').matchAll(/([^.;\n]{0,160})(?<!Spike )Refinement \/ Done`?([^.;\n]{0,120})/g)) {
      seen += 1;
      if (/decision|resolution/i.test(before + after) && !/accept/i.test(before + after)) wrong.push(`${path.relative(root, p)}: ${(before + 'Refinement / Done' + after).trim()}`);
    }
  });
  walk(path.join(root, 'payload'));
  assert.ok(seen >= 10, `seen ${seen}`);
  assert.deepEqual(wrong, []);
});
