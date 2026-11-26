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

## Data

**This page ships with no data in it.** Nothing is embedded, nothing is fetched.

A file you pick with the file input is read with `FileReader` and held in memory for that
browser tab only. It is not uploaded, not cached, not written to `localStorage` or
`IndexedDB`, and not sent to any server. Closing the tab discards it.

Expected columns, matched loosely so header order does not matter:

`Name`, `Site`, `Department group`, `Department`, `Manager`, `Hours YTD`, `Projects`,
`Effective projects`, `Main project share`, `Projects per month`, `Dedication class`,
`Main workstream`, `Main platform`

CSV, TSV, semicolon-separated and JSON are all accepted. `Main project share` may be a
fraction or a percentage.

## Use

Open `index.html` in any modern browser, locally or over GitHub Pages. No build step,
no dependencies, no network calls.

## Caveats the tool will not catch for you

- Work that books against configuration items rather than projects reads hot by construction.
- Cells of one or two people describe a workload shape, not a department.
- The index reads what people booked, not what they did.
