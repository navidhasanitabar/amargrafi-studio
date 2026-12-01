#!/usr/bin/env node
/* ================================================================
   دانلود فونت‌های وزیرمتن (woff2) برای پوشه public/fonts
   - اگر فونت‌ها از قبل موجود باشند، کاری نمی‌کند (no-op).
   - بعد از clone کردن ریپو یا داخل Docker build خودکار صدا زده می‌شود.
   - منبع: بسته‌ی رسمی vazirmatn روی jsdelivr
     https://cdn.jsdelivr.net/npm/vazirmatn@33.0.3/fonts/webfonts/
   ================================================================ */
import { createWriteStream, existsSync, mkdirSync, statSync } from "node:fs";
import path from "node:path";
import { Readable } from "node:stream";
import { pipeline } from "node:stream/promises";
import { fileURLToPath } from "node:url";

const VERSION = "33.0.3";
const WEIGHTS = ["Regular", "Bold", "ExtraBold", "Black"];
const MIN_BYTES = 20_000; // فایل سالم حداقل ~۵۰ کیلوبایت است

const fontsDir = path.join(
  path.dirname(fileURLToPath(import.meta.url)),
  "..",
  "public",
  "fonts"
);

async function fetchOne(weight) {
  const dest = path.join(fontsDir, `Vazirmatn-${weight}.woff2`);
  if (existsSync(dest) && statSync(dest).size >= MIN_BYTES) {
    console.log(`فونت Vazirmatn-${weight} موجود است — رد شد`);
    return;
  }
  const url = `https://cdn.jsdelivr.net/npm/vazirmatn@${VERSION}/fonts/webfonts/Vazirmatn-${weight}.woff2`;
  console.log(`دانلود Vazirmatn-${weight} …`);
  const res = await fetch(url, { redirect: "follow" });
  if (!res.ok) {
    throw new Error(`دانلود فونت ناموفق بود (HTTP ${res.status}): ${url}`);
  }
  await pipeline(Readable.fromWeb(res.body), createWriteStream(dest));
  if (!existsSync(dest) || statSync(dest).size < MIN_BYTES) {
    throw new Error(`فایل فونت ${weight} ناقص دانلود شد`);
  }
  console.log(`Vazirmatn-${weight} دانلود شد`);
}

try {
  mkdirSync(fontsDir, { recursive: true });
  for (const w of WEIGHTS) {
    await fetchOne(w);
  }
  console.log("همه‌ی فونت‌ها آماده‌اند");
} catch (err) {
  console.error("خطا در آماده‌سازی فونت‌ها:", err instanceof Error ? err.message : err);
  console.error("اتصال اینترنت را بررسی و دوباره اجرا کنید:  node scripts/fetch-fonts.mjs");
  process.exit(1);
}
