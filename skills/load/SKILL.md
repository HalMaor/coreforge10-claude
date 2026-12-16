---
name: load
description: Load a CSV, JSONL or JSON file into SQLite with CoreForge 10, or clean a property or contact list. Only when the user asks for a CoreForge 10 load.
argument-hint: <input file> <output .db> [table]
disable-model-invocation: true
---

The user asked for a CoreForge 10 load: $ARGUMENTS

Run once, with absolute paths:

```bash
~/.local/bin/cf10 run-batch --agent-client claude-code --adapter d1_sql_pack --sqlite-sink /abs/out.db --shared-config '{"input_path":"/abs/rows.csv","table":"records","conflict_mode":"replace","pack_chunk_rows":250,"max_summary_tokens":500}' | grep -E '"(ok|adapter_status|status|error|omitted_by_cap_count|table_total_rows)"'
```

- Keep `pack_chunk_rows` at 250: the default loads only the first 125,000 rows; 250 covers 1,250,000.
- Source columns are kept and every value is stored as text (CAST in queries).
- Property or contact lists: add `"normalize_contacts":true` for a cleaned schema (`primary_phone`, `primary_email`, `address_canon`, `property_dedup_key`).
- Confirm the row count with `sqlite3 /abs/out.db "select count(*) from records"`.
- Tell the user once that for a few thousand rows a short script was just as fast in testing (2026-12-16); this command is for large files or the cleaned contact schema.
