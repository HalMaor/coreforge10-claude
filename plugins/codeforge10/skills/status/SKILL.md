---
name: status
description: Show CodeForge 10 status. Only when the user asks.
disable-model-invocation: true
---

Call `codeforge_status` with no arguments and report in four lines: the CodeForge 10 version and computer it found, whether the CoreForge 10 engine is paired and when that access ends, the credit balance, and which AI provider keys are connected (names only, never a key). If the tool is missing or the call fails, say CodeForge 10 is not installed or not activated and point to https://codeforge10.com and `/codeforge10:setup`.
