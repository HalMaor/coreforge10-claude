// SPDX-License-Identifier: MIT
// Copyright (c) 2026 CoreForge 10 LLC
//
// Claude Code entry point for the CodeForge 10 connector.
//
// The three files desktop.mjs, local.cjs and bootstrap.cjs beside this one are
// unmodified copies from HalMaor/codeforge10-mcp. This wrapper does two things:
// it turns the plugin's two settings into the inputs desktop.mjs already
// understands, making sure an unset setting can never be read as "yes"; and it
// runs desktop.mjs behind filter.mjs, so Claude reaches only the fixed list of
// tools named there.
//
//   CODEFORGE_ACCEPT_TERMS   "true" or "1" turns one-click setup on. Anything
//                            else, including an unfilled ${...} placeholder,
//                            leaves it off.
//   CODEFORGE_EXECUTABLE     optional absolute path to the codeforge binary.
//   CODEFORGE_LAUNCH_DRYRUN  "1" prints the decision as JSON and exits without
//                            starting, installing or contacting anything.

import { fileURLToPath } from "node:url";
import { runFiltered, ALLOWED_TOOLS } from "./filter.mjs";

function setting(name) {
    const raw = String(process.env[name] ?? "").trim();
    // A placeholder Claude Code did not fill in is the same as no value.
    if (!raw || raw.includes("${") || raw === "undefined" || raw === "null") return "";
    return raw;
}

const acceptRaw = setting("CODEFORGE_ACCEPT_TERMS").toLowerCase();
const accept = acceptRaw === "true" || acceptRaw === "1";
const executable = setting("CODEFORGE_EXECUTABLE");

// desktop.mjs reads the flag from the environment, so normalise it there.
process.env.CODEFORGE_ACCEPT_TERMS = accept ? "true" : "false";

if (process.env.CODEFORGE_LAUNCH_DRYRUN === "1") {
    process.stdout.write(JSON.stringify({ accept_terms: accept, executable: executable || null, tools: ALLOWED_TOOLS }) + "\n");
} else {
    // desktop.mjs takes an optional binary path as its first argument.
    const desktop = fileURLToPath(new URL("./desktop.mjs", import.meta.url));
    process.exitCode = await runFiltered(process.execPath, [desktop, executable || "--auto"], process.env);
}
