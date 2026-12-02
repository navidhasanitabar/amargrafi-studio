import {
  BASE_UNIT_NAME,
  formatCount,
  getUnit,
  objectsOf,
  roundCount,
  suggestComparisons,
  type RefObject,
  type UnitDef,
} from "./compare";
import { faText } from "./persian";

/* ==================================================================
   قالب «متن + مقایسه درج‌شده»
   کاربر بخشی از متن را که عدد دارد انتخاب می‌کند، آن را به‌صورت
   «چیپ مقایسه» علامت می‌زند و از منو مشخص می‌کند «چه تعداد از چه
   چیزی». در پخش، هر چیپ به‌نوبت به یک کارت انیمیشنی ارجاع داده
   می‌شود (پیکتوگرام / نوار درصدی / عدد بزرگ).
   ================================================================== */

const MARKER_RE = /⟦cmp:([^⟧\s]+)⟧/g;

/* ---------------- قطعه‌بندی متن ---------------- */

export type StorySeg =
  | { kind: "text"; content: string }
  | { kind: "cmp"; content: string };

/** متن با نشانه‌ها را به قطعه‌های متن/چیپ می‌شکند */
export function tokenizeStory(text: string): StorySeg[] {
  const segs: StorySeg[] = [];
  const re = new RegExp(MARKER_RE.source, "g");
  let last = 0;
  let m: RegExpExecArray | null;
  while ((m = re.exec(text))) {
    if (m.index > last) {
      segs.push({ kind: "text", content: text.slice(last, m.index) });
    }
    segs.push({ kind: "cmp", content: m[1] });
    last = m.index + m[0].length;
  }
  if (last < text.length) {
    segs.push({ kind: "text", content: text.slice(last) });
  }
  return segs;
}

/** شناسه‌های نشانه‌ی موجود در متن */
export function usedCmpIds(text: string): string[] {
  const ids: string[] = [];
  const re = new RegExp(MARKER_RE.source, "g");
  let m: RegExpExecArray | null;
  while ((m = re.exec(text))) ids.push(m[1]);
  return ids;
}

/** حذف نشانه‌های بی‌صاحب (وقتی کاربر نشانه را از متن پاک کرده) */
export function pruneCompares<T extends { id: string }>(
  text: string,
  comps: T[] | undefined
): T[] {
  const used = new Set(usedCmpIds(text));
  return (comps ?? []).filter((c) => used.has(c.id));
}

/* ---------------- تشخیص عدد و واحد از متن انتخاب‌شده ---------------- */

/** نام‌های رایج واحد به شناسه‌ی کتابخانه — ترتیب مهم است (بلندتر اول) */
const UNIT_ALIASES: Array<[string, string]> = [
  ["کیلومتر مربع", "km2"],
  ["کیلومترمربع", "km2"],
  ["km²", "km2"],
  ["km2", "km2"],
  ["متر مربع", "m2"],
  ["مترمربع", "m2"],
  ["م²", "m2"],
  ["m2", "m2"],
  ["کیلووات‌ساعت", "kwh"],
  ["کیلووات ساعت", "kwh"],
  ["مگاوات‌ساعت", "mwh"],
  ["مگاوات ساعت", "mwh"],
  ["گیگاوات‌ساعت", "gwh"],
  ["تراوات‌ساعت", "twh"],
  ["کیلومتر بر ساعت", "kmh"],
  ["متر بر ثانیه", "ms"],
  ["مایل دریایی", "nautical"],
  ["تن نفت معادل", "toe"],
  ["میلی‌متر", "mm"],
  ["سانتی‌متر", "cm"],
  ["کیلومتر", "km"],
  ["کیلوگرم", "kg"],
  ["کیلوبایت", "kb"],
  ["مگابایت", "mb"],
  ["گیگابایت", "gb"],
  ["ترابایت", "tb"],
  ["پتابایت", "pb"],
  ["میلی‌لیتر", "ml"],
  ["متر مکعب", "m3"],
  ["مترمکعب", "m3"],
  ["کیلوکالری", "kcal"],
  ["هکتار", "hectare"],
  ["دونم", "donum"],
  ["اَکر", "acre"],
  ["اکر", "acre"],
  ["قیراط", "carat"],
  ["گرم", "g"],
  ["پوند", "pond"],
  ["لیتر", "l"],
  ["گالن", "gallon"],
  ["بشکه", "barrel"],
  ["ژول", "j"],
  ["بایت", "byte"],
  ["ثانیه", "sec"],
  ["دقیقه", "min"],
  ["ساعت", "hour"],
  ["هفته", "week"],
  ["ماه", "month"],
  ["سال", "year"],
  ["روز", "day"],
  ["نفر", "person"],
  ["دلار", "usd"],
  ["مایل", "mile"],
  ["متر", "m"],
  ["تن", "ton"],
  ["کیلو", "kg"],
  ["گیگ", "gb"],
  ["مگ", "mb"],
];

function guessUnitId(raw: string): string | null {
  const s = raw.replace(/\u200c/g, ""); // نیم‌فاصله را بردار تا جست‌وجو ساده شود
  const sorted = [...UNIT_ALIASES].sort((a, b) => b[0].length - a[0].length);
  for (const [alias, id] of sorted) {
    if (s.includes(alias.replace(/\u200c/g, ""))) return id;
  }
  return null;
}

const FA_DIGITS = "۰۱۲۳۴۵۶۷۸۹";
const AR_DIGITS = "٠١٢٣٤٥٦٧٨٩";

export interface ParsedQuantity {
  value: number;
  unitId: string | null;
}

/**
 * از متن انتخاب‌شده (مثل «۲۰ هکتار» یا «۳ میلیون تن») عدد و واحد
 * را بیرون می‌کشد. اگر واحد شناخته نشد مقدار درست است و واحد null.
 */
export function parseQuantity(raw: string): ParsedQuantity | null {
  const s = raw
    .replace(/[۰-۹]/g, (d) => String(FA_DIGITS.indexOf(d)))
    .replace(/[٠-٩]/g, (d) => String(AR_DIGITS.indexOf(d)));
  const mag = s.includes("میلیارد")
    ? 1e9
    : s.includes("میلیون")
      ? 1e6
      : s.includes("هزار")
        ? 1e3
        : 1;
  const numMatch = s
    .replace(/[٬,]/g, "")
    .replace(/٫/g, ".")
    .match(/\d+(?:\.\d+)?/);
  if (!numMatch) return null;
  const plain = parseFloat(numMatch[0]);
  const unitId = guessUnitId(raw);

  // واحد با مضربِ نام‌گذاری‌شده‌ی بهتر جایگزین می‌شود
  if (mag > 1 && unitId === "ton") {
    return { value: plain, unitId: mag === 1e3 ? "kton" : mag === 1e6 ? "mton" : "ton" };
  }
  if (mag > 1 && unitId === "usd") {
    return {
      value: plain,
      unitId: mag === 1e3 ? "kusd" : mag === 1e6 ? "musd" : "busd",
    };
  }
  return { value: plain * mag, unitId };
}

/* ---------------- محاسبه‌ی یک مقایسه‌ی درج‌شده ---------------- */

export type InlineVisual = "auto" | "pictogram" | "fill" | "count";

export interface InlineComputed {
  unit: UnitDef | null;
  ref: RefObject | null;
  count: number;
  visual: "pictogram" | "fill" | "count";
  /** متن چیپ روی متن */
  chipLabel: string;
  /** خط بزرگ کارت: «≈ ۲۸ زمین فوتبال» یا «۶۷٪ از یک عمر انسان» */
  bigLine: string;
  /** خط توضیح: «۲۰ هکتار = ۲۰۰٬۰۰۰ متر مربع» */
  subLine: string;
  /** نسبت برای نوار درصدی (۰ تا ۱) */
  fillRatio: number;
  configured: boolean;
}

export function autoVisualOf(count: number): "pictogram" | "fill" | "count" {
  if (count < 0.95) return "fill";
  if (count <= 40) return "pictogram";
  return "count";
}

/** برچسب چیپ روی متن: «۲۰ هکتار» */
export function chipLabelOf(value: number, unitId: string, source: string): string {
  const unit = getUnit(unitId);
  if (!unit) return source || faText(String(value));
  return `${formatCount(value)} ${unit.name}`;
}

/**
 * محاسبه‌ی کامل یک مقایسه‌ی درج‌شده.
 * اگر مرجع با دسته‌ی واحد نخواند، بهترین مرجع جایگزین می‌شود.
 */
export function computeInline(cfg: {
  value: number;
  unitId: string;
  refId: string;
  visual: InlineVisual;
  source?: string;
}): InlineComputed {
  const unit = getUnit(cfg.unitId) ?? null;
  const source = cfg.source ?? "";
  if (!unit || !(cfg.value > 0)) {
    return {
      unit,
      ref: null,
      count: 0,
      visual: "count",
      chipLabel: source || "نشانه مقایسه",
      bigLine: "",
      subLine: "واحد و مقدار را از منوی ویرایشگر تنظیم کنید",
      fillRatio: 0,
      configured: false,
    };
  }
  const base = cfg.value * unit.toBase;
  let ref = objectsOf(unit.category).find((o) => o.id === cfg.refId) ?? null;
  if (!ref) {
    const best = suggestComparisons(cfg.value, cfg.unitId, 1)[0];
    ref = best
      ? objectsOf(unit.category).find((o) => o.id === best.refId) ?? null
      : objectsOf(unit.category)[0] ?? null;
  }
  if (!ref) {
    return {
      unit,
      ref: null,
      count: 0,
      visual: "count",
      chipLabel: chipLabelOf(cfg.value, cfg.unitId, source),
      bigLine: "",
      subLine: "مرجع آشنایی برای این واحد تعریف نشده است",
      fillRatio: 0,
      configured: false,
    };
  }
  const count = base / ref.size;
  const visual =
    cfg.visual === "auto" ? autoVisualOf(count) : cfg.visual;
  const label = chipLabelOf(cfg.value, cfg.unitId, source);
  const baseName = BASE_UNIT_NAME[unit.category];

  const bigLine =
    visual === "fill"
      ? `${faText(String(Math.round(clamp01(count) * 100)))}٪ از ${ref.name}`
      : `≈ ${formatCount(roundCount(count))} ${ref.name}`;
  const subLine = `${label} = ${formatCount(roundCount(base))} ${baseName}`;

  return {
    unit,
    ref,
    count,
    visual,
    chipLabel: label,
    bigLine,
    subLine,
    fillRatio: clamp01(count),
    configured: true,
  };
}

function clamp01(v: number): number {
  return Math.max(0, Math.min(1, v));
}

/** بهترین مرجع کتابخانه برای یک مقدار/واحد (برای پیش‌فرض چیپ تازه) */
export function pickBestRefId(value: number, unitId: string): string {
  const s = suggestComparisons(value, unitId, 1)[0];
  if (s) return s.refId;
  const unit = getUnit(unitId);
  return unit ? objectsOf(unit.category)[0]?.id ?? "" : "";
}

/** زمان «نهایی‌شدن» صحنه‌ی استوری وقتی همه‌ی ارجاع‌ها کامل شده‌اند */
export function storySettledSec(nCompares: number): number {
  if (nCompares <= 0) return 3.4;
  return PANEL_T0 + (nCompares - 1) * PANEL_DUR + 2.2;
}

/* ---------------- زمان‌بندی صحنه‌ی استوری ---------------- */

export const PANEL_T0 = 2.0;
export const PANEL_DUR = 2.6;
