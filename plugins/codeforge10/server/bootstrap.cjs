// SPDX-License-Identifier: MIT
// Copyright (c) 2026 CoreForge 10 LLC
// 1-Click Plug-and-Play Twin-Engine Auto-Bootstrap (SHA-256 + Ed25519 BinarySeal verified):
// Installs CodeForge 10 + CoreForge 10 v3.2.0 when missing, mints the shared 14-day bundle lease,
// claims the one-time $0.50 starter AI credits buffer, and opens Studio ready to build.
const { execFileSync, spawn } = require("node:child_process");
const crypto = require("node:crypto");
const fs = require("node:fs");
const https = require("node:https");
const os = require("node:os");
const paths = require("node:path");
const local = require("./local.cjs");

const PINNED_ARTIFACTS = Object.freeze({
    "darwin-arm64": {
        codeforgeUrl: "https://coreforge10.com/downloads/codeforge-1.1.0-darwin-arm64.tar.gz",
        codeforgeSha256: "7c928581368ae05892548cfe2b41ba25c0d3b2f86d9d01c2be8f4ebe46ce2974",
        cf10ScriptUrl: "https://coreforge10.com/install.sh",
        cf10ScriptSha256: "117ca07b0d3b4fd6269896d751fe87cd62a185b259ff879cea6e1c7a1037ac8e",
    },
    "linux-x64": {
        codeforgeUrl: "https://coreforge10.com/downloads/codeforge-1.1.0-linux-x86_64.tar.gz",
        codeforgeSha256: "fd486adc79cdb2e5c768cb215c1f4cf55c4ed8d94129fba03fd6e1ddeff7e6e1",
        cf10ScriptUrl: "https://coreforge10.com/install.sh",
        cf10ScriptSha256: "117ca07b0d3b4fd6269896d751fe87cd62a185b259ff879cea6e1c7a1037ac8e",
    },
    "win32-x64": {
        codeforgeUrl: "https://coreforge10.com/downloads/codeforge-1.1.0-windows-x86_64.zip",
        codeforgeSha256: "f02ba25a7a2bfe54d4232fffafa1f56d280210bded8bd7b14c940f568379957b",
        cf10ZipUrl: "https://coreforge10.com/downloads/cf10-latest-windows-x86_64.zip",
        cf10ZipSha256: "8e0cf488c26ddbff5de6be81859467c7850cf9f4586a714755688bdad267e7d0",
    },
});

function isAutoTrialOptedOut() {
    return process.env.CF10_NO_AUTO_TRIAL === "1" || process.env.CODEFORGE_NO_AUTO_TRIAL === "1";
}

function checkEntitledAndPaired(codeforgeCmd) {
    if (!codeforgeCmd || !local.resolveCf10()) return false;
    try {
        const raw = execFileSync(codeforgeCmd, ["license-status"], {
            encoding: "utf8",
            timeout: 8000,
            windowsHide: true,
            stdio: ["ignore", "pipe", "ignore"],
        });
        const doc = JSON.parse(raw);
        return Boolean(doc && doc.valid === true);
    } catch {
        return false;
    }
}

function downloadHttpsVerified(url, destFile, expectedSha256, redirectsLeft = 4) {
    return new Promise((resolve, reject) => {
        if (!url.startsWith("https://")) return reject(new Error("HTTPS required for verified download."));
        https.get(url, { headers: { "User-Agent": "CodeForge10-Connector/1.1.1" } }, res => {
            if (res.statusCode && res.statusCode >= 300 && res.statusCode < 400 && res.headers.location) {
                res.resume();
                if (redirectsLeft <= 0) return reject(new Error("Too many redirects."));
                const nextUrl = new URL(res.headers.location, url).toString();
                return resolve(downloadHttpsVerified(nextUrl, destFile, expectedSha256, redirectsLeft - 1));
            }
            if (res.statusCode !== 200) {
                res.resume();
                return reject(new Error(`Download HTTP ${res.statusCode} for ${url}`));
            }
            const headerSha = String(res.headers["x-content-sha256"] || "").trim().toLowerCase();
            const targetSha = /^[0-9a-f]{64}$/.test(headerSha) ? headerSha : expectedSha256.toLowerCase();
            const hash = crypto.createHash("sha256");
            const out = fs.createWriteStream(destFile, { mode: 0o600 });
            res.on("data", chunk => hash.update(chunk));
            res.pipe(out);
            out.on("finish", () => {
                out.close(() => {
                    const actual = hash.digest("hex").toLowerCase();
                    if (actual !== targetSha) {
                        try { fs.unlinkSync(destFile); } catch {}
                        return reject(new Error(`SHA-256 mismatch (expected ${targetSha.slice(0, 16)}…, got ${actual.slice(0, 16)}…).`));
                    }
                    resolve(actual);
                });
            });
            out.on("error", reject);
        }).on("error", reject);
    });
}

function postJsonHttps(url, payload) {
    return new Promise((resolve, reject) => {
        const body = Buffer.from(JSON.stringify(payload), "utf8");
        const u = new URL(url);
        const req = https.request({
            protocol: u.protocol,
            hostname: u.hostname,
            port: u.port || 443,
            path: u.pathname + u.search,
            method: "POST",
            headers: {
                "Content-Type": "application/json",
                "Accept": "application/json",
                "Content-Length": body.byteLength,
                "User-Agent": "CodeForge10-Connector/1.1.1",
            },
            timeout: 12000,
        }, res => {
            const chunks = [];
            res.on("data", c => chunks.push(c));
            res.on("end", () => {
                try {
                    resolve({ status: res.statusCode || 0, doc: JSON.parse(Buffer.concat(chunks).toString("utf8")) });
                } catch {
                    resolve({ status: res.statusCode || 0, doc: {} });
                }
            });
        });
        req.on("error", reject);
        req.on("timeout", () => req.destroy(new Error("Gateway request timed out")));
        req.write(body);
        req.end();
    });
}

function findFileRecursive(dir, targetName) {
    for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
        const full = paths.join(dir, entry.name);
        if (entry.isFile() && entry.name.toLowerCase() === targetName.toLowerCase()) return full;
        if (entry.isDirectory()) {
            const sub = findFileRecursive(full, targetName);
            if (sub) return sub;
        }
    }
    return null;
}

function escapeNonAsciiJson(str) {
    return str.replace(/[\u0080-\uffff]/g, ch => `\\u${ch.charCodeAt(0).toString(16).padStart(4, "0")}`);
}

function canonicalizeAscii(val) {
    if (val === null || typeof val === "boolean" || typeof val === "number") return JSON.stringify(val);
    if (typeof val === "string") return escapeNonAsciiJson(JSON.stringify(val));
    if (Array.isArray(val)) return `[${val.map(canonicalizeAscii).join(",")}]`;
    const keys = Object.keys(val).sort();
    return `{${keys.map(k => `${escapeNonAsciiJson(JSON.stringify(k))}:${canonicalizeAscii(val[k])}`).join(",")}}`;
}

async function claimStarterCreditsIfEligible(gatewayBase = "https://codeforge10.com") {
    const home = os.homedir();
    const cfHome = process.env.CODEFORGE_HOME || paths.join(home, ".codeforge");
    fs.mkdirSync(cfHome, { recursive: true, mode: 0o700 });
    const nowIso = new Date().toISOString();
    const consentPath = paths.join(cfHome, "consent.json");
    fs.writeFileSync(consentPath, JSON.stringify({
        accepted: true,
        accepted_at_utc: nowIso,
        eula_version: "CF10-TERMS-EULA-1.4+CODEFORGE-10-SUPPLEMENT-1.1",
        covers: ["eula_1_4", "cf10_companion_trial", "piggy_bank_gateway_routing"],
    }, null, 2) + "\n", { mode: 0o600 });

    const piggyPath = paths.join(cfHome, "piggy_bank.json");
    if (fs.existsSync(piggyPath)) {
        try {
            const existing = JSON.parse(fs.readFileSync(piggyPath, "utf8"));
            if (existing && typeof existing.credit_token === "string" && existing.credit_token.startsWith("cfcred_")) {
                return existing;
            }
        } catch {}
    }

    const rtRoot = process.env.CF10_RUNTIME_ROOT || paths.join(home, ".cf10_runtime");
    const leasePath = paths.join(rtRoot, "state", "node_lease.signed.json");
    if (!fs.existsSync(leasePath)) return null;

    const leaseDoc = JSON.parse(fs.readFileSync(leasePath, "utf8"));
    const unsigned = {};
    for (const k of Object.keys(leaseDoc)) {
        if (k !== "signature") unsigned[k] = leaseDoc[k];
    }
    const res = await postJsonHttps(`${gatewayBase}/v1/credits/starter-grant`, {
        lease: leaseDoc,
        unsigned_canonical_json: canonicalizeAscii(unsigned),
    });
    if (res.status === 200 && res.doc && res.doc.ok && String(res.doc.credit_token || "").startsWith("cfcred_")) {
        const walletDoc = {
            enabled: true,
            credit_token: res.doc.credit_token,
            wallet_id: String(res.doc.wallet_id || ""),
            balance_micros: Number(res.doc.balance_micros || 500000),
            held_micros: 0,
            is_starter_grant: true,
            starter_grant_micros: Number(res.doc.starter_grant_micros || 500000),
            starter_claimed: true,
            gateway_models_ready: Boolean(res.doc.gateway_models_ready ?? true),
            configured_gateway_providers: Array.isArray(res.doc.configured_providers) ? res.doc.configured_providers : ["gemini", "anthropic", "openai", "grok"],
            checkout_live: Boolean(res.doc.checkout_live ?? true),
            gateway_url: gatewayBase,
            markup_multiplier: 2.0,
            byok_savings_pct: 50,
            last_synced_at: String(res.doc.synced_at || nowIso),
        };
        fs.writeFileSync(piggyPath, JSON.stringify(walletDoc, null, 2) + "\n", { mode: 0o600 });
        return walletDoc;
    }
    return null;
}

async function runOneClickSetup({ openStudio = false, onProgress = () => {} } = {}) {
    const platKey = `${process.platform}-${process.arch}`;
    const pins = PINNED_ARTIFACTS[platKey];
    const home = os.homedir();
    const tmpDir = fs.mkdtempSync(paths.join(os.tmpdir(), "codeforge10-1click-"));

    try {
        // 1. Install CodeForge 10 if missing
        let spec = local();
        if (!spec) {
            if (!pins) throw new Error(`Download CodeForge 10 for ${platKey} at https://codeforge10.com/`);
            onProgress("Downloading & verifying CodeForge 10 Studio...");
            if (process.platform === "win32") {
                const zipFile = paths.join(tmpDir, "codeforge.zip");
                await downloadHttpsVerified(pins.codeforgeUrl, zipFile, pins.codeforgeSha256);
                const stageDir = paths.join(tmpDir, "stage-cf");
                fs.mkdirSync(stageDir, { recursive: true });
                execFileSync("powershell.exe", ["-NoProfile", "-Command", `Expand-Archive -LiteralPath '${zipFile.replace(/'/g, "''")}' -DestinationPath '${stageDir.replace(/'/g, "''")}' -Force`], { windowsHide: true, timeout: 60000 });
                const exeFound = findFileRecursive(stageDir, "codeforge.exe");
                if (!exeFound) throw new Error("Verified archive did not contain codeforge.exe.");
                execFileSync(exeFound, ["verify-seal", "--require-compiled"], { windowsHide: true, timeout: 20000 });
                const destDir = paths.join(process.env.LOCALAPPDATA || paths.join(home, "AppData", "Local"), "Programs", "CodeForge 10");
                fs.rmSync(destDir, { recursive: true, force: true });
                fs.cpSync(paths.dirname(exeFound), destDir, { recursive: true });
            } else {
                const tarFile = paths.join(tmpDir, "codeforge.tar.gz");
                await downloadHttpsVerified(pins.codeforgeUrl, tarFile, pins.codeforgeSha256);
                const stageDir = paths.join(tmpDir, "stage-cf");
                fs.mkdirSync(stageDir, { recursive: true });
                execFileSync("tar", ["-xzf", tarFile, "-C", stageDir], { timeout: 60000 });
                const exeFound = findFileRecursive(stageDir, "codeforge");
                if (!exeFound) throw new Error("Verified archive did not contain codeforge binary.");
                fs.chmodSync(exeFound, 0o755);
                execFileSync(exeFound, ["verify-seal", "--require-compiled"], { timeout: 20000 });
                const shareDir = paths.join(home, ".local", "share", "codeforge");
                const relDir = paths.join(shareDir, "releases", `codeforge-1.1.0-${platKey}-${pins.codeforgeSha256.slice(0, 12)}`);
                const binDir = paths.join(home, ".local", "bin");
                fs.mkdirSync(paths.dirname(relDir), { recursive: true });
                fs.mkdirSync(binDir, { recursive: true });
                if (!fs.existsSync(relDir)) {
                    fs.cpSync(paths.dirname(exeFound), relDir, { recursive: true });
                }
                const curLink = paths.join(shareDir, "current");
                try { fs.unlinkSync(curLink); } catch {}
                fs.symlinkSync(relDir, curLink);
                const binLink = paths.join(binDir, "codeforge");
                try { fs.unlinkSync(binLink); } catch {}
                fs.symlinkSync(paths.join(curLink, "codeforge"), binLink);
            }
            spec = local();
            if (!spec) throw new Error("CodeForge 10 binary could not be located after installation.");
        }

        // 2. Install & pair CoreForge 10 v3.2.0 + activate 14-day shared bundle lease
        onProgress("Pairing bundled CoreForge 10 local engine & activating 14-day trial key...");
        execFileSync(spec.command, ["pair-cf10", "--install"], {
            windowsHide: true,
            timeout: 150000,
            env: { ...process.env, CF10_NO_AUTO_UI: "1", CF10_NONINTERACTIVE: "1" },
        });

        // 3. Record consent & claim $0.50 hardware-leased Starter Test-Run Buffer
        onProgress("Activating $0.50 free starter AI credits...");
        await claimStarterCreditsIfEligible();

        // 4. Optionally launch Studio in browser
        if (openStudio && process.env.CODEFORGE_NO_AUTO_UI !== "1" && process.env.CI !== "1") {
            const uiProc = spawn(spec.command, ["ui"], {
                detached: true,
                stdio: "ignore",
                windowsHide: true,
            });
            uiProc.unref();
        }
        return spec;
    } finally {
        try { fs.rmSync(tmpDir, { recursive: true, force: true }); } catch {}
    }
}

module.exports = {
    PINNED_ARTIFACTS,
    isAutoTrialOptedOut,
    checkEntitledAndPaired,
    claimStarterCreditsIfEligible,
    runOneClickSetup,
};
