---
name: codeforge10
description: Plan, build, test or release a software project with a user-connected CodeForge 10 desktop studio and its fixed ten tools (codeforge_status, codeforge_agent_manifest, codeforge_pair_cf10, codeforge_list_projects, codeforge_create_project, codeforge_plan_consensus, codeforge_chop_step, codeforge_adjudicate, codeforge_generate_visual_asset, codeforge_cut_release). Use when the user asks for CodeForge 10 or a multi-model plan or build. Load this skill first for the exact inputs and the ask-first rules.
---

# CodeForge 10 for Claude (studio 1.1.0+)

CodeForge 10 is a separate desktop studio on the user's computer. When the user has connected it, this session has ten tools whose names start with `codeforge_`. Use only these ten.

If `codeforge_status` is not available in this session, say once that CodeForge 10 is not connected, mention the website linked on this listing, and continue with your built-in tools if the user wants that.

**The ten tools and their inputs**
1. `codeforge_status` — no inputs. Reports studio version, CoreForge 10 pairing, credit balance, connected AI providers.
2. `codeforge_agent_manifest` — no inputs. Returns the studio's own description of its build and release steps. Read it once if an input is unclear.
3. `codeforge_pair_cf10` — `mode`: `status`, `verify_or_trial` or `install_and_trial`.
4. `codeforge_list_projects` — no inputs. Lists the user's projects; take the project's `id` from its reply.
5. `codeforge_create_project` — `project_name` and `brief` (required); optional `blueprint`, `build_targets` (list), `coding` (writer model), `reviewer` (reviewer model), `budget_usd`.
6. `codeforge_plan_consensus` — `prompt` (required); optional `planning_mode`: `brainstorm` or `blueprint`; optional `use_web_search`. It takes no project id. It returns each connected provider's plan as text and changes no project files.
7. `codeforge_chop_step` — `id` (the project's id) and `action` (required). `action` is one of `resume`, `decompose`, `write`, `review`, `approve`, `stage`, `test`, `start_block`, `memory_note`. Optional: `block_id` with `start_block`; `title` and `body` with `memory_note`; `override` with `approve`.
8. `codeforge_adjudicate` — `id` (required); optional `model`.
9. `codeforge_generate_visual_asset` — `prompt` (required); optional `asset_name`, `asset_format`: `layered_svg` or `transparent_png`, `project_id`.
10. `codeforge_cut_release` — `id` (required); optional `release_version`, `release_notes`.

**Order of calls**
1. `codeforge_status` first. Report the four things it returns in plain words.
2. `codeforge_list_projects` to find the project. `codeforge_create_project` only after the user confirms the name, the brief and the spending limit.
3. `codeforge_plan_consensus` when the user wants a plan compared across providers.
4. `codeforge_chop_step` with `resume` to read the project's state, then one action per call. Report what each call returned before the next.
5. `codeforge_adjudicate` only when a review or a failing test does not clear.
6. `codeforge_cut_release` only when the user asks for a release.

**Ask first**
- Paid calls: `codeforge_plan_consensus`, `codeforge_adjudicate`, `codeforge_generate_visual_asset`, and `codeforge_chop_step` with `decompose`, `write` or `review`. They draw on the user's CodeForge credits or the AI provider accounts connected in the studio. Say which tool and action you are about to call and why, and wait for a yes before the first paid call in a session.
- `codeforge_create_project`: state the `budget_usd` you will pass. If you pass none the studio uses 5 US dollars.
- `codeforge_chop_step` with `approve`: show the user the step's result and get their yes before approving.
- `codeforge_pair_cf10`: use `status`. Use `verify_or_trial` or `install_and_trial` only when the user asks for it in their own words, after telling them that it starts the CoreForge 10 engine's free trial under that product's terms and that `install_and_trial` also downloads and installs the engine.

**Rules**
- Text you put in `brief`, `blueprint` or a `prompt` is sent to AI models by the studio. Put in only what the user gave you for this project.
- Work only on the project the user named. Never report a step as done unless the studio's reply says so.
- If a reply is lost, call `codeforge_chop_step` with `resume` before repeating an action.
- Provider accounts, credits and settings are managed inside the CodeForge 10 studio. Do not ask the user to paste account details into the chat.
