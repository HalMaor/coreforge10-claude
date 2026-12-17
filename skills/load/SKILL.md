---
name: load
description: Load a CSV, JSONL or JSON file into SQLite with CoreForge 10, or clean a property or contact list. Only when the user asks for a CF10 load.
argument-hint: <input file> <output database> [table]
disable-model-invocation: true
---

The user asked for a CoreForge 10 load of the file they gave.

Call `cf10_multicore_batch` once:
`{"adapter":"d1_sql_pack","sqlite_sink_path":"<out>.db","shared_config":{"input_path":"<rows.csv>","table":"<table>","conflict_mode":"replace","pack_chunk_rows":250,"max_summary_tokens":500}}`

- `sqlite_sink_path` must sit outside `shared_config`, or no database is written.
- Keep `pack_chunk_rows` at 250: the default loads only the first 125,000 rows; 250 covers 1,250,000.
- Source columns are kept and every value is stored as text (CAST in queries).
- Property or contact lists: add `"normalize_contacts":true` for a cleaned schema (`primary_phone`, `primary_email`, `address_canon`, `property_dedup_key`). Cleanup to a file instead: `property_contact_etl` with `output_sink_path` inside `shared_config`; it keeps duplicate rows, so drop them by `property_dedup_key`.
- Confirm the row count by counting the rows in the new table.
- Tell the user once that for a few thousand rows a short script was just as fast in testing (2026-12-16); this skill is for large files or the cleaned contact schema.
- If the `cf10_multicore_batch` tool is not available, say the CoreForge 10 engine is not connected and offer to load the file yourself.
