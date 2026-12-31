# CodeForge 10 for Claude (`v0.1.3`)

This plugin connects Claude Code to the CodeForge 10 studio installed on your computer. CodeForge 10 is a
separate app that plans and builds software projects step by step, with one to four AI model families
checking each other's work.

This folder is the plugin only: plain-text files under the MIT License. The CodeForge 10 app and the
CoreForge 10 engine are separate, proprietary products with their own terms.

## Install

```text
/plugin marketplace add HalMaor/coreforge10-claude
/plugin install codeforge10@coreforge10
```

The same marketplace also carries `coreforge-cf10`, the CoreForge 10 engine plugin. Install either or both.

You also need the CodeForge 10 app. Download it from <https://codeforge10.com> and run the installer, then
restart Claude Code or run `/reload-plugins`. Node.js 18 or later is required.

## What Claude can do with it

Claude reaches a fixed list of nine tools through this plugin, and no others. The list is set in
[`server/filter.mjs`](server/filter.mjs): a tool list coming back from the app is cut down to these nine, and a
call to any other tool name is refused by the plugin and never reaches the app. The connector also refuses any
`codeforge_chop_step` action other than the nine listed below. The inputs are the app's own, as
shipped in version `1.1.0`.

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

**Not available through this plugin.** The CodeForge 10 app also has a tool that makes an icon or image with an
AI image model (`codeforge_generate_visual_asset`). This plugin does not pass it to Claude. Image generation
stays inside the CodeForge 10 app, where you run it yourself.

**What the inputs are.** No tool takes a shell command, a file path, or code to run as an input. Inputs are
project ids, fixed choices, names, a dollar limit, and written text. The written text (a project brief and
blueprint, a planning prompt, notes) is sent by the app to the AI providers you connected, as a request to plan
or write software for your project. The `write` step has an AI model write code into the project, and the
`test` step runs that project's tests on your computer.

Three commands are there when you want them:

| Command | What it does |
| --- | --- |
| `/codeforge10:codeforge10` | Build or continue a project |
| `/codeforge10:status` | Show status |
| `/codeforge10:setup` | Explain setup |

## What costs money

Three of the nine tools can run AI models: `codeforge_plan_consensus`, `codeforge_adjudicate`, and
`codeforge_chop_step` when it decomposes, writes or reviews. They draw on your CodeForge credits or on the AI
provider accounts you connected inside the app. The other tools, and the other `codeforge_chop_step` actions,
call no AI model. `codeforge_create_project` sets a spending limit for the project: 5 US dollars if none is
given, kept between 0.10 and 25. The plugin's instructions tell Claude to say which tool it is about to run and
to ask you before the first paid step in a session. Credits, provider accounts and prices are managed in the
CodeForge 10 app and on <https://codeforge10.com>, not in this plugin.

## Settings

Open `/plugin`, pick `codeforge10` on the Installed tab, and choose Configure.

- **Accept the CodeForge 10 terms and allow one-click setup.** Off by default. The connector's own messages call
  this 'Accept Terms & 1-Click Auto-Setup'. When on, and the app is
  missing or not activated, the connector downloads and verifies CodeForge 10 and CoreForge 10 from
  coreforge10.com, records your acceptance of the [terms](https://codeforge10.com/terms/), starts the free
  trial and claims any starter credits. Read the terms before you turn it on. With it off, nothing is
  downloaded or accepted for you.
- **CodeForge 10 program location.** Optional. Only for a non-standard install.

## What the plugin sends

With one-click setup off, the plugin itself contacts nothing. It starts the app's own tool server on your
computer and passes messages between it and Claude, limited to the nine tools above. What the CodeForge 10 app sends is described in its
[privacy notice](https://coreforge10.com/privacy-notice/).

With one-click setup on, the connector also contacts coreforge10.com and codeforge10.com to download,
verify and activate the software, as described above.

## Where the code comes from

`desktop.mjs`, `local.cjs` and `bootstrap.cjs` are unmodified copies from
[HalMaor/codeforge10-mcp](https://github.com/HalMaor/codeforge10-mcp). See
[`server/UPSTREAM.md`](server/UPSTREAM.md) for the exact release and file hashes. `launch.mjs` and `filter.mjs`
belong to this plugin: the first passes the two settings through, the second holds the fixed tool list.

Copyright (c) 2026 CoreForge 10 LLC. U.S. & International Patent Pending.
