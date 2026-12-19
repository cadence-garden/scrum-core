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
