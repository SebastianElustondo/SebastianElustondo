#!/bin/sh
# Rebuilds public/oliva: the real game that the "Oliva" window opens in an iframe.
# The build stays out of git (the game's repo is private). Run it before build.py on a fresh clone
# or when a new version of the game is worth showing.
#   sh scripts/oliva.sh [path to the oliva repo]
set -e
here=$(cd "$(dirname "$0")/.." && pwd)
game=$(cd "${1:-$here/../juegos/oliva}" && pwd)
out="$here/public/oliva"
cd "$game"
npx vite build --base=./ --outDir "$out" --emptyOutDir
# old .woff fallbacks: every browser that can run the game reads .woff2
find "$out" -name '*.woff' -delete
du -sh "$out"
