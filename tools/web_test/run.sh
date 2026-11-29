#!/usr/bin/env bash
# runs a command with every runfile argument turned into a real path.
# rlocation comes from the launcher (use_bash_launcher). anything it does
# not know passes through as is.
set -euo pipefail

args=()
for a in "$@"; do
  r=$(rlocation "$a" 2>/dev/null || true)
  args+=("${r:-$a}")
done
exec "${args[@]}"
