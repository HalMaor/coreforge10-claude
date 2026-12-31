# Where these files come from

`desktop.mjs`, `local.cjs` and `bootstrap.cjs` are unmodified copies from the public MIT repository
[HalMaor/codeforge10-mcp](https://github.com/HalMaor/codeforge10-mcp), release `v1.1.3`,
commit `b5ed0ac270c84d0900b760078f1ee6662eec86cb`.

| File | SHA-256 |
| --- | --- |
| `desktop.mjs` | `de95e2149c54fb4869616a4d8d627b8d6d459dfc3baf42da3ca930dba664e7b5` |
| `local.cjs` | `a0ceb04578fcdd27c85585cc65184b32d06b7d4a64aed45fa9964f3fdf0d3ac8` |
| `bootstrap.cjs` | `e5c6ca2383acf9be7bc42fe9070cc6e4d643717d62603d7dd8563cfc6b3ab1c8` |

`desktop.mjs` starts the CodeForge 10 app. Since `v1.1.3` it also refuses the app's image tool and any
`codeforge_chop_step` action other than the nine listed in the README, before anything reaches the app.

`launch.mjs` and `filter.mjs` are specific to this plugin. `launch.mjs` passes the plugin's two settings to
`desktop.mjs`. `filter.mjs` holds the fixed list of tools Claude can reach and refuses calls to any other, so a
newer app cannot add a tool that the README does not name.

To update: copy the three files from a newer release, replace the commit and hashes above, and raise
`version` in `../.claude-plugin/plugin.json`. Do not edit the copies here.
