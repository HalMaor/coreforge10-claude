# CoreForge 10 for Claude

CoreForge 10 is a batch engine that runs on your own computer's processor cores and graphics chip. This plugin teaches Claude when handing work to your CoreForge 10 engine pays off, and the exact tool call to make when it does. The plugin is skills only: plain Markdown instructions and nothing that runs.

## What it does

Claude sends two kinds of work to the engine:

- **Reading text from 4 or more screenshots, scans or photos.** The engine reads them locally and Claude gets the text, instead of viewing every image.
- **Turning 6 or more saved web pages into a contacts file.** The engine removes duplicate pages and junk addresses and writes emails, phone numbers, titles and headings to a file.

Everything else stays with Claude's own tools: code search, counts and audits, loading data files, a handful of files, PDF and Word files. In our tests Claude was already as cheap or as fast at those.

Four more skills (scan, search, load and status) are there for when you ask for the engine by name.

## What it works with

The plugin requires the separate CF10 engine 2.2.1 or later on the same computer. The engine is a separate, closed-source product from CoreForge 10 LLC that provides the tool Claude calls. Without it, Claude says the engine is not connected and does the work itself.

## What this plugin runs

Nothing. It is Markdown instructions. When one of the two jobs comes up, Claude calls the engine's tool on folders or files you pointed it at, and asks for permission the way it does for any tool.

## What leaves your machine

- **This plugin:** nothing.
- **The engine:** all processing is local. According to CoreForge 10's audit of engine 2.2.1, no files, prompts, file names, pages, rows, images, results or usage data are sent anywhere. The engine contacts only its own license service; the privacy policy linked on this listing says what that involves.

## Limits

- Reading text from images needs Apple Silicon; elsewhere the engine reports that it is unsupported and Claude reads the images itself.
- PDF and Word files are not read by the engine.
- One call handles 5,000 files, pages or images; Claude is told to split larger jobs.
- This plugin makes no promise of savings. Measured figures and their scope are published on the CoreForge 10 website.

## Support

https://coreforge10.com or admin@coreforge10.com

## License & Legal

- **Claude Plugin Wrapper (this repository):** Licensed under the [MIT License](LICENSE). The MIT License applies solely to the plain-text plugin manifests, rules, and skill instructions in this repository.
- **CoreForge 10 Engine:** Separate proprietary compiled software (`© 2026 CoreForge 10 LLC & Accurate Ventures, LLC. All Rights Reserved. U.S. Patent Pending.`), governed by the CoreForge 10 Engine License Agreement at https://coreforge10.com — not licensed under the MIT License.
- **Trademarks:** `CoreForge 10™` and `CodeForge 10™` are trademarks of Accurate Ventures, LLC. No trademark rights are granted by the wrapper license.
