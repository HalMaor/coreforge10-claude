---
name: scan
description: Run a CoreForge 10 file scan over a folder (exact pattern counts per rule, top files, Python syntax errors). Only when the user asks for a CF10 scan.
argument-hint: <folder> <pattern> [more patterns]
disable-model-invocation: true
---

The user asked for a CoreForge 10 scan: $ARGUMENTS

Call `cf10_multicore_batch` once:
`{"adapter":"codebase_file_scan","force_batch":true,"output_sink_path":"<out>.jsonl","shared_config":{"root_dir":"<folder>","regex_rules":{"<name>":"<regex>"},"include_ignored_dirs":true}}`

- One `regex_rules` entry per pattern. Report the `RULES` totals and the `TOP` files from the reply.
- `include_ignored_dirs` makes it count every folder. Without it, folders such as `build` and `dist` are skipped and the reply says so in a `WARN skipped_dirs` line.
- Per-file counts and line numbers are in the output file (`rule_match_counts`, `rule_match_lines`); Grep that file for one path, do not read it whole.
- Tell the user once that with a shell a single ripgrep command gives the same totals faster; this command is for the per-file report or for exact counts without a shell.
