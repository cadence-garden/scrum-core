# Workflow gates index

> **Source of truth:** [definition-of-done.md](../../platform/definition-of-done.md)\
> **Process:** [process-definition.md](../process-definition.md)  
> **Product phases:** [phase-definition.md](../phases/phase-definition.md)  
> **Human gates:** [backlog-issue-flow.md — Human review gates](../backlog-issue-flow.md#human-review-gates-summary)

Exit criteria per workflow transition. Work does not advance until DOD is met or PO documents an exception.

## Who passes a gate

A gate is passed by the role that owns it, on recorded evidence. An assistant that holds
the role passes it itself and records the decision, its basis, the check and how to undo it.
The check comes from someone other than the maker of the work:

| Gate | Made by | Checked by |
| --- | --- | --- |
| Spike approval | Spike Coordinator | Product Owner, against the question, the evidence and the goal |
| Promotion plan | Spike Coordinator and Backlog Curator | Product Owner, at the exact plan revision; Backlog Curator reads back every created item |
| Delivery | Senior Developer | Technical Reviewer and QA |

When the same assistant made the work and holds the gate, another assistant checks it first.
Without such a check the gate waits for a person. "Human
gate" in the phase and stage documents names the gate, not a person who must be asked.

A person is asked only when the decision is one of these, through the Gardener and once:
a change of product vision or goal, or another decision that no recorded rule settles and
that cannot be undone cheaply; an act only a person can do; an irreversible or outside
effect that no standing permission covers; a change to the protections. Always
irreversible: deleting without a backup, sending messages to other people, publishing or
releasing, paying, accepting terms, rewriting shared history, changing access or security,
exposing personal data. In doubt, a step counts as irreversible. Other work goes on meanwhile. A person may always review, change or stop a decision.

A merge or a release passes on its checks and an independent review when a standing
permission covers it; otherwise the person who owns the repository decides.

## Approval gates (by product phase)

| Phase | Gate | Blocks | Approver |
|-------|------|--------|----------|
| Ideation | G-I3 | Research commission | PO |
| Discovery | G2–G4 | Spike → `Delivery / Ready` | PO / team |
| Delivery | G5–G8 | Delivery admission → QA handoff | Team / Dev / Reviewer |
| Validation | G9 | `Delivery / Done` | QA |

## Approval gates (detailed)

| Gate | Phase | Blocks | Approver |
|------|-------|--------|----------|
| G1 | Discovery | process-meeting-notes | PO (optional) |
| G2 | Discovery | Spike investigation | PO / team |
| G3 | Discovery | Epic/story creation | PO |
| G4 | Discovery | `Delivery / Ready` | PO (+ team comments) |
| G5 | Delivery | Delivery admission | Team |
| G6 | Delivery | `Delivery / In Progress` | Dev + QA |
| G7 | Delivery | Implementation start | PO / Dev |
| G8 | Delivery | Merge / QA handoff | Reviewer |
| G9 | Validation | `Delivery / Done` | QA |

| Transition | DOD section | Primary gate owner |
|------------|-------------|-------------------|
| Meeting → Research | [Research](../../platform/definition-of-done.md#research) | PO Researcher |
| Research → PO decision | [Product Assessment](../../platform/definition-of-done.md#product-assessment) | Product Owner |
| PO → Spike created | [Spike Proposal](../../platform/definition-of-done.md#spike-proposal) | Spike Coordinator |
| Spike complete | [Spike](../../platform/definition-of-done.md#spike) | Spike Coordinator / PO |
| Spike → Epic | [Epic](../../platform/definition-of-done.md#epic) | Backlog Curator |
| Epic → Stories | [Story Ready](../../platform/definition-of-done.md#story-ready) | Backlog Curator |
| Story → Implementation complete | [Story Implementation](../../platform/definition-of-done.md#story-implementation-complete) | Senior Developer |
| Story → QA | [QA Sign-off](../../platform/definition-of-done.md#qa-sign-off) | QA |
| Release ship | [Release](../../platform/definition-of-done.md#release) | Human release owner of the composing process |

See [Scrum process policy](../../policy.md) for the common vocabulary and responsibilities.
