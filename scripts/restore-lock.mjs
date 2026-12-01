#!/usr/bin/env node
/* ================================================================
   بازگرداندن bun.lock از قطعه‌های فشرده‌ی ریپو (bun.lock.b64.aa/.ab)
   - اگر bun.lock از قبل موجود باشد یا قطعه‌ها پیدا نشوند، هیچ‌کاری نمی‌کند.
   - به‌صورت preinstall خودکار صدا زده می‌شود تا نصب محلی هم دقیقاً
     همان نسخه‌های قفل‌شده را نصب کند (مثل داکر).
   ================================================================ */
import { existsSync, readFileSync, writeFileSync } from "node:fs";
import { gunzipSync } from "node:zlib";
import path from "node:path";
import { fileURLToPath } from "node:url";

const root = path.join(path.dirname(fileURLToPath(import.meta.url)), "..");
const lockPath = path.join(root, "bun.lock");

if (existsSync(lockPath)) process.exit(0);

const parts = ["aa", "ab"].map((s) => path.join(root, `bun.lock.b64.${s}`));
if (!parts.every((p) => existsSync(p))) process.exit(0);

try {
  const b64 = parts.map((p) => readFileSync(p, "utf8")).join("").trim();
  writeFileSync(lockPath, gunzipSync(Buffer.from(b64, "base64")));
  console.log("bun.lock از قطعه‌های فشرده بازسازی شد");
} catch (err) {
  console.warn("بازسازی bun.lock ناموفق بود (بی‌خطر — نصب ادامه می‌یابد):",
    err instanceof Error ? err.message : err);
}
