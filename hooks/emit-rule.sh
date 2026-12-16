#!/bin/sh
# Prints the always-on routing rule. Claude Code adds a SessionStart hook's stdout to context, including after
# compaction. Stays silent when the user's CLAUDE.md already carries the block, so the rule is never loaded twice.
MEM="${CLAUDE_CONFIG_DIR:-$HOME/.claude}/CLAUDE.md"
if [ -f "$MEM" ] && grep -q "BEGIN COREFORGE-CF10-INSTRUCTIONS" "$MEM"; then exit 0; fi
cat "$(dirname "$0")/../rules/cf10-rule.md"
