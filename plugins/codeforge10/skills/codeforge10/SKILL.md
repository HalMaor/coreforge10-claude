---
name: codeforge10
description: Build or continue a software project with the CodeForge 10 studio on this computer. Use when the user asks for CodeForge, a CodeForge project, or a multi-model plan or build.
---

CodeForge 10 is a separate app on this computer. This plugin gives you its tools, all named `codeforge_*`.

1. Start with `codeforge_status`. If the CodeForge tools are missing or the call fails, the app is not installed or not activated: say so, point to https://codeforge10.com, mention `/codeforge10:setup`, and stop. Do not install anything yourself.
2. Find the project with `codeforge_list_projects`, or make one with `codeforge_create_project` after the user confirms its name and folder.
3. Plan with `codeforge_plan_consensus`, then move the build forward with `codeforge_chop_step`, one step per call. Report what each step returned before taking the next.
4. If a review loop or failing test does not clear, use `codeforge_adjudicate`.

Ask before spending or committing:

- `codeforge_plan_consensus`, `codeforge_adjudicate` and `codeforge_generate_visual_asset` run paid AI models. So does `codeforge_chop_step` when its action is `decompose`, `write` or `review`. They draw on the user's CodeForge credits or their own provider keys. Say which one you are about to run and why, and wait for a yes the first time in a session.
- The other `codeforge_chop_step` actions (`resume`, `approve`, `stage`, `test`, `start_block`, `memory_note`) and the status, manifest, list and create tools run on this computer and call no AI model. They need no cost question.
- `codeforge_pair_cf10` can start a free trial of the CoreForge 10 engine. Ask first.
- `codeforge_cut_release` stamps a release. Run it only when the user asks for a release.

Work from what the tools return. If a reply is lost, check the project state with `codeforge_list_projects` before repeating a step.
