---
name: search
description: CoreForge 10 keyword search over a folder. Only when the user asks for a CF10 search.
argument-hint: <folder> <question>
disable-model-invocation: true
---

The user asked for a CoreForge 10 search of the folder and question they gave.

Call `cf10_multicore_batch` once. Add three to six `terms`: identifiers or exact words you expect in the answering file.
`{"adapter":"gpu_semantic_index","force_batch":true,"output_sink_path":"<out>.json","shared_config":{"root_dir":"<folder>","queries":["<question>"],"terms":["<term>","<term>"],"top_k":3}}`

- Read the exact lines named on the `HIT` reply line and verify they answer the question before reporting.
- This adapter performs synonym-assisted keyword matching rather than conceptual embedding search. If the top hit does not answer the question, say so and fall back to Grep.
- If the `cf10_multicore_batch` tool is not available, say the CoreForge 10 engine is not connected and search with Grep.
