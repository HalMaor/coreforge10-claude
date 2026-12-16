#!/bin/sh
# Subagents start with a fresh context and do not see the SessionStart text. This gives each one a one-line version.
# Explore and Plan subagents also skip CLAUDE.md, so they always get it; other subagents get it only when the
# user's CLAUDE.md does not already carry the CF10 block (so nothing is loaded twice).
IN="$(cat 2>/dev/null || true)"
MEM="${CLAUDE_CONFIG_DIR:-$HOME/.claude}/CLAUDE.md"
READS_MEM=1
case "$IN" in *'"agent_type":"Explore"'*|*'"agent_type": "Explore"'*|*'"agent_type":"Plan"'*|*'"agent_type": "Plan"'*) READS_MEM=0 ;; esac
if [ "$READS_MEM" = 1 ] && [ -f "$MEM" ] && grep -q "BEGIN COREFORGE-CF10-INSTRUCTIONS" "$MEM"; then exit 0; fi
SKILL="$(cd "$(dirname "$0")/.." && pwd)/skills/coreforge-cf10/SKILL.md"
printf '{"hookSpecificOutput":{"hookEventName":"SubagentStart","additionalContext":"CoreForge 10 is installed (MCP tool cf10_multicore_batch). Use it only for: text from 4+ images (gpu_vision_ocr) and 6+ saved web pages to a contacts file (document_chunk_extract). Read %s first for the exact call. Everything else stays with your own tools."}}\n' "$SKILL"
