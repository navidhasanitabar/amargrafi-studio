import * as XLSX from "xlsx";
import { newRowId, suggestComparisons, UNITS } from "./compare";
import {
  COMMON_FIELDS,
  PROJECT_FIELDS,
  TEMPLATE_DEFS,
  mappableFieldsOf,
  makeDefaultItem,
  type ProjectPatch,
  type TemplateFieldDef,
} from "./template";
import type { ItemTemplate, ReelItem, ReelProject } from "./types";

/* ==================================================================
   ایمپورت اکسل با تناظر نظیر به نظیر
   هر فیلد قالب ← دقیقاً یک ستون اکسل و هر ستون ← حداکثر یک فیلد.
   تشخیص خودکار هدرها بر اساس برچسب/مترادف فیلدها انجام می‌شود و
   کاربر می‌تواند نگاشت را دستی عوض کند. ارقام فارسی/عربی، ٪ و
   جداکننده‌های هزارگان خودکار پاک‌سازی می‌شوند.
   ================================================================== */

export interface ParsedWorkbook {
  fileName: string;
  sheetNames: string[];
  /** ماتریس خام هر شیت */
  sheets: Record<string, unknown[][]>;
}

export interface SheetData {
  headers: string[];
  rows: unknown[][];
  colCount: number;
}

/** خواندن workbook از فایل (xlsx/xls/csv) */
export function readWorkbook(file: File): Promise<ParsedWorkbook> {
  return file.arrayBuffer().then((buf) => {
    const wb = XLSX.read(buf, { type: "array" });
    const sheets: Record<string, unknown[][]> = {};
    for (const name of wb.SheetNames) {
      const ws = wb.Sheets[name];
      if (!ws) continue;
      sheets[name] = XLSX.utils.sheet_to_json(ws, {
        header: 1,
        defval: "",
        blankrows: false,
      }) as unknown[][];
    }
    return { fileName: file.name, sheetNames: wb.SheetNames, sheets };
  });
}

/** جدا کردن هدرها و ردیف‌های داده از ماتریس خام */
export function extractSheet(
  matrix: unknown[][] | undefined,
  headerRowIdx: number
): SheetData {
  const m = matrix ?? [];
  if (m.length === 0) return { headers: [], rows: [], colCount: 0 };
  const safeIdx = Math.max(0, Math.min(headerRowIdx, m.length - 1));
  const colCount = Math.max(...m.slice(0, m.length).map((r) => r.length), 0);
  const headers: string[] = [];
  for (let c = 0; c < colCount; c++) {
    const raw = m[safeIdx][c];
    const label = String(raw ?? "").trim();
    headers.push(label || `ستون ${c + 1}`);
  }
  const rows = m
    .slice(safeIdx + 1)
    .filter((r) => r.some((cell) => String(cell ?? "").trim() !== ""));
  return { headers, rows, colCount };
}

const FA_DIGITS = "۰۱۲۳۴۵۶۷۸۹";
const AR_DIGITS = "٠١٢٣٤٥٦٧٨٩";

/** تبدیل سلول به عدد — پشتیبانی از ارقام فارسی/عربی، ٪ و جداکننده‌ها */
export function parseFaNumber(v: unknown): number | undefined {
  if (typeof v === "number") return Number.isFinite(v) ? v : undefined;
  if (v === null || v === undefined) return undefined;
  let s = String(v).trim();
  if (!s) return undefined;
  s = s
    .replace(/[۰-۹]/g, (d) => String(FA_DIGITS.indexOf(d)))
    .replace(/[٠-٩]/g, (d) => String(AR_DIGITS.indexOf(d)))
    .replace(/٫/g, ".")
    .replace(/[٬,\s]/g, "")
    .replace(/[٪%]/g, "");
  if (/^-?\d*\.?\d+$/.test(s)) {
    const n = parseFloat(s);
    return Number.isFinite(n) ? n : undefined;
  }
  return undefined;
}

/** نرمال‌سازی هدر برای تطبیق: حذف نیم‌فاصله/فاصله/اعراب + یکسان‌سازی ی/ک */
export function normalizeHeader(s: unknown): string {
  return String(s ?? "")
    .replace(/[\u200c\u200f\u200e]/g, "")
    .replace(/[\u064B-\u0652\u0670]/g, "")
    .replace(/[ي]/g, "ی")
    .replace(/[ك]/g, "ک")
    .replace(/\s+/g, "")
    .trim()
    .toLowerCase();
}

/** نام فارسی واحد ← شناسه واحد کتابخانه مقایسه */
export function unitIdFromFaName(v: unknown): string | null {
  if (typeof v !== "string") return null;
  const s = v.replace(/[\u200c]/g, "").trim();
  if (!s) return null;
  const u = UNITS.find((x) => x.name.replace(/[\u200c]/g, "") === s);
  return u ? u.id : null;
}

export type FieldMapping = Record<string, number>;

/**
 * نگاشت خودکار فیلدها به ستون‌ها — تناظر نظیر به نظیر:
 * هر ستون حداکثر به یک فیلد اختصاص می‌یابد (اول تطبیق کامل، بعد جزئی).
 */
export function autoMap(
  headers: string[],
  fields: TemplateFieldDef[]
): FieldMapping {
  const norm = headers.map((h) => normalizeHeader(h));
  const used = new Set<number>();
  const map: FieldMapping = {};

  const findFree = (
    pred: (h: string, i: number) => boolean
  ): number => {
    for (let i = 0; i < norm.length; i++) {
      if (used.has(i) || !norm[i]) continue;
      if (pred(norm[i], i)) return i;
    }
    return -1;
  };

  // گذر اول: تطبیق کامل
  for (const f of fields) {
    const cands = [f.label, ...f.aliases].map(normalizeHeader).filter(Boolean);
    const idx = findFree((h) => cands.includes(h));
    if (idx >= 0) {
      map[f.key] = idx;
      used.add(idx);
    }
  }
  // گذر دوم: تطبیق جزئی
  for (const f of fields) {
    if (map[f.key] !== undefined) continue;
    const cands = [f.label, ...f.aliases].map(normalizeHeader).filter(Boolean);
    const idx = findFree(
      (h) => cands.some((c) => h.includes(c) || c.includes(h))
    );
    if (idx >= 0) {
      map[f.key] = idx;
      used.add(idx);
    }
  }
  return map;
}

function setField(obj: ReelItem, key: string, value: unknown) {
  (obj as unknown as Record<string, unknown>)[key] = value;
}

/** ساخت آیتم از یک ردیف اکسل — فیلدهای نگاشت‌نشده با پیش‌فرض قالب پر می‌شوند */
export function itemFromRow(
  tpl: ItemTemplate,
  index: number,
  row: unknown[],
  mapping: FieldMapping,
  fields: TemplateFieldDef[]
): ReelItem {
  const item = makeDefaultItem(tpl, index);
  for (const f of fields) {
    const col = mapping[f.key];
    if (col === undefined || col < 0) continue;
    const raw = row[col];
    if (raw === undefined || raw === null || String(raw).trim() === "") continue;
    if (f.kind === "number") {
      const n = parseFaNumber(raw);
      if (n !== undefined) setField(item, f.key, n);
    } else if (f.kind === "unit") {
      const uid = unitIdFromFaName(raw);
      if (uid) setField(item, f.key, uid);
    } else {
      setField(item, f.key, String(raw).trim());
    }
  }
  // در قالب مقایسه، ردیف‌های مقایسه از کتابخانه با مقدار/واحد واردشده تازه می‌شوند
  if (tpl === "compare") {
    const value = (item as unknown as Record<string, unknown>).compareValue;
    const unitId = (item as unknown as Record<string, unknown>)
      .compareUnitId as string;
    const v = typeof value === "number" && value > 0 ? value : 10;
    const u = typeof unitId === "string" ? unitId : "hectare";
    (
      item as unknown as Record<string, unknown>
    ).compareRows = suggestComparisons(v, u, 4).map((s) => ({
      id: newRowId(),
      emoji: s.emoji,
      name: s.name,
      count: s.count,
      note: s.note,
    }));
  }
  return item;
}

/** اعمال فیلدهای کلی پروژه از ردیف اول */
export function projectPatchFromRow(
  row: unknown[],
  mapping: FieldMapping
): ProjectPatch {
  const patch: ProjectPatch = {};
  for (const f of PROJECT_FIELDS) {
    const col = mapping[f.key];
    if (col === undefined || col < 0) continue;
    const raw = row[col];
    if (raw === undefined || raw === null || String(raw).trim() === "") continue;
    const val = String(raw).trim();
    const [section, leaf] = f.path.split(".");
    if (section === "intro") {
      patch.intro = { ...(patch.intro ?? {}), [leaf]: val } as Partial<
        ReelProject["intro"]
      >;
    } else if (section === "brand") {
      patch.brand = { ...(patch.brand ?? {}), [leaf]: val } as Partial<
        ReelProject["brand"]
      >;
    }
  }
  return patch;
}

/** ساخت فایل نمونه‌ی اکسل با هدرهای «دقیقاً» برابر برچسب فیلدهای قالب */
export function sampleWorkbookBlob(tpl: ItemTemplate): Blob {
  const fields = mappableFieldsOf(tpl);
  const headers = fields.map((f) => f.label);
  const sample1 = fields.map((f) => String(f.def ?? ""));
  sample1[0] = "نمونه ۱";
  const sample2 = fields.map((f) => String(f.def ?? ""));
  sample2[0] = "نمونه ۲";
  const ws = XLSX.utils.aoa_to_sheet([headers, sample1, sample2]);
  ws["!cols"] = headers.map(() => ({ wch: 18 }));
  const wb = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(wb, ws, "داده‌ها");
  const out = XLSX.write(wb, { bookType: "xlsx", type: "array" });
  return new Blob([out], {
    type: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
  });
}

/** تعداد فیلدِ قابل نگاشت هر قالب (برای نمایش در UI) */
export function fieldCountOf(tpl: ItemTemplate): number {
  return COMMON_FIELDS.length + TEMPLATE_DEFS[tpl].fields.length;
}
