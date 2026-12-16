---
name: status
description: Show CoreForge 10 engine status (version, seal, license, hardware). Only when the user asks.
disable-model-invocation: true
---

Run these and report in four lines: engine version, whether the binary seal is valid, license or trial state, and the CPU/GPU found.

```bash
~/.local/bin/cf10 verify-seal --require-compiled; ~/.local/bin/cf10 license-status; ~/.local/bin/cf10 autosize
```

If the command is not found, say the CoreForge 10 engine is not installed and point to https://coreforge10.com.
