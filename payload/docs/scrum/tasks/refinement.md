# Scrum refinement policy
Select up to five issues at `Refinement / Ready` (or carrying `process/ready-for-refinement`
where the binding uses the label), or due for a later round (below), by backlog priority, within confirmed scope,
and exclude attention-held issues. Any pre-existing refinement contribution
causes a read-only already-started skip, except for a later round (below). Ordinary
discussion does not count.
Admitted work proceeds through ordered Dev and QA contributions and PO facilitation;
its own attention label does not interrupt that same admitted invocation.

After successful read-back of all required contributions, the item goes to Product Owner, who decides
accept, revise or defer. [What follows](#what-follows-product-owners-decision) stands below. Read back
the completion state to confirm the pass while retaining issue state and human review. Preserve the entry skip and report
incomplete checks or failed status writes as incomplete.

Resolve logical type and functional nature independently before estimation. Only a
confirmed functional User Story receives `Estimate: N SP`, with N in 1, 2, 3, 5, 8.
Bug, Chore, Spike, Epic, Task, Doc, nonfunctional Stories and unknown/conflicting
classification receive no SP, including no zero. QA and Designer do not estimate. Technical Stories stay nonfunctional for estimation.
Dev supplies the estimate; PO
preserves the eligible final estimate and has Publisher write the existing Story Points field only
when supported, and never clears an existing field without separate authority. Absence does not block refinement or authorize field creation or
changed authentication. Failed writes remain partial outcomes. Preserve unresolved
questions and human planning-readiness decisions. Read the relevant source/design evidence and required role contributions.

## What follows Product Owner's decision

Only this section says what each decision leads to. Other texts name it and do not repeat it.

| Decision, recorded and read back | The item | Then |
| --- | --- | --- |
| **accept**: only when no open question can still change what is built or how it is checked. If one can, the decision is revise | Is refined. The completion state of the profile is written: `Refinement / Done` by default, the planning label where the profile works with labels. No further question and no person is needed for this | The approval before `Delivery / Ready` (G4) is a later step of its own |
| **revise** | Stays in refinement | When every named change is made and every named question is answered, the item gets a new round. A new Spike or a split is such a change |
| **defer** | Stays in refinement; no status is written | Product Owner says when it is looked at again |
| No decision, because a contribution is missing | Stays in refinement as `incomplete` | The pending contributor is named |

An open question that can change neither goes on as a question card of its own and does not hold back the accept.

## Re-refinement after Questions

An open question can make the current Dev or QA assessment provisional: a different
answer would change the plan. Every Dev and QA refinement comment ends with one line,
`**Re-refinement after Q&A:** needed (Q2, Q4)` or `**Re-refinement after Q&A:** not needed`.
Write `needed` only when a different answer to a named open question of yours would
change the plan, estimate, acceptance-criteria feasibility or test scenarios; answers
that only add detail inside the described plan are `not needed`.

The facilitation summary aggregates the verdicts in a line after **Open questions**:
`needed — Dev (Q2), QA (Q4)` when any contribution says `needed`, else `not needed`.
A `needed` aggregate requires at least one open question; if every named question is
already answered, write `not needed` with a one-sentence reason. While the aggregate is
`needed`, the Dev estimate is labelled `(provisional)` and no Story Points are written.

**Later round.** Only this section says when an item comes back to refinement. An item still
in refinement gets a later round when no comment of the next round exists yet and all it
waits for is recorded on the issue after its latest round:

- after a revise, or a `needed` verdict without a decision: every change and every answer
  that it names. A card's stub counts as the answer after its `answer_by`;
- after a defer: Product Owner's word that the item is looked at again, and nothing else.

It is selected where it stands (`Ready` or `In Progress`); otherwise the already-started
skip applies. A run that holds a revised item for question cards resumes once
then, and that resume is the later round: Dev and QA assess again, then Product Owner
decides. An accepted item does not come back through its cards.

Ambiguous history (round number or answer session unclear) is skipped and reported, never
run as a duplicate round. Round N reads the earlier rounds and what was recorded since,
has Publisher publish only what changed under the same headings with `(round N)` appended,
and ends with a new verdict. Product Owner's decision, not the verdict, says what follows.
