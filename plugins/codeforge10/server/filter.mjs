// SPDX-License-Identifier: MIT
// Copyright (c) 2026 CoreForge 10 LLC
//
// Fixed tool list for the CodeForge 10 connector for Claude.
//
// The CodeForge 10 app serves its tools over standard input and output, one
// JSON message per line. This filter sits between Claude and the app and
// lets through only the tools named in ALLOWED_TOOLS:
//
//   - a tool list coming back from the app is cut down to ALLOWED_TOOLS;
//   - a call to any other tool is answered here with an error and is never
//     sent to the app.
//
// Everything else passes through unchanged. The list is fixed in this file,
// so the tools Claude can reach are the ones the plugin's README names and
// no others, whatever a newer or older app would offer.

import { spawn } from "node:child_process";
import { createInterface } from "node:readline";

export const ALLOWED_TOOLS = Object.freeze([
    "codeforge_status",
    "codeforge_agent_manifest",
    "codeforge_pair_cf10",
    "codeforge_list_projects",
    "codeforge_create_project",
    "codeforge_plan_consensus",
    "codeforge_chop_step",
    "codeforge_adjudicate",
    "codeforge_cut_release",
]);

const allowed = new Set(ALLOWED_TOOLS);

function parse(line) {
    try {
        const msg = JSON.parse(line);
        return msg && typeof msg === "object" ? msg : null;
    } catch {
        return null;
    }
}

function refusal(id, name) {
    return {
        jsonrpc: "2.0",
        id,
        result: {
            content: [{
                type: "text",
                text: `The tool '${String(name).slice(0, 80)}' is not available through the CodeForge 10 connector for Claude. ` +
                    `Available tools: ${ALLOWED_TOOLS.join(", ")}.`,
            }],
            isError: true,
        },
    };
}

// Returns the line to send on to the app, or null when the message was a call
// to a tool outside the list (in which case `reply` has been given the answer).
export function filterRequestLine(line, reply) {
    const msg = parse(line);
    if (!msg || Array.isArray(msg)) {
        // Not a single JSON message. A batch is split so each call is checked.
        if (Array.isArray(msg)) {
            const kept = [];
            for (const item of msg) {
                const out = filterRequestLine(JSON.stringify(item), reply);
                if (out !== null) kept.push(JSON.parse(out));
            }
            return kept.length ? JSON.stringify(kept) : null;
        }
        return line;
    }
    if (msg.method === "tools/call") {
        const name = msg.params && msg.params.name;
        if (!allowed.has(name)) {
            if (msg.id !== undefined && msg.id !== null) reply(refusal(msg.id, name));
            return null;
        }
    }
    // Send on exactly what was checked, not the original text.
    return JSON.stringify(msg);
}

// Returns the line to send on to Claude, with any tool list cut to the fixed list.
export function filterResponseLine(line) {
    const msg = parse(line);
    if (!msg) return line;
    const items = Array.isArray(msg) ? msg : [msg];
    let changed = false;
    for (const item of items) {
        const tools = item && item.result && item.result.tools;
        if (Array.isArray(tools)) {
            item.result.tools = tools.filter(t => t && allowed.has(t.name));
            changed = true;
        }
    }
    return changed ? JSON.stringify(msg) : line;
}

// Starts `command args` and relays messages through the two filters above.
// Resolves with the exit code to use.
export function runFiltered(command, args, env = process.env) {
    return new Promise(resolve => {
        const child = spawn(command, args, { stdio: ["pipe", "pipe", "inherit"], env, windowsHide: true, shell: false });
        const toClaude = obj => process.stdout.write(JSON.stringify(obj) + "\n");

        const fromClaude = createInterface({ input: process.stdin, crlfDelay: Infinity });
        fromClaude.on("line", line => {
            if (!line.trim()) return;
            const out = filterRequestLine(line, toClaude);
            if (out !== null && child.stdin.writable) child.stdin.write(out + "\n");
        });
        fromClaude.on("close", () => { if (child.stdin.writable) child.stdin.end(); });
        child.stdin.on("error", () => {});

        let exitCode = null;
        let appDrained = false;
        const finish = () => { if (exitCode !== null && appDrained) resolve(exitCode); };

        const fromApp = createInterface({ input: child.stdout, crlfDelay: Infinity });
        fromApp.on("line", line => process.stdout.write(filterResponseLine(line) + "\n"));
        fromApp.on("close", () => { appDrained = true; finish(); });

        const forward = signal => () => { if (child.exitCode === null && child.signalCode === null) child.kill(signal); };
        process.on("SIGINT", forward("SIGINT"));
        process.on("SIGTERM", forward("SIGTERM"));

        child.on("error", err => {
            console.error(`CodeForge 10 connector could not start: ${err?.message || "unknown error"}`);
            resolve(1);
        });
        child.on("close", (code, signal) => {
            // Lines still buffered from the app reach Claude before this process ends.
            exitCode = code ?? (signal === "SIGINT" ? 130 : 143);
            finish();
        });
    });
}
