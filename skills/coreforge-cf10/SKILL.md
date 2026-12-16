---
name: coreforge-cf10
description: Use the locally installed CoreForge 10 engine for two jobs only, and load this skill first for the exact command. Job 1, reading text from 4 or more screenshots, scans or photos instead of viewing them. Job 2, turning 6 or more saved web pages into a contacts file of emails and phones. For everything else, including code search, counts, audits, 1-5 files, loading data files, PDF and Word files, use your own tools.
---

# CoreForge 10 for Claude (engine 2.2.1+)

Use the engine for the two jobs below. For code search, counts, audits, loading data files, PDF and Word files your own tools are cheaper or as fast: use the engine there only if the user asks for it by name.

Run the engine from the shell. Copy the whole command, output path included: the engine writes the full result to that file and prints only a short status. Use absolute paths. Read back from the output file only what you need.

**1. Text from 4+ images** (png, jpg, webp, tiff, bmp, gif; Apple Silicon only)

```bash
~/.local/bin/cf10 run-batch --agent-client claude-code --adapter gpu_vision_ocr --pool gpu --shared-config '{"output_sink_path":"/abs/out.jsonl","root_dir":"/abs/folder","max_summary_tokens":500}' | grep -E '"(ok|adapter_status|status|error|rows_written|omitted_by_cap_count)"'
```

Each line of the output file has `image_path` and `ocr_text`. Print only those two fields or search the file; do not read it whole. Dense pages are about 85-99% word-accurate, so view an image yourself when exact wording matters.

**2. 6+ saved web pages to contacts** (a folder of .html files)

```bash
~/.local/bin/cf10 run-batch --agent-client claude-code --adapter document_chunk_extract --shared-config '{"output_sink_path":"/abs/out.jsonl","root_dir":"/abs/folder","max_summary_tokens":500}' | grep -E '"(ok|adapter_status|status|error|rows_written|omitted_by_cap_count)"'
```

Pages in one JSON file (a list of objects with `record.doc_id` and `record.html`) instead of a folder: replace `"root_dir":"/abs/folder"` with `"input_path":"/abs/pages.json"`.

The output file has one line per page that has a contact: `doc_id`, `title`, `headings`, `emails`, `phones`. Duplicate pages and junk addresses are already removed. To get a line for every page, add `"sink_scope":"unique_all"`.

**Read the status lines after every run**

- `"ok": true` with `rows_written`: done. Report that row count.
- `routing_skip_recommended`: nothing ran (too few items). Do the job yourself.
- `omitted_by_cap_count` above 0: only the first 5,000 items were processed. Split by subfolder and run again. Never report a partial result as complete.
- `AdmissionError: items must contain 1..5000 records`: the folder held no files the engine can read (for example only PDFs). It is not a license problem. Do the job yourself.
- `"ok": false`, `FAIL` or `UNSUPPORTED`: say so and do the job with your own tools.
- `summary_token_budget_unreachable`: the output may already be written. Check it; if it is missing, run once more with `max_summary_tokens` raised by 200.
- `command not found` or no such file: the engine is not installed. Tell the user it is available at https://coreforge10.com and do the job yourself.
- PDF, Word and other binary files are skipped without notice.
