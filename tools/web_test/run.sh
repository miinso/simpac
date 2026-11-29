#!/usr/bin/env bash
# runs node with every runfile argument turned into a real path.
# anything that is not a runfile passes through as is.
set -euo pipefail

# rootpath -> real path. symlink tree on linux/mac, manifest on windows
rloc() {
  local p="${1#./}" key
  case "$p" in
    external/*) key="${p#external/}" ;;
    ../*) key="${p#../}" ;;
    *) key="_main/$p" ;;
  esac
  if [ -f "${RUNFILES_DIR:-.}/$key" ]; then echo "${RUNFILES_DIR:-.}/$key"; return; fi
  if [ -f "$p" ]; then echo "$p"; return; fi
  if [ -f "${RUNFILES_MANIFEST_FILE:-}" ]; then
    local r
    r=$(awk -v k="$key" '$1 == k { sub(/^[^ ]+ /, ""); print; exit }' "$RUNFILES_MANIFEST_FILE")
    [ -n "$r" ] && [ -f "$r" ] && { echo "$r"; return; }
  fi
  echo "$1"
}

args=()
for a in "$@"; do args+=("$(rloc "$a")"); done
exec node "${args[@]}"
