---
name: scan
description: Run a CoreForge 10 file scan over a folder (pattern counts per rule, Python syntax errors, worst files). Only when the user asks for a CoreForge 10 scan.
argument-hint: <folder> <pattern> [more patterns]
disable-model-invocation: true
---

The user asked for a CoreForge 10 scan: $ARGUMENTS

Run once, with one `regex_rules` entry per pattern and absolute paths:

```bash
~/.local/bin/cf10 run-batch --agent-client claude-code --adapter codebase_file_scan --shared-config '{"root_dir":"/abs/folder","regex_rules":{"name":"regex"},"max_summary_tokens":800,"max_actionable_preview":3}'
```

- Report `per_rule_match_totals`, the listed files, and any `syntax_errors`.
- If `omitted_by_cap_count` is above 0, only 5,000 files were scanned: say so and scan subfolders separately.
- To include dotfiles such as `.env` or `.github/`, add `"include_hidden":true`. To scan one subfolder, point `root_dir` at it and filter with `include_exts`.
- The result has no line numbers. For line-level hits use your own search.
- Tell the user once that a plain search count gives the same totals for fewer tokens (measured 2026-12-16), so this command is for when they want the engine's per-file report.
