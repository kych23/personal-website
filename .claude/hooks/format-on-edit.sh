#!/usr/bin/env bash
# PostToolUse hook: format the file Claude just edited with the project's Prettier.
# Never blocks Claude: any failure exits 0.
set -uo pipefail

file_path="$(jq -r '.tool_input.file_path // empty')"
[[ -z "$file_path" || ! -f "$file_path" ]] && exit 0

# Only format files inside this project.
case "$file_path" in
  "$CLAUDE_PROJECT_DIR"/*) ;;
  *) exit 0 ;;
esac

cd "$CLAUDE_PROJECT_DIR" && npx --no-install prettier --write --ignore-unknown "$file_path" >/dev/null 2>&1
exit 0
