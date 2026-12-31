# CodeForge 10 for Claude (`v0.1.1`)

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

The app provides ten tools. The plugin adds nothing to them and does not change what they do.

| Tool | What it does |
| --- | --- |
| `codeforge_status` | Shows the app, engine, credit and provider-key status |
| `codeforge_agent_manifest` | Returns the app's machine-readable instructions |
| `codeforge_pair_cf10` | Checks or activates the CoreForge 10 engine that comes with the app |
| `codeforge_list_projects` | Lists your projects |
| `codeforge_create_project` | Creates a project |
| `codeforge_plan_consensus` | Plans with one to four AI model families |
| `codeforge_chop_step` | Advances a project by one step |
| `codeforge_adjudicate` | Asks a neutral model to settle a review loop or failing test |
| `codeforge_generate_visual_asset` | Makes an icon or image for a project |
| `codeforge_cut_release` | Stamps a release |

Three commands are there when you want them:

| Command | What it does |
| --- | --- |
| `/codeforge10:codeforge10` | Build or continue a project |
| `/codeforge10:status` | Show status |
| `/codeforge10:setup` | Explain setup |

## What costs money

Four of the ten tools can run AI models: `codeforge_plan_consensus`, `codeforge_adjudicate`,
`codeforge_generate_visual_asset`, and `codeforge_chop_step` when it decomposes, writes or reviews. They draw
on your CodeForge credits or on provider keys you connected inside the app. The other tools, and the other
`codeforge_chop_step` actions, run on your computer and call no AI model. The plugin's instructions tell Claude to say which tool it is
about to run and to ask you before the first paid step in a session. Credits, keys and prices are managed
in the CodeForge 10 app and on <https://codeforge10.com>, not in this plugin.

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
computer and passes messages between it and Claude. What the CodeForge 10 app sends is described in its
[privacy notice](https://coreforge10.com/privacy-notice/).

With one-click setup on, the connector also contacts coreforge10.com and codeforge10.com to download,
verify and activate the software, as described above.

## Where the code comes from

The launcher scripts are unmodified copies from
[HalMaor/codeforge10-mcp](https://github.com/HalMaor/codeforge10-mcp). See
[`server/UPSTREAM.md`](server/UPSTREAM.md) for the exact release and file hashes.

Copyright (c) 2026 CoreForge 10 LLC. U.S. & International Patent Pending.
