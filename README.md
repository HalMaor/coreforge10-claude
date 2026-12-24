# CoreForge 10 for Claude (`v0.5.4`)

## Get your first result

The free connector needs the CoreForge 10 engine on the computer that runs the job. A new user can try it free for 14 days without a payment card.

**Using an assistant?** Once the connector is enabled, ask it this.

> Check `cf10_multicore_status` on this computer. If setup is needed, tell me what is missing and ask before installation. Let me handle the terms and any private key myself. Then check again and ask before running a temporary sample. Show me the measured result.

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

Claude sends these kinds of work to the engine:

- **Reading text from 4 or more images, screenshots, receipts or scans.** The engine reads them locally and Claude works from the text instead of viewing every image.
- **Folders of 6 or more PDF, Word or Excel files.** The engine writes all of their text, page by page, into one file that Claude reads.
- **Saved web pages to a contacts file.** The engine removes duplicate pages and junk addresses and writes emails and phone numbers to a file.
- **One large log, CSV or JSON-lines file.** The engine filters, counts, groups and writes out the matching lines without Claude loading the file.
- **Where Claude has no shell:** points near anchors, rows into SQLite, and exact pattern counts over many files.

Claude is told to work from what the engine returns and not to read the same files a second time, unless the engine's reply flags a problem.

Everything else stays with Claude's own tools: a handful of text or code files, known names, code search, existing scripts. In our tests Claude was already as cheap or as fast at those.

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

## What this plugin runs

- `server/cf10-mcp-launch.sh` finds the installed engine (`CF10_AGENT_BIN`, then `~/.local/bin/cf10-agent`, then `PATH`; on older engines `cf10-mcp` the same way) and starts it as a local MCP server with two tools. It also tells the engine where the installed `cf10` is, so a running session moves to a newer engine after you upgrade, without a restart. It downloads nothing and makes no network calls.
- `hooks/emit-rule.sh` prints a short routing rule when a session starts, including after compaction. `hooks/emit-subagent.sh` prints a one-line version when a subagent starts. Both only print text. They look at `~/.claude/CLAUDE.md` to see whether the rule is already there, so it is never loaded twice.
- There are no hooks on tool calls or prompts, and the plugin does not change any permission setting. Claude Code asks before it first uses the engine's tools unless you allow them yourself.
- The rest is plain text: one rule file and five skills.

## What leaves your machine

- **This plugin:** nothing.
- **The engine:** all processing is local. The engine's Terms (section 6) state that it never sends your source code, documents, images, prompts, file names, outputs or job records to CoreForge 10's servers. It contacts its license service in these cases only:
  - when you activate a license, and when it renews its license lease in the background, it sends the license or renewal token, a one-way hash of the machine's hardware, the engine version, the core count and a timestamp;
  - it downloads a signed revocation list, sending no license or machine identifiers.
- **Claude:** the short replies and output files that Claude reads from the engine are handled by Claude like anything else it reads, under your agreement with Anthropic.

Privacy notice: https://coreforge10.com/privacy-notice/

## Limits

- Engine 3.1.0 or later. Reading text from images and scans uses Apple's on-device text recognition, so it needs Apple Silicon.
- The engine hands over the text of documents. Pulling named fields out of unfamiliar layouts is left to Claude, which reads that text.
- Text recognition and extraction can misread or leave out records. The engine's replies flag low-confidence and left-out items; check those against the source before relying on them.
- This plugin makes no promise of savings. Measured figures and their scope: https://coreforge10.com/cf10-claims.json (SHA-256 `87b6ef6a03f51c059490d0322423779a48a5354fc78c876b8479ac598acd18ba` at this release). They were measured with plugin 0.4.0 on engine 3.1.0; this version changes one line of the routing rule, the launcher and this README.

## Support

https://coreforge10.com or admin@coreforge10.com

## License & Legal

- **Plugin / Extension Wrapper (this repository):** Licensed under the [MIT License](LICENSE). The MIT License applies **solely** to the plain-text plugin manifests, launcher/hook/installer scripts, rules, subagent/command definitions, and skill instructions in this repository (`0` compiled engine binaries or proprietary engine source included).
- **CoreForge 10 Engine (`cf10` / `cf10-agent` / `cf10-mcp`):** Separately installed proprietary compiled software governed by the **CoreForge 10 Terms of Service & End-User License Agreement (`CF10-TERMS-EULA-1.2`, SHA-256 `cc9b956334244dffd2a92f3ef6a37eede904847a81f2e3adc483e1c332e210b3`)** at https://coreforge10.com/terms/ (raw Markdown: https://coreforge10.com/cf10-terms-and-eula-v1.md) and Privacy Notice at https://coreforge10.com/privacy-notice/ — **not** licensed under the MIT License. Automated AI agents cannot accept the EULA on a human user's behalf.
- **Desktop platforms** — macOS on Apple Silicon, Linux x86-64 and Windows x64 through the Microsoft Store. Check [compatibility and requirements](https://coreforge10.com/#compatibility).
- **Copyright, Corporate Entity & Trademarks:** `© 2026 Accurate Ventures, LLC (CoreForge 10™; commercial distribution transitioning to CoreForge 10 LLC effective January 1, 2027). All Rights Reserved. U.S. Patent Pending.` `CoreForge 10™` and `CodeForge 10™` are trademarks of Accurate Ventures, LLC. No trademark rights are granted by the wrapper license. Key-free account recovery & seat release: https://coreforge10.com/account/ · Support: `admin@coreforge10.com`.
