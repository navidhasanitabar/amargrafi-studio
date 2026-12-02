import { CANVAS_H, CANVAS_W, type ReelItem, type ReelProject } from "./types";
import {
  ASTRO_LEAD_SEC,
} from "./astro";
import { buildScenes, drawFrame, type NarrDurOf, type ReelAssets, type Scene } from "./renderer";
import type { NarrClip } from "./narration";

function pickMime(): string {
  const candidates = [
    'video/mp4;codecs="avc1.42E01E,mp4a.40.2"',
    "video/mp4;codecs=avc1",
    "video/mp4",
    "video/webm;codecs=vp9,opus",
    "video/webm;codecs=vp8,opus",
    "video/webm",
  ];
  if (typeof MediaRecorder === "undefined") return "video/webm";
  for (const c of candidates) {
    if (MediaRecorder.isTypeSupported(c)) return c;
  }
  return "video/webm";
}

export interface RecordResult {
  blob: Blob;
  ext: "mp4" | "webm";
}

export interface RecordOptions {
  musicFile?: File | null;
  withMusic?: boolean;
  /** کلیپ‌های نریشن — با صدا وارد ویدیو می‌شوند و هم‌زمان پخش می‌شوند */
  narrClips?: Record<string, NarrClip>;
  onProgress?: (p: number) => void;
  signal?: { cancelled: boolean };
}

/** پخش زمان‌محور پروژه روی بوم و ضبط همزمان آن به ویدیو */
export async function recordReel(
  canvas: HTMLCanvasElement,
  project: ReelProject,
  assets: ReelAssets,
  opts: RecordOptions = {}
): Promise<RecordResult> {
  const narrDurOf: NarrDurOf =
    project.template === "astro" && opts.narrClips
      ? (item: ReelItem) => opts.narrClips?.[item.id]?.duration
      : () => undefined;
  const { scenes, total } = buildScenes(project, narrDurOf);
  const fps = 30;
  const stream = canvas.captureStream(fps);

  let audioCtx: AudioContext | null = null;
  let audioEl: HTMLAudioElement | null = null;
  if (opts.musicFile && opts.withMusic) {
    try {
      audioEl = new Audio();
      audioEl.src = URL.createObjectURL(opts.musicFile);
      audioEl.loop = true;
      audioCtx = new AudioContext();
      const src = audioCtx.createMediaElementSource(audioEl);
      const dest = audioCtx.createMediaStreamDestination();
      src.connect(dest);
      dest.stream.getAudioTracks().forEach((tr) => stream.addTrack(tr));
      await audioCtx.resume();
      await audioEl.play();
    } catch {
      audioEl = null;
      audioCtx = null;
    }
  }

  /* ---------- نریشن: عناصر صوتی وارد جریان ضبط ---------- */
  let narrCtx: AudioContext | null = null;
  const narrEls = new Map<string, HTMLAudioElement>();
  const narrClips = opts.narrClips ?? {};
  if (project.template === "astro" && Object.keys(narrClips).length > 0) {
    try {
      narrCtx = new AudioContext();
      const dest = narrCtx.createMediaStreamDestination();
      dest.stream.getAudioTracks().forEach((tr) => stream.addTrack(tr));
      for (const [id, clip] of Object.entries(narrClips)) {
        const el = new Audio(clip.url);
        el.preload = "auto";
        const src = narrCtx.createMediaElementSource(el);
        src.connect(dest);
        narrEls.set(id, el);
      }
      await narrCtx.resume();
    } catch {
      narrEls.clear();
      narrCtx = null;
    }
  }

  const mimeType = pickMime();
  const recorder = new MediaRecorder(stream, {
    mimeType,
    videoBitsPerSecond: 9_000_000,
    audioBitsPerSecond: 128_000,
  });
  const chunks: BlobPart[] = [];
  recorder.ondataavailable = (e) => {
    if (e.data.size > 0) chunks.push(e.data);
  };

  const ctx = canvas.getContext("2d");
  if (!ctx) throw new Error("Canvas context unavailable");

  const done = new Promise<Blob>((resolve) => {
    recorder.onstop = () => resolve(new Blob(chunks, { type: mimeType }));
  });

  /** مدیریت شروع/پایان صدای هر صحنه حین ضبط */
  let lastNarrId: string | null = null;
  const tickNarration = (t: number) => {
    let scene: Scene | undefined;
    for (const s of scenes) {
      if (t >= s.start && t < s.start + s.dur) {
        scene = s;
        break;
      }
    }
    const activeId =
      scene && scene.kind === "item" && project.template === "astro"
        ? project.items[scene.index]?.id ?? null
        : null;
    if (activeId !== lastNarrId) {
      const prev = lastNarrId ? narrEls.get(lastNarrId) : undefined;
      if (prev) prev.pause();
      lastNarrId = activeId;
      if (activeId) {
        const el = narrEls.get(activeId);
        if (el) {
          const k = t - (scene?.start ?? 0) - ASTRO_LEAD_SEC;
          try {
            el.currentTime = Math.max(0, k);
          } catch {
            /* ignore */
          }
          void el.play().catch(() => undefined);
        }
      }
    }
  };

  recorder.start(250);
  const startTs = await new Promise<number>((r) =>
    requestAnimationFrame(r)
  );

  await new Promise<void>((resolve) => {
    const loop = (ts: number) => {
      const t = (ts - startTs) / 1000;
      if (opts.signal?.cancelled) {
        resolve();
        return;
      }
      const tt = Math.min(t, total);
      drawFrame(ctx, project, tt, assets, narrDurOf);
      tickNarration(tt);
      opts.onProgress?.(tt / total);
      if (t >= total + 0.15) {
        resolve();
        return;
      }
      requestAnimationFrame(loop);
    };
    requestAnimationFrame(loop);
  });

  recorder.stop();
  const blob = await done;

  audioEl?.pause();
  audioEl = null;
  await audioCtx?.close();
  narrEls.forEach((el) => el.pause());
  narrEls.clear();
  await narrCtx?.close();

  stream.getTracks().forEach((tr) => tr.stop());
  const ext: "mp4" | "webm" = mimeType.includes("mp4") ? "mp4" : "webm";
  return { blob, ext };
}

/** خروجی PNG از یک لحظه مشخص زمانی */
export function renderFrameToBlob(
  project: ReelProject,
  assets: ReelAssets,
  t: number,
  narrDurOf?: NarrDurOf
): Promise<Blob | null> {
  const canvas = document.createElement("canvas");
  canvas.width = CANVAS_W;
  canvas.height = CANVAS_H;
  const ctx = canvas.getContext("2d");
  if (!ctx) return Promise.resolve(null);
  drawFrame(ctx, project, t, assets, narrDurOf);
  return new Promise((resolve) => canvas.toBlob((b) => resolve(b), "image/png"));
}
