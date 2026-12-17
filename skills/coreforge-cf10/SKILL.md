---
name: coreforge-cf10
description: Use the CoreForge 10 engine on this computer (tool cf10_multicore_batch) for two jobs only, and load this skill first for the exact call. Job 1, reading text from 4 or more screenshots, scans or photos instead of viewing them. Job 2, turning 6 or more saved web pages into a contacts file of emails and phones. For everything else, including code search, counts, audits, 1-5 files, loading data files, PDF and Word files, use your own tools.
---

# CoreForge 10 for Claude (engine 2.2.1+)

Use CF10 for the two jobs below. For code search, counts, audits, loading data files, PDF and Word files and geo math your own tools are cheaper or as fast: use CF10 there only if the user asks for it by name.

The engine is a separate product that adds the `cf10_multicore_batch` tool to Claude. If that tool is not available in this session, say once that the CoreForge 10 engine is not connected (the plugin's homepage explains how to get it) and do the job with your own tools.

Every call: copy the whole JSON, output path included, and use absolute paths. The engine writes the full result to that file and returns only counts; without the path the result is lost. Never pass `return_all_items` or inline `items`. Keep `max_summary_tokens` at 500. Read back from the file only what you need.

**1. Text from 4+ images** (png, jpg, webp, tiff, bmp, gif; Apple Silicon only)
`{"adapter":"gpu_vision_ocr","pool":"gpu","shared_config":{"output_sink_path":"<out>.jsonl","root_dir":"<folder>","max_summary_tokens":500}}`
Each line has `image_path` and `ocr_text`. Print only those two fields or Grep the file; do not read it whole. Dense pages are about 85-99% word-accurate, so view an image yourself when exact wording matters.

**2. 6+ saved web pages to contacts**
`{"adapter":"document_chunk_extract","shared_config":{"output_sink_path":"<out>.jsonl","root_dir":"<folder of .html>","max_summary_tokens":500}}`
Pages in one JSON file (`[{"record":{"doc_id":..,"html":..}}]`) instead of a folder:
`{"adapter":"document_chunk_extract","shared_config":{"output_sink_path":"<out>.jsonl","input_path":"<pages.json>","max_summary_tokens":500}}`
One line per page that has a contact: `doc_id`, `title`, `headings`, `emails`, `phones`. Duplicate pages and junk addresses are already removed. Confirm `output_sink.rows_written`. To get a line for every page, with or without a contact, add `"sink_scope":"unique_all"`.

**After every call**
- `status: "routing_skip_recommended"`: nothing ran (too few items). Do the job yourself.
- `input_resolution.omitted_by_cap_count` above 0: only the first 5,000 items were processed. Split by subfolder and call again. Never report a partial result as complete.
- `AdmissionError: items must contain 1..5000 records`: the folder held no files CF10 can read (for example only PDFs). It is not a license problem. Do the job yourself.
- `ok: false`, or `adapter_status` `FAIL` or `UNSUPPORTED`: say so and do the job with your own tools.
- `summary_token_budget_unreachable`: the output may already be written. Check it; if it is missing, repeat once with the budget raised by 200.
- PDF, Word and other binary files are skipped without notice.
