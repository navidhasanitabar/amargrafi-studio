import { newRowId, questionFor, suggestComparisons } from "./compare";
import { astroDefaultsFor } from "./astro";
import {
  newAstroItem,
  newCompareItem,
  newForumItem,
  newItem,
  newStoryItem,
  toFaDigits,
  type ItemTemplate,
  type ReelItem,
  type ReelProject,
} from "./types";

/* ==================================================================
   تعریف قالب‌ها — فیلدهای پیش‌فرض و مقادیر پیش‌فرض
   وقتی قالب عوض می‌شود، آیتم‌ها مهاجرت می‌کنند:
     - fill  : مقادیر موجود حفظ می‌شوند و فقط فیلدهای خالیِ مخصوص
               قالبِ تازه با «مقدار پیش‌فرض» پر می‌شوند
     - reset : آیتم به آیتمِ پیش‌فرضِ همان قالب برمی‌گردد (فقط نام،
               آیکن، برچسب و خط پایانی حفظ می‌شود)
   همین تعریف، مبنای «تناظر نظیر به نظیر» ایمپورت اکسل هم هست.
   ================================================================== */

export type FieldKind = "text" | "number" | "unit";

/** تعریف یک فیلد: هم برای ویرایشگر هم برای نگاشت اکسل */
export interface TemplateFieldDef {
  /** مسیر فیلد روی ReelItem */
  key: string;
  /** برچسب فارسی */
  label: string;
  kind: FieldKind;
  /** مقدار پیش‌فرض وقتی خالی است */
  def?: string | number;
  /** واحدهای معادل برای نگاشت خودکار از هدر اکسل */
  aliases: string[];
}

/** فیلدهای مشترک همه‌ی قالب‌ها */
export const COMMON_FIELDS: TemplateFieldDef[] = [
  {
    key: "name",
    label: "نام آیتم",
    kind: "text",
    aliases: ["نام", "عنوان", "تیتر", "نام آیتم", "name", "title"],
  },
  {
    key: "badge",
    label: "برچسب رتبه",
    kind: "text",
    aliases: ["برچسب", "رتبه", "برچسب رتبه", "badge", "rank"],
  },
  {
    key: "icon",
    label: "ایموجی آیکن",
    kind: "text",
    aliases: ["ایموجی", "آیکن", "نماد", "icon", "emoji"],
  },
  {
    key: "note",
    label: "خط پایانی صحنه",
    kind: "text",
    aliases: ["خط پایانی", "یادداشت", "توضیح", "توضیح پایانی", "note", "caption"],
  },
];

export interface TemplateDef {
  id: ItemTemplate;
  name: string;
  emoji: string;
  /** راهنمای نشان‌داده‌شده در کارت آیتم‌ها */
  description: string;
  /** فیلدهای مخصوص همین قالب */
  fields: TemplateFieldDef[];
  /** ایموجی پیش‌فرض آیتم تازه */
  itemIcon: string;
}

const RATIO_FIELDS: TemplateFieldDef[] = [
  {
    key: "ratioLabel",
    label: "عنوان کارت نسبت",
    kind: "text",
    aliases: ["عنوان نسبت", "برچسب نسبت", "نسبت"],
  },
  {
    key: "ratioValue",
    label: "مقدار نسبت (درصد)",
    kind: "number",
    def: 40,
    aliases: ["مقدار نسبت", "درصد نسبت", "نسبت درصدی"],
  },
  {
    key: "ratioScaleMax",
    label: "سقف مقیاس نوار",
    kind: "number",
    def: 100,
    aliases: ["سقف مقیاس", "سقف نوار", "حداکثر"],
  },
  {
    key: "ratioScaleNote",
    label: "توضیح سقف مقیاس",
    kind: "text",
    aliases: ["توضیح سقف", "متن سقف"],
  },
];

const STAT_FIELDS: TemplateFieldDef[] = [
  {
    key: "stat1Label",
    label: "برچسب آمار ۱",
    kind: "text",
    def: "مقدار اصلی",
    aliases: ["برچسب آمار ۱", "عنوان آمار ۱", "برچسب آمار اول", "stat1"],
  },
  {
    key: "stat1Value",
    label: "مقدار آمار ۱",
    kind: "number",
    def: 50,
    aliases: ["مقدار آمار ۱", "آمار ۱", "عدد ۱", "مقدار اصلی", "value", "stat1value"],
  },
  {
    key: "stat1Unit",
    label: "واحد آمار ۱",
    kind: "text",
    def: "درصد",
    aliases: ["واحد آمار ۱", "واحد ۱", "واحد", "unit"],
  },
];

const STAT2_FIELDS: TemplateFieldDef[] = [
  {
    key: "stat2Label",
    label: "برچسب آمار ۲",
    kind: "text",
    def: "مقدار دوم",
    aliases: ["برچسب آمار ۲", "عنوان آمار ۲", "برچسب آمار دوم"],
  },
  {
    key: "stat2Value",
    label: "مقدار آمار ۲",
    kind: "number",
    def: 25,
    aliases: ["مقدار آمار ۲", "آمار ۲", "عدد ۲", "stat2value"],
  },
  {
    key: "stat2Unit",
    label: "واحد آمار ۲",
    kind: "text",
    def: "درصد",
    aliases: ["واحد آمار ۲", "واحد ۲"],
  },
];

const FORUM_ANSWER_FIELDS = (n: 1 | 2 | 3): TemplateFieldDef[] => [
  {
    key: `ans${n}Author`,
    label: `نویسنده پاسخ ${toFaDigits(String(n))}`,
    kind: "text",
    def: `u/user${n}`,
    aliases: [`نویسنده پاسخ ${n}`, `کاربر پاسخ ${n}`, `answer${n}author`],
  },
  {
    key: `ans${n}Avatar`,
    label: `ایموجی پاسخ ${toFaDigits(String(n))}`,
    kind: "text",
    def: "👍",
    aliases: [`ایموجی پاسخ ${n}`, `آواتار پاسخ ${n}`, `answer${n}avatar`],
  },
  {
    key: `ans${n}Text`,
    label: `متن پاسخ ${toFaDigits(String(n))}`,
    kind: "text",
    def: "متنِ پاسخ را این‌جا بنویسید…",
    aliases: [`پاسخ ${n}`, `متن پاسخ ${n}`, `جواب ${n}`, `answer${n}`],
  },
  {
    key: `ans${n}Votes`,
    label: `رای پاسخ ${toFaDigits(String(n))}`,
    kind: "number",
    def: 500 * n,
    aliases: [`رای پاسخ ${n}`, `امتیاز پاسخ ${n}`, `answer${n}votes`],
  },
];

const FORUM_FIELDS: TemplateFieldDef[] = [
  {
    key: "forumName",
    label: "نام فروم",
    kind: "text",
    def: "r/AskReddit",
    aliases: ["فروم", "ساب‌ردیت", "انجمن", "forum", "subreddit"],
  },
  {
    key: "forumQuestion",
    label: "متن سوال",
    kind: "text",
    def: "سوالِ جالب را این‌جا بنویسید…",
    aliases: ["سوال", "متن سوال", "عنوان پست", "question"],
  },
  {
    key: "forumDetail",
    label: "توضیح سوال",
    kind: "text",
    def: "",
    aliases: ["توضیح سوال", "متن پست", "شرح", "detail", "body"],
  },
  {
    key: "forumAuthor",
    label: "پرسشگر",
    kind: "text",
    def: "u/username",
    aliases: ["پرسشگر", "نویسنده پست", "کاربر", "author", "op"],
  },
  {
    key: "forumVotes",
    label: "رای سوال",
    kind: "number",
    def: 1200,
    aliases: ["رای سوال", "آرا", "امتیاز سوال", "votes", "upvotes"],
  },
  ...FORUM_ANSWER_FIELDS(1),
  ...FORUM_ANSWER_FIELDS(2),
  ...FORUM_ANSWER_FIELDS(3),
];

export const TEMPLATE_DEFS: Record<ItemTemplate, TemplateDef> = {
  map: {
    id: "map",
    name: "نقشه استان",
    emoji: "🗺️",
    itemIcon: "📍",
    description:
      "در قالب نقشه هر آیتم یک استان است؛ با انتخاب استان، شکل آن روی نقشه رنگ و آمارهایش انیمیت می‌شود. برای هر آیتم آمار ۱ و آمار ۲ و یک کارت نسبت (نوار درصدی) دارید.",
    fields: [
      {
        key: "mapName",
        label: "استان روی نقشه",
        kind: "text",
        aliases: ["استان", "نام استان", "province"],
      },
      ...STAT_FIELDS,
      ...STAT2_FIELDS,
      ...RATIO_FIELDS,
    ],
  },
  icon: {
    id: "icon",
    name: "آیکن بزرگ",
    emoji: "🔢",
    itemIcon: "📊",
    description:
      "در قالب آیکن، هر آیتم با یک ایموجی بزرگ نمایش داده می‌شود؛ آمار ۱ و آمار ۲ زیر آن و نوار نسبت پایین صحنه انیمیت می‌شوند.",
    fields: [...STAT_FIELDS, ...STAT2_FIELDS, ...RATIO_FIELDS],
  },
  bars: {
    id: "bars",
    name: "نمودار میله‌ای رتبه‌بندی",
    emoji: "📊",
    itemIcon: "📶",
    description:
      "در قالب میله‌ای، هر صحنه رتبه‌بندی تا آن لحظه را نشان می‌دهد و مقدار «آمار ۱» هر آیتم مبنای طول میله‌ها است. آیتم‌ها را به‌ترتیب از رتبه ۱ وارد کنید.",
    fields: [...STAT_FIELDS],
  },
  compare: {
    id: "compare",
    name: "مقایسه شهودی",
    emoji: "📐",
    itemIcon: "📐",
    description:
      "در قالب مقایسه، هر آیتم یک عدد خشک (مثل ۲۰ هکتار یا ۲ تن) است که به زبان چیزهای آشنا ترجمه می‌شود. مقدار و واحد را وارد کنید و دکمه «پیشنهاد خودکار» بهترین مقایسه‌ها را از کتابخانه انتخاب می‌کند؛ بعد می‌توانید هر ردیف را ویرایش کنید. در هر صحنه، یک ردیف با مضرب مناسب به شکل پیکتوگرام هم رسم می‌شود.",
    fields: [
      {
        key: "compareLabel",
        label: "سؤال بالای عدد",
        kind: "text",
        def: "چقدر بزرگ است؟",
        aliases: ["سؤال", "سوال", "عنوان مقایسه", "question"],
      },
      {
        key: "compareValue",
        label: "مقدار اصلی",
        kind: "number",
        def: 10,
        aliases: ["مقدار", "عدد", "مقدار اصلی", "value"],
      },
      {
        key: "compareUnitId",
        label: "واحد مقایسه",
        kind: "unit",
        def: "hectare",
        aliases: ["واحد", "واحد مقایسه", "unit"],
      },
    ],
  },
  story: {
    id: "story",
    name: "متن + مقایسه درج‌شده",
    emoji: "✍️",
    itemIcon: "✍️",
    description:
      "در قالب استوری هر آیتم یک صفحه‌ی متنی است. بخشی از متن را که عدد دارد (مثل «۲۰ هکتار») انتخاب کنید و دکمه‌ی «علامت‌گذاری مقایسه» را بزنید؛ همان‌جا یک چیپ نارنجی درج می‌شود و از منو مشخص می‌کنید «چه تعداد از چه چیزی» باشد. در پخش، هر چیپ به‌نوبت به یک کارت انیمیشنی ارجاع داده می‌شود.",
    fields: [
      {
        key: "storyTitle",
        label: "عنوان صحنه",
        kind: "text",
        def: "عنوان صحنه",
        aliases: ["عنوان صحنه", "تیتر صحنه"],
      },
      {
        key: "storyText",
        label: "متن صحنه",
        kind: "text",
        def: "متن صحنه را این‌جا بنویسید؛ هر جا عدد داشت آن را انتخاب و علامت‌گذاری کنید.",
        aliases: ["متن", "متن صحنه", "متن استوری", "text", "body"],
      },
    ],
  },
  astro: {
    id: "astro",
    name: "آسمان‌نگار (استرالوژی)",
    emoji: "🌙",
    itemIcon: "🌙",
    description:
      "در قالب آسمان‌نگار هر آیتم یک ماه از سال است: صورت فلکی برج آن ماه، سیارات در حال گردش و ماهی که در فاز یا رخداد (بدر، خسوف، کسوف و…) روی صحنه می‌آید. متن توضیحات هر ماه با یک بار فشردن «تولید صدا» به گویش تبدیل می‌شود؛ زمان‌بندی صحنه‌ها خودکار با طول صدا همگام می‌شود و با پایان توضیح هر ماه، انیمیشن به ماه بعدی می‌رود.",
    fields: [
      {
        key: "astroMonth",
        label: "ماه سال",
        kind: "text",
        def: "فروردین",
        aliases: ["ماه", "ماه سال", "month"],
      },
      {
        key: "astroDate",
        label: "تاریخ رخداد",
        kind: "text",
        def: "شب ۱۴ فروردین",
        aliases: ["تاریخ", "شب", "شب رخداد", "date"],
      },
      {
        key: "astroSign",
        label: "برج / صورت فلکی",
        kind: "text",
        def: "حمل",
        aliases: ["برج", "صورت فلکی", "زودیاک", "sign"],
      },
      {
        key: "astroPlanets",
        label: "سیارات",
        kind: "text",
        def: "زهره، مریخ",
        aliases: ["سیارات", "سیاره", "planets", "planet"],
      },
      {
        key: "astroPhase",
        label: "فاز/رخداد ماه",
        kind: "text",
        def: "full",
        aliases: ["فاز ماه", "رخداد ماه", "فاز", "خسوف", "کسوف", "phase"],
      },
      {
        key: "astroNarration",
        label: "متن نریشن",
        kind: "text",
        def: "",
        aliases: ["نریشن", "متن نریشن", "توضیحات", "روایت", "narration"],
      },
    ],
  },
  forum: {
    id: "forum",
    name: "گفت‌وگوی فروم (ردیتی)",
    emoji: "💬",
    itemIcon: "💬",
    description:
      "در قالب فروم هر آیتم یک پست است: سوالِ جالب یک انجمن (مثل ردیت) با تعداد رای، کارتِ آپ‌ووت و نامِ پرسشگر؛ بعد سه پاسخِ برترِ مردم یکی‌یکی با آواتار، نام کاربری و رایِ هرکدام به صحنه می‌آیند. برای سری محتوای «سوال فروم + جواب‌های مردم» ساخته شده است.",
    fields: FORUM_FIELDS,
  },
};

/** فیلدهای قابل نگاشت برای یک قالب (مشترک + مخصوص) — مبنای ایمپورت اکسل */
export function mappableFieldsOf(tpl: ItemTemplate): TemplateFieldDef[] {
  return [...COMMON_FIELDS, ...TEMPLATE_DEFS[tpl].fields];
}

/** آیتم پیش‌فرض کامل برای یک قالب با مقدارهای پیش‌فرض فیلدها */
export function makeDefaultItem(
  tpl: ItemTemplate,
  index = 0,
  keep: Partial<ReelItem> = {}
): ReelItem {
  const rank = toFaDigits(String(index + 1));
  const fields = TEMPLATE_DEFS[tpl].fields;
  const item =
    tpl === "compare"
      ? newCompareItem({})
      : tpl === "story"
        ? newStoryItem({ badge: `بخش ${rank}` })
        : tpl === "astro"
          ? newAstroItem({ badge: "آسمان شب" })
          : tpl === "forum"
            ? newForumItem({ badge: "سوال داغ فروم" })
            : {
                ...newItem({ icon: TEMPLATE_DEFS[tpl].itemIcon, badge: `رتبه ${rank}` }),
              };

  // مقدارهای پیش‌فرض فیلدها
  for (const f of fields) {
    if (f.def !== undefined) {
      setField(item, f.key, f.def);
    }
  }

  if (tpl === "map") {
    item.name = keep.name ?? `استان شماره ${rank}`;
  } else if (tpl === "astro") {
    // پیکربندی مخصوص همان ماه (به‌ترتیب فهرست) — نه پیش‌فرض فروردین
    const def = astroDefaultsFor(index % 12);
    item.name = keep.name ?? def.month;
    item.badge = keep.badge ?? `آسمان شبِ ${def.month}`;
    item.icon = keep.icon ?? "🌙";
    item.note = keep.note ?? "";
    item.astroMonth = def.month;
    item.astroDate = def.date;
    item.astroSign = def.sign;
    item.astroPlanets = def.planetsText;
    item.astroPhase = def.phase;
    item.astroNarration = "";
  } else if (tpl === "compare") {
    item.name = keep.name ?? `مقایسه ${rank}`;
    item.badge = keep.badge ?? "مقایسه شهودی";
    item.icon = keep.icon ?? "📐";
    item.compareLabel =
      keep.compareLabel ?? questionFor(String(item.compareUnitId ?? "hectare"));
    // ردیف‌های پیش‌فرض از کتابخانه مقایسه
    if (!item.compareRows || item.compareRows.length === 0) {
      const value = item.compareValue ?? 10;
      const unitId = item.compareUnitId ?? "hectare";
      item.compareRows = suggestComparisons(value, unitId, 4).map((s) => ({
        id: newRowId(),
        emoji: s.emoji,
        name: s.name,
        count: s.count,
        note: s.note,
      }));
    }
    item.note = keep.note ?? "";
  } else if (tpl === "story") {
    item.name = keep.name ?? `صفحه متن ${rank}`;
    item.icon = keep.icon ?? "✍️";
    item.note = keep.note ?? "";
  } else if (tpl === "forum") {
    item.name = keep.name ?? `سوال ${rank}`;
    item.icon = keep.icon ?? "💬";
    item.badge = keep.badge ?? "سوال داغ فروم";
    item.note = keep.note ?? "";
  } else {
    item.name = keep.name ?? `آیتم ${rank}`;
    item.note = keep.note ?? "";
  }

  // حفظ فیلدهای هویتی هنگام بازنشانی
  if (keep.badge !== undefined) item.badge = keep.badge;
  if (keep.icon !== undefined) item.icon = keep.icon;
  if (keep.name !== undefined) item.name = keep.name;
  if (keep.note !== undefined) item.note = keep.note;

  return item;
}

function setField(obj: ReelItem, key: string, value: unknown) {
  (obj as unknown as Record<string, unknown>)[key] = value;
}

export type MigrationMode = "fill" | "reset";

/**
 * مهاجرت آیتم‌ها هنگام تعویض قالب.
 * fill  : فیلدهای خالیِ مخصوص قالب تازه با مقدار پیش‌فرض پر می‌شوند
 * reset : آیتم کاملاً به پیش‌فرض قالب برمی‌گردد (نام/آیکن/برچسب/خط پایانی حفظ می‌شود)
 */
export function migrateItemsToTemplate(
  items: ReelItem[],
  tpl: ItemTemplate,
  mode: MigrationMode
): ReelItem[] {
  return items.map((it, i) => {
    if (mode === "reset") {
      return makeDefaultItem(tpl, i, {
        name: it.name,
        icon: it.icon,
        badge: it.badge,
        note: it.note,
      });
    }
    const merged = structuredClone(it);
    const def = makeDefaultItem(tpl, i);
    for (const f of TEMPLATE_DEFS[tpl].fields) {
      const cur = (merged as unknown as Record<string, unknown>)[f.key];
      if (cur === undefined || cur === null || cur === "") {
        setField(merged, f.key, (def as unknown as Record<string, unknown>)[f.key]);
      }
    }
    // مقادیر پیش‌فرض فیلدهای مشترک اگر خالی باشند
    for (const f of COMMON_FIELDS) {
      const cur = (merged as unknown as Record<string, unknown>)[f.key];
      if ((cur === undefined || cur === null) && f.def !== undefined) {
        setField(merged, f.key, f.def);
      }
    }
    // در قالب مقایسه، اگر ردیف مقایسه‌ای وجود ندارد، پیش‌فرض قالب (پیشنهاد کتابخانه) ساخته می‌شود
    if (tpl === "compare" && (!(merged.compareRows ?? []).length)) {
      const v = merged.compareValue ?? 10;
      const u = merged.compareUnitId ?? "hectare";
      merged.compareRows = suggestComparisons(v, u, 4).map((s) => ({
        id: newRowId(),
        emoji: s.emoji,
        name: s.name,
        count: s.count,
        note: s.note,
      }));
    }
    return merged;
  });
}

/** فیلدهای کلی پروژه — فقط از ردیف اول اکسل خوانده می‌شوند */
export interface ProjectFieldDef extends TemplateFieldDef {
  /** مسیر روی ReelProject */
  path: string;
}

export const PROJECT_FIELDS: ProjectFieldDef[] = [
  {
    key: "intro.line1",
    path: "intro.line1",
    label: "معرفی — خط اول",
    kind: "text",
    aliases: ["خط اول", "عنوان", "تیتر", "intro1"],
  },
  {
    key: "intro.line2",
    path: "intro.line2",
    label: "معرفی — خط دوم",
    kind: "text",
    aliases: ["خط دوم", "زیرعنوان", "intro2"],
  },
  {
    key: "intro.pill",
    path: "intro.pill",
    label: "متن کپسول نارنجی معرفی",
    kind: "text",
    aliases: ["کپسول", "پیل", "متن کپسول"],
  },
  {
    key: "intro.year",
    path: "intro.year",
    label: "سال (معرفی)",
    kind: "text",
    aliases: ["سال", "سال آمار", "year"],
  },
  {
    key: "brand.source",
    path: "brand.source",
    label: "متن منبع (فوتر)",
    kind: "text",
    aliases: ["منبع", "متن منبع", "source"],
  },
];

export type ProjectPatch = Partial<{
  intro: Partial<ReelProject["intro"]>;
  brand: Partial<ReelProject["brand"]>;
}>;
