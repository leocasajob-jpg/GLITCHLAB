#!/usr/bin/env bash
# Builds and installs the pinned, audited RTK (Apache-2.0 "oss" edition, no BUSL engine,
# telemetry compiled out) to ~/.local/bin/rtk. Built from source because the cloud
# proxy blocks GitHub release downloads; git clone and crates.io are allowed.
# Safe to run repeatedly: a lock stops parallel builds, and the build cache is reused.
set -euo pipefail
RTK_TAG=v1.3.0
RTK_SHA=b3693b49c56ce2bf8d6529600a8a586345a6f226   # audited commit for v1.3.0
BIN="$HOME/.local/bin/rtk"
CACHE="${XDG_CACHE_HOME:-$HOME/.cache}/glitchlab-rtk"
LOCK="$CACHE.lock"

if [ -x "$BIN" ] && "$BIN" --version 2>/dev/null | grep -qx "rtk ${RTK_TAG#v}"; then
	echo "rtk ${RTK_TAG#v} already installed"; exit 0
fi
command -v cargo >/dev/null || { echo "install-rtk: cargo not found; RTK stays off (commands run uncompressed)"; exit 0; }
mkdir -p "$(dirname "$CACHE")"
if ! mkdir "$LOCK" 2>/dev/null; then
	# A lock older than 20 min is from a dead build.
	if [ -n "$(find "$LOCK" -maxdepth 0 -mmin +20 2>/dev/null)" ]; then rm -rf "$LOCK"; mkdir "$LOCK"; else echo "install-rtk: build already running"; exit 0; fi
fi
trap 'rm -rf "$LOCK"' EXIT

[ -f /root/.ccr/ca-bundle.crt ] && export CARGO_HTTP_CAINFO=/root/.ccr/ca-bundle.crt
if [ ! -d "$CACHE/src/.git" ]; then
	rm -rf "$CACHE/src"
	git -c advice.detachedHead=false clone -q --depth 1 --branch "$RTK_TAG" https://github.com/rtk-ai/rtk "$CACHE/src"
fi
got=$(git -C "$CACHE/src" rev-parse HEAD)
[ "$got" = "$RTK_SHA" ] || { echo "install-rtk: $RTK_TAG resolves to $got, expected $RTK_SHA; refusing to build"; rm -rf "$CACHE/src"; exit 1; }

start=$(date +%s)
CARGO_TARGET_DIR="$CACHE/target" nice -n 10 cargo build -q --release --locked --no-default-features --bin rtk --manifest-path "$CACHE/src/Cargo.toml"
mkdir -p "$(dirname "$BIN")"
install -m 755 "$CACHE/target/release/rtk" "$BIN.tmp" && mv -f "$BIN.tmp" "$BIN"
echo "installed $("$BIN" --version) to $BIN in $(( $(date +%s) - start ))s"
