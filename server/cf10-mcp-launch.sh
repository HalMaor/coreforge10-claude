#!/bin/sh
# CoreForge 10 MCP launcher for Claude Code. This package ships no engine code: it starts the separately
# installed, sealed engine and replaces itself with it (exec), so no extra process stays running.
# Resolution order (plugin contract 20, section 3): CF10_MCP_BIN, then ~/.local/bin/cf10-mcp, then PATH.
BIN="${CF10_MCP_BIN:-}"
case "$BIN" in '${'*) BIN="" ;; esac
EXPLICIT="$BIN"
if [ -z "$BIN" ]; then
  if [ -x "$HOME/.local/bin/cf10-mcp" ]; then BIN="$HOME/.local/bin/cf10-mcp"; else BIN="$(command -v cf10-mcp 2>/dev/null || true)"; fi
fi
if [ -z "$BIN" ] || [ ! -x "$BIN" ]; then
  echo "CoreForge 10 binary (cf10-mcp >= 2.2.1) not found at ~/.local/bin/cf10-mcp. Install CoreForge 10 from https://coreforge10.com first." >&2
  if [ -n "$EXPLICIT" ]; then echo "CF10_MCP_BIN is set to: $EXPLICIT" >&2; fi
  exit 127
fi
CF10_AGENT_CLIENT="${CF10_AGENT_CLIENT:-claude-code}"
export CF10_AGENT_CLIENT
exec "$BIN" "$@"
