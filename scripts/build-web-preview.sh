#!/usr/bin/env bash
# Builds the GitHub Pages web preview into ./preview.
# GitHub Pages refuses to publish any folder named node_modules, so bundled
# assets (fonts, icons) are moved to assets/nm and every reference rewritten.
set -euo pipefail
cd "$(dirname "$0")/.."
rm -rf preview
npx expo export --platform web --output-dir preview
if [ -d preview/assets/node_modules ]; then
  mv preview/assets/node_modules preview/assets/nm
  grep -rl "assets/node_modules/" preview --include=*.js --include=*.html | xargs -r sed -i 's#assets/node_modules/#assets/nm/#g'
fi
cp preview/index.html 404.html
