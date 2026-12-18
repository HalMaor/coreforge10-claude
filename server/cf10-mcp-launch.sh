#!/bin/sh
# CoreForge 10 launcher for Claude. This package ships no engine code: it starts the separately installed,
# sealed engine and replaces itself with it (exec), so no extra process stays running.
# Order: CF10_AGENT_BIN, ~/.local/bin/cf10-agent, cf10-agent on PATH (2-tool connection, engine 3.0+);
# then CF10_MCP_BIN, ~/.local/bin/cf10-mcp, cf10-mcp on PATH (7-tool connection, older engines).
pick() {
  B="$1"; case "$B" in '${'*) B="" ;; esac
  if [ -n "$B" ] && [ -x "$B" ]; then echo "$B"; return 0; fi
  if [ -x "$HOME/.local/bin/$2" ]; then echo "$HOME/.local/bin/$2"; return 0; fi
  command -v "$2" 2>/dev/null && return 0
  return 1
}
BIN="$(pick "${CF10_AGENT_BIN:-}" cf10-agent)" || BIN="$(pick "${CF10_MCP_BIN:-}" cf10-mcp)" || BIN=""
if [ -z "$BIN" ]; then
  echo "CoreForge 10 engine not found (looked for cf10-agent, then cf10-mcp, in ~/.local/bin and on the PATH). Install CoreForge 10 from https://coreforge10.com first." >&2
  exit 127
fi
# Lets a long-running session pick up an engine upgrade without a restart: the engine re-starts itself in place
# when the cf10 that sits next to the binary started here points at a newer sealed version. It never moves to an
# older one, and a CF10_CANONICAL_BIN you set yourself is left alone.
if [ -z "${CF10_CANONICAL_BIN:-}" ]; then
  C="$(dirname "$BIN")/cf10"
  if [ -e "$C" ]; then CF10_CANONICAL_BIN="$C"; export CF10_CANONICAL_BIN; fi
fi
CF10_AGENT_CLIENT="${CF10_AGENT_CLIENT:-claude-code}"
export CF10_AGENT_CLIENT
exec "$BIN" "$@"
