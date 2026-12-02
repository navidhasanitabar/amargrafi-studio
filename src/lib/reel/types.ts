import { astroDefaultsFor } from "./astro";

export type ItemTemplate =
  | "map"
  | "icon"
  | "bars"
  | "compare"
  | "story"
  | "astro"
  | "forum";

let cmpUid = 0;
/** نشانه‌ی درج‌شده در متن: ⟦cmp:ID⟧ */
export function cmpMarker(id: string): string {
  return `⟦cmp:${id}⟧`;
}
export function newCmpId(): string {
  cmpUid += 1;
  return `cmp-${Date.now()}-${cmpUid}`;
}

/** یک مقایسه‌ی درج‌شده داخل متن (چیپ نارنجی) */
export interface InlineCompare {
  id: string;
  /** متن اصلی انتخاب‌شده توسط کاربر، مثل «۲۰ هکتار» */
  source: string;
  value: number;
  unitId: string;
  /** شناسه مرجع آشنا در کتابخانه — «چه تعداد از چه چیزی» */
  refId: string;
  visual: "auto" | "pictogram" | "fill" | "count";
}

/** یک ردیف مقایسه شهودی، مثل «≈ ۲۸ زمین فوتبال» */
export interface CompareRow {
  id: string;
  emoji: string;
  name: string;
  /** چند برابرِ مرجع (۲۸ یعنی ۲۸ زمین فوتبال) */
  count: number;
  /** توضیح یک مرجع، مثل «۱۰۵×۶۸ متر» */
  note?: string;
}

export interface ReelItem {
  id: string;
  /** نام آیتم (استان / شغل / ...) */
  name: string;
  /** برچسب بالای صحنه، مثلا «رتبه ۲۲ کشور» */
  badge: string;
  /** ایموجی آیکن */
  icon: string;
  /** نام استان برای قالب نقشه (باید با نام‌های ایران‌منظومه مطابق باشد) */
  mapName?: string;
  stat1Label?: string;
  stat1Value?: number;
  stat1Unit?: string;
  stat2Label?: string;
  stat2Value?: number;
  stat2Unit?: string;
  /** کارت نسبت، مثلا «نسبت طلاق به ازدواج» با مقدار درصدی */
  ratioLabel?: string;
  ratioValue?: number;
  /** سقف مقیاس نوار (مثلا حداکثر کشوری) */
  ratioScaleMax?: number;
  ratioScaleNote?: string;
  /* ---------- قالب مقایسه شهودی ---------- */
  /** سؤال بالای عدد، مثل «چقدر بزرگ است؟» */
  compareLabel?: string;
  /** مقدار اصلی، مثل ۲۰ */
  compareValue?: number;
  /** شناسه واحد از کتابخانه مقایسه (hectare، ton، …) */
  compareUnitId?: string;
  /** ردیف‌های مقایسه */
  compareRows?: CompareRow[];
  /* ---------- قالب متن + مقایسه درج‌شده ---------- */
  /** عنوان صحنه‌ی استوری */
  storyTitle?: string;
  /** متن صحنه با نشانه‌های ⟦cmp:ID⟧ */
  storyText?: string;
  /** مقایسه‌های درج‌شده‌ی همین متن */
  inlineCompares?: InlineCompare[];
  /** خط پایانی صحنه */
  note?: string;
  /* ---------- قالب آسمان‌نگار (استرالوژی) ---------- */
  /** ماه سال شمسی، مثل «فروردین» */
  astroMonth?: string;
  /** تاریخ/شب رخداد، مثل «شب ۱۴ فروردین» */
  astroDate?: string;
  /** برج / صورت فلکی، مثل «حمل» */
  astroSign?: string;
  /** فهرست سیارات جداشده با ، مثل «زهره، مریخ» */
  astroPlanets?: string;
  /** شناسه فاز یا رخداد ماه (full، new، lunar-eclipse، …) */
  astroPhase?: string;
  /** متن توضیحات که با صدا خوانده می‌شود؛ خالی = متن خودکار از فیلدها */
  astroNarration?: string;
  /* ---------- قالب گفت‌وگوی فروم (ردیتی) ---------- */
  /** نام فروم/ساب‌ردیت، مثل r/AskReddit */
  forumName?: string;
  /** متن سوال (عنوان پست) */
  forumQuestion?: string;
  /** توضیح اختیاری زیر سوال */
  forumDetail?: string;
  /** نام کاربری پرسشگر، مثل u/Sara */
  forumAuthor?: string;
  /** تعداد رای سوال */
  forumVotes?: number;
  /** پاسخ ۱ تا ۳ — نام کاربری، ایموجی آواتار، متن و تعداد رای */
  ans1Author?: string;
  ans1Avatar?: string;
  ans1Text?: string;
  ans1Votes?: number;
  ans2Author?: string;
  ans2Avatar?: string;
  ans2Text?: string;
  ans2Votes?: number;
  ans3Author?: string;
  ans3Avatar?: string;
  ans3Text?: string;
  ans3Votes?: number;
}

export interface ReelProject {
  template: ItemTemplate;
  intro: {
    line1: string;
    line2: string;
    icon: string;
    pill: string;
    year: string;
  };
  outro: {
    enabled: boolean;
    message: string;
  };
  brand: {
    name: string;
    logoEmoji: string;
    handle: string;
    source: string;
  };
  theme: {
    bg: string;
    card: string;
    cream: string;
    orange: string;
  };
  timing: {
    introSec: number;
    itemSec: number;
    outroSec: number;
  };
  items: ReelItem[];
}

export const DEFAULT_THEME = {
  bg: "#162748",
  card: "#1f335b",
  cream: "#f4ebdc",
  orange: "#f07820",
};

export const CANVAS_W = 720;
export const CANVAS_H = 1280;

let uid = 0;
export function newItem(partial: Partial<ReelItem> = {}): ReelItem {
  uid += 1;
  return {
    id: `item-${Date.now()}-${uid}`,
    name: "آیتم جدید",
    badge: "",
    icon: "📊",
    ...partial,
  };
}

/** آیتم آماده برای قالب مقایسه */
export function newCompareItem(partial: Partial<ReelItem> = {}): ReelItem {
  return newItem({
    name: "مقایسه جدید",
    icon: "📐",
    badge: "مقایسه شهودی",
    compareLabel: "چقدر بزرگ است؟",
    compareValue: 10,
    compareUnitId: "hectare",
    compareRows: [],
    ...partial,
  });
}

/** آیتم آماده برای قالب آسمان‌نگار (استرالوژی) */
export function newAstroItem(partial: Partial<ReelItem> = {}): ReelItem {
  const item = newItem({
    name: "آسمان جدید",
    icon: "🌙",
    badge: "آسمان شب",
    ...partial,
  });
  const idx = FA_MONTH_INDEX(item.astroMonth ?? "");
  const def = astroDefaultsFor(idx);
  if (item.astroMonth === undefined) item.astroMonth = def.month;
  if (item.astroDate === undefined) item.astroDate = def.date;
  if (item.astroSign === undefined) item.astroSign = def.sign;
  if (item.astroPlanets === undefined) item.astroPlanets = def.planetsText;
  if (item.astroPhase === undefined) item.astroPhase = def.phase;
  if (item.astroNarration === undefined) item.astroNarration = "";
  return item;
}

/** آیتم آماده برای قالب گفت‌وگوی فروم */
export function newForumItem(partial: Partial<ReelItem> = {}): ReelItem {
  return newItem({
    name: "سوال فروم جدید",
    icon: "💬",
    badge: "سوال داغ فروم",
    forumName: "r/AskReddit",
    forumQuestion: "",
    forumDetail: "",
    forumAuthor: "u/username",
    forumVotes: 1000,
    ans1Author: "u/user1",
    ans1Avatar: "👍",
    ans1Text: "",
    ans1Votes: 500,
    ...partial,
  });
}

/** اندیس ماه فارسی از نام؛ ۰ اگر شناخته نشود */
export function FA_MONTH_INDEX(name: string): number {
  const s = name.trim();
  const months = [
    "فروردین", "اردیبهشت", "خرداد", "تیر", "مرداد", "شهریور",
    "مهر", "آبان", "آذر", "دی", "بهمن", "اسفند",
  ];
  const i = months.findIndex((m) => s.includes(m));
  return i >= 0 ? i : 0;
}

/** تم شب ستاره‌ای برای قالب آسمان‌نگار */
export const ASTRO_THEME = {
  bg: "#0a0e2b",
  card: "#141a42",
  cream: "#eef1ff",
  orange: "#f0a13a",
};

/** تم تیره‌ی ذغالی برای قالب گفت‌وگوی فروم (ردیتی) */
export const FORUM_THEME = {
  bg: "#171a24",
  card: "#232837",
  cream: "#e9edf6",
  orange: "#ff5a1f",
};

/** آیتم آماده برای قالب متن + مقایسه درج‌شده */
export function newStoryItem(partial: Partial<ReelItem> = {}): ReelItem {
  return newItem({
    name: "صفحه متن جدید",
    icon: "✍️",
    badge: "محتوای مقایسه‌ای",
    storyTitle: "عنوان صحنه",
    storyText: "",
    inlineCompares: [],
    ...partial,
  });
}

/** نمونه ۱ — آمیزه‌ی الهام‌گرفته از ویدیوی «نسبت طلاق به ازدواج» (قالب نقشه) */
export function presetDivorce(): ReelProject {
  const mk = (
    rank: number,
    name: string,
    marriages: number,
    divorces: number,
    ratio: number
  ): ReelItem =>
    newItem({
      name,
      badge: `رتبه ${toFaDigits(String(rank))} کشور`,
      icon: "💍",
      mapName: name,
      stat1Label: "تعداد ازدواج",
      stat1Value: marriages,
      stat1Unit: "فقره",
      stat2Label: "تعداد طلاق",
      stat2Value: divorces,
      stat2Unit: "فقره",
      ratioLabel: "نسبت طلاق به ازدواج",
      ratioValue: ratio,
      ratioScaleMax: 52.1,
      ratioScaleNote: "حداکثر کشور: ۵۲٫۱ درصد",
      note: `به ازای هر ۱۰۰ ازدواج، ${toFaDigits(
        String(Math.round(ratio))
      )} طلاق ثبت شده است`,
    });

  return {
    template: "map",
    intro: {
      line1: "",
      line2: "طلاق در کدام استان‌ها کمتر است؟",
      icon: "💍",
      pill: "۱۰ استان با کمترین نسبت طلاق به ازدواج",
      year: "سال ۱۴۰۴",
    },
    outro: { enabled: true, message: "برای دیدن تحلیل‌های بیشتر، ما را فالو کنید" },
    brand: {
      name: "آمارگرافی",
      logoEmoji: "📈",
      handle: "your_page",
      source: "منبع: مرکز آمار ایران، سال ۱۴۰۴",
    },
    theme: { ...DEFAULT_THEME },
    timing: { introSec: 5, itemSec: 7, outroSec: 4 },
    items: [
      mk(22, "زنجان", 21130, 6845, 32.4),
      mk(23, "ایلام", 9480, 3037, 32.0),
      mk(24, "کهگیلویه و بویراحمد", 4479, 1425, 31.8),
      mk(25, "سمنان", 8890, 2810, 31.6),
      mk(26, "خراسان جنوبی", 6480, 2030, 31.3),
      mk(27, "کرمان", 18024, 5571, 30.9),
      mk(28, "یزد", 15470, 4660, 30.1),
      mk(29, "بوشهر", 12460, 3730, 29.9),
      mk(30, "هرمزگان", 16820, 4890, 29.1),
      mk(31, "سیستان و بلوچستان", 18320, 2565, 14.0),
    ],
  };
}

/** نمونه ۲ — قالب مقایسه شهودی: ۲۰ هکتار و ۲ تن */
export function presetCompare(): ReelProject {
  return {
    template: "compare",
    intro: {
      line1: "اعداد را به زبان چیزهای آشنا بگوییم",
      line2: "۲۰ هکتار یعنی چقدر؟",
      icon: "📏",
      pill: "مقایسه اعداد خشک با چیزهای ملموس — از زمین فوتبال تا سیب",
      year: "",
    },
    outro: { enabled: true, message: "برای دیدن تحلیل‌های بیشتر، ما را فالو کنید" },
    brand: {
      name: "آمارگرافی",
      logoEmoji: "📈",
      handle: "your_page",
      source: "مقادیر تقریبی، فقط برای درک مقیاس",
    },
    theme: { ...DEFAULT_THEME },
    timing: { introSec: 5, itemSec: 7, outroSec: 4 },
    items: [
      newCompareItem({
        name: "۲۰ هکتار",
        icon: "🌳",
        badge: "مقایسه شهودی مساحت",
        compareLabel: "چقدر بزرگ است؟",
        compareValue: 20,
        compareUnitId: "hectare",
        compareRows: [
          { id: "c1-1", emoji: "⚽", name: "زمین فوتبال", count: 28, note: "۱۰۵×۶۸ متر، استاندارد فیفا" },
          { id: "c1-2", emoji: "🏊", name: "استخر المپیک (سطح آب)", count: 160, note: "۵۰×۲۵ متر" },
          { id: "c1-3", emoji: "🕌", name: "میدان نقش‌جهان", count: 2.2, note: "اصفهان، حدود ۸۹٬۶۰۰ متر مربع" },
          { id: "c1-4", emoji: "📄", name: "برگ کاغذ A4", count: 3_200_000, note: "این‌قدر کاغذ لازم است برای پوشاندنش!" },
        ],
        note: "۲۰ هکتار یعنی حدود ۲ برابر میدان نقش‌جهان اصفهان",
      }),
      newCompareItem({
        name: "۲ تن بار",
        icon: "🏋️",
        badge: "مقایسه شهودی وزن",
        compareLabel: "چقدر سنگین است؟",
        compareValue: 2,
        compareUnitId: "ton",
        compareRows: [
          { id: "c2-1", emoji: "🐴", name: "اسب", count: 4, note: "متوسط ۵۰۰ کیلوگرم" },
          { id: "c2-2", emoji: "🚗", name: "خودرو سواری", count: 1.3, note: "متوسط ۱٫۵ تن" },
          { id: "c2-3", emoji: "🏗️", name: "کیسه سیمان", count: 40, note: "کیسه ۵۰ کیلوگرمی" },
          { id: "c2-4", emoji: "🍎", name: "سیب", count: 11_000, note: "متوسط ۱۸۰ گرم — همین‌قدر سیب!" },
        ],
        note: "۲ تن بار یعنی حدود ۱۱ هزار سیب یا ۴ اسب بالغ",
      }),
    ],
  };
}

/** نمونه ۳ — آمیزه‌ی الهام‌گرفته از ویدیوی «مشاغل پرکار» (قالب آیکن) */
export function presetJobs(): ReelProject {
  const mk = (
    rank: number,
    name: string,
    icon: string,
    percent: number
  ): ReelItem =>
    newItem({
      name,
      badge: `رتبه ${toFaDigits(String(rank))}`,
      icon,
      stat1Label: "سهم شاغلان",
      stat1Value: percent,
      stat1Unit: "درصد",
      ratioLabel: "کار بیش از ۴۸ ساعت در هفته",
      ratioValue: percent,
      ratioScaleMax: 100,
      note: "سهم شاغلینی که بیش از ۴۸ ساعت در هفته کار می‌کنند",
    });

  return {
    template: "icon",
    intro: {
      line1: "۱۰ شغل با بیشترین ساعت کاری",
      line2: "شما چند ساعت کار می‌کنید؟",
      icon: "⏰",
      pill: "سهم شاغلینی که بیش از ۴۸ ساعت در هفته کار می‌کنند",
      year: "سال ۱۴۰۳",
    },
    outro: { enabled: true, message: "برای دیدن تحلیل‌های بیشتر، ما را فالو کنید" },
    brand: {
      name: "آمارگرافی",
      logoEmoji: "📈",
      handle: "your_page",
      source: "منبع: مرکز آمار ایران، سال ۱۴۰۳",
    },
    theme: { ...DEFAULT_THEME },
    timing: { introSec: 5, itemSec: 6, outroSec: 4 },
    items: [
      mk(1, "رستوران و هتلداری", "🍽️", 71.9),
      mk(2, "خیاطی و پوشاک", "🧵", 65.4),
      mk(3, "صنعت و گاز", "🏭", 63.1),
      mk(4, "حمل و نقل و انبارداری", "🚚", 61.7),
      mk(5, "معدن", "⛏️", 58.3),
      mk(6, "خدمات اداری و پشتیبانی", "🎧", 51.6),
      mk(7, "کشاورزی و باغداری", "🌾", 49.2),
      mk(8, "ساخت و نصب تجهیزات", "🔧", 47.5),
      mk(9, "آب، فاضلاب و برق", "🚰", 45.1),
      mk(10, "فروشگاه و توزیع", "🏪", 43.7),
    ],
  };
}

/** نمونه ۴ — قالب متن + مقایسه درج‌شده: چیپ‌های نارنجی داخل متن */
export function presetStory(): ReelProject {
  const c1 = newCmpId();
  const c2 = newCmpId();
  const c3 = newCmpId();
  return {
    template: "story",
    intro: {
      line1: "عدد را داخل خودِ متن شهودی کنیم",
      line2: "متن + مقایسه‌ی درج‌شده",
      icon: "✍️",
      pill: "چیپ‌های نارنجیِ متن، هر کدام انیمیشن مخصوص خودشان را دارند",
      year: "",
    },
    outro: { enabled: true, message: "برای دیدن تحلیل‌های بیشتر، ما را فالو کنید" },
    brand: {
      name: "آمارگرافی",
      logoEmoji: "📈",
      handle: "your_page",
      source: "مقادیر تقریبی، فقط برای درک مقیاس",
    },
    theme: { ...DEFAULT_THEME },
    timing: { introSec: 5, itemSec: 8, outroSec: 4 },
    items: [
      newStoryItem({
        name: "۲۰ هکتار جنگل شهری",
        icon: "🌳",
        badge: "بخش اول — گزارش شهری",
        storyTitle: "جنگلِ وسطِ شهر",
        storyText: `شهرداری امسال ۲۰ هکتار${cmpMarker(c1)} فضای سبز تازه در حاشیه‌ی بزرگراه کاشته است. قرار است این جنگل ۵۰ سال${cmpMarker(c2)} سرِپا بماند و نفسِ شهر را تازه کند.`,
        inlineCompares: [
          {
            id: c1,
            source: "۲۰ هکتار",
            value: 20,
            unitId: "hectare",
            refId: "football-field",
            visual: "auto",
          },
          {
            id: c2,
            source: "۵۰ سال",
            value: 50,
            unitId: "year",
            refId: "human-life",
            visual: "auto",
          },
        ],
        note: "هر چیپ نارنجی داخل متن، مقایسه‌ی شهودی همان عدد است",
      }),
      newStoryItem({
        name: "۲ تن بار میوه",
        icon: "🍎",
        badge: "بخش دوم — گزارش میدان بار",
        storyTitle: "شب‌های میدان بار",
        storyText: `هر شب بیش از ۲ تن${cmpMarker(c3)} سیب از میدان بار به ویترین مغازه‌ها می‌رسد؛ کوهی از سیب که هیچ‌وقت تمام نمی‌شود.`,
        inlineCompares: [
          {
            id: c3,
            source: "۲ تن",
            value: 2,
            unitId: "ton",
            refId: "apple",
            visual: "auto",
          },
        ],
        note: "اعداد تخمینی و برای درک مقیاس است",
      }),
    ],
  };
}

/** نمونه ۵ — قالب آسمان‌نگار: تقویم آسمانِ شب در ماه‌های سال */
export function presetAstroSky(): ReelProject {
  const mk = (monthIdx: number, over: Partial<ReelItem> = {}): ReelItem => {
    const def = astroDefaultsFor(monthIdx);
    return newAstroItem({
      name: def.month,
      badge: `آسمان شبِ ${def.month}`,
      icon: "🌙",
      astroMonth: def.month,
      astroDate: def.date,
      astroSign: def.sign,
      astroPlanets: def.planetsText,
      astroPhase: def.phase,
      ...over,
    });
  };

  const items = [
    mk(0),
    mk(3),
    mk(6, { astroPhase: "wax-crescent", astroPlanets: "زهره، عطارد" }),
    mk(8),
    mk(11),
  ];
  items.forEach((it) => {
    it.astroNarration = ""; // متن خودکار از فیلدها ساخته می‌شود
    it.note = "";
  });

  return {
    template: "astro",
    intro: {
      line1: "تقویم آسمانِ شب",
      line2: "ماه در ماه‌های سال",
      icon: "🔭",
      pill: "سیارات در گردش، ماه در مسیرش — با توضیح صوتی همگام",
      year: "سال ۱۴۰۴",
    },
    outro: {
      enabled: true,
      message: "برای دیدن آسمان‌نگارهای بیشتر، ما را فالو کنید",
    },
    brand: {
      name: "آمارگرافی",
      logoEmoji: "🔭",
      handle: "your_page",
      source: "پیکربندی نمایشی آسمان — مقیاس‌ها واقعی نیستند",
    },
    theme: { ...ASTRO_THEME },
    timing: { introSec: 5, itemSec: 8, outroSec: 4 },
    items,
  };
}

/** نمونه ۶ — قالب آسمان‌نگار: برج‌ها؛ زبان ستاره‌ها */
export function presetAstroSigns(): ReelProject {
  const mk = (monthIdx: number, over: Partial<ReelItem> = {}): ReelItem => {
    const def = astroDefaultsFor(monthIdx);
    return newAstroItem({
      name: def.sign,
      badge: def.date.replace("شب ", ""),
      icon: "✦",
      astroMonth: def.month,
      astroDate: "",
      astroSign: def.sign,
      astroPlanets: def.planetsText,
      astroPhase: "none",
      ...over,
    });
  };

  const items = [
    mk(0, { astroPlanets: "مریخ" }),
    mk(4, { astroPlanets: "خورشید" }),
    mk(6, { astroPlanets: "زهره" }),
    mk(8, { astroPlanets: "مشتری" }),
  ];
  items.forEach((it) => {
    it.astroNarration = "";
    it.note = "";
  });

  return {
    template: "astro",
    intro: {
      line1: "زبانِ ستاره‌ها",
      line2: "برج‌های زودیاک",
      icon: "✨",
      pill: "صورت فلکی، سیاره حاکم و قصه‌ی هر برج",
      year: "",
    },
    outro: { enabled: true, message: "برج خودت را در کامنت‌ها بنویس" },
    brand: {
      name: "آمارگرافی",
      logoEmoji: "🔭",
      handle: "your_page",
      source: "برج‌ها سرگرمی‌اند؛ ستاره‌شناسی را جدی‌تر از این بخوانید",
    },
    theme: { ...ASTRO_THEME },
    timing: { introSec: 5, itemSec: 8, outroSec: 4 },
    items,
  };
}

/** نمونه ۷ — قالب گفت‌وگوی فروم: سوال جالب + پاسخ‌های برتر مردم */
export function presetForum(): ReelProject {
  const mk = (over: Partial<ReelItem>): ReelItem => newForumItem(over);

  return {
    template: "forum",
    intro: {
      line1: "سوال‌های جالب فروم‌ها",
      line2: "با جواب‌های مردمی",
      icon: "💬",
      pill: "سوالِ داغ + سه پاسخ برتر — همان سبک پست‌های وایرال ردیتی",
      year: "",
    },
    outro: {
      enabled: true,
      message: "جواب تو چیست؟ در کامنت‌ها بنویس",
    },
    brand: {
      name: "آمارگرافی",
      logoEmoji: "💬",
      handle: "your_page",
      source: "سوال و پاسخ‌ها نمونه‌ی نمایشی هستند",
    },
    theme: { ...FORUM_THEME },
    timing: { introSec: 5, itemSec: 7, outroSec: 4 },
    items: [
      mk({
        name: "عادت‌های کوچکِ تغییردهنده",
        icon: "🔥",
        badge: "سوال داغِ هفته",
        forumName: "r/ZendegiRahat",
        forumAuthor: "u/Sara_Nevesht",
        forumVotes: 12400,
        forumQuestion:
          "بهترین عادتِ کوچکی که زندگی‌ات را زیر و رو کرد چه بود؟",
        forumDetail:
          "تازگی چند چیزِ کوچک را شروع کردم و واقعاً فرق کرد؛ تجربه‌های شما چیست؟",
        ans1Author: "u/Hamed_Doosh",
        ans1Avatar: "👟",
        ans1Text:
          "پیاده‌رویِ ۲۰ دقیقه‌ای بعد از ناهار؛ خواب و تمرکزم کاملاً عوض شد.",
        ans1Votes: 8300,
        ans2Author: "u/Mahi_Codes",
        ans2Avatar: "📵",
        ans2Text:
          "گوشی از یک ساعت قبل خواب می‌رود بیرونِ اتاق؛ صبح‌ها انگار آدمِ تازه‌ای‌ام.",
        ans2Votes: 5100,
        ans3Author: "u/Negin_2",
        ans3Avatar: "💧",
        ans3Text: "یک لیوان آب بلافاصله بعد از بیدارشدن؛ ساده ولی معجزه می‌کند.",
        ans3Votes: 3400,
        note: "عادتِ کوچکِ تو چیست؟ در کامنت‌ها بنویس",
      }),
      mk({
        name: "مهارت‌های کم‌هزینه",
        icon: "💡",
        badge: "سوال پرجواب",
        forumName: "r/KarDoost",
        forumAuthor: "u/Amir_Karshenas",
        forumVotes: 9800,
        forumQuestion:
          "کدام مهارتِ ارزان، بیشترین بازده را در زندگیت داشت؟",
        forumDetail: "",
        ans1Author: "u/Typist_Ali",
        ans1Avatar: "⌨️",
        ans1Text: "تایپِ ده‌انگشتی؛ هر روز ساعت‌ها از وقتِ من را آزاد می‌کند.",
        ans1Votes: 6100,
        ans2Author: "u/Chef_Maryam",
        ans2Avatar: "🍳",
        ans2Text: "آشپزیِ پایه؛ هم پولم نجات پیدا کرد هم سلامتیم.",
        ans2Votes: 4700,
        ans3Author: "u/Mozaker_M",
        ans3Avatar: "🤝",
        ans3Text: "اصولِ مذاکره؛ حقوقِ بعدی‌ام ۴۰ درصد بیشتر شد.",
        ans3Votes: 5200,
        note: "مهارتِ بعدی‌ات را از کامنت‌ها انتخاب کن",
      }),
      mk({
        name: "نصیحت‌های اینترنتی",
        icon: "🤦",
        badge: "طنزِ فروم",
        forumName: "r/KhandeBazaar",
        forumAuthor: "u/Reza_Shookhi",
        forumVotes: 15600,
        forumQuestion: "بدترین نصیحتی که اینترنت به تو داد چه بود؟",
        forumDetail:
          "هرچه «همه‌اش توی اینترنت هست» درست نبود؛ کلاسیک‌ترین شکست‌ها را بنویسید!",
        ans1Author: "u/Yakh_Zade",
        ans1Avatar: "🧊",
        ans1Text: "لپ‌تاپ را بگذار یخچال تا خنک شود… بله، خداحافظ گارانتی.",
        ans1Votes: 9200,
        ans2Author: "u/Battery_Jadugar",
        ans2Avatar: "🔋",
        ans2Text: "برای باتری بهتر، تا صفرِ کامل تخلیه کن؛ مالِ باتری‌های قدیمی!",
        ans2Votes: 6400,
        ans3Author: "u/Baran_Dide",
        ans3Avatar: "🌧️",
        ans3Text: "برای سرماخوردگی، پیاز کنارِ تخت؛ فقط گریه‌ام راه افتاد.",
        ans3Votes: 7800,
        note: "بدترین نصیحتِ اینترنتیِ تو چه بود؟ بنویس!",
      }),
    ],
  };
}

export function toFaDigits(s: string): string {
  const fa = "۰۱۲۳۴۵۶۷۸۹";
  return s.replace(/[0-9]/g, (d) => fa[Number(d)]);
}