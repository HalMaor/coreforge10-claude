---
name: codeforge10
description: Build or continue a software project with a connected CodeForge 10 studio (tools named codeforge_status, codeforge_list_projects, codeforge_plan_consensus, codeforge_chop_step and others). Use when the user asks for CodeForge, a CodeForge project, or a multi-model plan or build. Load this skill first for the order of calls and the ask-first rules.
---

# CodeForge 10 for Claude (studio 1.1.0+)

CodeForge 10 is a separate app on the user's computer. When it is connected, this session has ten tools whose names start with `codeforge_`.

If the `codeforge_` tools are not available in this session, say once that CodeForge 10 is not connected, mention the website linked on this listing, and continue the task with your own tools if the user wants that.

**Order of calls**
1. `codeforge_status` first. It reports the studio version, whether the CoreForge 10 engine is paired, the credit balance, and which AI providers are connected. Report those four things in plain words.
2. `codeforge_list_projects` to find the project. `codeforge_create_project` only after the user confirms the project's name and folder.
3. `codeforge_plan_consensus` to plan, with one to four AI model families.
4. `codeforge_chop_step` to move the build forward, one step per call. Report what each step returned before taking the next.
5. `codeforge_adjudicate` when a review loop or a failing test does not clear.
6. `codeforge_cut_release` only when the user asks for a release.

`codeforge_agent_manifest` returns the studio's own machine-readable instructions. Call it once if a parameter is unclear.

**Ask before spending**
- These calls reach a paid AI model: `codeforge_plan_consensus`, `codeforge_adjudicate`, `codeforge_generate_visual_asset`, and `codeforge_chop_step` when its action is `decompose`, `write` or `review`. They draw on the user's CodeForge credits or on the AI provider accounts the user connected inside the app. Say which call you are about to make and why, and wait for a yes the first time in a session.
- The other `codeforge_chop_step` actions (`resume`, `approve`, `stage`, `test`, `start_block`, `memory_note`) and the status, manifest, list and create tools run on the user's computer and reach no AI model. They need no cost question.
- `codeforge_pair_cf10` can start a free trial of the CoreForge 10 engine. Ask first.

**Rules**
- Work from what the tools return. Never report a step as done unless its reply says so.
- If a reply is lost, check the project with `codeforge_list_projects` before repeating a step.
- Provider accounts, credits and settings are managed inside the CodeForge 10 app. Do not ask the user to paste account details into the chat.
