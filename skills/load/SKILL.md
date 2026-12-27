---
name: load
description: CoreForge 10 load of CSV, JSONL or JSON into SQLite. Only when the user asks for a CF10 load.
argument-hint: <input file> <output database> [table]
disable-model-invocation: true
---

The user asked for a CoreForge 10 load of the file they gave.

Call `cf10_multicore_batch` once:
`{"adapter":"d1_sql_pack","force_batch":true,"output_sink_path":"<out>.db","shared_config":{"input_path":"<rows.csv>","table":"<table>"}}`

- Source columns are kept and values are stored as text (`CAST` numeric fields in SQL queries).
- Rows sharing an existing `id` key are merged in place; compare the source line count with `SINK ... rows=` if duplicate `id` rows matter.
- Property or contact lists: add `"normalize_contacts":true` inside `shared_config` for a cleaned schema (`primary_phone`, `primary_email`, `address_canon`, `property_dedup_key`).
- Confirm the final row count from the `SINK ... rows=` reply line.
- If the `cf10_multicore_batch` tool is not available, say the CoreForge 10 engine is not connected and offer to load the file with your own tools.
