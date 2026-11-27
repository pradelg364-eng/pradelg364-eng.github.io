# Multitasking heat map

A single-file, browser-only tool for reading how thinly engineering time is spread
across sites, departments and teams.

## What it does

Give it a per-person hours extract and it computes, in the browser:

- a **multitasking index** per cell, the mean of three sub-scores (effective projects,
  share of the year on the largest project, parallel projects per month)
- a **site against department-group matrix**, with every cell carrying its value so colour
  is never the only encoding
- a **ranked grid** of every department, manager, group or platform, sortable, with a
  drill-down into the teams and rows inside each cell
- **FTE at stake**, applying the Weinberg switching table (0, 20, 40, 60, 75 percent)
  to parallel projects per month, crediting only the loss above a work-in-progress cap of two
- a filter over the workstreams present in the file, so flow work can be taken out of the view
- **dedication by work type**: where each person's hours actually go across PDAL, order
  fulfilment, product development, techno development and services, as a mix by site and by
  department, a count of how many work types each person carries, and a per-person table.
  Someone spread over three work types carries a switching cost that a project count alone
  does not show, because the stakeholders, the urgency and the process differ. The work-type
  split is computed only from a raw booking extract, since a pre-computed people file carries
  one dominant type per person but not the hours behind it

## Input

Two kinds of file are accepted, and the page works out which one it has from the column
headers. Column order does not matter and names are matched loosely.

**A raw booking extract** (.xlsx straight from the hours system), one row per booking. Needs
`Resource`, `Project Code` and `Total Hours`, and uses `Resource Description`, `Department`,
`Department Group`, `Manager`, `Catalog`, `Typology` and the clock-in date when present. The page
then derives everything itself: one row per person, effective projects, main project share,
parallel projects per month and dedication class.

Two things are decided from the data rather than hardcoded, and both are reported on screen:

- *Bucket catalogs.* Some catalogs book against a few shared codes rather than real projects.
  Keying those at root level would make a whole site look like one project, so a catalog is keyed
  at full code when it averages more than 2 codes per root and its busiest root is shared by at
  least 15 percent of everyone in the file.
- *Resource pools.* Supplier and team pools usually sit in a much lower band of resource
  identifiers than employees. When a single large gap separates the ids into two populated
  clusters, the lower one is treated as pools and excluded by default, with a tick box to put it
  back.

**A per-person file** (.xlsx, .csv, .tsv or .json) that already carries the metrics: `Name`,
`Site`, `Department group`, `Department`, `Manager`, `Hours YTD`, `Projects`,
`Effective projects`, `Main project share`, `Projects per month`, `Dedication class`,
`Main workstream`, `Main platform`. These are used as supplied, not recalculated.

`Main project share` may be a fraction or a percentage.

## Data

**This page ships with no data in it.** Nothing is embedded, nothing is fetched.

A file you pick with the file input is read with `FileReader` and held in memory for that
browser tab only. It is not uploaded, not cached, not written to `localStorage` or
`IndexedDB`, and not sent to any server. Closing the tab discards it.

## Use

Open `index.html` in any modern browser, locally or over GitHub Pages. No build step.

The only external resource is the SheetJS reader, loaded from cdnjs, and it is needed only to
open .xlsx files. If that CDN is blocked, the page says so and CSV still works.

## Caveats the tool will not catch for you

- Work that books against configuration items rather than projects reads hot by construction.
- Cells of one or two people describe a workload shape, not a department.
- The index reads what people booked, not what they did.
