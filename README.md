# CoreForge 10 for Claude

CoreForge 10 (CF10) is a batch engine that runs on your own computer's CPU cores and GPU. This plugin teaches Claude when using your CoreForge 10 engine pays off, and the exact tool call to make when it does. It contains skills only: plain Markdown instructions and nothing that runs.

## What it does

Claude sends two kinds of work to the engine:

- **Reading text from 4 or more screenshots, scans or photos.** The engine reads them locally and Claude gets the text, instead of viewing every image.
- **Turning 6 or more saved web pages into a contacts file.** The engine removes duplicate pages and junk addresses and writes emails, phone numbers, titles and headings to a file.

Everything else stays with Claude's own tools: code search, counts and audits, loading data files, a handful of files, PDF and Word files. In our tests Claude was already as cheap or as fast at those.

Four more skills are there for when you want the engine explicitly: `/coreforge-cf10:scan`, `/coreforge-cf10:search`, `/coreforge-cf10:load` and `/coreforge-cf10:status`.

## Requirements

The CoreForge 10 engine, version 2.2.1 or later, running on the same computer (macOS on Apple Silicon, or Linux x86_64). It is a separate, closed-source product from CoreForge 10 LLC with its own license and a 72-hour trial. See Support below.

Claude reaches the engine through a local tool named `cf10_multicore_batch` that the engine provides. This plugin works wherever that tool is present, in Claude Code and in the Claude desktop app. If the tool is not there, Claude says so and does the work itself.

## What this plugin runs

Nothing. It is Markdown instructions. When one of the two jobs comes up, Claude calls the engine's tool on folders or files you pointed it at, and asks for permission the way it does for any tool.

## What leaves your machine

- **This plugin:** nothing.
- **The engine:** all processing is local. According to CoreForge 10's audit of engine 2.2.1, no files, prompts, file names, pages, rows, images, results or usage data are sent anywhere. The engine contacts its license service in two cases only: when you activate a license yourself, it sends the license key, a one-way hash of the machine's hardware, the engine version, the core count and a timestamp; and in the background it fetches a signed revocation list, sending no license or machine identifiers.

## Limits

- Reading text from images needs Apple Silicon; elsewhere the engine reports that it is unsupported and Claude reads the images itself.
- PDF and Word files are not read by the engine.
- One call handles 5,000 files, pages or images; Claude is told to split larger jobs.
- This plugin makes no promise of savings. Measured figures and their scope: https://coreforge10.com/cf10-claims.json

## Support

https://coreforge10.com or admin@coreforge10.com

## License & Legal

- **Claude Plugin Wrapper (this repository):** Licensed under the [MIT License](LICENSE). The MIT License applies solely to the plain-text plugin manifests, rules, and skill instructions in this repository.
- **CoreForge 10 Engine:** Separate proprietary compiled software (`© 2026 CoreForge 10 LLC & Accurate Ventures, LLC. All Rights Reserved. U.S. Patent Pending.`), governed by the CoreForge 10 Engine License Agreement at https://coreforge10.com — not licensed under the MIT License.
- **Trademarks:** `CoreForge 10™` and `CodeForge 10™` are trademarks of Accurate Ventures, LLC. No trademark rights are granted by the wrapper license.
