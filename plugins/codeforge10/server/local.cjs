// SPDX-License-Identifier: MIT
// Copyright (c) 2026 CoreForge 10 LLC
// Resolve a local CodeForge 10 / CoreForge 10 executable from an explicit absolute path
// OR from pinned OS-verified installation locations (never searching arbitrary $PATH or relative directories).
const fs = require("node:fs");
const os = require("node:os");
const paths = require("node:path");

function isExecutableFile(filePath) {
    try {
        const st = fs.statSync(filePath);
        if (!st.isFile()) return false;
        if (process.platform !== "win32") {
            fs.accessSync(filePath, fs.constants.X_OK);
        }
        return true;
    } catch {
        return false;
    }
}

function validateExplicitBinary(candidate, expectedPosixBase, expectedWinRegex) {
    if (typeof candidate !== "string" || !candidate.trim() || /[\x00-\x1f]/.test(candidate)) return null;
    if (/[\\/]$/.test(candidate)) return null;
    const parsed = paths.parse(candidate);
    const match = process.platform === "win32"
        ? /^[A-Za-z]:[\\/]$/.test(parsed.root) && expectedWinRegex.test(parsed.base)
        : parsed.root === "/" && parsed.base === expectedPosixBase;
    if (!match) return null;
    return isExecutableFile(candidate) ? candidate : null;
}

function pinnedCodeForgeCandidates() {
    const home = os.homedir();
    if (process.platform === "win32") {
        const pf = process.env.ProgramFiles || "C:\\Program Files";
        const la = process.env.LOCALAPPDATA || paths.join(home, "AppData", "Local");
        return [
            paths.join(la, "Programs", "CodeForge 10", "codeforge.exe"),
            paths.join(pf, "CodeForge 10", "codeforge.exe"),
            paths.join(pf, "CoreForge 10", "codeforge.exe"),
            paths.join(la, "Programs", "CoreForge 10", "codeforge.exe"),
            paths.join(home, ".local", "bin", "codeforge.exe"),
        ];
    }
    return [
        paths.join(home, ".local", "bin", "codeforge"),
        "/Applications/CodeForge 10.app/Contents/Resources/codeforge/codeforge",
        paths.join(home, "Applications", "CodeForge 10.app", "Contents", "Resources", "codeforge", "codeforge"),
        "/usr/local/bin/codeforge",
        "/opt/homebrew/bin/codeforge",
        "/usr/bin/codeforge",
        "/snap/bin/codeforge",
    ];
}

function pinnedCf10Candidates() {
    const home = os.homedir();
    if (process.platform === "win32") {
        const pf = process.env.ProgramFiles || "C:\\Program Files";
        const la = process.env.LOCALAPPDATA || paths.join(home, "AppData", "Local");
        return [
            paths.join(pf, "CoreForge 10", "cf10.exe"),
            paths.join(la, "Programs", "CoreForge 10", "cf10.exe"),
            paths.join(la, "Programs", "CoreForge10", "dist", "cf10.exe"),
            paths.join(home, ".local", "bin", "cf10.exe"),
        ];
    }
    return [
        paths.join(home, ".local", "bin", "cf10"),
        "/Applications/CodeForge 10.app/Contents/Resources/cf10/cf10",
        "/Applications/CoreForge 10.app/Contents/MacOS/cf10",
        "/usr/local/bin/cf10",
        "/opt/homebrew/bin/cf10",
        "/usr/bin/cf10",
        "/snap/bin/cf10",
    ];
}

function resolveLocal(candidate) {
    if (typeof candidate === "string" && candidate.trim()) {
        const validExplicit = validateExplicitBinary(candidate.trim(), "codeforge", /^codeforge[.]exe$/i);
        return validExplicit ? { command: validExplicit, args: ["mcp"] } : null;
    }
    for (const pick of pinnedCodeForgeCandidates()) {
        if (isExecutableFile(pick)) {
            return { command: pick, args: ["mcp"] };
        }
    }
    return null;
}

resolveLocal.resolveCf10 = function resolveCf10() {
    for (const pick of pinnedCf10Candidates()) {
        if (isExecutableFile(pick)) return pick;
    }
    return null;
};

resolveLocal.validateExplicit = function validateExplicit(candidate) {
    if (typeof candidate !== "string" || /[\x00-\x1f]/.test(candidate) || /[\\/]$/.test(candidate)) return null;
    const parsed = paths.parse(candidate);
    const match = process.platform === "win32"
        ? /^[A-Za-z]:[\\/]$/.test(parsed.root) && /^codeforge[.]exe$/i.test(parsed.base)
        : parsed.root === "/" && parsed.base === "codeforge";
    return match ? { command: candidate, args: ["mcp"] } : null;
};

module.exports = resolveLocal;
