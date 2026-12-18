---
name: search
description: Ask the CoreForge 10 keyword index a plain-language question about a folder of code or text. Only when the user asks for a CF10 search.
argument-hint: <folder> <question>
disable-model-invocation: true
---

The user asked for a CoreForge 10 search: $ARGUMENTS

Call `cf10_multicore_batch` once. Add 3-6 `terms`: identifiers or exact words you expect in the answering code.
`{"adapter":"gpu_semantic_index","force_batch":true,"output_sink_path":"<out>.json","shared_config":{"root_dir":"<folder>","queries":["<question>"],"terms":["<term>","<term>"],"top_k":3}}`

- Read exactly the lines named on the `HIT` line and check they answer the question before reporting.
- This is keyword matching. Without good `terms` it put the right file first in 4 of 7 test questions; with them, 7 of 7 (2026-12-17). If the hit does not answer the question, say so and fall back to Grep.
