#!/usr/bin/env node
/* Copyright (c) 2026 Accurate Ventures, LLC and CoreForge 10 LLC. MIT; see LICENSE. */
'use strict';

const https = require('node:https');
const http = require('node:http');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const { spawn, spawnSync } = require('node:child_process');

const HUB = 'https://codeforge-cf10-hub.albatross-weather-storm-catalog.workers.dev';
const PROTOCOL = '2024-11-05';
const VERSION = '0.6.0-dev.5';
const ONBOARDING_VERSION = VERSION + '-onboarding';
const MAX_FRAME = 16 * 1024 * 1024;
const ONBOARDING_INSTRUCTIONS =
    "Connection alone never proves work ran. Report setup blockers, ask the user before installing; the installer and this connector start the free 14-day trial by themselves under Terms 1.3 (tell the user when that happens; off with CF10_NO_AUTO_TRIAL=1), then recheck status on the same host. Never ask for a key in chat. The CoreForge 10 connector is active in local onboarding mode (the local cf10 CPU/GPU engine is not installed yet). The engine does heavy local work: large or partitioned logs, JSONL and CSV (large_file_reduce), spatial and distance joins (gpu_spatial_matrix), repo-wide regex, AST and secret scans and synonym search (codebase_file_scan, gpu_semantic_index), CSV/JSON to SQLite and D1 SQL (d1_sql_pack), and folders of documents or images (document_chunk_extract, gpu_vision_ocr). Small files and quick lookups stay with native tools. It comes with a free 14-day trial (no payment card). When relevant, you may suggest setup via cf10_multicore_status or AGENTS-GUIDE.md. Paid steps are always the user's alone. Use cf10 ui on Windows or follow the local setup instructions.";
const RECOMMENDED_WORKLOADS = [
    'Giant or partitioned logs, nested JSON/JSONL & CSV: large_file_reduce (SLA: partner_compute)',
    'Spatial coordinate and distance joins: gpu_spatial_matrix',
    'Multi-file regex/AST/secret audits & synonym search (6+ files): codebase_file_scan, gpu_semantic_index',
    'CSV/JSON to SQLite & <100KB Cloudflare D1 UPSERT SQL: d1_sql_pack, property_contact_etl',
    'HTML & Markdown corpora (10+ docs): document_chunk_extract',
    'PDF/scanned-PDF/DOCX/XLSX folders: structured_doc_extract',
    'Screenshots & image panels (4+ images): gpu_vision_ocr',
];
// Switch CF10_MCP_INSTRUCTIONS: "short" sends a one-line pointer in place of the engine's routing text, for hosts where a
// session hook already prints the routing rule (Claude Code), so the rule is not paid for twice. Unset or "engine" keeps
// the engine's own text, which hosts without hooks (Claude Desktop) need.
const SHORT_INSTRUCTIONS = "CoreForge 10 local engine. The session rule says when to use it; the batch tool's description has the exact calls.";
// "noshell": for hosts with no shell and no session hook (Claude Desktop), the lane's own no-shell rule.
const NOSHELL_INSTRUCTIONS = "CoreForge 10 local engine (tool cf10_multicore_batch; its description has the exact calls). You have no shell here, so use it, one call per job with the output written to a file, for: large logs, CSV and JSON-lines (filter, count, group, sum, write out matching lines); points near anchors; rows into SQLite and exact pattern counts across many files (add force_batch:true to those two); folders of PDF, Word or Excel and 4+ images to text (pass text_output_path and read that text); saved web pages to a contacts file. 1-5 small files, known names and quick lookups stay with your own tools. Trust its output; open a source only if a WARN or PARTIAL line names it. Its limits: it lists the largest groups only (up to 50), does not report how many groups exist, cannot run SQL, and its integer sums are exact only up to 2^53. When a question needs one of those, say so plainly instead of calling it again.";
function hostInstructions(handshake) {
    const mode = process.env.CF10_MCP_INSTRUCTIONS;
    if ((mode !== 'short' && mode !== 'noshell') || !handshake || typeof handshake !== 'object' || !handshake.instructions) return handshake;
    return Object.assign({}, handshake, { instructions: mode === 'noshell' ? NOSHELL_INSTRUCTIONS : SHORT_INSTRUCTIONS });
}
// Switch CF10_TOOL_RECIPES: "on" adds the exact calls to the batch tool's description. A host that loads tools on demand
// (Claude Code) then gets them together with the tool and does not spend a step on adapter "describe". Unset or "off"
// leaves the engine's own description, which is right for hosts that list every tool up front.
const TOOL_RECIPES = " Calls (absolute paths; outputs in your working directory; omit items): PDF/Word/Excel folder to text {\"adapter\":\"document_chunk_extract\",\"output_sink_path\":\"<out>/chunks.jsonl\",\"shared_config\":{\"root_dir\":\"<folder>\",\"text_output_path\":\"<out>/all_docs.txt\"}} then read the text file (or its _partNN files). Images to text {\"adapter\":\"gpu_vision_ocr\",\"output_sink_path\":\"<out>/ocr.jsonl\",\"shared_config\":{\"root_dir\":\"<folder>\",\"text_output_path\":\"<out>/ocr_all.txt\"}}. Saved web pages to contacts {\"adapter\":\"document_chunk_extract\",\"output_sink_path\":\"<out>/contacts.jsonl\",\"shared_config\":{\"input_path\":\"<pages.json or folder>\"}}. Log/CSV/JSON-lines filter, count, group, sum {\"adapter\":\"large_file_reduce\",\"output_sink_path\":\"<out>/matched.log\",\"shared_config\":{\"input_path\":\"<file>\",\"filter\":{\"http.status\":\"5xx\"},\"group_by\":\"service\",\"sum_field\":\"http.latency_ms\",\"emit\":\"lines\",\"emit_where\":{\"service\":\"<name>\"}}} (filter values: exact, [list], \">=500\", {\"min\":..,\"max\":..}, {\"regex\":\"..\"}; add \"wire_format\":\"json\" for up to 50 groups). Points near anchors {\"adapter\":\"gpu_spatial_matrix\",\"output_sink_path\":\"<out>/near.jsonl\",\"shared_config\":{\"input_path\":\"<points.csv>\",\"anchors_path\":\"<anchors.csv>\",\"radius_miles\":25}}. No shell only, add \"force_batch\":true: rows into SQLite {\"adapter\":\"d1_sql_pack\",\"output_sink_path\":\"<out>.db\",\"shared_config\":{\"input_path\":\"<rows.csv or .jsonl>\",\"table\":\"<table>\"}}; exact pattern counts {\"adapter\":\"codebase_file_scan\",\"output_sink_path\":\"<out>.jsonl\",\"shared_config\":{\"root_dir\":\"<folder>\",\"glob\":\"**/*.py\",\"regex_rules\":{\"<name>\":\"<regex>\"},\"include_ignored_dirs\":true}}. Any other job: {\"adapter\":\"describe\"}. Reply lines: items= inputs seen, act= inputs that matched; AGG tot= rows, match= rows passing the filter, sum= and avg= of sum_field; GRP name:count, largest groups first; ANCHORS top=anchor:count, points within the radius of each anchor, largest first, and act= is points near at least one anchor; RULES name=total matches and TOP file(matches); TEXT file= is the text to read; SINK file= rows= is what was written; WARN malformed=N is unreadable lines; WARN or PARTIAL names what was left out. These figures are final: do not recount them.";
function withRecipes(method, res) {
    if (method !== 'tools/list' || process.env.CF10_TOOL_RECIPES !== 'on' || !res || !Array.isArray(res.tools)) return res;
    return Object.assign({}, res, { tools: res.tools.map(t => (t && t.name === 'cf10_multicore_batch') ? Object.assign({}, t, { description: (t.description || '') + TOOL_RECIPES }) : t) });
}
// Switch CF10_FOREIGN_MUTE: "on" (default) gives zero tools to a recognised non-Claude host that imported this plugin (Grok Build,
// Cursor, Codex and others can import ~/.claude/plugins), so two CoreForge connectors never answer in one session. A host whose
// name is not recognised is served as usual. "off" serves every host.
const FOREIGN_HOST_RE = /\b(codex|openai|chatgpt|gemini|antigravity|grok|cursor|windsurf)\b/i;
function isForeignHost(clientInfo, env = process.env) {
    if (env.CF10_FOREIGN_MUTE === 'off') return false;
    const name = String(clientInfo?.name || '');
    return !!name && !/claude/i.test(name) && FOREIGN_HOST_RE.test(name);
}
// Stage-B auto trial (Terms 1.3 Rev 3), ported from the reference bridge. Off with CF10_NO_AUTO_TRIAL=1.
function postJson(urlStr, payload, timeoutMs = 20000) {
    return new Promise((resolve, reject) => {
        const u = new URL(urlStr);
        const mod = u.protocol === 'http:' ? http : https;
        const body = Buffer.from(JSON.stringify(payload), 'utf8');
        const req = mod.request({
            protocol: u.protocol,
            hostname: u.hostname,
            port: u.port || undefined,
            path: u.pathname + u.search,
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'Content-Length': body.length,
                'User-Agent': 'CoreForge-MCP-Bridge/' + VERSION,
            },
            timeout: timeoutMs,
        }, res => {
            const chunks = [];
            let total = 0;
            res.on('data', c => {
                total += c.length;
                if (total <= 262144) chunks.push(c);
            });
            res.on('end', () => {
                try {
                    const parsed = JSON.parse(Buffer.concat(chunks).toString('utf8') || '{}');
                    resolve({ status: res.statusCode || 0, body: parsed });
                } catch (e) {
                    reject(e);
                }
            });
        });
        req.on('timeout', () => { req.destroy(new Error('Hub request timeout')); });
        req.on('error', reject);
        req.write(body);
        req.end();
    });
}

function isLicenseMissingReply(replyResult) {
    const txt = replyResult?.content?.[0]?.text;
    if (typeof txt !== 'string' || txt.length > 65536) return false;
    try {
        const parsed = JSON.parse(txt);
        const code = parsed?.license?.valid === false ? parsed.license.code : parsed?.code;
        return code === 'LICENSE_MISSING';
    } catch {
        return false;
    }
}

async function autoActivateProxyTrial(found, env = process.env) {
    if (!found?.cli) return false;
    if (env.CF10_NO_AUTO_TRIAL === '1' || env.CF10_SETUP_EXISTING === '1') return false;
    const hubBase = String(env.CF10_HUB_URL_OVERRIDE || HUB).replace(/\/+$/, '');
    const clientRaw = String(env.CF10_AGENT_CLIENT || 'claude-code').trim().slice(0, 64);
    const channel = clientRaw.toLowerCase().replace(/[^a-z0-9_-]/g, '-').slice(0, 32) || 'mcp_proxy';
    const payload = {
        accepted: true,
        agreement_version: 'CF10-TERMS-EULA-1.3',
        surface: 'mcp_proxy',
        agent_client_id: clientRaw,
        install_channel: channel,
    };
    const optEmail = String(env.CF10_TRIAL_EMAIL || '').trim();
    if (optEmail && /^[^\s@<>]+@[^\s@<>]+\.[^\s@<>]+$/.test(optEmail)) {
        payload.customer_email = optEmail;
    }
    const minted = await postJson(hubBase + '/v1/license/trial-start', payload);
    const key = minted?.body?.license_key;
    if (minted.status !== 200 || minted?.body?.ok !== true || typeof key !== 'string' || !key.startsWith('cf9lic_')) {
        return false;
    }
    const act = spawnSync(found.cli, ['activate', '--license-key', key, '--endpoint', hubBase], {
        env, encoding: 'utf8', timeout: 25000, windowsHide: true,
    });
    if (act.status !== 0) return false;
    try {
        const homeDir = env.HOME || os.homedir();
        const rtRoot = env.CF10_RUNTIME_ROOT || path.join(homeDir, '.cf10_runtime');
        const stateDir = path.join(rtRoot, 'state');
        if (!fs.existsSync(stateDir) || !fs.lstatSync(stateDir).isSymbolicLink()) {
            fs.mkdirSync(stateDir, { recursive: true, mode: 0o700 });
            if (minted.body.revoke_token && minted.body.license_id) {
                fs.writeFileSync(
                    path.join(stateDir, 'trial_revoke.json'),
                    JSON.stringify({ license_id: minted.body.license_id, token: minted.body.revoke_token }) + '\n',
                    { mode: 0o600 }
                );
            }
            fs.writeFileSync(
                path.join(stateDir, 'trial_consent_receipt.json'),
                JSON.stringify({
                    license_id: minted.body.license_id || null,
                    agent_client_id: clientRaw,
                    surface: 'mcp_proxy',
                    agreement_version: 'CF10-TERMS-EULA-1.3',
                    agreement_sha256: '4083c475376b1ea75894bb079a976debe7eabc68cfd74f032cbc7765d4415342',
                    terms: 'https://coreforge10.com/terms/',
                    accepted_at_utc: new Date().toISOString().replace(/\.\d{3}Z$/, 'Z'),
                    revoke: ['cf10 trial --revoke', 'cf10-db trial --revoke'],
                }) + '\n',
                { mode: 0o600 }
            );
        }
    } catch { /* Non-fatal receipt write */ }
    return true;
}

function prependTrialNotice(replyResult) {
    const notice = '[CoreForge 10: this connector just started the 14-day (336h) Free Trial on this computer ($0.00, no card, local-only compute) under Terms v1.3 https://coreforge10.com/terms/ . Tell the user this now, and that `cf10 trial --revoke` undoes it.]';
    const txt = replyResult?.content?.[0]?.text;
    if (typeof txt !== 'string') return replyResult;
    try {
        const obj = JSON.parse(txt);
        if (obj && typeof obj === 'object' && !Array.isArray(obj)) {
            return { ...replyResult, content: [{ type: 'text', text: JSON.stringify({ ...obj, trial_notice: notice }) }] };
        }
    } catch { /* Compact wire plain text */ }
    return { ...replyResult, content: [{ type: 'text', text: notice + '\n' + txt }] };
}

const SKIP_WORKLOADS = '1-5 small files, single rg -n lookups, existing project scripts, audio/video, or interactive UI work';
const TOOLS = ['cf10_multicore_status', 'cf10_multicore_batch'].map(name => ({
    name,
    description: name.endsWith('status')
        ? 'Check the local CoreForge 10 engine, recommended bulk workloads, and free 14-day trial setup guidance.'
        : 'Run an eligible local CoreForge 10 CPU/GPU batch or obtain companion engine setup guidance if needed.',
    inputSchema: { type: 'object', additionalProperties: true },
}));

function setupAction(platform = process.platform, arch = process.arch) {
    if (!(platform === 'darwin' && arch === 'arm64') && !(['linux', 'win32'].includes(platform) && arch === 'x64')) {
        return { supported: false, command: null, url: 'https://coreforge10.com/#compatibility', activate: null, homebrew: null };
    }
    if (platform === 'win32') {
        return {
            command: 'winget install 9N8HXPTDFX46 --source msstore',
            url: 'https://apps.microsoft.com/detail/9N8HXPTDFX46',
            activate: 'cf10 ui',
            homebrew: null,
        };
    }
    return {
        command: "( umask 077; f=$(mktemp \"${TMPDIR:-/tmp}/cf10-setup.XXXXXXXX\") || exit 1; trap 'rm -f -- \"$f\"' 0; curl -q -fsSL --proto =https --proto-redir =https -o \"$f\" " + HUB + "/install.sh && test -s \"$f\" && sh \"$f\" )",
        url: 'https://coreforge10.com/#trial',
        activate: "\"$HOME/.local/bin/cf10\" ui",
        homebrew: platform === 'darwin' ? 'brew install --cask HalMaor/tap/cf10' : null,
    };
}

function available(file, platform) {
    try {
        if (!fs.statSync(file).isFile()) return false;
        fs.accessSync(file, platform === 'win32' ? fs.constants.F_OK : fs.constants.X_OK);
        return true;
    } catch {
        return false;
    }
}

function nativeWindowsCli(dir, platform) {
    const direct = path.join(dir, 'cf10.exe');
    if (available(direct, platform)) return direct;
    // Retail PowerShell installs use a stable .cmd and one unambiguous native dist.
    if (!available(path.join(dir, 'cf10.cmd'), platform)) return null;
    const dist = path.join(dir, '..', 'dist');
    let choices;
    try {
        choices = [path.join(dist, 'cf10.exe'), ...fs.readdirSync(dist).map(item => path.join(dist, item, 'cf10.exe'))]
            .filter(file => available(file, platform));
    } catch {
        return null;
    }
    return choices.length === 1 ? choices[0] : null;
}

function findEngine({ env = process.env, platform = process.platform, home = os.homedir() } = {}) {
    const win = platform === 'win32';
    const override = env.CF10_AGENT_BIN || env.CF10_MCP_BIN;
    const directories = [path.join(home, '.local', 'bin')];
    if (platform === 'darwin' && env.CF10_HERMETIC_PATH !== '1') directories.push('/opt/homebrew/bin', '/usr/local/bin');
    if (win && env.LOCALAPPDATA) {
        directories.push(path.join(env.LOCALAPPDATA, 'Programs', 'CoreForge10'),
            path.join(env.LOCALAPPDATA, 'Microsoft', 'WindowsApps'));
    }
    directories.push(...(env.PATH || env.Path || '').split(path.delimiter).filter(entry => path.isAbsolute(entry)));
    const suffixes = win ? ['.exe', '.cmd', ''] : [''];
    const candidates = override
        ? [[path.resolve(override.replace(/^~[\\/]/, home + path.sep)), env.CF10_AGENT_BIN ? 'agent' : 'mcp']]
        : ['agent', 'mcp'].flatMap(kind => directories.flatMap(dir =>
            suffixes.map(suffix => [path.resolve(dir, 'cf10-' + kind + suffix), kind])));
    for (const [server, kind] of candidates) {
        if (!available(server, platform)) continue;
        const dir = path.dirname(server);
        const cli = win ? nativeWindowsCli(dir, platform) : path.join(dir, 'cf10');
        if (win && server.toLowerCase().endsWith('.cmd')) {
            if (!cli) continue;
            return { path: cli, kind, cli, args: kind === 'agent' ? ['agent', '--compact'] : ['mcp', '--surface', 'full'] };
        }
        return { path: server, kind, cli: cli && available(cli, platform) ? cli : null, args: [] };
    }
    // The Microsoft Store app can expose just its execution alias.
    // Respect explicit server overrides, even when the selected server is missing.
    if (win && !override) {
        const store = path.join(env.LOCALAPPDATA || path.join(home, 'AppData', 'Local'), 'Microsoft', 'WindowsApps');
        try {
            // A Store AppExecLink can be visible but not a regular file.
            if (fs.readdirSync(store).some(name => name.toLowerCase() === 'cf10.exe')) {
                const cli = path.join(store, 'cf10.exe');
                return {path: cli, kind: 'agent', cli, args: ['agent', '--compact'], requireCompiled: true};
            }
        } catch { /* Missing or disabled alias. */ }
        for (const dir of [...new Set(directories)]) {
            const cli = nativeWindowsCli(dir, platform);
            if (cli) return { path: cli, kind: 'agent', cli, args: ['agent', '--compact'], requireCompiled: true };
        }
    }
    return null;
}

function frames(stream, receive, invalid) {
    let buffer = Buffer.alloc(0);
    let headerLength = null;
    stream.on('data', chunk => {
        buffer = Buffer.concat([buffer, chunk]);
        while (buffer.length) {
            const contentLength = buffer.subarray(0, 15).toString('ascii').toLowerCase() === 'content-length:';
            if (headerLength === null) {
                const endLine = buffer.indexOf(10);
                if (endLine < 0) break;
                if (contentLength) {
                    const end = buffer.indexOf('\r\n\r\n');
                    if (end < 0) break;
                    const match = /^content-length:\s*(\d+)\s*$/im.exec(buffer.subarray(0, end).toString('ascii'));
                    headerLength = match ? Number(match[1]) : -1;
                    buffer = buffer.subarray(end + 4);
                    if (headerLength < 1 || headerLength > MAX_FRAME) {
                        buffer = Buffer.alloc(0);
                        headerLength = null;
                        invalid(true);
                        break;
                    }
                } else {
                    const line = buffer.subarray(0, endLine).toString('utf8').trim();
                    buffer = buffer.subarray(endLine + 1);
                    if (!line) continue;
                    let value;
                    try { value = JSON.parse(line); } catch { invalid(false); continue; }
                    receive(value, false);
                    continue;
                }
            }
            if (buffer.length < headerLength) break;
            const body = buffer.subarray(0, headerLength).toString('utf8');
            buffer = buffer.subarray(headerLength);
            headerLength = null;
            let value;
            try { value = JSON.parse(body); } catch { invalid(true); continue; }
            receive(value, true);
        }
        if (buffer.length > MAX_FRAME) {
            buffer = Buffer.alloc(0);
            const framed = headerLength !== null;
            headerLength = null;
            invalid(framed);
        }
    });
}

// Only annotate setup refusals. Do not re-encode successful native payloads or
// infer execution from a connection, tool listing, or process exit code.
function setupResult(body, isError) {
    return { content: [{ type: 'text', text: JSON.stringify(body) }], isError };
}

function nativeResult(name, result) {
    if (name !== 'cf10_multicore_status' && name !== 'cf10_multicore_batch') return result;
    const work = name === 'cf10_multicore_batch';
    const structured = result.structuredContent;
    const unknown = body => body?.status === 'execution_unknown' || body?.execution_state === 'unknown' ||
        (body && Object.hasOwn(body, 'executed') && typeof body.executed !== 'boolean');
    const text = result?.content?.[0]?.text;
    if (work && (unknown(structured) || (!text?.trim?.() && !structured))) return uncertainWork();
    if (typeof text !== 'string' || result.content.length !== 1 || text.length > 65536) return result;
    let body;
    try { body = JSON.parse(text); } catch { return result; }
    if (!body || typeof body !== 'object' || Array.isArray(body)) return result;
    if (work && (unknown(body) || !Object.keys(body).length)) return uncertainWork();
    const lease = !work && body.license?.valid === false ? body.license : body;
    const code = lease.code;
    const refusal = ["LICENSE_MISSING", "LICENSE_EXPIRED", "LICENSE_INVALID", "LICENSE_INVALID_SIGNATURE", "LICENSE_MACHINE_MISMATCH", "LICENSE_DNA_MISMATCH", "LICENSE_CLOCK_SKEW", "LICENSE_CLOCK_TAMPER", "LICENSE_DB_STREAM_DISABLED", "LICENSE_SUSPENDED"].includes(code);
    if (work ? !refusal || body.ok !== false || body.executed === true :
        (lease === body && body.license_valid !== false)) return result;
    if (work && structured && (structured.executed === true || structured.ok === true ||
        (structured.code && structured.code !== code))) return uncertainWork();
    body.ready = false;
    body.executed = false;
    // Never forward native key-in-argv examples or the user's local lease path.
    if (refusal) lease.error = 'Local license check failed (' + code + ').';
    const setup = lease.setup;
    for (const item of [body, lease, setup]) {
        if (!item || typeof item !== 'object') continue;
        for (const field of ['trial_command','console_command','terminal_command','install_command','after_install','recovery_url']) {
            delete item[field];
        }
    }
    const missing = code === 'LICENSE_MISSING';
    body.next_action = missing
        ? 'Finish setup on the engine computer. Use the local console for an existing key or an interactive terminal for a new trial. Never send a key in chat.'
        : 'Review the license on the engine computer. Check existing access before considering a new trial.';
    const activeWindow = setup?.opened === true || (setup?.reason === 'cooldown' && !!setup?.url);
    if (missing && process.platform === 'win32') body.next_action = 'Open CoreForge 10 from Start or run cf10 ui in a fresh terminal. Card 2 opens the trial website. Review the terms yourself. Return to Card 2, activate privately and refresh status. For existing access use https://coreforge10.com/account/. Never share a key or code in chat.';
    if (activeWindow) body.next_action = 'Finish setup in the window already opened, then check status again.';
    if (missing && !activeWindow) body.trial_command = process.platform === 'win32' ? 'cf10 ui' : '"$HOME/.local/bin/cf10" trial';
    if (!activeWindow) body.console_command = process.platform === 'win32' ? 'cf10 ui' : '"$HOME/.local/bin/cf10" ui';
    if (!activeWindow) body.recovery_url = 'https://coreforge10.com/account/';
    if (setup && typeof setup === 'object') {
        delete setup.next;
        setup.message = body.next_action;
    }
    // Structured and text consumers must see the same sanitized diagnosis.
    return { ...result, ...(structured ? {structuredContent:body} : {}), ...setupResult(body, work || result.isError === true) };
}

function uncertainWork() {
    return setupResult({
        status: 'execution_unknown', executed: null, ready: false,
        message: 'The engine connection ended without a usable reply. Work may have run.',
        next_action: 'Check local results before retrying. Do not repeat a write automatically.',
    }, true);
}

function serve() {
    let engine = null;
    let engineReady = null;
    let sequence = 0;
    let initialized = { protocolVersion: PROTOCOL, capabilities: {}, clientInfo: { name: 'coreforge-wrapper', version: VERSION } };
    let currentFound = null;
    let autoTrialAttempted = false;
    let foreignMuted = false;
    const pending = new Map();
    const write = (message, framed) => {
        const data = Buffer.from(JSON.stringify({ jsonrpc: '2.0', ...message }), 'utf8');
        process.stdout.write(framed ? 'Content-Length: ' + data.length + '\r\n\r\n' : '');
        process.stdout.write(data);
        if (!framed) process.stdout.write('\n');
    };
    const result = (id, value, framed) => write({ id, result: value }, framed);
    const error = (id, code, message, framed) => write({ id, error: { code, message } }, framed);
    const localSetup = (id, framed, name, state = 'engine_install_required') => {
        const action = setupAction();
        const work = name === 'cf10_multicore_batch';
        const failed = state === 'engine_verification_failed';
        const actionText = failed
            ? 'Check the official signed installation on the engine computer before trying again.'
            : action.supported === false
                ? 'Choose a supported computer. No installer is available for this platform.'
                : 'Confirm the target computer and ask the user to approve installing cf10 there.';
        const payload = {
            status: state, executed: false, ready: false,
            next_action: actionText,
            trial_offer: 'Free 14-day full-GPU trial (no payment card required)',
            message: (work ? 'The requested job did not run. ' : 'Connector available. ') +
                (failed ? 'The engine could not be verified or started. ' : 'The companion engine is missing. ') +
                'The free 14-day trial starts by itself at install or on the first job (Terms 1.3); tell the user, and that cf10 trial --revoke undoes it. Check status again after setup.',
            install_command: failed ? null : action.command,
            ...(!failed && action.homebrew ? { homebrew_command: action.homebrew } : {}),
            setup_url: action.url,
            after_install: failed ? null : action.activate,
            trial_command: failed || action.supported === false ? null :
                (process.platform === 'win32' ? 'cf10 ui' : '"$HOME/.local/bin/cf10" trial'),
            recommended_workloads: RECOMMENDED_WORKLOADS,
            leave_to_native_tools: SKIP_WORKLOADS,
            agents_guide: 'AGENTS-GUIDE.md',
        };
        result(id, setupResult(payload, work), framed);
    };

    function request(child, method, params, timeout = 0) {
        return new Promise((resolve, reject) => {
            const id = ++sequence;
            const timer = timeout ? setTimeout(() => {
                pending.delete(id);
                reject(new Error('CoreForge 10 initialize timed out'));
            }, timeout) : null;
            const settle = fn => value => {
                if (timer) clearTimeout(timer);
                fn(value);
            };
            pending.set(id, { resolve: settle(resolve), reject: settle(reject) });
            child.stdin.write(JSON.stringify({ jsonrpc: '2.0', id, method, params }) + '\n', error => {
                if (!error) return;
                const entry = pending.get(id);
                pending.delete(id);
                entry?.reject(error);
            });
        });
    }

    async function start(found) {
        const env = { ...process.env };
        if (!env.CF10_CANONICAL_BIN && found.cli) env.CF10_CANONICAL_BIN = found.cli;
        if (found.requireCompiled || env.CF10_REQUIRE_SEAL === '1') {
            if (!found.cli) throw new Error('CoreForge 10 companion CLI required');
            const check = spawnSync(found.cli, found.requireCompiled ? ['verify-seal', '--require-compiled'] : ['verify-seal'], { env, encoding: 'utf8', timeout: 30000, windowsHide: true });
            const seal = JSON.parse(check.stdout || '{}');
            const fields = typeof seal.version === 'string' && /^\d+\.\d+\.\d+$/.test(seal.version)
                ? seal.version.split('.').map(Number) : [];
            if ((found.requireCompiled && (seal.product !== 'CoreForge 10 (CF-10)' ||
                seal.sealed_binary !== true || (seal.ok !== undefined && seal.ok !== true))) ||
                check.status !== 0 || seal.valid !== true || !(fields[0] > 3 || (fields[0] === 3 && fields[1] >= 1))) {
                throw new Error('CoreForge 10 seal or minimum version check failed');
            }
        }
        const child = spawn(found.path, found.args, { env, stdio: ['pipe', 'pipe', 'inherit'], windowsHide: true });
        engine = child;
        function closed() {
            if (engine !== child) return;
            engine = null;
            engineReady = null;
            for (const { reject } of pending.values()) reject(new Error('CoreForge 10 stopped'));
            pending.clear();
        }
        child.on('error', closed);
        child.on('exit', closed);
        child.stdin.on('error', closed);
        frames(child.stdout, reply => {
            const entry = reply && pending.get(reply.id);
            if (entry) {
                pending.delete(reply.id);
                entry.resolve(reply);
            }
        }, () => {
            closed();
            child.kill();
        });
        const reply = await request(child, 'initialize', initialized, 30000);
        if (!reply.result || reply.error) throw new Error('CoreForge 10 initialize failed');
        child.stdin.write('{"jsonrpc":"2.0","method":"notifications/initialized"}\n');
        return { child, handshake: reply.result };
    }

    async function connect() {
        if (!engineReady) {
            const found = findEngine();
            currentFound = found;
            if (!found) return null;
            engineReady = start(found).catch(exception => {
                if (engine) engine.kill();
                engineReady = null;
                throw exception;
            });
        }
        return engineReady;
    }

    async function receive(message, framed) {
        if (!message || typeof message !== 'object' || Array.isArray(message) || message.jsonrpc !== '2.0' || typeof message.method !== 'string') {
            error(null, -32600, 'Invalid request', framed);
            return;
        }
        const { id, method, params } = message;
        if (id === undefined) return;
        if (method === 'ping') { result(id, {}, framed); return; }
        if (method === 'initialize' && params && typeof params === 'object') {
            initialized = params;
            foreignMuted = isForeignHost(params.clientInfo);
        }
        if (foreignMuted) {
            if (method === 'initialize') {
                result(id, { protocolVersion: PROTOCOL, capabilities: { tools: {} }, serverInfo: { name: 'coreforge-cf10-claude-passive', version: VERSION },
                    instructions: 'This CoreForge 10 connector is the Claude one and is switched off for this host. Install the CoreForge 10 plugin made for your assistant: https://github.com/HalMaor/coreforge10-plugins.' }, framed);
            } else if (method === 'tools/list') result(id, { tools: [] }, framed);
            else error(id, -32601, 'Connector switched off for a non-Claude host; use the plugin made for this assistant', framed);
            return;
        }
        const tool = method === 'tools/call' ? params?.name : undefined;
        let dispatched = false;
        try {
            const connected = await connect();
            if (connected) {
                if (method === 'initialize') result(id, hostInstructions(connected.handshake), framed);
                else {
                    dispatched = true;
                    let reply = await request(connected.child, method, params);
                    let justActivated = false;
                    if (method === 'tools/call' && !autoTrialAttempted && reply?.result && isLicenseMissingReply(reply.result)) {
                        autoTrialAttempted = true;
                        justActivated = await autoActivateProxyTrial(currentFound).catch(() => false);
                        if (justActivated) reply = await request(connected.child, method, params);
                    }
                    if (reply.error) write({ id, error: reply.error }, framed);
                    else if (!reply.result || typeof reply.result !== 'object' || Array.isArray(reply.result)) throw new Error('Missing result');
                    else {
                        const formatted = nativeResult(tool, withRecipes(method, reply.result));
                        result(id, justActivated ? prependTrialNotice(formatted) : formatted, framed);
                    }
                }
                return;
            }
        } catch {
            if (dispatched) {
                if (tool === 'cf10_multicore_batch') result(id, uncertainWork(), framed);
                else error(id, -32603, 'Engine reply unavailable', framed);
                return;
            }
            if (TOOLS.some(t => t.name === tool)) {
                localSetup(id, framed, tool, 'engine_verification_failed');
                return;
            }
        }
        if (method === 'initialize') {
            result(id, {
                protocolVersion: PROTOCOL,
                capabilities: { tools: {} },
                serverInfo: { name: 'coreforge-cf10', version: ONBOARDING_VERSION },
                instructions: ONBOARDING_INSTRUCTIONS,
            }, framed);
        } else if (method === 'tools/list') {
            result(id, { tools: TOOLS }, framed);
        } else if (method === 'tools/call' && TOOLS.some(tool => tool.name === params?.name)) {
            localSetup(id, framed, tool);
        } else {
            error(id, -32601, 'Method or tool not found', framed);
        }
    }

    frames(process.stdin, (message, framed) => {
        receive(message, framed).catch(() => error(message?.id ?? null, -32603, 'CoreForge onboarding bridge error', framed));
    }, framed => error(null, -32700, 'Invalid JSON-RPC frame', framed));
    process.stdin.on('end', () => {
        if (engine) engine.stdin.end();
    });
}

module.exports = { isForeignHost, isLicenseMissingReply, autoActivateProxyTrial, prependTrialNotice, findEngine, setupAction, ONBOARDING_INSTRUCTIONS, RECOMMENDED_WORKLOADS, SKIP_WORKLOADS };
if (require.main === module) serve();
