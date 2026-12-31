# CodeForge 10 for Claude (`v0.1.2`)

CodeForge 10 is a local desktop software studio application that plans, tests, and advances software projects step by step inside a project folder on your computer. This bundle is plain Markdown skills only: it contains zero executable code, zero server configurations, and zero default host addresses. It teaches Claude how to call the fixed set of ten structured tools exposed when you connect your own local CodeForge 10 desktop application to Claude, what those ten tools can and cannot do, and when to ask for your confirmation first.

## Fixed tool list (ten tools and no others)

This skill uses **only** the ten fixed, structured tools listed below. It never fetches a dynamic tool list at startup, never calls unlisted tools, and never passes free-form commands or arbitrary code strings for execution:

| Tool name | Structured inputs | Bounded job |
| --- | --- | --- |
| `codeforge_status` | None | Read-only check returning the local studio version, companion CoreForge 10 batch-engine pairing state, credit balance, and enabled AI model family names. |
| `codeforge_agent_manifest` | None | Read-only static parameter reference for the fixed ten `codeforge_*` tools above (returns no dynamic tools and executes nothing). |
| `codeforge_pair_cf10` | `activate_trial` (boolean, optional) | Checks local pairing with the companion CoreForge 10 desktop batch engine on the same machine, or starts its 14-day local trial when confirmed by you. |
| `codeforge_list_projects` | None | Read-only list of existing CodeForge 10 project IDs, names, paths, and current step states registered in your local studio. |
| `codeforge_create_project` | `name`, `root_dir`, `template` (optional) | Initializes a new local CodeForge 10 project workspace inside the `root_dir` folder you specify and confirm. |
| `codeforge_plan_consensus` | `project_id`, `goal`, `seat_count` (`1`–`4`) | Produces a structured, step-by-step software implementation plan for `project_id` reviewed by one to four AI model seats configured inside your local studio. |
| `codeforge_chop_step` | `project_id`, `action` (`decompose`, `write`, `review`, `test`, `stage`, `approve`, `resume`, `start_block`, `memory_note`), `step_id` | Advances `project_id` by one bounded workflow transition inside that project folder (drafting a scoped code diff, running the project's test suite, staging, or recording step approval) and returns the structured diff and test result. |
| `codeforge_adjudicate` | `project_id`, `step_id` | Requests a structured tie-breaking review on a stuck diff or failing test for `step_id` inside `project_id`. |
| `codeforge_generate_visual_asset` | `project_id`, `asset_kind`, `brief` | Generates a static project icon or UI illustration file saved strictly inside `project_id`'s local assets folder. |
| `codeforge_cut_release` | `project_id`, `version_tag` | Packages and stamps a local release snapshot and checksum receipt for `project_id` when you explicitly ask for a release. |

## What it can and cannot do

- **Can do (bounded to your chosen project folder):** inspect studio readiness, list or create a local project folder you confirm, draft a structured implementation plan for that project, apply and test one step diff at a time inside that project folder, generate a project icon/image file inside that project folder, and stamp a project release archive.
- **Cannot do:**
  - **No free-form command or arbitrary code execution tool:** none of the ten tools accepts arbitrary shell commands, terminal scripts, or raw code strings from Claude to execute on your operating system.
  - **No unbounded autonomous agent pass-through:** no tool forwards open-ended natural-language requests to an unconstrained cloud agent. Every tool performs only its single fixed project lifecycle operation listed in the table above.
  - **No access outside the selected project workspace:** tools cannot read or modify files outside the registered `project_id` folder, cannot access your browser, email, contacts, or unrelated applications, and cannot act on external user accounts.
  - **No default remote server address:** this listing defines zero network endpoints or default server hosts. Connection to the local CodeForge 10 desktop studio over local `stdio` is configured entirely by the user outside this Markdown skill bundle; if the user has not connected it, Claude states once that CodeForge 10 is not connected and uses its standard built-in tools.

## What this bundle runs

Nothing. Every file in this edition is static Markdown metadata plus one PNG icon. Skills only; requires the separately installed CodeForge 10 desktop studio `1.1.0` or later, available at <https://codeforge10.com>. Claude invokes the ten tools above only with standard Claude tool-call approval.

## What costs money

Four of the ten tools can invoke an AI model seat: `codeforge_plan_consensus`, `codeforge_adjudicate`, `codeforge_generate_visual_asset`, and `codeforge_chop_step` when its `action` is `decompose`, `write`, or `review`. Those calls use your CodeForge credits or the AI provider accounts you connected inside the local CodeForge 10 application. The skill instructs Claude to name the exact tool and action first and wait for your confirmation before the first paid step in a session. All other tools and `codeforge_chop_step` actions (`resume`, `approve`, `stage`, `test`, `start_block`, `memory_note`) run locally at zero model cost.

## What leaves your computer

- **This Markdown bundle:** nothing. It opens zero network connections.
- **The CodeForge 10 studio:** project files, diffs, and test runs are stored in your local project folder. Steps that invoke an AI model send only the prompt and project diff/file context required for that specific step to the AI providers you chose, directly when you use your own provider accounts or transiently through the zero-code-retention CodeForge credit service when you use credits, plus minimal license and credit-balance checks, as detailed in the privacy notice linked on this listing.

## Limits

- Works only with a user-connected local CodeForge 10 studio `1.1.0` or later.
- Claude reports a step as complete only when the tool's structured reply confirms test and step completion.

## License and legal

- **Markdown Skill Bundle:** Licensed under the [MIT License](LICENSE). The MIT License covers solely the plain-text manifest and Markdown skill instructions in this bundle.
- **CodeForge 10 Studio and CoreForge 10 Engine:** Proprietary compiled software (`Copyright 2026 Accurate Ventures, LLC and CoreForge 10 LLC. All Rights Reserved. U.S. and International Patent Pending.`), governed by their own terms and the privacy notice linked on this listing, and not licensed under the MIT License.
- **Trademarks:** `CoreForge 10` and `CodeForge 10` are trademarks of Accurate Ventures, LLC. Support and documentation are available through the links on this listing.
