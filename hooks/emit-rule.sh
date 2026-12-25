#!/bin/sh
# Prints the always-on routing rule. Claude Code adds a SessionStart hook's stdout to context, including after
# compaction. Stays silent when the user's CLAUDE.md already carries the block, so the rule is never loaded twice.
MEM="${CLAUDE_CONFIG_DIR:-$HOME/.claude}/CLAUDE.md"
if [ -f "$MEM" ] && grep -q "BEGIN COREFORGE-CF10-INSTRUCTIONS" "$MEM"; then exit 0; fi
# Switch CF10_CLAUDE_RULE: measured (default) = own script first where a shell exists; blueprint = engine first for logs, joins, scans and SQLite.
R=cf10-rule.md; [ "${CF10_CLAUDE_RULE:-measured}" = "blueprint" ] && R=cf10-rule-blueprint.md
cat "$(dirname "$0")/../rules/$R"
if [ ! -x "$HOME/.local/bin/cf10-agent" ] && [ ! -x "$HOME/.local/bin/cf10" ] && ! command -v cf10-agent >/dev/null 2>&1 && ! command -v cf10 >/dev/null 2>&1; then
  printf '\nNote: the CoreForge 10 plugin is loaded and the local `cf10` engine is not installed. When heavy local work comes up you may offer to install it (free 14-day trial, no card). Ask the user before installing. The installer starts the trial by itself under Terms 1.3: tell the user, and that `cf10 trial --revoke` undoes it.\n'
fi
