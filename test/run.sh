#!/usr/bin/env bash
# Progressive verification harness.
#   run.sh <case.c> [input.txt]
# Builds the original and the obfuscated program, runs both, diffs stdout+stderr.
set -u

CORE_DIR="$(cd "$(dirname "$0")/.." && pwd)"
CLANG="${CLANG:-clang}"
CASE="$(realpath "$1")"
INPUT=""
[ -n "${2:-}" ] && INPUT="$(realpath "$2")"

ORIG_OUT="$(mktemp)"
OBF_OUT="$(mktemp)"
ORIG_BIN="$(mktemp)"
OBF_BIN="$(mktemp)"
OBF_C="$(mktemp --suffix=.c)"

echo "[harness] obfuscating $CASE ..."
# suppress the "Processing..." chatter, keep errors
node "$CORE_DIR/src/cli.js" "$CASE" -o "$OBF_C" 2>/tmp/pol.err
if [ $? -ne 0 ]; then
  echo "FAIL: polymerase errored"
  cat /tmp/pol.err
  exit 1
fi

run() {
  local bin="$1" out="$2"
  if [ -n "$INPUT" ]; then
    timeout 10 "$bin" <"$INPUT" >"$out" 2>&1
  else
    timeout 10 "$bin" >"$out" 2>&1
  fi
}

echo "[harness] building + running original"
$CLANG -std=gnu11 -O0 -w -lm "$CASE" -o "$ORIG_BIN" || { echo "FAIL: original does not compile"; exit 1; }
run "$ORIG_BIN" "$ORIG_OUT"

echo "[harness] building + running obfuscated"
$CLANG -std=gnu11 -O0 -w -lm "$OBF_C" -o "$OBF_BIN" || { echo "FAIL: obfuscated does not compile"; exit 1; }
run "$OBF_BIN" "$OBF_OUT"

if diff -q "$ORIG_OUT" "$OBF_OUT" >/dev/null; then
  echo "PASS: outputs identical"
  rm -f "$ORIG_OUT" "$OBF_OUT" "$ORIG_BIN" "$OBF_BIN" "$OBF_C"
else
  echo "FAIL: outputs differ"
  echo "--- original ---"; cat "$ORIG_OUT"
  echo "--- obfuscated ---"; cat "$OBF_OUT"
  exit 1
fi