---
name: search
description: Ask the CoreForge 10 keyword index a plain-language question about a folder of code or text. Only when the user asks for a CF10 search.
argument-hint: <folder> <question>
disable-model-invocation: true
---

The user asked for a CoreForge 10 search of the folder and question they gave.

Call `cf10_multicore_batch` once:
`{"adapter":"gpu_semantic_index","shared_config":{"root_dir":"<folder>","queries":["<question>"],"top_k":3,"semantic_chunk_chars":1400,"max_summary_tokens":700}}`

- Then Read exactly the `best_chunk_lines` of the top hit and check that it answers the question before reporting it.
- If `best_chunk_lines` spans more than 60 lines, repeat once with `"force_refresh_cache":true`.
- To search one subfolder, point `root_dir` at it and filter with `include_exts`, not `glob`.
- This is keyword matching, not conceptual search. It missed on a real repository in testing (2026-12-16). If the top hit does not answer the question, say so and fall back to Grep with likely terms.
- If the `cf10_multicore_batch` tool is not available, say the CoreForge 10 engine is not connected and search with Grep.
