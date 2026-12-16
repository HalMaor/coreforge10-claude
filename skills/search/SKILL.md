---
name: search
description: Ask the CoreForge 10 keyword index a plain-language question about a folder of code or text. Only when the user asks for a CoreForge 10 search.
argument-hint: <folder> <question>
disable-model-invocation: true
---

The user asked for a CoreForge 10 search: $ARGUMENTS

Run once, with absolute paths:

```bash
~/.local/bin/cf10 run-batch --agent-client claude-code --adapter gpu_semantic_index --shared-config '{"root_dir":"/abs/folder","queries":["the question"],"top_k":3,"semantic_chunk_chars":1400,"max_summary_tokens":700}'
```

- Then read exactly the `best_chunk_lines` of the top hit and check that it answers the question before reporting it.
- If `best_chunk_lines` spans more than 60 lines, run once more with `"force_refresh_cache":true` added.
- This is keyword matching, not conceptual search. It missed on a real repository in testing (2026-12-16). If the top hit does not answer the question, say so and fall back to your own search with likely terms.
