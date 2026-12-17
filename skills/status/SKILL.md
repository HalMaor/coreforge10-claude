---
name: status
description: Show CoreForge 10 engine status (version, seal, license, hardware). Only when the user asks.
disable-model-invocation: true
---

Call `cf10_multicore_status` with no arguments and report in four lines: engine version, whether the binary seal is valid, license or trial state, and the CPU and GPU it found. If the tool is missing or the call fails, say the CoreForge 10 engine is not connected to Claude and that the plugin's homepage explains how to get it.
