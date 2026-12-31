---
name: codeforge10
description: Plan, advance, test, or release a local software project using a user-connected CodeForge 10 desktop studio and its fixed ten tools (codeforge_status, codeforge_agent_manifest, codeforge_pair_cf10, codeforge_list_projects, codeforge_create_project, codeforge_plan_consensus, codeforge_chop_step, codeforge_adjudicate, codeforge_generate_visual_asset, codeforge_cut_release). Use when the user asks for CodeForge 10 or a multi-model project plan or step build.
---

# CodeForge 10 for Claude (studio 1.1.0+)

CodeForge 10 is a separate local desktop studio application on the user's computer. When the user has connected it to Claude, this session exposes a **fixed set of ten structured tools** (and no others):

1. `codeforge_status` — read-only check of studio version, CoreForge 10 batch-engine pairing, credit balance, and enabled AI model families.
2. `codeforge_agent_manifest` — read-only static parameter schema reference for these fixed ten tools.
3. `codeforge_pair_cf10` — checks pairing with the local CoreForge 10 batch engine (or activates its 14-day local trial after user confirmation).
4. `codeforge_list_projects` — read-only list of local projects registered in the studio.
5. `codeforge_create_project` — initializes a new local project workspace inside a `root_dir` folder confirmed by the user.
6. `codeforge_plan_consensus` — generates a structured step-by-step plan for `project_id` across `1` to `4` configured model seats.
7. `codeforge_chop_step` — runs one bounded workflow action (`decompose`, `write`, `review`, `test`, `stage`, `approve`, `resume`, `start_block`, or `memory_note`) for `step_id` inside `project_id`.
8. `codeforge_adjudicate` — performs a structured tie-breaking review on a stuck diff or failing test for `step_id` inside `project_id`.
9. `codeforge_generate_visual_asset` — generates a static icon or illustration file inside `project_id`'s local assets folder.
10. `codeforge_cut_release` — stamps a local release snapshot for `project_id` when explicitly requested by the user.

If `codeforge_status` is not available in this session, state once that CodeForge 10 is not connected, point to the website linked on this listing, and continue with your built-in tools if the user wishes.

**Scope and safety boundaries**
- Use only the ten fixed tools listed above. Never attempt to pass free-form shell commands, arbitrary scripts, or unbounded tasks through any tool, and never operate outside the user's confirmed `project_id` folder.
- Never connect to a default remote host; rely solely on the user-configured local CodeForge 10 tool connection if present in the session.

**Order of calls**
1. Call `codeforge_status` first and report the studio version, CoreForge 10 pairing state, credit balance, and connected AI provider families in plain words. (Call `codeforge_agent_manifest` only if you need to check a static parameter field name.)
2. Call `codeforge_list_projects` to select an existing project, or `codeforge_create_project` only after the user confirms the project name and folder path.
3. Call `codeforge_plan_consensus` for `project_id` with `1` to `4` model seats and summarize the returned plan steps.
4. Call `codeforge_chop_step` one step action per call, reporting the returned diff and test outcome before taking the next step. If a reply is interrupted, check `codeforge_list_projects` before repeating an action.
5. Call `codeforge_adjudicate` only when a review loop or test failure on `step_id` does not clear.
6. Call `codeforge_cut_release` only when the user explicitly asks to cut a release.

**Ask before spending or changing state**
- Metered AI model calls: `codeforge_plan_consensus`, `codeforge_adjudicate`, `codeforge_generate_visual_asset`, and `codeforge_chop_step` when `action` is `decompose`, `write`, or `review`. State which tool and action you are about to call and why, and wait for the user's yes before the first metered call in a session.
- Local zero-model calls: `codeforge_status`, `codeforge_agent_manifest`, `codeforge_list_projects`, `codeforge_create_project`, and `codeforge_chop_step` actions `resume`, `approve`, `stage`, `test`, `start_block`, and `memory_note` run locally and invoke no AI model.
- Ask the user first before calling `codeforge_pair_cf10` to start a free trial.
- Provider accounts, credits, and studio settings are managed inside the CodeForge 10 desktop app; never ask the user to paste account details into chat.
