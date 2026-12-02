import type { ReelItem } from "./types";

/* ==================================================================
   کتابخانه استرالوژی — قالب آسمان‌نگار
   ماه‌های شمسی، برج‌ها و صورت‌های فلکی، سیارات، فازها و رخدادهای ماه،
   سازنده‌ی خودکار متن نریشن و تقسیم توضیحات به «قطعه‌های همگام با صدا».
   ================================================================== */

/* ---------------- ماه‌های سال شمسی ---------------- */

export const FA_MONTHS = [
  "فروردین",
  "اردیبهشت",
  "خرداد",
  "تیر",
  "مرداد",
  "شهریور",
  "مهر",
  "آبان",
  "آذر",
  "دی",
  "بهمن",
  "اسفند",
] as const;

/* ---------------- برج‌ها و صورت‌های فلکی ---------------- */

export interface ZodiacSign {
  id: string;
  name: string;
  latin: string;
  /** بازه‌ی تقریبی در تقویم شمسی */
  range: string;
  element: "آتش" | "خاک" | "هوا" | "آب";
  rulers: string[];
  trait: string;
  /** الگوی ستاره‌ها — مختصات نرمال ۰..۱ */
  stars: Array<[number, number, number]>;
  /** یال‌های خطوط صورت فلکی بر اساس اندیس ستاره */
  edges: Array<[number, number]>;
}

export const ZODIAC_SIGNS: ZodiacSign[] = [
  {
    id: "hamal",
    name: "حمل",
    latin: "Aries",
    range: "۱ فروردین تا ۳۱ فروردین",
    element: "آتش",
    rulers: ["مریخ"],
    trait: "جرئت و شروع‌کنندگی",
    stars: [
      [0.08, 0.72, 1.0],
      [0.34, 0.52, 1.4],
      [0.63, 0.44, 1.1],
      [0.92, 0.3, 1.5],
    ],
    edges: [
      [0, 1],
      [1, 2],
      [2, 3],
    ],
  },
  {
    id: "saur",
    name: "ثور",
    latin: "Taurus",
    range: "۱ اردیبهشت تا ۳۱ اردیبهشت",
    element: "خاک",
    rulers: ["زهره"],
    trait: "استقامت و لذت‌گرایی",
    stars: [
      [0.12, 0.18, 1.0],
      [0.3, 0.42, 1.2],
      [0.44, 0.6, 1.0],
      [0.56, 0.48, 1.0],
      [0.52, 0.26, 1.1],
      [0.76, 0.68, 1.7],
      [0.92, 0.8, 1.0],
    ],
    edges: [
      [0, 1],
      [1, 2],
      [2, 3],
      [2, 4],
      [3, 5],
      [5, 6],
    ],
  },
  {
    id: "javza",
    name: "جوزا",
    latin: "Gemini",
    range: "۱ خرداد تا ۳۱ خرداد",
    element: "هوا",
    rulers: ["عطارد"],
    trait: "کنجکاوی و دوگانه‌گی",
    stars: [
      [0.16, 0.88, 1.2],
      [0.2, 0.6, 1.0],
      [0.26, 0.3, 1.3],
      [0.4, 0.55, 1.0],
      [0.46, 0.24, 1.0],
      [0.76, 0.84, 1.2],
      [0.7, 0.55, 1.0],
      [0.74, 0.26, 1.2],
      [0.6, 0.5, 1.0],
      [0.9, 0.58, 1.0],
    ],
    edges: [
      [0, 1],
      [1, 2],
      [1, 3],
      [3, 4],
      [5, 6],
      [6, 7],
      [6, 8],
      [8, 9],
    ],
  },
  {
    id: "sartan",
    name: "سرطان",
    latin: "Cancer",
    range: "۱ تیر تا ۳۱ تیر",
    element: "آب",
    rulers: ["ماه"],
    trait: "حس اطلاع و مراقبت",
    stars: [
      [0.5, 0.16, 1.3],
      [0.5, 0.5, 1.0],
      [0.24, 0.84, 1.2],
      [0.76, 0.84, 1.2],
      [0.62, 0.48, 1.0],
    ],
    edges: [
      [1, 0],
      [1, 2],
      [1, 3],
      [1, 4],
    ],
  },
  {
    id: "asad",
    name: "اسد",
    latin: "Leo",
    range: "۱ مرداد تا ۳۱ مرداد",
    element: "آتش",
    rulers: ["خورشید"],
    trait: "اقتدار و درخشش",
    stars: [
      [0.14, 0.2, 1.0],
      [0.24, 0.44, 1.2],
      [0.4, 0.6, 1.0],
      [0.36, 0.8, 1.0],
      [0.55, 0.9, 1.6],
      [0.72, 0.64, 1.2],
      [0.92, 0.5, 1.5],
    ],
    edges: [
      [0, 1],
      [1, 2],
      [2, 3],
      [3, 4],
      [4, 5],
      [5, 6],
    ],
  },
  {
    id: "sanbole",
    name: "سنبله",
    latin: "Virgo",
    range: "۱ شهریور تا ۳۱ شهریور",
    element: "خاک",
    rulers: ["عطارد"],
    trait: "دقت و توجه به جزئیات",
    stars: [
      [0.1, 0.84, 1.2],
      [0.3, 0.7, 1.0],
      [0.5, 0.5, 1.2],
      [0.46, 0.24, 1.0],
      [0.7, 0.58, 1.0],
      [0.9, 0.34, 1.4],
    ],
    edges: [
      [0, 1],
      [1, 2],
      [2, 3],
      [2, 4],
      [4, 5],
    ],
  },
  {
    id: "mizan",
    name: "میزان",
    latin: "Libra",
    range: "۱ مهر تا ۳۰ مهر",
    element: "هوا",
    rulers: ["زهره"],
    trait: "توازن و انصاف",
    stars: [
      [0.2, 0.78, 1.2],
      [0.8, 0.78, 1.2],
      [0.5, 0.2, 1.3],
      [0.5, 0.62, 1.0],
    ],
    edges: [
      [0, 1],
      [1, 2],
      [2, 0],
      [3, 2],
    ],
  },
  {
    id: "aqrab",
    name: "عقرب",
    latin: "Scorpio",
    range: "۱ آبان تا ۳۰ آبان",
    element: "آب",
    rulers: ["مریخ"],
    trait: "شدت و رازآلودگی",
    stars: [
      [0.86, 0.88, 1.3],
      [0.7, 0.74, 1.0],
      [0.6, 0.55, 1.0],
      [0.46, 0.4, 1.1],
      [0.26, 0.3, 1.0],
      [0.12, 0.42, 1.0],
      [0.2, 0.6, 1.0],
      [0.36, 0.64, 1.2],
    ],
    edges: [
      [0, 1],
      [1, 2],
      [2, 3],
      [3, 4],
      [4, 5],
      [5, 6],
      [6, 7],
    ],
  },
  {
    id: "ghaus",
    name: "قوس",
    latin: "Sagittarius",
    range: "۱ آذر تا ۳۰ آذر",
    element: "آتش",
    rulers: ["مشتری"],
    trait: "آزادی و کاوش",
    stars: [
      [0.2, 0.8, 1.1],
      [0.35, 0.55, 1.2],
      [0.55, 0.6, 1.0],
      [0.5, 0.3, 1.1],
      [0.7, 0.35, 1.0],
      [0.85, 0.55, 1.2],
      [0.65, 0.85, 1.0],
    ],
    edges: [
      [0, 1],
      [1, 2],
      [2, 3],
      [3, 4],
      [4, 5],
      [2, 5],
      [5, 6],
      [6, 0],
    ],
  },
  {
    id: "jadi",
    name: "جدی",
    latin: "Capricorn",
    range: "۱ دی تا ۳۰ دی",
    element: "خاک",
    rulers: ["زحل"],
    trait: "سخت‌کوشی و هدف",
    stars: [
      [0.1, 0.68, 1.2],
      [0.3, 0.4, 1.0],
      [0.5, 0.26, 1.0],
      [0.7, 0.36, 1.0],
      [0.9, 0.6, 1.3],
    ],
    edges: [
      [0, 1],
      [1, 2],
      [2, 3],
      [3, 4],
    ],
  },
  {
    id: "dalv",
    name: "دلو",
    latin: "Aquarius",
    range: "۱ بهمن تا ۳۰ بهمن",
    element: "هوا",
    rulers: ["زحل"],
    trait: "نوآوری و متفاوت‌بودن",
    stars: [
      [0.1, 0.34, 1.0],
      [0.3, 0.55, 1.1],
      [0.5, 0.34, 1.0],
      [0.7, 0.55, 1.0],
      [0.9, 0.34, 1.0],
      [0.46, 0.76, 1.0],
      [0.66, 0.82, 1.0],
    ],
    edges: [
      [0, 1],
      [1, 2],
      [2, 3],
      [3, 4],
      [1, 5],
      [5, 6],
    ],
  },
  {
    id: "hut",
    name: "حوت",
    latin: "Pisces",
    range: "۱ اسفند تا ۲۹ اسفند",
    element: "آب",
    rulers: ["نپتون"],
    trait: "رؤیا و همدلی",
    stars: [
      [0.1, 0.24, 1.2],
      [0.3, 0.3, 1.0],
      [0.5, 0.5, 1.0],
      [0.6, 0.75, 1.1],
      [0.85, 0.85, 1.2],
      [0.35, 0.75, 1.0],
      [0.15, 0.6, 1.0],
    ],
    edges: [
      [0, 1],
      [1, 2],
      [2, 3],
      [3, 4],
      [2, 5],
      [5, 6],
    ],
  },
];

/** صورت فلکی با نام فارسی (با تحمل فاصله و «برج») */
export function signByName(name: string | undefined): ZodiacSign | null {
  if (!name) return null;
  const s = name.replace(/برج\s*/g, "").trim();
  return (
    ZODIAC_SIGNS.find((z) => z.name === s || z.latin.toLowerCase() === s.toLowerCase()) ??
    null
  );
}

/* ---------------- سیارات ---------------- */

export interface PlanetDef {
  name: string;
  color: string;
  glow: string;
  /** شعاع نمایشی */
  r: number;
  ring?: boolean;
}

export const PLANETS: PlanetDef[] = [
  { name: "عطارد", color: "#c8b69c", glow: "#e8dcc4", r: 9 },
  { name: "زهره", color: "#f4cf8e", glow: "#ffe9bd", r: 14 },
  { name: "زمین", color: "#4f97dd", glow: "#9cc8f2", r: 13 },
  { name: "مریخ", color: "#dd5f36", glow: "#ff9d72", r: 11 },
  { name: "مشتری", color: "#e2a86d", glow: "#f7cf9e", r: 20 },
  { name: "زحل", color: "#e5c98f", glow: "#f7e3b4", r: 17, ring: true },
  { name: "اورانوس", color: "#9fd9dd", glow: "#cdf0f2", r: 12 },
  { name: "نپتون", color: "#5f7ede", glow: "#9fb2f4", r: 12 },
  { name: "خورشید", color: "#ffd76e", glow: "#fff3c4", r: 26 },
];

export function planetByName(name: string): PlanetDef | null {
  const s = name.trim();
  if (!s) return null;
  return PLANETS.find((p) => p.name === s) ?? null;
}

/** فهرست سیارات از متن «زهره، مریخ» */
export function planetsOf(item: ReelItem): PlanetDef[] {
  return (item.astroPlanets ?? "")
    .split(/[،,]/)
    .map((s) => s.trim())
    .map((s) => planetByName(s))
    .filter((p): p is PlanetDef => p !== null)
    .slice(0, 4);
}

/* ---------------- فازها و رخدادهای ماه ---------------- */

export interface MoonPhaseDef {
  id: string;
  name: string;
  /** میزان روشنایی ۰..۱ */
  illum: number;
  /** در lunation: ۰ ماه نو، ۰٫۵ بدر */
  pos: number;
  event?: "lunar-eclipse" | "solar-eclipse";
}

export const MOON_PHASES: MoonPhaseDef[] = [
  { id: "new", name: "ماه نو", illum: 0, pos: 0 },
  { id: "wax-crescent", name: "هلال نو", illum: 0.2, pos: 0.15 },
  { id: "first-quarter", name: "تربیع اول", illum: 0.5, pos: 0.28 },
  { id: "wax-gibbous", name: "اح‌دل", illum: 0.8, pos: 0.4 },
  { id: "full", name: "ماه بدر", illum: 1, pos: 0.5 },
  { id: "wane-gibbous", name: "اح‌دل کاهنده", illum: 0.8, pos: 0.62 },
  { id: "last-quarter", name: "تربیع آخر", illum: 0.5, pos: 0.74 },
  { id: "wane-crescent", name: "هلال آخر", illum: 0.2, pos: 0.88 },
  { id: "lunar-eclipse", name: "خسوف ماه", illum: 1, pos: 0.5, event: "lunar-eclipse" },
  { id: "solar-eclipse", name: "کسوف خورشید", illum: 0, pos: 0, event: "solar-eclipse" },
  { id: "none", name: "بدون ماه", illum: -1, pos: 0 },
];

export function phaseByName(name: string | undefined): MoonPhaseDef {
  const s = (name ?? "").trim();
  const hit = MOON_PHASES.find((m) => m.id === s || m.name === s);
  return hit ?? MOON_PHASES[4];
}

/* ---------------- پیکربندی پیش‌فرض هر ماه ---------------- */

const MONTH_DEFAULTS: Record<
  number,
  { sign: string; planets: string[]; phase: string; date: string }
> = {
  0: { sign: "حمل", planets: ["زهره", "مریخ"], phase: "full", date: "شب ۱۴ فروردین" },
  1: { sign: "ثور", planets: ["زهره", "عطارد"], phase: "wax-gibbous", date: "شب ۱۰ اردیبهشت" },
  2: { sign: "جوزا", planets: ["عطارد", "زهره"], phase: "first-quarter", date: "شب ۷ خرداد" },
  3: { sign: "سرطان", planets: ["زهره", "مریخ"], phase: "lunar-eclipse", date: "شب ۱۵ تیر" },
  4: { sign: "اسد", planets: ["مشتری", "زهره"], phase: "full", date: "شب ۱۴ مرداد" },
  5: { sign: "سنبله", planets: ["عطارد", "مشتری"], phase: "last-quarter", date: "شب ۲۲ شهریور" },
  6: { sign: "میزان", planets: ["زهره", "عطارد"], phase: "wax-crescent", date: "شب ۴ مهر" },
  7: { sign: "عقرب", planets: ["مریخ", "زهره"], phase: "full", date: "شب ۱۴ آبان" },
  8: { sign: "قوس", planets: ["مشتری", "زحل"], phase: "wane-gibbous", date: "شب ۱۸ آذر" },
  9: { sign: "جدی", planets: ["زحل", "مشتری"], phase: "new", date: "شب ۲ دی" },
  10: { sign: "دلو", planets: ["مشتری", "مریخ"], phase: "first-quarter", date: "شب ۸ بهمن" },
  11: { sign: "حوت", planets: ["زهره", "نپتون"], phase: "solar-eclipse", date: "روز ۱ اسفند" },
};

export function astroDefaultsFor(monthIdx: number) {
  const d = MONTH_DEFAULTS[((monthIdx % 12) + 12) % 12];
  return {
    month: FA_MONTHS[((monthIdx % 12) + 12) % 12],
    ...d,
    planetsText: d.planets.join("، "),
  };
}

/* ---------------- متن نریشن خودکار ---------------- */

const PHASE_SENTENCE: Record<string, string> = {
  new: "آسمان در تاریکی ماه نو، بهترین شب برای رصد سیارات و شهاب‌ها است.",
  "wax-crescent": "هلال نازک ماه، غروب‌ها بر فراز افق غربی می‌درخشد.",
  "first-quarter": "ماه به تربیع اول رسیده؛ تا نیمه‌شب در آسمان است.",
  "wax-gibbous": "ماه هر شب پُرتر می‌شود و به بدر نزدیک می‌شود.",
  full: "امشب ماه بدر است؛ تمام شب، آسمان را روشن نگه می‌دارد.",
  "wane-gibbous": "بدر گذشته و ماه هر شب دیرتر از نیمه‌شب طلوع می‌کند.",
  "last-quarter": "ماه در تربیع آخر است؛ نیمه‌شب طلوع می‌کند و صبح‌ها دیده می‌شود.",
  "wane-crescent": "هلال کاهنده سحرگاهان نزدیک افق شرقی می‌درخشد؛ نشانه ماه نو.",
  "lunar-eclipse": "امشب خسوف است؛ ماه کامل در سایه زمین سرخ می‌شود.",
  "solar-eclipse": "امروز کسوف است؛ قرص ماه، خورشید را می‌پوشاند و روز ناگهان شب می‌شود.",
  none: "",
};

/**
 * متن توضیحات خودکار برای یک آیتم آسمان‌نگار — مبنای نریشن صوتی.
 * اگر کاربر متن دلخواه نوشته باشد همان استفاده می‌شود.
 */
export function defaultAstroNarration(item: ReelItem): string {
  const parts: string[] = [];
  const month = item.astroMonth || item.name || "این ماه";
  const date = item.astroDate;
  const sign = signByName(item.astroSign);
  const planets = planetsOf(item);
  const phase = phaseByName(item.astroPhase);

  parts.push(
    date
      ? `${month}؛ ${date}.`
      : `${month}؛ سفری در آسمان شب.`
  );
  if (sign) {
    parts.push(
      `برج ${sign.name} با صورت فلکی ${sign.latin} بر فراز افق است؛ نماد ${sign.trait}.`
    );
  }
  if (planets.length === 1) {
    parts.push(`${planets[0].name} در این شب‌ها به‌روشنی در حال گردش است.`);
  } else if (planets.length >= 2) {
    parts.push(
      `${planets[0].name} و ${planets[1].name} در حال گردش به دور خورشیدند و هر شب جابه‌جا می‌درخشند.`
    );
  }
  const ps = PHASE_SENTENCE[phase.id] ?? "";
  if (ps) parts.push(ps);
  if (item.note) parts.push(item.note);
  return parts.join(" ");
}

/** متن نهایی نریشن: متن کاربر یا متن خودکار فیلدها */
export function narrationTextOf(item: ReelItem): string {
  const custom = (item.astroNarration ?? "").trim();
  return custom || defaultAstroNarration(item);
}

/* ---------------- قطعه‌بندی توضیحات برای همگام‌سازی ---------------- */

export interface NarrChunk {
  text: string;
  words: string[];
  /** زمان شروع و پایان قطعه نسبت به شروع صدا (ثانیه) */
  t0: number;
  t1: number;
}

/** شکستن متن به جمله‌ها (قطعه‌های زیرنویس) */
export function splitNarrationChunks(text: string): string[] {
  const s = text.replace(/\s+/g, " ").trim();
  if (!s) return [];
  const raw = s.split(/(?<=[.!؟…])\s+|\n+/g).map((x) => x.trim()).filter(Boolean);
  return raw.length ? raw : [s];
}

/** تقسیم زمانی قطعه‌ها به‌ازای مدت صدا — وزن بر اساس طول کاراکتر */
export function captionTimings(chunks: string[], audioDur: number, lead: number): NarrChunk[] {
  const list = chunks.filter(Boolean);
  if (list.length === 0) return [];
  const weights = list.map((c) => Math.max(c.length, 6));
  const total = weights.reduce((a, b) => a + b, 0);
  const span = Math.max(audioDur, 1);
  const out: NarrChunk[] = [];
  let acc = 0;
  for (let i = 0; i < list.length; i++) {
    const t0 = lead + (acc / total) * span;
    acc += weights[i];
    const t1 = lead + (acc / total) * span;
    out.push({
      text: list[i],
      words: list[i].split(/\s+/).filter(Boolean),
      t0,
      t1,
    });
  }
  return out;
}

/* ---------------- ثابت‌های زمانی نریشن ---------------- */

/** صدا چند ثانیه بعد از شروع صحنه پخش می‌شود */
export const ASTRO_LEAD_SEC = 0.7;
/** چند ثانیه بعد از پایان صدا، صحنه می‌ماند */
export const ASTRO_TAIL_SEC = 0.9;

/** مدت صحنه‌ی یک آیتم آسمان‌نگار بر اساس طول صدا */
export function astroSceneDuration(audioDur: number | undefined, fallbackSec: number): number {
  if (audioDur && audioDur > 0.4) {
    return ASTRO_LEAD_SEC + audioDur + ASTRO_TAIL_SEC;
  }
  return Math.max(fallbackSec, 6);
}

/** تخمین طول صدا وقتی هنوز فایل صوتی ساخته نشده — فقط برای پیش‌نمایش زمان‌بندی */
export function estimateAstroAudio(text: string, speed = 1.2): number {
  const chars = text.replace(/\s+/g, " ").trim().length;
  const cps = 13.0 * (speed / 1.2);
  return Math.max(2.2, chars / cps + 0.8);
}
