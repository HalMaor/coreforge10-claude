---
name: load
description: Load a CSV, JSONL or JSON file into SQLite with CoreForge 10, or clean a property or contact list. Only when the user asks for a CF10 load.
argument-hint: <input file> <output .db> [table]
disable-model-invocation: true
---

The user asked for a CoreForge 10 load: $ARGUMENTS

Call `cf10_multicore_batch` once:
`{"adapter":"d1_sql_pack","force_batch":true,"output_sink_path":"<out>.db","shared_config":{"input_path":"<rows.csv>","table":"<table>"}}`

- Source columns are kept and every value is stored as text (CAST in queries).
- Property or contact lists: add `"normalize_contacts":true` inside `shared_config` for a cleaned schema (`primary_phone`, `primary_email`, `address_canon`, `property_dedup_key`).
- Confirm the row count from the `SINK ... rows=` line.
- Tell the user once that with a shell a short script is just as fast for a few thousand rows; this command is for large files, the cleaned contact schema, or when there is no shell.
