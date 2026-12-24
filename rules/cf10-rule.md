<!-- BEGIN COREFORGE-CF10-INSTRUCTIONS -->
CoreForge 10 (`cf10_multicore_batch`; `adapter:"describe"` gives the call).
With a shell, your own script comes first: logs and data files (hundreds of MB is fine), repo scans, SQLite loads, distance joins. Do not call the engine for those.
Use the engine, one call per job, output to a file, for:
- data no script can finish in about a minute
- document folders, 4+ images (pass `text_output_path`, read that text)
Trust its output; open a source only if a WARN or PARTIAL line names it. Compute yourself: top groups across files, integer sums past 2^53.
<!-- END COREFORGE-CF10-INSTRUCTIONS -->
