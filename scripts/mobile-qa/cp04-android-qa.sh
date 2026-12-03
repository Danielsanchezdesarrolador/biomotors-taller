#!/usr/bin/env bash
set -euo pipefail
repo=$(cd "$(dirname "${BASH_SOURCE[0]}")/../.." && pwd)
if [[ "${1:-}" == --check ]]; then
  exec python3 "$repo/scripts/mobile-qa/cp04-android-check.py"
fi
if [[ "${1:-}" == --plan ]]; then
  printf '%s\n' 'Perfil cp04-physical-qa, paquete cl.bytetorque.qa.cp04, gateway 127.0.0.1 mediante adb reverse y PDF local.' \
    'La generación requiere --build-authorized, espacio de salida nuevo, EAS local y autorización independiente.'
  exit
fi
[[ "${1:-}" == --build-authorized && $# == 2 ]] || exit 64
target=$(realpath -m "$2")
[[ "$target" != "$repo"/* && "$target" == *.apk && ! -e "$target" && -d "$(dirname "$target")" ]] || exit 64
[[ "${EXPO_PUBLIC_BT_ANDROID_LAB_URL:-}" =~ ^http://127\.0\.0\.1:[1-9][0-9]{3,4}$ ]] || exit 64
[[ "${EXPO_PUBLIC_BT_ANDROID_LAB_PUBLISHABLE_KEY:-}" =~ ^sb_publishable_[A-Za-z0-9_-]{16,}$ ]] || exit 64
python3 "$repo/scripts/mobile-qa/cp04-android-check.py"
cd "$repo/apps/android"
export EXPO_NO_TELEMETRY=1
npx --no-install eas build --platform android --local --non-interactive --profile cp04-physical-qa --output "$target"
sha256sum "$target"
