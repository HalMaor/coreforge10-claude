---
name: coreforge-cf10
description: Use a connected CoreForge 10 engine (tool cf10_multicore_batch) for heavy local batch work: multi-hundred-MB or partitioned logs, CSV and JSONL files, spatial distance joins, multi-pattern repository counts, bulk SQLite loads, 6+ saved web pages to contacts, folders of PDF, Word or Excel files, and 4+ images. Load this skill first for exact JSON calls and reply rules. Keep 1-5 small files and single lookups on your own tools.
---

# CoreForge 10 for Claude (engine 3.2.0+)

If `cf10_multicore_batch` is not available in this session, say once that the CoreForge 10 engine is not connected and complete the task with your own tools.

When you can execute local code directly, prefer your own quick code for small or medium logs, scans, SQLite loads, and small coordinate sets, and call `cf10_multicore_batch` for multi-hundred-megabyte or partitioned datasets, folders of PDF, Word, or Excel documents, four or more images, and six or more saved web pages. When you have no local code execution tool, pass `"force_batch":true` to `cf10_multicore_batch` for all workload categories below.

Call `{"adapter":"describe"}` once if you need the full parameter template for an unfamiliar adapter. Always pass absolute paths and write outputs into your working folder; never pass `return_all_items` or inline `items`.

**Core calls**
- **Large or partitioned logs, CSV, JSONL:** `{"adapter":"large_file_reduce","force_batch":true,"output_sink_path":"<out>.jsonl","shared_config":{"input_path":"<file_or_dir>","filter_field":"<col>","filter_equals":"<val>","group_by":"<col>","sum_field":"<num_col>","emit":"lines"}}`
- **Spatial distance joins (150k+ coordinate pairs):** `{"adapter":"gpu_spatial_matrix","force_batch":true,"output_sink_path":"<out>.jsonl","shared_config":{"anchors_path":"<anchors.csv>","points_path":"<points.csv>","radius_miles":5.0}}`
- **Folders of PDF, Word, or Excel files (2+ files or 8+ pages):** `{"adapter":"structured_doc_extract","output_sink_path":"<out>.jsonl","shared_config":{"root_dir":"<folder>","text_output_path":"<out>.txt"}}`
- **Text from 4+ images or scans:** `{"adapter":"gpu_vision_ocr","pool":"gpu","output_sink_path":"<out>.jsonl","shared_config":{"root_dir":"<folder>","text_output_path":"<out>.txt"}}`
- **6+ saved HTML web pages to cleaned contacts:** `{"adapter":"document_chunk_extract","output_sink_path":"<out>.jsonl","shared_config":{"root_dir":"<folder>"}}`
- **Rows into SQLite:** `{"adapter":"d1_sql_pack","force_batch":true,"output_sink_path":"<out>.db","shared_config":{"input_path":"<rows.csv_or_jsonl>","table":"<table>"}}` (add `"normalize_contacts":true` inside `shared_config` for cleaned phones, emails, and addresses).
- **Exact multi-pattern repository counts:** `{"adapter":"codebase_file_scan","force_batch":true,"output_sink_path":"<out>.jsonl","shared_config":{"root_dir":"<folder>","glob":"**/*.py","regex_rules":{"<name>":"<regex>"},"include_ignored_dirs":true}}`

**How to read reply lines**
- `AGG tot= match= sum= avg=` and `GRP name:count(avg=..)`: verified totals and group breakdowns for your filter.
- `ANCHORS top=name:count` and `act=`: points within radius of each anchor (largest first) and total points matching at least one anchor.
- `SINK file= rows=`: exact row count written to disk (`d1_sql_pack` merges rows sharing a duplicate `id`, so compare input rows against `rows=` if duplicate keys matter).
- `TEXT file=.. files=N est_tok=T parts=P`: combined extracted text under `===== FILE: name | PAGE: i/n | SOURCE: native|ocr =====` markers. Read that text file (or its `_partNN` files when `P` exceeds 1); do not re-read the original documents.
- `OCR ok=N/N`: read the generated `text_output_path` file rather than viewing each image.
- `WARN`, `PARTIAL=true`, `SINK_SKIPPED`: report what was omitted and inspect only the named source file when needed; never present a partial run as complete.
- `SKIP .. reason=not_enabled_for_claude`: repeat once with `"force_batch":true` when you have no local code tool, or handle directly.
