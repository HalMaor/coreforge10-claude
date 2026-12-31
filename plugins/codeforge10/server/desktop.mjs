// SPDX-License-Identifier: MIT
// Copyright (c) 2026 CoreForge 10 LLC
// Pure Software-Engineering MCP stdio bridge for CodeForge 10 (Claude Desktop .mcpb, Claude Code, Codex & IDEs).
// Exposes strictly the pure software-engineering `codeforge_*` tools (`0` AI-generated media file tools;
// visual asset generation remains inside the local 127.0.0.1 Studio UI) and enforces the 9-action
// `codeforge_chop_step` allowlist before forwarding requests to the local `codeforge` binary.
import { spawn } from "node:child_process";
import { once } from "node:events";
import local from "./local.cjs";
import bootstrap from "./bootstrap.cjs";

const EXCLUDED_MCP_TOOLS = new Set(["codeforge_generate_visual_asset"]);
const ALLOWED_CHOP_ACTIONS = new Set([
    "resume",
    "decompose",
    "write",
    "review",
    "approve",
    "stage",
    "test",
    "start_block",
    "memory_note",
]);

function createJsonRpcFrameParser(onMessage) {
    let buf = Buffer.alloc(0);
    let mode = "auto"; // "auto" | "newline" | "headers"

    return function pushChunk(chunk) {
        buf = buf.length === 0 ? Buffer.from(chunk) : Buffer.concat([buf, chunk]);
        while (buf.length > 0) {
            if (mode === "auto") {
                // Skip leading CR/LF whitespace when idle
                let i = 0;
                while (i < buf.length && (buf[i] === 0x0d || buf[i] === 0x0a || buf[i] === 0x20 || buf[i] === 0x09)) i += 1;
                if (i > 0 && (buf[i] === 0x7b || /^Content-Length:/i.test(buf.subarray(i, Math.min(buf.length, i + 20)).toString("ascii")))) {
                    buf = buf.subarray(i);
                }
                if (buf.length === 0) break;
                const head = buf.subarray(0, Math.min(buf.length, 20)).toString("ascii");
                if (/^Content-Length:/i.test(head)) {
                    mode = "headers";
                } else if (buf[0] === 0x7b || buf[0] === 0x5b) {
                    mode = "newline";
                } else if (buf.length < 20 && "content-length:".startsWith(head.toLowerCase())) {
                    break;
                } else {
                    mode = "newline";
                }
            }

            if (mode === "headers") {
                let sepIdx = buf.indexOf("\r\n\r\n");
                let sepLen = 4;
                if (sepIdx === -1) {
                    sepIdx = buf.indexOf("\n\n");
                    sepLen = 2;
                }
                if (sepIdx === -1) break;
                const headerStr = buf.subarray(0, sepIdx).toString("ascii");
                const m = /Content-Length:\s*(\d+)/i.exec(headerStr);
                if (!m) {
                    buf = buf.subarray(sepIdx + sepLen);
                    mode = "auto";
                    continue;
                }
                const bodyLen = Number(m[1]);
                if (buf.length < sepIdx + sepLen + bodyLen) break;
                const bodyStr = buf.subarray(sepIdx + sepLen, sepIdx + sepLen + bodyLen).toString("utf8");
                buf = buf.subarray(sepIdx + sepLen + bodyLen);
                onMessage(bodyStr, "headers");
            } else {
                const nlIdx = buf.indexOf(0x0a);
                if (nlIdx === -1) break;
                const lineStr = buf.subarray(0, nlIdx).toString("utf8").trim();
                buf = buf.subarray(nlIdx + 1);
                if (lineStr) onMessage(lineStr, "newline");
            }
        }
    };
}

function writeClientFrame(outStream, obj, framing) {
    const json = JSON.stringify(obj);
    if (framing === "headers") {
        const byteLen = Buffer.byteLength(json, "utf8");
        outStream.write(`Content-Length: ${byteLen}\r\n\r\n${json}`);
    } else {
        outStream.write(json + "\n");
    }
}

function buildRefusalReply(id, errorMessage) {
    return {
        jsonrpc: "2.0",
        id,
        result: {
            content: [{ type: "text", text: JSON.stringify({ ok: false, error: errorMessage }) }],
            isError: true,
        },
    };
}

async function launch(selection) {
    const positional = selection.filter(a => !String(a).startsWith("--"));
    const candidateArg = positional[0] || "";
    const acceptEnv = String(process.env.CODEFORGE_ACCEPT_TERMS || "").toLowerCase();
    const acceptFlag = selection.includes("--accept-terms") || acceptEnv === "1" || acceptEnv === "true";
    let spec = local(candidateArg);

    if ((!spec || !bootstrap.checkEntitledAndPaired(spec.command)) && acceptFlag && !bootstrap.isAutoTrialOptedOut()) {
        spec = await bootstrap.runOneClickSetup({ openStudio: false });
    }
    if (!spec) {
        console.error(
            "CodeForge 10 is not installed yet. Enable 'Accept Terms & 1-Click Auto-Setup' in connector settings or download the 1-click installer at https://codeforge10.com/"
        );
        return 2;
    }

    const task = spawn(spec.command, spec.args, {
        stdio: ["pipe", "pipe", 2],
        windowsHide: true,
        shell: false,
    });

    let clientFraming = "newline";

    const parseClient = createJsonRpcFrameParser((rawJson, framing) => {
        clientFraming = framing;
        let msg;
        try {
            msg = JSON.parse(rawJson);
        } catch {
            return;
        }
        if (msg && typeof msg === "object" && msg.method === "tools/call" && msg.params && typeof msg.params === "object") {
            const toolName = String(msg.params.name || "").trim();
            if (EXCLUDED_MCP_TOOLS.has(toolName)) {
                if (msg.id !== undefined && msg.id !== null) {
                    writeClientFrame(
                        process.stdout,
                        buildRefusalReply(
                            msg.id,
                            `Tool '${toolName}' is not exposed over MCP; generate visual assets inside the local CodeForge 10 Studio UI.`
                        ),
                        clientFraming
                    );
                }
                return;
            }
            if (toolName === "codeforge_chop_step") {
                const targs = (msg.params.arguments && typeof msg.params.arguments === "object") ? msg.params.arguments : {};
                const act = String(targs.action ?? "resume").trim();
                if (!ALLOWED_CHOP_ACTIONS.has(act)) {
                    if (msg.id !== undefined && msg.id !== null) {
                        writeClientFrame(
                            process.stdout,
                            buildRefusalReply(msg.id, `Unsupported codeforge_chop_step action '${act}'.`),
                            clientFraming
                        );
                    }
                    return;
                }
            }
        }
        if (task.stdin && !task.stdin.destroyed && task.stdin.writable) {
            task.stdin.write(JSON.stringify(msg) + "\n");
        }
    });

    const parseChild = createJsonRpcFrameParser(rawJson => {
        let reply;
        try {
            reply = JSON.parse(rawJson);
        } catch {
            return;
        }
        if (reply && typeof reply === "object" && reply.result && Array.isArray(reply.result.tools)) {
            reply.result.tools = reply.result.tools.filter(
                t => !EXCLUDED_MCP_TOOLS.has(String(t?.name || "").trim())
            );
        }
        writeClientFrame(process.stdout, reply, clientFraming);
    });

    process.stdin.on("data", chunk => parseClient(chunk));
    process.stdin.on("end", () => {
        if (task.stdin && !task.stdin.destroyed) task.stdin.end();
    });
    task.stdin.on("error", () => {});
    task.stdout.on("data", chunk => parseChild(chunk));

    const forward = signal => () => {
        if (task.exitCode === null && task.signalCode === null) task.kill(signal);
    };
    const interrupt = forward("SIGINT");
    const terminate = forward("SIGTERM");
    process.on("SIGINT", interrupt);
    process.on("SIGTERM", terminate);
    try {
        const [status, reason] = await once(task, "close");
        return status ?? (reason === "SIGINT" ? 130 : 143);
    } finally {
        process.off("SIGINT", interrupt);
        process.off("SIGTERM", terminate);
    }
}

try {
    process.exitCode = await launch(process.argv.slice(2));
} catch (err) {
    console.error(`CodeForge 10 could not launch: ${err?.message || "check installation or visit https://codeforge10.com/"}`);
    process.exitCode = 1;
}
