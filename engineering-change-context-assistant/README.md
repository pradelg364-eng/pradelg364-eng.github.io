# Engineering Change Context Assistant

An open reference design for reading engineering change records the way an engineer actually needs to read
them, and for finding the places where the chain of records breaks.

It is a **design**, not a product. The repository holds a single self-contained page you can open in a
browser and click through. Every record, identifier and figure on those screens is invented.

[Open the prototype](https://pradelg364-eng.github.io/engineering-change-context-assistant/)

---

## Why it exists

In machine building, a change is recorded across half a dozen systems and argued out in correspondence that
is in none of them. Ask a simple question, "why is this variant different from the other three", and the
honest answer is that somebody would have to search six places and then ask the person who remembers.

Two failures follow from that, and both are expensive:

1. **A mechanical change is released without its electrical or automation counterpart.** The interface
   dependency exists in the structure, nobody asserted it in writing, and the gap only surfaces at build or
   in the field.
2. **The reasoning behind a change is lost.** The records say what was decided. They rarely say why, or what
   was rejected, or that a variant was deliberately held back. That lives in a mail thread and leaves with
   the person.

This design addresses those two, and nothing else.

---

## The two use cases

**A. Cross-discipline change impact flag.** At the moment a change is proposed, flag the likelihood that it
carries an impact on another discipline, name the discipline, and show the evidence. A deterministic rule
pass runs first and is always visible. A model only ever adds reasoning on top of rule hits, and every reason
must quote text that exists verbatim in the source.

**B. Knowledge lineage.** For a part or a change, retrieve the chain of linked records behind it, mark each
link as read from the records, inferred by a rule, or proposed by a model, and list the places where the
chain breaks.

---

## Six layers, not four

The thing most designs in this space get wrong is modelling the chain as change request to change order to
bill of material. The real run starts two steps earlier and ends somewhere no system owns.

| Layer | Holds |
| --- | --- |
| 1. Issue and quality | Corrective actions, repeat trouble items, test and run-off findings, root cause records |
| 2. Risk analysis | Design failure modes with severity, occurrence, detection, controls, recommended actions and their status; safety and CE risk analysis |
| 3. Demand | Evolution requests, requests for study, the change sheet with its origin, reason and study fields |
| 4. Change | The change order with its state machine, reason code, criticality and application rank; derogations; forum decisions |
| 5. Result | Structure entries, drawings, schematics, procedures, as-built records |
| 6. Correspondence | Technical mail and channel threads, their attachments, and the decisions recorded nowhere else |

Layers 1 to 5 record **what** was decided. Layer 6 is usually the only place that records **why**, and what
was rejected.

---

## Design principles

**The app is a reader, not a writer.** Every output is a proposal with its evidence attached, and every
screen ends in a logged human decision. The decision log is also the evaluation dataset, so the pilot
measures itself as engineers use it.

**Confirmed, inferred and proposed are first-class on screen, not a confidence score.** An inferred link has
to state what it was inferred from. This is what stops a plausible-sounding answer from passing as a traced
one, and it gives you a measurable quantity: link precision, reported separately for each kind.

**Likelihood bands, not percentages.** A model with no baseline producing "73% likely" is false precision
that engineers will either over-trust or dismiss.

**Gap types are fixed before kick-off.** A method free to invent gap types during a pilot can also inflate
its own hit rate. Anything outside the agreed list is reported as an observation, not counted.

**Exclusion rules are agreed before counting.** Customer and project scope changes legitimately have no
upstream risk analysis. Spare parts and dummy changes likewise. Without written exclusions, a gap list is a
reason-code histogram with a dramatic name.

**Deterministic first.** Most of the highest-value findings come from completeness and consistency checks
over fields that already exist. They need a query, not a model. Build those first, because they are cheap,
explainable, arguable, and they become the baseline that makes any model's contribution measurable.

---

## The ten gap types

| Gap | Rule |
| --- | --- |
| Cross-discipline release without counterpart | Change released on an item whose structure neighbour belongs to another discipline, with no counterpart change in the window and no recorded assessment |
| Rationale only in correspondence | A decision extracted from a thread with no equivalent statement in any record |
| Variant divergence without a decision | Same part at different revisions across variants with no order or rank decision explaining it |
| Risk line without follow-up | Risk line above the priority threshold with a recommended action and no linked change, or action closed with no change behind it |
| Quality record without change | Corrective action closed with no demand record or change linked |
| Forum decision not honoured | Forum recorded that a risk analysis, quality plan or qualification was required, and none exists |
| Release not reflected in the structure | Released change whose item does not appear at the expected revision |
| Change without recorded reason | Released change with no reason code, no source reference, no linked upstream record |
| Stalled in state | Change held in a state beyond the agreed age, or cycling repeatedly back to in progress |
| Orphan document | Released document with no related item, linked to no change |

---

## Two cheap detectors worth trying before anything else

Both come from the change record's own mandatory fields, and both need a query rather than a model.

1. **The cross-reference field.** Most change processes make a cross-reference to associated changes in other
   disciplines a mandatory field on the design checklist. It is frequently empty on changes whose structure
   carries an item of another discipline on the modified interface. One field, one query.
2. **The study fields on the change sheet.** The sheet typically carries separate mechanical and electrical
   study entries. A blank electrical study on a change that touches an electrical item is a second,
   independent signal for the same gap, from a different record. Two blank fields that should both be filled,
   agreeing with each other, is far stronger evidence than any similarity score.

---

## Evaluation

Two rows decide whether a tool is worth buying rather than building.

**Uplift over rules alone.** Recall with the model minus recall with the rule engine only, at equal alert
volume. A deterministic rule engine on structure and discipline data is a few weeks of work. The question a
pilot answers is not whether the method finds impacts, but how much a model adds beyond rules you can write
yourself.

**Honest silence.** The share of cases with no recorded rationale where the app says so instead of producing
one. A tool that always produces a plausible explanation manufactures false memory, which is worse than no
tool.

Every measure has a target and a **stop below** value. Until a number sits in the stop column, the pilot
cannot fail, and a pilot that cannot fail proves nothing.

The baseline set is built and held by the company, not the supplier, and it contains clean cases that must
produce nothing. A method that flags everything scores well on recall and is useless.

---

## What this design deliberately does not do

- **No write-back**, at any stage, enforced by architecture rather than by discipline.
- **No CAD geometry parsing.** Document and metadata level only. Comparing geometry between revisions to work
  out what dimensionally changed is a research problem, not an integration problem.
- **No personal mailboxes or personal drives**, in any phase.
- **No person-level output.** No scoring, ranking, comparison, sentiment or responsiveness analysis. Outputs
  are findings about records and processes, never observations about people. This is a hard constraint in the
  application, not a policy statement.

The last two are not optional. Reading employee communications to extract engineering decisions is processing
of personal data whatever the purpose, and it is employee monitoring in form even when it is not in intent.
In much of Europe that engages employee representation, not only data protection. The technical design can be
impeccable and the initiative can still fail, correctly, because the organisation was not told first.

The framing that makes it acceptable, and it happens to be true: the finding is "this decision exists nowhere
in the records", not "this person failed to record it". The gap is in the process, because there is no field,
no forum and no habit that captures the reasoning behind a change, which is why it ends up in mail.

---

## Repository contents

```
index.html                     the clickable design, self-contained, no dependencies
docs/integration-notes.md      connection architecture, data tiers and MCP server inventory
LICENSE                        CC BY 4.0
```

---

## Applying it

Record and forum names on the screens are generic, because every company names them differently. The
Terminology note on the last screen maps them. The order of work that this design assumes:

1. Agree the extract scope with each data owner. One site, one part family, historical records.
2. Run the deterministic completeness and consistency checks. No model, no supplier, no approval beyond the
   extract scope. This produces the baseline.
3. Add reasoning over structured text, once the baseline exists to measure it against.
4. Add the risk and quality lineage, once third-party confidentiality has been checked source by source.
5. Treat correspondence as a separate decision with its own approval path, started early because the
   consultation takes longer than the engineering.

Do not start at step 5, however much better the demonstration looks.

---

## Licence and contributions

CC BY 4.0. Use it, adapt it, argue with it. Issues and pull requests welcome, particularly on the gap type
definitions and on the evaluation thresholds, which are the two places where this design is most likely to be
wrong in a way that matters.
