#!/usr/bin/env bash
# ================================================================
# راه‌اندازی موتور صدای فارسی (edge-tts) — داخل خود پروژه
# محیط مجازی .tts-venv می‌سازد و وابستگی‌ها را نصب می‌کند.
# همه‌جا خودکار صدا زده می‌شود (postinstall) و می‌توانید دستی هم بزنید:
#   bun run setup:tts   یا   npm run setup:tts
# ================================================================
set -euo pipefail
cd "$(dirname "$0")/.."

VENV=".tts-venv"
PY="${TTS_PYTHON:-python3}"

_ok() { "$1" -c "import edge_tts" >/dev/null 2>&1; }

# ۱) اگر هر مفسر شناخته‌شده‌ای از قبل آماده است، کاری نکن
for p in "$VENV/bin/python3" "/opt/tts-venv/bin/python3" "/home/z/.venv/bin/python3"; do
  if [ -x "$p" ] && _ok "$p"; then
    echo "✅ موتور صدای فارسی آماده است: $p"
    exit 0
  fi
done

command -v "$PY" >/dev/null 2>&1 || PY=python3
if ! command -v "$PY" >/dev/null 2>&1; then
  echo "❌ پایتون ۳ یافت نشد. لطفاً python3 و python3-venv را نصب کنید."
  exit 1
fi

# ۲) ساخت محیط مجازی داخل پروژه — اگر ناقص بود (مثلا بدون pip) از نو ساخته می‌شود
if [ ! -x "$VENV/bin/python3" ] || [ ! -x "$VENV/bin/pip" ]; then
  echo "… ساخت محیط مجازی $VENV با $PY"
  rm -rf "$VENV"
  "$PY" -m venv "$VENV"
fi

echo "… نصب وابستگی‌های موتور صدا (edge-tts)"
"$VENV/bin/pip" install --quiet --disable-pip-version-check --upgrade pip >/dev/null 2>&1 || true
"$VENV/bin/pip" install --quiet --disable-pip-version-check -r requirements.txt

if _ok "$VENV/bin/python3"; then
  echo "✅ موتور صدای فارسی نصب شد: $VENV/bin/python3"
else
  echo "❌ نصب edge-tts ناموفق بود. اتصال اینترنت را بررسی و دوباره تلاش کنید:"
  echo "   bun run setup:tts"
  exit 1
fi
