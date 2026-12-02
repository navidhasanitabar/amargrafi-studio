import { toFaDigits } from "./types";

const FA_DIGITS = "۰۱۲۳۴۵۶۷۸۹";

/** تبدیل ارقام لاتین به فارسی + جداکننده‌های فارسی */
export function faText(s: string): string {
  return s
    .replace(/[0-9]/g, (d) => FA_DIGITS[Number(d)])
    .replace(/,/g, "٬")
    .replace(/\./g, "٫");
}

/** قالب‌بندی عدد صحیح با جداکننده هزارگان فارسی: ۱۸٬۰۲۴ */
export function fmtInt(n: number): string {
  const rounded = Math.round(n);
  return faText(rounded.toLocaleString("en-US"));
}

/** قالب‌بندی عدد اعشاری: ۳۰٫۹ */
export function fmtNum(n: number, decimals = 1): string {
  return faText(n.toFixed(decimals));
}

/** نمایش هوشمند: اگر عدد اعشاری بود یک رقم اعشار، وگرنه صحیح */
export function fmtSmart(n: number): string {
  if (!Number.isFinite(n)) return "۰";
  const target = Math.abs(n % 1) > 0.001 || n < 10 ? 1 : 0;
  const value = target === 1 ? n.toFixed(1) : Math.round(n).toLocaleString("en-US");
  return faText(value);
}

export { toFaDigits };

/* ---------- easing ---------- */
export const easeOutCubic = (t: number): number => 1 - Math.pow(1 - t, 3);
export const easeInOutCubic = (t: number): number =>
  t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
export const easeOutBack = (t: number): number => {
  const c1 = 1.70158;
  const c3 = c1 + 1;
  return 1 + c3 * Math.pow(t - 1, 3) + c1 * Math.pow(t - 1, 2);
};

/** پیشرفت انیمیشن بین [t0, t0+dur] با ease مشخص؛ قبلش ۰ و بعدش ۱ */
export function seg(
  k: number,
  t0: number,
  dur: number,
  ease: (t: number) => number = easeOutCubic
): number {
  if (k <= t0) return 0;
  if (k >= t0 + dur) return 1;
  return ease((k - t0) / dur);
}

export function clamp01(v: number): number {
  return Math.max(0, Math.min(1, v));
}

/** ترکیب دو رنگ hex */
export function mix(hexA: string, hexB: string, t: number): string {
  const a = parseHex(hexA);
  const b = parseHex(hexB);
  const r = Math.round(a[0] + (b[0] - a[0]) * t);
  const g = Math.round(a[1] + (b[1] - a[1]) * t);
  const bl = Math.round(a[2] + (b[2] - a[2]) * t);
  return `rgb(${r},${g},${bl})`;
}

function parseHex(hex: string): [number, number, number] {
  let h = hex.replace("#", "");
  if (h.length === 3) {
    h = h
      .split("")
      .map((c) => c + c)
      .join("");
  }
  const num = parseInt(h, 16);
  return [(num >> 16) & 255, (num >> 8) & 255, num & 255];
}

export function rgbaFromHex(hex: string, alpha: number): string {
  const [r, g, b] = parseHex(hex);
  return `rgba(${r},${g},${b},${alpha})`;
}
