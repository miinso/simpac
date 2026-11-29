#!/usr/bin/env bash
# resolve runfiles, then hand everything to node.
# args: <test.mjs> <chrome> <browser.mjs> <host.html> <worker-bridge.js> <main.wasm> [extra...]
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
    r=$(grep -m1 "^$key " "$RUNFILES_MANIFEST_FILE" | cut -d' ' -f2-)
    [ -n "$r" ] && [ -f "$r" ] && { echo "$r"; return; }
  fi
  echo "not in runfiles: $1" >&2
  exit 1
}

TEST=$(rloc "$1"); CHROME=$(rloc "$2"); HARNESS=$(rloc "$3"); HOST=$(rloc "$4"); BRIDGE=$(rloc "$5")
# wasm_cc_binary names main.wasm as its output. the js loader sits next to it
APP=$(rloc "${6%.wasm}.js")
shift 6

exec node "$TEST" "$HARNESS" "$CHROME" "$HOST" "$BRIDGE" "$APP" "$@"
