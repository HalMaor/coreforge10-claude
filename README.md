# CoreForge 10 for Claude

CoreForge 10 is a local batch engine that runs on your computer's processor cores and graphics hardware. This bundle is plain Markdown skills only: it contains nothing executable and teaches Claude when calling a connected CoreForge 10 engine pays off, what JSON parameters to send, and how to read the compact summary lines it returns.

## What it does

Claude routes heavy local batch work to `cf10_multicore_batch` and reads the compact output files instead of loading raw datasets into chat context:

- **Large or partitioned logs, CSV, and JSON-lines files:** streaming filtering, exact grouping, and numeric totals in constant memory.
- **Spatial and coordinate distance joins:** processor and graphics-accelerated radius counts and nearest-anchor matching across large coordinate sets.
- **Repository-wide exact pattern counts:** multi-rule occurrence totals and syntax checks across a folder.
- **Bulk SQLite loads and contact-list normalization:** tabular imports and deduplicated phone, email, and address records.
- **Document, web-page, and image folders:** text extraction across folders of PDF, Word, Excel, saved HTML pages, or four or more screenshots and scans.

Small tasks such as reading or editing one to five files and quick single-pattern lookups stay with Claude's built-in tools. When `cf10_multicore_batch` is not connected in a session, Claude notes that once and completes the task with its built-in tools.

Four additional skills (`scan`, `search`, `load`, and `status`) are included for explicit requests by name.

## What this bundle runs

Nothing. Every file in this edition is static Markdown metadata plus one icon. When a matching batch task comes up, Claude calls the local CoreForge 10 tool on paths you asked it to inspect and requests tool approval the standard way.

## What leaves your computer

- **This Markdown bundle:** nothing. It opens zero network connections.
- **The local CoreForge 10 engine:** all batch processing runs locally on your computer. Under the CoreForge 10 Terms of Service and End-User License Agreement (`CF10-TERMS-EULA-1.3`), source code, documents, images, prompts, file names, and batch outputs are never transmitted to CoreForge 10 servers. The engine communicates solely with its license service for lease validation and revocation checks, as detailed in the privacy notice linked on this listing.

## Limits

- Works with a connected CoreForge 10 engine `3.2.0` or later (`3.1.0` or later for core adapters). Image text recognition on macOS uses Apple Silicon on-device vision hardware.
- When `WARN` or `PARTIAL=true` appears in a reply line, Claude checks the named item directly and never reports a partial run as complete.
- Measured benchmark figures and their test scope are published on the website linked on this listing.

## License and legal

- **Markdown Skill Bundle:** Licensed under the [MIT License](LICENSE). The MIT License covers solely the plain-text manifest and Markdown skill instructions in this bundle.
- **CoreForge 10 Engine:** Proprietary compiled software (`Copyright 2026 Accurate Ventures, LLC and CoreForge 10 LLC. All Rights Reserved. U.S. and International Patent Pending.`), governed by the CoreForge 10 Terms of Service and End-User License Agreement (`CF10-TERMS-EULA-1.3`) and the Privacy Notice linked on this listing, and not licensed under the MIT License.
- **Trademarks:** `CoreForge 10` and `CodeForge 10` are trademarks of Accurate Ventures, LLC. Support and documentation are available through the links on this listing.
