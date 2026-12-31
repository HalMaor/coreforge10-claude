# Where these files come from

`desktop.mjs`, `local.cjs` and `bootstrap.cjs` are unmodified copies from the public MIT repository
[HalMaor/codeforge10-mcp](https://github.com/HalMaor/codeforge10-mcp), release `v1.1.2`,
commit `f4135c521ef49b4b7f39ebd66f6df630c2a690a7`.

| File | SHA-256 |
| --- | --- |
| `desktop.mjs` | `6c400c6738487ec3efe7270612be0bbf167c9838a875e6a2a9ec9aaf17e9517a` |
| `local.cjs` | `a0ceb04578fcdd27c85585cc65184b32d06b7d4a64aed45fa9964f3fdf0d3ac8` |
| `bootstrap.cjs` | `e5c6ca2383acf9be7bc42fe9070cc6e4d643717d62603d7dd8563cfc6b3ab1c8` |

`launch.mjs` and `filter.mjs` are specific to this plugin. `launch.mjs` passes the plugin's two settings to
`desktop.mjs`. `filter.mjs` holds the fixed list of tools Claude can reach and refuses calls to any other.

To update: copy the three files from a newer release, replace the commit and hashes above, and raise
`version` in `../.claude-plugin/plugin.json`. Do not edit the copies here.
