/* ==================================================================
   نریشن صوتی — سمت مرورگر
   ساخت صدا از طریق /api/tts، خواندن طول فایل با decodeAudioData و
   نگهداری وضعیت هر آیتم (idle / loading / ready / error).
   ================================================================== */

export interface NarrClip {
  url: string;
  duration: number;
}

export interface NarrStatus {
  status: "idle" | "loading" | "ready" | "error";
  url?: string;
  duration?: number;
  error?: string;
}

export type NarrState = Record<string, NarrStatus>;

/** طول دقیق فایل صوتی با Web Audio */
export async function decodeDuration(blob: Blob): Promise<number> {
  const arr = await blob.arrayBuffer();
  const Ctx =
    window.AudioContext ??
    (window as unknown as { webkitAudioContext?: typeof AudioContext })
      .webkitAudioContext;
  if (!Ctx) throw new Error("Web Audio در این مرورگر پشتیبانی نمی‌شود");
  const ctx = new Ctx();
  try {
    const buf = await ctx.decodeAudioData(arr.slice(0));
    return buf.duration;
  } finally {
    void ctx.close();
  }
}

export interface SynthResult {
  blob: Blob;
  url: string;
  duration: number;
}

/** تولید صدا از متن — مسیر سرور z-ai-web-dev-sdk */
export async function synthesize(
  text: string,
  voice: string,
  speed: number
): Promise<SynthResult> {
  const res = await fetch("/api/tts", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ text, voice, speed, format: "wav" }),
  });
  if (!res.ok) {
    let msg = "ساخت صدا ناموفق بود";
    try {
      const j = (await res.json()) as { error?: string };
      if (j?.error) msg = j.error;
    } catch {
      /* ignore */
    }
    throw new Error(msg);
  }
  const blob = await res.blob();
  const duration = await decodeDuration(blob);
  const url = URL.createObjectURL(blob);
  return { blob, url, duration };
}

/** فقط وضعیت‌های آماده → نگاشت شناسه به کلیپ */
export function readyClips(state: NarrState): Record<string, NarrClip> {
  const out: Record<string, NarrClip> = {};
  for (const [id, st] of Object.entries(state)) {
    if (st.status === "ready" && st.url && st.duration) {
      out[id] = { url: st.url, duration: st.duration };
    }
  }
  return out;
}
