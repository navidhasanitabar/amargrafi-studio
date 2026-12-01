# ==================================================================
# موتور ریلز آماری — Next.js + موتور صدای فارسی (edge-tts + ffmpeg)
# اجرا:  docker compose up -d --build   →   http://localhost:3000
# ==================================================================

# ---------- مرحله ۱: گرفتن باینری bun (برای نصب دقیق با bun.lock) ----------
FROM oven/bun:1 AS bun

# ---------- مرحله اصلی ----------
FROM node:22-bookworm-slim

# باینری bun از مرحله قبل
COPY --from=bun /usr/local/bin/bun /usr/local/bin/bun

# ابزارهای سیستمی:
#  - ffmpeg : ادغام و پاک‌سازی قطعه‌های صوتی
#  - python3 + venv : موتور صدای فارسی (edge-tts)
#  - wget : healthcheck
RUN apt-get update && apt-get install -y --no-install-recommends \
      ffmpeg python3 python3-venv ca-certificates wget \
    && rm -rf /var/lib/apt/lists/*

# محیط مجازی موتور صدای فارسی (/opt/tts-venv)
COPY requirements.txt /tmp/requirements.txt
RUN python3 -m venv /opt/tts-venv \
    && /opt/tts-venv/bin/pip install --no-cache-dir --upgrade pip \
    && /opt/tts-venv/bin/pip install --no-cache-dir -r /tmp/requirements.txt \
    && rm -f /tmp/requirements.txt

WORKDIR /app

# نصب وابستگی‌ها — لایه‌ی کش‌شونده؛ postinstall اپ، /opt/tts-venv آماده را می‌بیند و رد می‌شود
# bun.lock به‌صورت فشرده‌ی تکه‌تکه ذخیره شده و اینجا بازسازی می‌شود
COPY package.json bun.lock.b64.aa bun.lock.b64.ab ./
RUN cat bun.lock.b64.aa bun.lock.b64.ab | base64 -d | gunzip > bun.lock \
    && rm bun.lock.b64.aa bun.lock.b64.ab
COPY scripts ./scripts
RUN bun install --frozen-lockfile

# کد پروژه + فونت‌ها + ساخت
COPY . .
ENV NEXT_TELEMETRY_DISABLED=1
# فونت‌های وزیرمتن اگر داخل کد نباشند دانلود می‌شوند (no-op اگر موجود باشند)
RUN node scripts/fetch-fonts.mjs \
    && bun run db:generate \
    && bun run build

# ---------- زمان اجرا ----------
ENV NODE_ENV=production \
    PORT=3000 \
    HOSTNAME=0.0.0.0 \
    DATABASE_URL=file:/app/db/custom.db

RUN mkdir -p /app/db
EXPOSE 3000

HEALTHCHECK --interval=30s --timeout=5s --start-period=25s --retries=5 \
  CMD wget -qO- http://127.0.0.1:3000/api >/dev/null 2>&1 || exit 1

CMD ["node", ".next/standalone/server.js"]
