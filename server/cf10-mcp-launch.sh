#!/bin/sh
set -eu
BASE=$(CDPATH= cd -- "$(dirname -- "$0")" && pwd)
export CF10_AGENT_CLIENT=claude-code
exec python3 "$BASE/cf10_mcp_bridge.py"
