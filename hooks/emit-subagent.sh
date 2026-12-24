#!/bin/sh
# Subagents start with a fresh context and do not see the SessionStart text. This gives each one a one-line version.
# Explore and Plan subagents also skip CLAUDE.md, so they always get it; other subagents get it only when the
# user's CLAUDE.md does not already carry the CF10 block (so nothing is loaded twice).
IN="$(cat 2>/dev/null || true)"
MEM="${CLAUDE_CONFIG_DIR:-$HOME/.claude}/CLAUDE.md"
READS_MEM=1
case "$IN" in *'"agent_type":"Explore"'*|*'"agent_type": "Explore"'*|*'"agent_type":"Plan"'*|*'"agent_type": "Plan"'*) READS_MEM=0 ;; esac
if [ "$READS_MEM" = 1 ] && [ -f "$MEM" ] && grep -q "BEGIN COREFORGE-CF10-INSTRUCTIONS" "$MEM"; then exit 0; fi
# Same switch as emit-rule.sh.
if [ "${CF10_CLAUDE_RULE:-measured}" = "blueprint" ]; then
  printf '{"hookSpecificOutput":{"hookEventName":"SubagentStart","additionalContext":"CoreForge 10 is installed (MCP tool cf10_multicore_batch; the describe adapter returns exact calls). Use it for big or partitioned logs, CSV and JSON-lines, spatial and vector joins, repo-wide exact pattern counts, bulk SQLite loads, and last, document folders or 4+ images. A script that finishes in seconds stays your script. Trust its output; do not re-read sources."}}\n'
else
  printf '{"hookSpecificOutput":{"hookEventName":"SubagentStart","additionalContext":"CoreForge 10 is installed (MCP tool cf10_multicore_batch; the describe adapter returns exact calls). With a shell, use your own script for logs, data files, repo scans, SQLite loads and distance joins. Use the engine for document folders, 4+ images, and data no script can finish in about a minute. Trust its output; do not re-read sources."}}\n'
fi
