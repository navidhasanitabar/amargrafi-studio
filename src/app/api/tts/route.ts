import { NextRequest, NextResponse } from "next/server";
import { spawn, spawnSync } from "node:child_process";
import { createHash } from "node:crypto";
import { existsSync, readFile } from "node:fs";
import { promisify } from "node:util";
import path from "node:path";

const readFileAsync = promisify(readFile);

/* ==================================================================
   مسیر تبدیل متن به گفتار (نریشن) — فقط سمت سرور
   صدای فارسی کامل با لحن درست: موتور عصبی مایکروسافت اِنج (fa-IR)
   - fa-dilara : بانو — طبیعی و گرم (پیش‌فرض)
   - fa-farid  : آقا — طبیعی
   موتور قبلی (z-ai) فقط صدای چینی داشت و متن فارسی را چینی می‌خواند؛
   به همین دلیل کامل با موتور فارسی جایگزین شد.
   ورودی: { text, voice?, speed? } — خروجی: فایل صوتی WAV
   ================================================================== */

export const runtime = "nodejs";

/* ---------- ریشه‌ی پروژه — سرور استندالون cwd را عوض می‌کند! ----------
   «node .next/standalone/server.js» ابتدا process.chdir را به پوشه‌ی
   .next/standalone انجام می‌دهد؛ پس مسیرهای نسبی باید از چند کاندیدا
   پیدا شوند (dev: خودِ پروژه؛ standalone: دو سطح بالاتر؛ داکر: /app). */
const SCRIPT_BASES = [
  process.env.TTS_ENGINE_DIR ?? "",
  process.cwd(),
  path.resolve(process.cwd(), ".."),
  path.resolve(process.cwd(), "..", ".."),
].filter((b) => b && b !== "");

function findScript(): string {
  for (const base of SCRIPT_BASES) {
    const p = path.join(base, "scripts", "tts_edge.py");
    if (existsSync(p)) return p;
  }
  return path.join(process.cwd(), "scripts", "tts_edge.py");
}

const SCRIPT = findScript();

/* ---------- انتخاب مفسر پایتون — اولین گزینه‌ای که edge-tts دارد ---------- */

const PY_CANDIDATES = [
  // محیط مجازی داخل پروژه (postinstall) — در هر کاندیدای ریشه پروژه
  ...SCRIPT_BASES.map((b) => path.join(b, ".tts-venv", "bin", "python3")),
  "/opt/tts-venv/bin/python3", // ایمیج داکر
  "/home/z/.venv/bin/python3", // محیط سندباکس
  "/usr/bin/python3",
  "python3",
];

let resolvedPython: string | null = null;

/** آیا این مفسر می‌تواند edge_tts را import کند؟ */
function canImportEdgeTts(py: string): boolean {
  try {
    const r = spawnSync(py, ["-c", "import edge_tts"], {
      timeout: 20_000,
      encoding: "utf8",
    });
    return r.status === 0;
  } catch {
    return false;
  }
}

function resolvePython(): string | null {
  if (resolvedPython && canImportEdgeTts(resolvedPython)) return resolvedPython;
  resolvedPython = null;
  for (const p of PY_CANDIDATES) {
    if (canImportEdgeTts(p)) {
      resolvedPython = p;
      return p;
    }
  }
  return null;
}

const SETUP_HINT =
  "موتور صدای فارسی (edge-tts) روی سرور نصب نیست. " +
  "یک‌بار دستور «npm run setup:tts» یا «bun run setup:tts» را در پوشه پروژه اجرا کنید " +
  "یا با داکر اجرا کنید: docker compose up -d --build";

/** صداهای فارسی موجود — شناسه‌های قدیمی چینی به صدای پیش‌فرض نگاشت می‌شوند */
const FA_VOICES: Record<string, string> = {
  "fa-dilara": "fa-dilara",
  "fa-farid": "fa-farid",
};

/* ---------- حافظه‌ی نهان درون‌پردازشی (متن یکسان دوباره ساخته نمی‌شود) ---------- */

interface CacheEntry {
  buf: Buffer;
  at: number;
}
const CACHE = new Map<string, CacheEntry>();
const CACHE_MAX = 48;
const CACHE_TTL_MS = 30 * 60 * 1000;

function cacheKey(text: string, voice: string, speed: number): string {
  return createHash("sha1").update(`${voice}|${speed}|${text}`).digest("hex");
}

function cachePut(key: string, buf: Buffer): void {
  if (CACHE.size >= CACHE_MAX) {
    const oldest = [...CACHE.entries()].sort((a, b) => a[1].at - b[1].at)[0];
    if (oldest) CACHE.delete(oldest[0]);
  }
  CACHE.set(key, { buf, at: Date.now() });
}

function cacheGet(key: string): Buffer | null {
  const e = CACHE.get(key);
  if (!e) return null;
  if (Date.now() - e.at > CACHE_TTL_MS) {
    CACHE.delete(key);
    return null;
  }
  e.at = Date.now();
  return e.buf;
}

/* ---------- فراخوانی موتور فارسی (اسکریپت پایتون) ---------- */

function runEngine(
  text: string,
  voice: string,
  speed: number,
  outFile: string
): Promise<void> {
  return new Promise((resolve, reject) => {
    const py = resolvePython();
    if (!py) {
      reject(new Error(SETUP_HINT));
      return;
    }
    const proc = spawn(py, [
      SCRIPT,
      "--text", text,
      "--voice", voice,
      "--speed", String(speed),
      "--out", outFile,
    ], { timeout: 120_000 });

    let stdout = "";
    let stderr = "";
    proc.stdout.on("data", (d) => { stdout += String(d); });
    proc.stderr.on("data", (d) => { stderr += String(d); });
    proc.on("error", (e) => reject(new Error(`اجرای موتور صدا ناموفق بود: ${e.message}`)));
    proc.on("close", (code) => {
      if (code === 0) {
        resolve();
        return;
      }
      let msg = `موتور صدا با کد ${code} متوقف شد`;
      try {
        const j = JSON.parse(stdout.trim().split("\n").pop() ?? "{}") as { error?: string };
        if (j?.error) msg = j.error;
      } catch {
        if (stderr.trim()) msg = stderr.trim().slice(-300);
      }
      reject(new Error(msg));
    });
  });
}

export async function POST(req: NextRequest) {
  try {
    const body = (await req.json()) as {
      text?: string;
      voice?: string;
      speed?: number;
    };
    const text = String(body.text ?? "").trim();
    if (!text) {
      return NextResponse.json({ error: "متن نریشن خالی است" }, { status: 400 });
    }

    // شناسه‌های قدیمی (چینی) هم به صدای فارسی نگاشت می‌شوند
    const voice = FA_VOICES[String(body.voice ?? "")] ?? "fa-dilara";
    const speedRaw = Number(body.speed ?? 0.9);
    const speed = Math.min(2, Math.max(0.5, Number.isFinite(speedRaw) ? speedRaw : 0.9));

    const key = cacheKey(text, voice, speed);
    const cached = cacheGet(key);
    if (cached) {
      return new NextResponse(new Uint8Array(cached), {
        status: 200,
        headers: {
          "Content-Type": "audio/wav",
          "Content-Length": String(cached.length),
          "X-TTS-Cache": "hit",
        },
      });
    }

    const outFile = path.join("/tmp", `tts-fa-${key}.wav`);
    await runEngine(text, voice, speed, outFile);
    const buf = await readFileAsync(outFile);

    cachePut(key, buf);
    return new NextResponse(new Uint8Array(buf), {
      status: 200,
      headers: {
        "Content-Type": "audio/wav",
        "Content-Length": String(buf.length),
        "X-TTS-Cache": "miss",
      },
    });
  } catch (error) {
    console.error("TTS API Error:", error);
    return NextResponse.json(
      {
        error:
          error instanceof Error
            ? error.message
            : "ساخت صدا ناموفق بود؛ چند لحظه بعد دوباره تلاش کنید",
      },
      { status: 500 }
    );
  }
}
