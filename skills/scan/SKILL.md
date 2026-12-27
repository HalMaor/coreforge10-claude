---
name: scan
description: CoreForge 10 exact pattern counts over a folder. Only when the user asks for a CF10 scan.
argument-hint: <folder> <pattern> [more patterns]
disable-model-invocation: true
---

The user asked for a CoreForge 10 scan of the folder and patterns they gave.

Call `cf10_multicore_batch` once:
`{"adapter":"codebase_file_scan","force_batch":true,"output_sink_path":"<out>.jsonl","shared_config":{"root_dir":"<folder>","regex_rules":{"<name>":"<regex>"},"include_ignored_dirs":true}}`

- Use one `regex_rules` entry per pattern. Report the `RULES` totals and the `TOP` files from the reply.
- `include_ignored_dirs` counts every subfolder; without it, build output folders are skipped and noted on a `WARN skipped_dirs` line.
- Per-file counts and line numbers are written to the output file (`rule_match_counts`, `rule_match_lines`); search that output file for one path rather than reading it whole.
- If the `cf10_multicore_batch` tool is not available, say the CoreForge 10 engine is not connected and offer a Grep count.
