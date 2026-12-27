---
name: status
description: Show CoreForge 10 engine status. Only when the user asks.
disable-model-invocation: true
---

Call `cf10_multicore_status` with no arguments and report in four lines: engine version, whether the binary seal is valid, license or trial state and expiration, and the processor cores and graphics backend detected. If the tool is missing or the call fails, say the CoreForge 10 engine is not connected.
