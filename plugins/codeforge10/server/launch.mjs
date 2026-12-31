// SPDX-License-Identifier: MIT
// Copyright (c) 2026 CoreForge 10 LLC
//
// Claude Code entry point for the CodeForge 10 connector.
//
// The three files beside this one (desktop.mjs, local.cjs, bootstrap.cjs) are
// unmodified copies from HalMaor/codeforge10-mcp. This wrapper only turns the
// plugin's two settings into the inputs desktop.mjs already understands, and
// makes sure an unset setting can never be read as "yes".
//
//   CODEFORGE_ACCEPT_TERMS   "true" or "1" turns one-click setup on. Anything
//                            else, including an unfilled ${...} placeholder,
//                            leaves it off.
//   CODEFORGE_EXECUTABLE     optional absolute path to the codeforge binary.
//   CODEFORGE_LAUNCH_DRYRUN  "1" prints the decision as JSON and exits without
//                            starting, installing or contacting anything.

import { fileURLToPath } from "node:url";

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
    process.stdout.write(JSON.stringify({ accept_terms: accept, executable: executable || null }) + "\n");
} else {
    // desktop.mjs takes an optional binary path as its first argument.
    process.argv = [process.argv[0], fileURLToPath(new URL("./desktop.mjs", import.meta.url)), executable || "--auto"];
    await import("./desktop.mjs");
}
