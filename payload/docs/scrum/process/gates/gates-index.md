# Workflow gates index

> **Source of truth:** [definition-of-done.md](../../platform/definition-of-done.md)\
> **Process:** [process-definition.md](../process-definition.md)  
> **Product phases:** [phase-definition.md](../phases/phase-definition.md)  
> **Human gates:** [backlog-issue-flow.md — Human review gates](../backlog-issue-flow.md#human-review-gates-summary)

Exit criteria per workflow transition. Work does not advance until DOD is met or PO documents an exception.

## Who passes a gate

**Default.** The approvers in this process hold as they are written. Where a text names a
person or a human approval, a person approves. The assistant prepares everything, gives
its recommendation and leaves the approval to that person. Other work goes on meanwhile.

**At two gates a person's own task can already be the approval.** The assistant records it as
the approval, with its source, and does not ask again:

- G2, for the investigation: the task names this Spike and asks for its investigation.
- G3: the task asks to promote this Spike and contains or links the plan at this exact revision.

These are not the approval, so the assistant asks: a general request such as "promote this
Spike", a task that only asks to read, check or change the plan, a plan at an older or
otherwise different revision, a standing permission, and a request that comes only from an
assistant. No other gate is passed in this way.

**A project may decide otherwise.** A person of the team who is responsible for the project
decides once which gates the role that owns them may pass. The decision stands in the
project's additions and names the person, the date and each gate by number and name, as in
the table below. After a number alone the assistant asks which gate is meant, because the
[issue flow](../backlog-issue-flow.md) also counts human gates from 1 to 8. An assistant
never takes this decision for itself and never widens it. It may write down only what that
person said about these gates in their own message, and quotes it; a general "go on" or a
message that another assistant passes on is not this decision. Without a recorded decision
the default holds. The person can withdraw it at any time.

For a gate named in that decision, and only there:

- The assistant that holds the role passes the gate. This takes the place of the human
  approval that another process, role or Skill text asks for at this gate. An approval asked
  for on another ground, such as Product Owner's own human gates, stays with the person.
- The decision covers the effects of the gate itself, exactly as they were checked: for G3
  the items of that plan revision, for G2, G4 and G9 the change of status. Nothing beyond.
- Someone other than the maker of the work checks it first.
- The assistant records the decision, its basis, the check and how to undo it, in one comment
  on the issue that the gate is about. Publisher writes the comment.
- A person still decides on a change of product vision or goal, on another decision that no
  recorded rule settles and that cannot be undone cheaply, on an act only a person can do, on
  a change to the protections, and on any other irreversible or outside effect that no
  permission of a person covers. A permission covers exactly what it names.

A project can decide this for these gates:

| Gate | Made by | Checked and passed by |
| --- | --- | --- |
| G2 Spike approval | Spike Coordinator | Product Owner, against the question, the evidence and the goal |
| G3 Promotion plan | Spike Coordinator and Backlog Curator | Product Owner, at the exact plan revision; Backlog Curator reads back every created item |
| G4 Refinement accepted | Refinement Coordinator with the team | Product Owner, against the team's comments |
| G9 QA sign-off | Senior Developer | QA, on the evidence of the test plan |

G2 and G3 are decisions that Product Owner takes itself. They need no Skill, so a project can
hand them over in this version. G4 is passed by the Skill
`discovery-po-meeting-refinement-resolve`, G9 by `validation-qa-story-verify`. Where that
Skill is not active in the installed version, the gate stays with the person, and the
assistant says so when the project decides. For G4 that is the approval before
`Delivery / Ready`. The decision on each refined item comes first and stays with Product
Owner: accept, revise or defer, on the card that Refinement Coordinator sends.

The other gates keep their own rule, also when a decision names them. Where the process asks
a person there, for example for the plan of a timebox, the start of a parent or a merge, it
still does; the assistant says so when a project wants to hand over such a gate.

**Always, with or without such a decision:**

- When the same assistant made the work and holds the gate, another assistant checks it
  first. Without such a check the gate waits for a person.
- A person may always review, change or stop a decision.

## Human approval gates (by product phase)

| Phase | Gate | Blocks | Approver |
|-------|------|--------|----------|
| Ideation | G-I3 | Research commission | PO |
| Discovery | G2–G4 | Spike → `Delivery / Ready` | PO / team |
| Delivery | G5–G8 | Delivery admission → QA handoff | Team / Dev / Reviewer |
| Validation | G9 | `Delivery / Done` | QA |

## Human approval gates (detailed)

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
