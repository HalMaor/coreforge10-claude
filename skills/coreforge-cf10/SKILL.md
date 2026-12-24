---
name: coreforge-cf10
description: How to read CoreForge 10 replies and the calls for jobs without a shell. Load when a CF10 reply is unclear or you have no shell.
---

# CoreForge 10 for Claude (engine 3.1.0+)

`{"adapter":"describe"}` returns the exact call for every job. Copy it and change only the paths. Put outputs in your working directory.

**What each reply line means**
- `AGG tot= match= sum= avg=` and `GRP name:count(avg=..)`: final figures for your filter. Every group is listed when there are ten or fewer.
- Not exact yet, so work these out yourself from the sink file or the sources: which groups rank highest when the input is several files (the `GRP` list can miss the true top group), and integer sums past 9,007,199,254,740,992.
- `ANCHORS top=name:count`: points within the radius of each anchor, largest first. `act=` is the number of points near at least one anchor.
- `SINK file= rows=`: what was written. With `emit:"lines"` the file holds the matching source lines unchanged (a CSV keeps its header row).
- `TEXT file=.. files=N est_tok=T parts=P`: the text of all N files in one file, under `===== FILE: name | PAGE: i/n | SOURCE: native|ocr =====` markers. Read that file (or its `_partNN` files when P is above 1). Do not read the originals or the `chunks.jsonl` sink.
- `OCR ok=N/N`: every image was read. Pass `text_output_path` in the call and work from that text file.
- Saved pages: the contacts file already has duplicate pages removed, junk addresses (noreply, disposable, example) and fake 555-01xx numbers dropped, and US phones as +1XXXXXXXXXX. Pages left out (`items` minus `rows`) were duplicates or had no valid contact; do not go looking for them. Report its row count.
- `WARN`, `PARTIAL=true`, `SINK_SKIPPED`: the line names what was left out or not written. Report it; never present a partial result as complete.
- `{"ok":false,...}`: nothing was written. The message names the fix, for example the correct field name or a clashing output path.
- `SKIP .. reason=not_enabled_for_claude`: a job the engine leaves to a shell. With no shell, repeat the call with `"force_batch":true`.

**When to look at a source file yourself**
Only when a WARN names it, a value you need is not in its text, or figures in the text do not reconcile (subtotal plus tax is not the total). Open that one file.

**Jobs for when you have no shell** (add `"force_batch":true`)
- Rows into SQLite: `{"adapter":"d1_sql_pack","force_batch":true,"output_sink_path":"<out>.db","shared_config":{"input_path":"<rows.csv or .jsonl>","table":"<table>"}}`. Add `"normalize_contacts":true` inside `shared_config` for cleaned phones, emails and addresses.
- Exact pattern counts over many files (Grep's count mode counts lines, not occurrences): `{"adapter":"codebase_file_scan","force_batch":true,"output_sink_path":"<out>.jsonl","shared_config":{"root_dir":"<folder>","glob":"**/*.py","regex_rules":{"<name>":"<regex>"},"include_ignored_dirs":true}}`. The reply gives totals per rule and the top files.
