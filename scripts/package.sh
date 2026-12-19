#!/usr/bin/env bash
set -euo pipefail

ROOT="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
cd "$ROOT"

unset ELECTRON_RUN_AS_NODE

PACKAGER=""
for candidate in "$ROOT/node_modules/.bin/electron-packager" "$ROOT/../node_modules/.bin/electron-packager"; do
  if [[ -x "$candidate" ]]; then
    PACKAGER="$candidate"
    break
  fi
done
if [[ -z "$PACKAGER" ]]; then
  echo "缺少 electron-packager，请先在项目目录运行 npm install。" >&2
  exit 1
fi
if ! command -v node >/dev/null 2>&1; then
  echo "缺少 Node.js，请先安装 Node.js 18 或更高版本。" >&2
  exit 1
fi

if [[ ! -f "$ROOT/assets/icon.icns" ]]; then
  echo "缺少 assets/icon.icns，请先运行 python3 scripts/make_icons.py 并生成图标。" >&2
  exit 1
fi

rm -rf "$ROOT/dist/剧集进度板-darwin-arm64" "$ROOT/dist/剧集进度板.app"

"$PACKAGER" "$ROOT" 剧集进度板 \
  --platform=darwin \
  --arch=arm64 \
  --out="$ROOT/dist" \
  --overwrite \
  --asar \
  --icon="$ROOT/assets/icon.icns" \
  --app-bundle-id=com.episodeboard.desktop \
  --app-version=1.0.0 \
  --app-category-type=public.app-category.productivity \
  --electron-version=45.2.2 \
  --ignore="^/(dist|scripts|docs|README\.md|assets/icon\.iconset)"

BUILT_APP="$ROOT/dist/剧集进度板-darwin-arm64/剧集进度板.app"
APP="$ROOT/dist/剧集进度板.app"
rm -rf "$APP"
mv "$BUILT_APP" "$APP"
rmdir "$ROOT/dist/剧集进度板-darwin-arm64" 2>/dev/null || true

# electron-packager 19 can miss the .icns file; install it explicitly.
cp "$ROOT/assets/icon.icns" "$APP/Contents/Resources/icon.icns"
plutil -replace CFBundleIconFile -string "icon.icns" "$APP/Contents/Info.plist"
plutil -replace CFBundleDisplayName -string "剧集进度板" "$APP/Contents/Info.plist"
plutil -replace CFBundleName -string "剧集进度板" "$APP/Contents/Info.plist"

# Locally built, not notarized: let it open on this Mac without a quarantine prompt.
xattr -cr "$APP"

# Electron's bundle is linker-signed; editing Info.plist and the icon invalidates
# that signature. Re-sign ad-hoc so LaunchServices accepts the bundle.
codesign --force --deep --sign - --timestamp=none "$APP"
codesign --verify --deep --strict "$APP"

echo
echo "打包完成：$APP"
du -sh "$APP"
