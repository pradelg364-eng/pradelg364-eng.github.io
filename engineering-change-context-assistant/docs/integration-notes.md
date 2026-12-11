# Integration notes: connecting the design to enterprise data

Working notes on how this design reaches real records. Opinionated, and open to argument. Nothing here is
specific to any company's installation.

---

## 1. The principle that saves the most work

**Map each data layer to the cheapest path that actually carries the fields you need.** Most integration
effort in projects like this is spent building access to data that is already accessible by a route nobody
checked.

| Tier | Source | Path | Effort |
| --- | --- | --- | --- |
| 1. Already integrated | Whatever is already in a BI semantic model | Query the model directly | Days |
| 2. Already extracted | Scheduled reports that already land somewhere | Stop scraping them, land them properly | Days |
| 3. Needs new access | The fields nobody reports on | The only genuine ERP ask | Weeks, mostly waiting |
| 4. Files | Document libraries and shares | Graph or equivalent | Weeks |
| 5. CAD | Mechanical and electrical definition | Metadata only, via the vault database where one exists | Last, and smallest |

---

## 2. Tier 1 is usually underrated: query the BI model

A BI semantic model is a queryable database, not a picture, and someone has already done the ERP integration
work to fill it. In the Microsoft stack there are two ways in:

- **`POST /datasets/{id}/executeQueries`** with DAX. Verified limits at time of writing: one query per call,
  one table per query, 100,000 rows or 1,000,000 values per query whichever comes first, 15 MB per query, and
  120 query requests per minute per user globally, with Pro and Premium Per User capped at 40 per minute. DAX
  and INFO functions only, no MDX or DMV.
- **The XMLA endpoint** for larger pulls, which requires Premium, Premium Per User or Fabric capacity.

What it buys: no ERP connectivity work, and the business logic already encoded in the model comes free,
including the cleaned reason codes and the joins someone already got right.

Two catches, and the first one matters more than it looks.

**A reporting model carries only what its author chose to load, shaped for reporting.** The fields this design
needs most are usually in no BI model anywhere, because nobody reports on them: affected items per change,
structure parent and child, the change sheet study fields, and the cross-reference of associated changes. So
the BI route gives you the quality and cost layers cheaply and gives you nothing for cross-discipline
detection, which is the point of use case A.

**A service principal cannot query a model that has row-level security**, nor one with single sign-on
enabled. Use user-delegated authentication, which you want anyway for the reason in section 7.

---

## 3. The ERP ask, scoped so it can be granted

Access routes, in the order an IT organisation will actually accept them:

1. **A custom read-only extract report, extended.** If one already produces a periodic change file, extending
   it is the smallest possible ask and introduces no new protocol or credential. Start here.
2. **RFC or BAPI** through the vendor's connector SDK, which is typically a licensed download tied to a
   support account.
3. **OData through an API gateway**, if the gateway component is actually installed on that release. On older
   ERP releases this is not a given. Ask rather than assume.
4. **Direct database reads.** Usually refused, and rightly.

The objects to ask about, by concept rather than by table name, since every installation differs:

- The change master and its object management records. **This is where affected items live**, and it is the
  single most common missing piece.
- Bill of material header, items, and the material-to-BOM link.
- Material master.
- Document info records and their object links, which is where drawings and change sheets attach.
- **Status tables: current object status and status change documents.** This is the highest-value single
  addition to any existing extract. It gives the full state history with dates and the rejection loops, which
  a header snapshot cannot. The difference is real: a change can read as 70 days old on its current status and
  265 days old with one failed approval on its transitions. Any lead-time measure built on the header
  understates it.
- Field-level change document tables, as a fallback if the status tables do not carry what you need.

Scoping the request this way turns "connect us to the ERP" into a short, specific list, which is the
difference between a conversation that goes somewhere and one that does not.

---

## 4. Files and documents

For a document estate on SharePoint or OneDrive, Microsoft Graph is the route.

- Use **`Sites.Selected`** rather than tenant-wide read. The application gets no access until an administrator
  explicitly grants it a role on a named site, which is the right shape for a scoped pilot.
- Incremental sync uses the **delta** query and its `deltaLink`. One caution: surfacing permission changes in
  the delta feed requires `Sites.FullControl.All`, which you do not want, so design the sync not to need it.

Parsing is a pipeline step, not a connector. Modern Office formats parse cleanly with the usual libraries.
Legacy binary formats need a headless conversion first.

**The blocker nobody engineers around: information-rights-protected files cannot be read by any pipeline.**
Not by a connector, not by a script. It needs either an unprotected copy or the service identity added to the
protection policy, which is a decision rather than a build. Expect it to recur and decide the policy once.

---

## 5. CAD: metadata, not geometry

Do not parse drawings. The useful content is in custom properties and revision tables.

- A **document manager API**, where the CAD vendor offers one, reads properties, configurations and revision
  data from part, assembly and drawing files without a full modelling seat, though it typically needs its own
  licence key and is Windows only.
- The **full application API** needs an installed licensed seat, which is a desktop automation pattern, not a
  server one.
- **If a PDM vault exists, use its database.** Read-only views on the vault are both easier and far more
  complete than touching files. Establish whether one exists before designing anything else in this branch,
  because the answer collapses or expands all of it.

**The point most often missed:** for cross-discipline impact, the electrical authoring tool matters more than
the mechanical one. The gap runs mechanical to electrical, and the electrical definition does not live in the
mechanical CAD system. If you build one CAD-side connector, build the electrical one.

---

## 6. Where MCP fits, and where it does not

MCP is for an agent asking targeted questions at query time. **Bulk data movement is ETL and should never go
through it.** If what you are building is a conventional application with a model call inside it, you need
loaders and SQL, and almost no MCP. MCP is the right answer when you want to ask questions across the estate
conversationally, with the agent doing the reasoning. These are different products. Decide which one you are
building before you write a connector.

For the agentic version, the inventory is four to six servers, of which exactly one is strategic.

| Server | Does | Strategic? |
| --- | --- | --- |
| `change-context` | One server over the consolidated store, exposing semantic tools rather than tables: `get_change`, `get_lineage`, `list_gaps`, `get_completeness`, `search_records` | **Yes.** If you build one thing, build this |
| `bi-query` | Parameterised queries against named semantic models | Thin, generic, useful well beyond this project |
| `erp-read` | Targeted single-record reads. Never bulk | Narrow by design |
| `docs` | Document search, fetch and text extraction | |
| `cad-meta` | Properties, revision tables, where-used. Not geometry | |
| `ecad-meta` | The electrical side | More valuable than `cad-meta` for use case A |

Design the semantic layer first and the source connectors second. A set of MCP servers that each mirror a
source system's tables pushes the whole join problem onto the agent at query time, which is slow, expensive
and unreproducible.

---

## 7. The thing that gets skipped in a prototype and stops the project at security review

**If the servers run on a service account with broad read rights, the application becomes a privilege
escalation path.** Anyone who can talk to the agent can read anything that account can read, whatever their
own entitlements are.

The design has to pass through the user's identity:

- For BI, user-delegated authentication rather than a service principal. Row-level security forces this on you
  anyway.
- For document libraries, honour item permissions rather than flattening them.
- For the consolidated store, row-level security on every table, not menu hiding.

A reviewer writes to the decision records and to nothing else.

---

## 8. Three stages of connection maturity

Treating a sandbox and a production integration as the same thing is how one quietly becomes the other.

**Stage 1, manual extract.** A person exports the agreed fields into a landing zone. No connection, no service
account, no credential. Requires only agreement on the extract scope.

**Stage 2, scheduled read-only extract.** An IT-owned job writes the same fields on a cadence. The application
still reads a file, not a system. Requires a named job owner, a documented field list, delivery monitoring,
and reconciliation so a missing delivery is visible rather than silently changing the numbers.

**Stage 3, read-only views.** The application queries named views. This is the only stage that is a connection
in the ordinary sense, and where the risk lives. Conditions:

- Named views, never tables, so the exposed surface is explicit and reviewable.
- A read-only service identity with no write, no DDL and no grant privilege anywhere in the role, verified by
  inspecting the role rather than being told.
- The application never holds the credential; a service layer does, and it is rotatable and revocable in one
  action.
- Every query logged with its user; row limits and a scheduled window enforced server side.

---

## 9. A note on new change-request workflow tooling

Sooner or later someone proposes replacing the change request front end. One rule decides the architecture:

**One system of record for the released change, and it does not move.**

Everything before release is workflow and can live anywhere. Everything at and after release is master data
and stays where it is until a PLM decision is actually made and funded.

So: a workflow layer on top, built so it can be retired into the new PLM when that arrives. The workflow tool
owns intake, the triage clock, routing by criticality, forum agendas and their decision records, derogations,
and the completeness gate. The ERP keeps the change order, its states, the structure, effectivity and
application rank. Writes are narrow and one-directional: the workflow tool touches the change at exactly two
moments through a supported interface, and reads state back.

**Build the gate, not the form.** The value is not a better request screen. The value is that a change cannot
reach approved with the cross-reference field empty, or with a declared safety function and no performance
level classified, or with a forum decision recorded as required and nothing behind it. That is the
completeness checker turned from a report into a gate.

And the sequencing: **do not build the workflow tool first.** Build the read-only completeness checker first,
on data you can already reach. It tells you which gates are worth enforcing, with evidence, before you ask
anyone to change how they work. A gate you can prove is violated in a third of cases sells itself. A gate you
guessed at is a year of argument.
