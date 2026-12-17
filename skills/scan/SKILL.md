---
name: scan
description: Run a CoreForge 10 file scan over a folder (pattern counts per rule, Python syntax errors, worst files). Only when the user asks for a CF10 scan.
argument-hint: <folder> <pattern> [more patterns]
disable-model-invocation: true
---

The user asked for a CoreForge 10 scan of the folder and patterns they gave.

Call `cf10_multicore_batch` once:
`{"adapter":"codebase_file_scan","shared_config":{"root_dir":"<folder>","regex_rules":{"<name>":"<regex>"},"max_summary_tokens":800,"max_actionable_preview":3}}`

- One `regex_rules` entry per pattern. Totals only: budget 450 and no preview.
- Report `per_rule_match_totals`, the listed files, and any `syntax_errors`.
- If `input_resolution.omitted_by_cap_count` is above 0, only 5,000 files were scanned: say so and scan subfolders separately.
- Hidden files and folders are left out unless you add `"include_hidden":true`. To scan one subfolder, point `root_dir` at it and filter with `include_exts`; a `glob` like `sub/**/*.py` misses files directly inside `sub/`.
- The result has no line numbers. For line-level hits use Grep.
- Tell the user once that a plain Grep count gives the same totals for fewer tokens (measured 2026-12-16), so this skill is for when they want the engine's per-file report.
- If the `cf10_multicore_batch` tool is not available, say the CoreForge 10 engine is not connected and offer a Grep count.
