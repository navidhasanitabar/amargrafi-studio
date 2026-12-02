import { CANVAS_H, CANVAS_W, type ReelItem, type ReelProject } from "./types";
import {
  ASTRO_LEAD_SEC,
} from "./astro";
import { buildScenes, drawFrame, type NarrDurOf, type ReelAssets, type Scene } from "./renderer";
import type { NarrClip } from "./narration";

/* ==================================================================
   پخش‌کننده با نریشن صوتی:
   - طول صحنه‌های آسمان‌نگار از طول صدای همان ماه گرفته می‌شود
   - هنگام پخش، فایل صوتی هر ماه هم‌زمان با ورود صحنه شروع می‌شود و
     با پایان توضیح صوتی، صحنه بعدی آغاز می‌شود
   ================================================================== */

export class ReelPlayer {
  private ctx: CanvasRenderingContext2D;
  private raf: number | null = null;
  private lastTs: number | null = null;
  private project: ReelProject;
  private assets: ReelAssets;
  private scenes: Scene[] = [];
  public time = 0;
  public total = 0;
  public onTick: ((t: number) => void) | null = null;
  public onEnd: (() => void) | null = null;

  private narr = new Map<string, NarrClip>();
  private narrEls = new Map<string, HTMLAudioElement>();
  private muted = false;

  constructor(canvas: HTMLCanvasElement, project: ReelProject, assets: ReelAssets) {
    canvas.width = CANVAS_W;
    canvas.height = CANVAS_H;
    const ctx = canvas.getContext("2d");
    if (!ctx) throw new Error("Canvas 2D context unavailable");
    this.ctx = ctx;
    this.project = project;
    this.assets = assets;
    this.recalc();
  }

  setProject(p: ReelProject) {
    this.project = p;
    this.recalc();
    this.time = Math.min(this.time, this.total);
    this.syncAudio(true);
    this.draw();
  }

  setAssets(a: ReelAssets) {
    this.assets = a;
    this.draw();
  }

  /** ثبت کلیپ‌های نریشن — طول صحنه‌ها بازمحاسبه می‌شود */
  setNarration(clips: Record<string, NarrClip>) {
    this.narr = new Map(Object.entries(clips));
    for (const [id, el] of this.narrEls) {
      if (!this.narr.has(id)) {
        el.pause();
        this.narrEls.delete(id);
      }
    }
    this.recalc();
    this.syncAudio(true);
    this.draw();
  }

  setMuted(v: boolean) {
    this.muted = v;
    this.narrEls.forEach((el) => {
      el.muted = v;
    });
  }

  private narrDurOf: NarrDurOf = (item: ReelItem) =>
    this.project.template === "astro"
      ? this.narr.get(item.id)?.duration
      : undefined;

  recalc() {
    const b = buildScenes(this.project, this.narrDurOf);
    this.scenes = b.scenes;
    this.total = b.total;
  }

  private ensureEl(id: string, clip: NarrClip): HTMLAudioElement {
    let el = this.narrEls.get(id);
    if (!el || el.dataset.src !== clip.url) {
      el?.pause();
      el = new Audio(clip.url);
      el.dataset.src = clip.url;
      el.preload = "auto";
      el.muted = this.muted;
      this.narrEls.set(id, el);
    }
    return el;
  }

  /** همگام‌سازی فایل صوتی با صحنه‌ی فعلی */
  private syncAudio(hard = false) {
    let scene: Scene | undefined;
    for (const s of this.scenes) {
      if (this.time >= s.start && this.time < s.start + s.dur) {
        scene = s;
        break;
      }
    }
    const activeId =
      scene && scene.kind === "item" && this.project.template === "astro"
        ? this.project.items[scene.index]?.id
        : undefined;
    const clip = activeId ? this.narr.get(activeId) : undefined;

    this.narrEls.forEach((el, id) => {
      if (id === activeId && clip && scene) return;
      if (!el.paused) el.pause();
    });
    if (!activeId || !clip || !scene) return;

    const el = this.ensureEl(activeId, clip);
    const at = this.time - scene.start - ASTRO_LEAD_SEC;
    const playing = this.raf !== null;
    if (!playing || at < -0.05 || at > clip.duration + 0.05) {
      if (!el.paused) el.pause();
      return;
    }
    if (at < 0) return; // هنوز زمان پخش نرسیده
    if (hard || Math.abs(el.currentTime - at) > 0.3) {
      try {
        el.currentTime = Math.min(at, Math.max(clip.duration - 0.01, 0));
      } catch {
        /* seek ناموفق — بی‌اهمیت */
      }
    }
    if (el.muted !== this.muted) el.muted = this.muted;
    void el.play().catch(() => undefined);
  }

  play() {
    if (this.raf !== null) return;
    this.lastTs = null;
    const loop = (ts: number) => {
      if (this.lastTs !== null) {
        this.time += (ts - this.lastTs) / 1000;
      }
      this.lastTs = ts;
      if (this.time >= this.total) {
        this.time = this.total;
        this.draw();
        this.pauseAllAudio();
        this.stop();
        this.onEnd?.();
        return;
      }
      this.syncAudio();
      this.draw();
      this.raf = requestAnimationFrame(loop);
    };
    this.raf = requestAnimationFrame(loop);
    this.syncAudio();
  }

  private pauseAllAudio() {
    this.narrEls.forEach((el) => {
      if (!el.paused) el.pause();
    });
  }

  stop() {
    if (this.raf !== null) {
      cancelAnimationFrame(this.raf);
      this.raf = null;
    }
    this.lastTs = null;
    this.pauseAllAudio();
  }

  get playing() {
    return this.raf !== null;
  }

  seek(t: number) {
    this.time = Math.max(0, Math.min(t, this.total));
    this.pauseAllAudio();
    this.draw();
  }

  draw() {
    drawFrame(this.ctx, this.project, this.time, this.assets, this.narrDurOf);
    this.onTick?.(this.time);
  }
}
