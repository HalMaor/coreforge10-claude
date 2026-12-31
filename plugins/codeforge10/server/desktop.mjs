// SPDX-License-Identifier: MIT
// Copyright (c) 2026 CoreForge 10 LLC
import { spawn } from "node:child_process";
import { once } from "node:events";
import local from "./local.cjs";
import bootstrap from "./bootstrap.cjs";

async function launch(selection) {
    const candidateArg = (selection[0] && selection[0] !== "--auto") ? selection[0] : "";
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
        stdio: [0, 1, 2], windowsHide: true, shell: false
    });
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
