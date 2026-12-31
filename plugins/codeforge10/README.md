# CodeForge 10 for Claude (`v0.1.4`)

CodeForge 10 is a desktop studio application on your computer that plans and builds software projects step by step, with one to four AI model families checking each other's work. This bundle is plain Markdown skills only: it contains no executable code, no server configuration, and no host address. It teaches Claude how to call a fixed set of nine tools of your own CodeForge 10 studio once you connect it to Claude, which of those tools send text to AI models or cost money, and when to ask you first.

## Fixed tool list (nine tools and no others)

The skill uses only the nine tools below. The inputs are the studio's own, as shipped in version `1.1.0`.

| Tool | Inputs | What it does |
| --- | --- | --- |
| `codeforge_status` | none | Reads the studio version, whether the CoreForge 10 engine is paired, the credit balance, and which AI providers are connected. Changes nothing. |
| `codeforge_agent_manifest` | none | Returns the studio's machine-readable description of its own build and release steps. Changes nothing. |
| `codeforge_pair_cf10` | `mode`: `status`, `verify_or_trial`, or `install_and_trial` | `status` only reports. `verify_or_trial` starts the CoreForge 10 engine's free trial if the engine is installed. `install_and_trial` also downloads and installs that engine first. |
| `codeforge_list_projects` | none | Lists your CodeForge projects and their current state. Changes nothing. |
| `codeforge_create_project` | `project_name`, `brief` (both required); optional `blueprint`, `build_targets`, `coding`, `reviewer`, `budget_usd` | Creates a new project in the studio with your written brief, the two AI models that will write and review, and a spending limit for that project. |
| `codeforge_plan_consensus` | `prompt` (required); optional `planning_mode`: `brainstorm` or `blueprint`; optional `use_web_search` | Sends the prompt to the AI providers connected in your studio (up to four) and returns each one's plan as text. Changes no project files. |
| `codeforge_chop_step` | `id`, `action` (both required); optional `block_id`, `title`, `body`, `override`. `action` is one of `resume`, `decompose`, `write`, `review`, `approve`, `stage`, `test`, `start_block`, `memory_note` | Moves one project forward by one step: split the plan into blocks, have the writer model write code for a block, have the reviewer model review it, approve it, stage it, run the project's tests, or save a note. |
| `codeforge_adjudicate` | `id` (required); optional `model` | Asks one AI model to rule on a review that will not settle or a test that keeps failing in that project. |
| `codeforge_cut_release` | `id` (required); optional `release_version`, `release_notes` | Stamps a versioned release of that project with a change log. |

## What it can and cannot do

**No generated images.** The CodeForge 10 studio also has a tool that makes an icon or image with an AI image model (`codeforge_generate_visual_asset`). This skill does not use it and tells Claude not to call it, even when a connection offers it. The CodeForge 10 plugin for Claude Code, version 0.1.2 or later, does not pass that tool to Claude at all. Image generation stays inside the CodeForge 10 app, where you run it yourself.

**Inputs.** No tool takes a shell command, a file path, or code to run as an input. Inputs are project ids, fixed choices, names, a dollar limit, and written text.

**Written text goes to AI models.** Three kinds of input are free text that you or Claude write: the project `brief` and `blueprint`, the planning `prompt`, and notes (`title`, `body`, `override`, `release_notes`). The planning prompt is sent to the AI providers connected in your studio. The brief and blueprint become the project's instructions, which the write and review steps send to those providers together with the project material each step needs. These are requests to AI models to plan or write software for your project. The studio cuts the brief at 4,000 characters, the blueprint at 15,000, the planning prompt at 4,000 and a note body at 3,000.

**Code is written and tested on your computer.** The `write` step has an AI model write code into the project, and the `test` step runs that project's tests on your computer. That is the purpose of the product. The skill tells Claude to take one step per call and to show you the result before the next.

**Installing software.** `codeforge_pair_cf10` with `install_and_trial` downloads and installs the separate CoreForge 10 engine and starts its free trial under that product's terms. The skill tells Claude to use `status` unless you ask for the other modes in your own words.

**Spending.** `codeforge_create_project` sets a spending limit for the project. If no `budget_usd` is given the studio uses 5 US dollars, and it keeps any value between 0.10 and 25. The paid tools are listed under "What costs money".

**What this bundle does not cover.** The skill passes no account details and names no server. Anything else the studio does on its own, for example syncing a project that you linked to a code-hosting account inside the studio, is controlled by the studio's settings and not by this bundle.

**Not connected.** If you have not connected CodeForge 10 to Claude, Claude says so once and uses its built-in tools.

## What this bundle runs

Nothing. Every file in this edition is static Markdown metadata plus one PNG icon. Skills only; requires the separately installed CodeForge 10 desktop studio `1.1.0` or later, available at <https://codeforge10.com>. Claude calls the nine tools above with the standard Claude tool approval.

## What costs money

Three of the nine tools can reach an AI model: `codeforge_plan_consensus`, `codeforge_adjudicate`, and `codeforge_chop_step` when its `action` is `decompose`, `write` or `review`. Those calls draw on your CodeForge credits or on the AI provider accounts you connected inside the studio. The skill tells Claude to name the tool and action it is about to call and to wait for your yes before the first paid call in a session. The other tools, and the other `codeforge_chop_step` actions, reach no AI model.

## What leaves your computer

- **This Markdown bundle:** nothing. It opens no network connections.
- **The CodeForge 10 studio:** steps that use an AI model send the text and project material that step needs to the AI providers you chose, directly when you use your own provider accounts or through the CodeForge credit service when you use credits. The credit service does not use that material to train AI models. It keeps a copy of a completed response of up to 256 KiB so that a retried request is not charged twice; it does not store the request. The studio also contacts its license and credit services. What the studio itself sends is described in the privacy notice linked on this listing.

## Limits

- Works only with a user-connected CodeForge 10 studio `1.1.0` or later.
- Claude reports a step as done only when the studio's reply says so.

## License and legal

- **Markdown Skill Bundle:** Licensed under the [MIT License](LICENSE). The MIT License covers solely the plain-text manifest and Markdown skill instructions in this bundle.
- **CodeForge 10 Studio and CoreForge 10 Engine:** Proprietary compiled software (`Copyright 2026 Accurate Ventures, LLC and CoreForge 10 LLC. All Rights Reserved. U.S. and International Patent Pending.`), governed by their own terms and the privacy notice linked on this listing, and not licensed under the MIT License.
- **Trademarks:** `CoreForge 10` and `CodeForge 10` are trademarks of Accurate Ventures, LLC. Support and documentation are available through the links on this listing.
