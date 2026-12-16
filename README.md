# CoreForge 10 for Claude

CoreForge 10 (CF10) is a batch engine that runs on your own computer's CPU cores and GPU. This plugin connects Claude to an engine you have installed and tells Claude when using it pays off and when it does not.

## What it does

Claude sends two kinds of work to the engine:

- **Reading text from 4 or more screenshots, scans or photos.** The engine reads them locally and Claude gets the text, instead of viewing every image.
- **Turning 6 or more saved web pages into a contacts file.** The engine removes duplicate pages and junk addresses and writes emails, phone numbers, titles and headings to a file.

Everything else stays with Claude's own tools: code search, counts and audits, loading data files, a handful of files, PDF and Word files. In our tests Claude was already as cheap or as fast at those.

Four commands are available when you want the engine explicitly:

| Command | What it does |
| --- | --- |
| `/coreforge-cf10:scan <folder> <patterns>` | pattern counts per file, Python syntax errors |
| `/coreforge-cf10:search <folder> <question>` | keyword search over a folder |
| `/coreforge-cf10:load <file> <database>` | CSV, JSONL or JSON into SQLite; contact-list cleanup |
| `/coreforge-cf10:status` | engine version, seal, license, hardware |

## Install

1. Install the engine (macOS on Apple Silicon, or Linux x86_64). It is a separate, closed-source product with its own license and a 72-hour trial; see https://coreforge10.com.

   ```
   curl -fsSL https://codeforge-cf10-hub.albatross-weather-storm-catalog.workers.dev/install.sh | sh
   ```

2. Add the plugin in Claude Code:

   ```
   /plugin marketplace add HalMaor/coreforge10-claude
   /plugin install coreforge-cf10@coreforge10
   ```

   On Claude Code 2.1.275 or later this also works in one step: `/plugin install coreforge-cf10 --marketplace HalMaor/coreforge10-claude`

If the engine is missing, the plugin's server exits with a message that says so and nothing else happens.

## What this plugin runs

- `server/cf10-mcp-launch.sh` finds the installed engine (`CF10_MCP_BIN`, then `~/.local/bin/cf10-mcp`, then `PATH`) and starts it as a local MCP server. It downloads nothing and makes no network calls.
- `hooks/emit-rule.sh` prints a short routing rule when a session starts, including after compaction. `hooks/emit-subagent.sh` prints a one-line version when a subagent starts. Both only print text. They look at `~/.claude/CLAUDE.md` to see whether the rule is already there, so it is never loaded twice.
- There are no hooks on tool calls or prompts, and the plugin does not change any permission setting. Claude Code asks before it first uses the engine's tools unless you allow them yourself.
- The rest is plain text: one rule file and five skills.

## What leaves your machine

- **This plugin:** nothing.
- **The engine:** all processing is local. According to CoreForge 10's audit of engine 2.2.1, no files, prompts, file names, pages, rows, images, results or usage data are sent anywhere. The engine contacts its license service in two cases only:
  - when you run `cf10 activate` yourself, it sends the license key, a one-way hash of the machine's hardware, the engine version, the core count and a timestamp;
  - in the background it downloads a signed revocation list, sending no license or machine identifiers.

## Limits

- Engine 2.2.1 or later. Reading text from images needs Apple Silicon; elsewhere the engine reports that it is unsupported and Claude reads the images itself.
- PDF and Word files are not read by the engine.
- One call handles 5,000 files, pages or images; Claude is told to split larger jobs.
- This plugin makes no promise of savings. Measured figures and their scope: https://coreforge10.com/cf10-claims.json

## Support

https://coreforge10.com or admin@coreforge10.com

## License & Legal

- **Claude Plugin Wrapper (this repository):** Licensed under the [MIT License](LICENSE). The MIT License applies solely to the plain-text plugin manifests, launcher/hook scripts, rules, and skill instructions in this repository.
- **CoreForge 10 Engine (`cf10` / `cf10-mcp`):** Separately installed proprietary compiled software (`© 2026 CoreForge 10 LLC & Accurate Ventures, LLC. All Rights Reserved. U.S. Patent Pending.`), governed by the CoreForge 10 Engine License Agreement at https://coreforge10.com — not licensed under the MIT License.
- **Trademarks:** `CoreForge 10™` and `CodeForge 10™` are trademarks of Accurate Ventures, LLC. No trademark rights are granted by the wrapper license.
