---
name: setup
description: Explain how to get CodeForge 10 working with this plugin. Only when the user asks.
disable-model-invocation: true
---

Tell the user, in this order, and do not install or accept anything for them:

1. Check first: call `codeforge_status`. If it answers, CodeForge 10 is already working and no setup is needed.
2. Install it themselves (recommended): download CodeForge 10 from https://codeforge10.com and run the installer. It brings the CoreForge 10 engine with it. Then they restart Claude Code or run `/reload-plugins`.
3. Or let the connector do it: in `/plugin`, open the Installed tab, pick `codeforge10`, choose Configure, and turn on "Accept the CodeForge 10 terms and allow one-click setup". The connector's own "not installed" message calls this same switch 'Accept Terms & 1-Click Auto-Setup'. That option downloads and installs the app, records their acceptance of the terms at https://codeforge10.com/terms/ and starts the free trial, so they should read the terms before turning it on. It is their switch to flip, not yours.
4. If they installed the program in an unusual place, the same Configure screen has an optional program location.

Building needs AI model access: either CodeForge credits or their own provider keys, both managed inside the CodeForge 10 app. Never ask for a key in chat.
