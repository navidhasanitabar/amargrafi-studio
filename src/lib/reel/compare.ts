import { toFaDigits } from "./types";

/* ==================================================================
   موتور مقایسه شهودی — کتابخانه واحدها و مراجع آشنا
   هدف: تبدیل اعداد خشک (هکتار، تن، گیگابایت…) به چیزهای ملموس
   ================================================================== */

export type UnitCategory =
  | "area"
  | "mass"
  | "length"
  | "volume"
  | "energy"
  | "data"
  | "time"
  | "speed"
  | "population"
  | "money";

export interface UnitCategoryInfo {
  id: UnitCategory;
  name: string;
  emoji: string;
}

export const CATEGORIES: UnitCategoryInfo[] = [
  { id: "area", name: "مساحت", emoji: "🗺️" },
  { id: "mass", name: "وزن و جرم", emoji: "⚖️" },
  { id: "length", name: "طول و ارتفاع", emoji: "📏" },
  { id: "volume", name: "حجم و ظرفیت", emoji: "🪣" },
  { id: "energy", name: "انرژی", emoji: "⚡" },
  { id: "data", name: "حجم داده", emoji: "💾" },
  { id: "time", name: "زمان", emoji: "⏱️" },
  { id: "speed", name: "سرعت", emoji: "🏎️" },
  { id: "population", name: "جمعیت", emoji: "👥" },
  { id: "money", name: "پول", emoji: "💰" },
];

export interface UnitDef {
  id: string;
  name: string;
  category: UnitCategory;
  /** ضریب تبدیل به واحد پایه دسته */
  toBase: number;
}

/** واحد پایه هر دسته: مساحت→مترمربع، جرم→کیلوگرم، طول→متر، حجم→لیتر،
    انرژی→کیلووات‌ساعت، داده→مگابایت، زمان→ثانیه، سرعت→کیلومتر بر ساعت،
    جمعیت→نفر، پول→دلار */
export const UNITS: UnitDef[] = [
  // مساحت (متر مربع)
  { id: "m2", name: "متر مربع", category: "area", toBase: 1 },
  { id: "hectare", name: "هکتار", category: "area", toBase: 10_000 },
  { id: "donum", name: "دونم", category: "area", toBase: 1_000 },
  { id: "acre", name: "اَکر", category: "area", toBase: 4_046.86 },
  { id: "km2", name: "کیلومتر مربع", category: "area", toBase: 1_000_000 },
  // جرم (کیلوگرم)
  { id: "g", name: "گرم", category: "mass", toBase: 0.001 },
  { id: "kg", name: "کیلوگرم", category: "mass", toBase: 1 },
  { id: "ton", name: "تن", category: "mass", toBase: 1_000 },
  { id: "kton", name: "هزار تن", category: "mass", toBase: 1_000_000 },
  { id: "mton", name: "میلیون تن", category: "mass", toBase: 1_000_000_000 },
  { id: "pond", name: "پوند", category: "mass", toBase: 0.4536 },
  { id: "carat", name: "قیراط", category: "mass", toBase: 0.0002 },
  // طول (متر)
  { id: "mm", name: "میلی‌متر", category: "length", toBase: 0.001 },
  { id: "cm", name: "سانتی‌متر", category: "length", toBase: 0.01 },
  { id: "m", name: "متر", category: "length", toBase: 1 },
  { id: "km", name: "کیلومتر", category: "length", toBase: 1_000 },
  { id: "mile", name: "مایل", category: "length", toBase: 1_609.34 },
  { id: "nautical", name: "مایل دریایی", category: "length", toBase: 1_852 },
  // حجم (لیتر)
  { id: "ml", name: "میلی‌لیتر", category: "volume", toBase: 0.001 },
  { id: "l", name: "لیتر", category: "volume", toBase: 1 },
  { id: "m3", name: "متر مکعب", category: "volume", toBase: 1_000 },
  { id: "gallon", name: "گالن آمریکا", category: "volume", toBase: 3.785 },
  { id: "barrel", name: "بشکه نفت", category: "volume", toBase: 159 },
  // انرژی (کیلووات‌ساعت)
  { id: "j", name: "ژول", category: "energy", toBase: 2.778e-7 },
  { id: "kcal", name: "کیلوکالری", category: "energy", toBase: 0.001163 },
  { id: "kwh", name: "کیلووات‌ساعت", category: "energy", toBase: 1 },
  { id: "mwh", name: "مگاوات‌ساعت", category: "energy", toBase: 1_000 },
  { id: "gwh", name: "گیگاوات‌ساعت", category: "energy", toBase: 1_000_000 },
  { id: "twh", name: "تراوات‌ساعت", category: "energy", toBase: 1_000_000_000 },
  { id: "toe", name: "تن نفت معادل", category: "energy", toBase: 11_630 },
  // داده (مگابایت — اعشاری)
  { id: "byte", name: "بایت", category: "data", toBase: 1e-6 },
  { id: "kb", name: "کیلوبایت", category: "data", toBase: 0.001 },
  { id: "mb", name: "مگابایت", category: "data", toBase: 1 },
  { id: "gb", name: "گیگابایت", category: "data", toBase: 1_000 },
  { id: "tb", name: "ترابایت", category: "data", toBase: 1e6 },
  { id: "pb", name: "پتابایت", category: "data", toBase: 1e9 },
  // زمان (ثانیه)
  { id: "sec", name: "ثانیه", category: "time", toBase: 1 },
  { id: "min", name: "دقیقه", category: "time", toBase: 60 },
  { id: "hour", name: "ساعت", category: "time", toBase: 3_600 },
  { id: "day", name: "روز", category: "time", toBase: 86_400 },
  { id: "week", name: "هفته", category: "time", toBase: 604_800 },
  { id: "month", name: "ماه", category: "time", toBase: 2_629_800 },
  { id: "year", name: "سال", category: "time", toBase: 31_557_600 },
  // سرعت (کیلومتر بر ساعت)
  { id: "kmh", name: "کیلومتر بر ساعت", category: "speed", toBase: 1 },
  { id: "ms", name: "متر بر ثانیه", category: "speed", toBase: 3.6 },
  { id: "mph", name: "مایل بر ساعت", category: "speed", toBase: 1.609 },
  { id: "knot", name: "گره دریایی", category: "speed", toBase: 1.852 },
  // جمعیت (نفر)
  { id: "person", name: "نفر", category: "population", toBase: 1 },
  // پول (دلار)
  { id: "usd", name: "دلار", category: "money", toBase: 1 },
  { id: "kusd", name: "هزار دلار", category: "money", toBase: 1_000 },
  { id: "musd", name: "میلیون دلار", category: "money", toBase: 1e6 },
  { id: "busd", name: "میلیارد دلار", category: "money", toBase: 1e9 },
];

export interface RefObject {
  id: string;
  name: string;
  emoji: string;
  category: UnitCategory;
  /** اندازه مرجع بر حسب واحد پایه دسته */
  size: number;
  /** توضیح کوتاه (یک مرجع چقدر است) */
  note: string;
  /** میزان ملموس‌بودن برای عموم مردم (۱ تا ۲) */
  rel: number;
}

/** کتابخانه مراجع آشنا — مقادیر تقریبی و استاندارد */
export const REF_OBJECTS: RefObject[] = [
  /* ---------- مساحت ---------- */
  { id: "football-field", name: "زمین فوتبال", emoji: "⚽", category: "area", size: 7_140, note: "۱۰۵×۶۸ متر، استاندارد فیفا", rel: 2 },
  { id: "basketball", name: "زمین بسکتبال", emoji: "🏀", category: "area", size: 420, note: "۲۸×۱۵ متر", rel: 1.7 },
  { id: "volleyball", name: "زمین والیبال", emoji: "🏐", category: "area", size: 162, note: "۱۸×۹ متر", rel: 1.5 },
  { id: "tennis", name: "زمین تنیس", emoji: "🎾", category: "area", size: 261, note: "کل محوطه دونفره", rel: 1.4 },
  { id: "pool-surface", name: "استخر المپیک (سطح آب)", emoji: "🏊", category: "area", size: 1_250, note: "۵۰×۲۵ متر", rel: 1.6 },
  { id: "parking", name: "پارکینگ یک خودرو", emoji: "🅿️", category: "area", size: 12.5, note: "۵×۲٫۵ متر", rel: 1.8 },
  { id: "a4-paper", name: "برگ کاغذ A4", emoji: "📄", category: "area", size: 0.0624, note: "۲۱×۲۹٫۷ سانتی‌متر", rel: 1.6 },
  { id: "naqsh-jahan", name: "میدان نقش‌جهان", emoji: "🕌", category: "area", size: 89_600, note: "اصفهان، حدود ۵۱۰×۱۶۰ متر", rel: 1.2 },
  { id: "golf", name: "زمین گلف ۱۸ حفره", emoji: "⛳", category: "area", size: 600_000, note: "حدود ۶۰ هکتار", rel: 1.1 },
  { id: "kish", name: "جزیره کیش", emoji: "🏝️", category: "area", size: 9_150_000, note: "حدود ۹۱ کیلومتر مربع", rel: 1.3 },
  /* ---------- جرم ---------- */
  { id: "apple", name: "سیب", emoji: "🍎", category: "mass", size: 0.18, note: "متوسط ۱۸۰ گرم", rel: 2 },
  { id: "egg", name: "تخم‌مرغ", emoji: "🥚", category: "mass", size: 0.06, note: "متوسط ۶۰ گرم", rel: 1.9 },
  { id: "coin", name: "سکه بهار آزادی", emoji: "🪙", category: "mass", size: 0.00813, note: "مظنه ۸٫۱۳ گرم", rel: 1.7 },
  { id: "adult", name: "انسان بالغ", emoji: "🧍", category: "mass", size: 70, note: "متوسط ۷۰ کیلوگرم", rel: 1.9 },
  { id: "cement", name: "کیسه سیمان", emoji: "🏗️", category: "mass", size: 50, note: "کیسه ۵۰ کیلوگرمی", rel: 1.7 },
  { id: "motorcycle", name: "موتورسیکلت", emoji: "🏍️", category: "mass", size: 150, note: "به‌همراه بنزین", rel: 1.6 },
  { id: "horse", name: "اسب", emoji: "🐴", category: "mass", size: 500, note: "متوسط ۵۰۰ کیلوگرم", rel: 1.8 },
  { id: "giraffe", name: "زرافه", emoji: "🦒", category: "mass", size: 1_200, note: "نر بالغ", rel: 1.5 },
  { id: "car", name: "خودرو سواری", emoji: "🚗", category: "mass", size: 1_500, note: "متوسط ۱٫۵ تن", rel: 2 },
  { id: "elephant", name: "فیل آفریقایی", emoji: "🐘", category: "mass", size: 6_000, note: "نر بالغ، حدود ۶ تن", rel: 1.9 },
  { id: "bus", name: "اتوبوس شهری", emoji: "🚌", category: "mass", size: 12_000, note: "حدود ۱۲ تن", rel: 1.7 },
  { id: "truck", name: "تریلی بارکش (بار مفید)", emoji: "🚛", category: "mass", size: 25_000, note: "حداکثر بار مجاز ۲۵ تن", rel: 1.7 },
  { id: "boeing-empty", name: "بوینگ ۷۴۷ (خالی)", emoji: "✈️", category: "mass", size: 180_000, note: "وزن خالی حدود ۱۸۰ تن", rel: 1.5 },
  { id: "whale", name: "نهنگ آبی", emoji: "🐋", category: "mass", size: 150_000, note: "بزرگ‌ترین جانور زمین، ۱۵۰ تن", rel: 1.8 },
  { id: "iss", name: "ایستگاه فضایی بین‌المللی", emoji: "🛰️", category: "mass", size: 420_000, note: "حدود ۴۲۰ تن", rel: 1.3 },
  { id: "titanic", name: "کشتی تایتانیک", emoji: "🚢", category: "mass", size: 52_000_000, note: "حدود ۵۲ هزار تن", rel: 1.4 },
  /* ---------- طول ---------- */
  { id: "bankcard", name: "کارت بانکی", emoji: "💳", category: "length", size: 0.0856, note: "۸٫۵۶ سانتی‌متر", rel: 1.7 },
  { id: "human-height", name: "قد انسان", emoji: "🧍", category: "length", size: 1.7, note: "متوسط ۱۷۰ سانتی‌متر", rel: 1.9 },
  { id: "door", name: "درِ خانه", emoji: "🚪", category: "length", size: 2, note: "حدود ۲ متر", rel: 1.7 },
  { id: "citybus", name: "اتوبوس شهری", emoji: "🚌", category: "length", size: 12, note: "طول ۱۲ متر", rel: 1.7 },
  { id: "azadi-tower", name: "برج آزادی", emoji: "🗼", category: "length", size: 45, note: "تهران، ۴۵ متر", rel: 1.8 },
  { id: "boeing-len", name: "بوینگ ۷۴۷", emoji: "✈️", category: "length", size: 70.6, note: "طول بدنه", rel: 1.5 },
  { id: "football-len", name: "طول زمین فوتبال", emoji: "⚽", category: "length", size: 105, note: "از خط دروازه تا دروازه", rel: 1.9 },
  { id: "milad", name: "برج میلاد", emoji: "📡", category: "length", size: 435, note: "با دکل، ۴۳۵ متر", rel: 1.9 },
  { id: "eiffel", name: "برج ایفل", emoji: "🗼", category: "length", size: 330, note: "با آنتن، ۳۳۰ متر", rel: 1.8 },
  { id: "burj", name: "برج خلیفه", emoji: "🏙️", category: "length", size: 828, note: "بلندترین برج جهان، ۸۲۸ متر", rel: 1.7 },
  { id: "damavand", name: "قله دماوند", emoji: "🏔️", category: "length", size: 5_610, note: "بلندترین قله ایران", rel: 1.8 },
  { id: "everest", name: "قله اورست", emoji: "⛰️", category: "length", size: 8_849, note: "بام دنیا", rel: 1.7 },
  { id: "valiasr", name: "خیابان ولیعصر", emoji: "🛣️", category: "length", size: 18_000, note: "تهران، حدود ۱۸ کیلومتر", rel: 1.6 },
  { id: "tehran-mashhad", name: "جاده تهران–مشهد", emoji: "🛣️", category: "length", size: 900_000, note: "حدود ۹۰۰ کیلومتر", rel: 1.8 },
  { id: "equator", name: "دور کره زمین (استوا)", emoji: "🌍", category: "length", size: 40_075_000, note: "۴۰٬۰۷۵ کیلومتر", rel: 1.5 },
  { id: "moon", name: "فاصله زمین تا ماه", emoji: "🌕", category: "length", size: 384_400_000, note: "۳۸۴٬۴۰۰ کیلومتر", rel: 1.6 },
  /* ---------- حجم ---------- */
  { id: "teaspoon", name: "قاشق چای‌خوری", emoji: "🥄", category: "volume", size: 0.005, note: "۵ میلی‌لیتر", rel: 1.7 },
  { id: "water-bottle", name: "بطری آب کوچک", emoji: "💧", category: "volume", size: 0.5, note: "نیم لیتری", rel: 1.9 },
  { id: "soda", name: "بطری نوشابه", emoji: "🥤", category: "volume", size: 1.5, note: "۱٫۵ لیتری", rel: 1.8 },
  { id: "tank", name: "باک خودرو", emoji: "⛽", category: "volume", size: 50, note: "متوسط ۵۰ لیتر", rel: 1.8 },
  { id: "bathtub", name: "وان حمام", emoji: "🛁", category: "volume", size: 200, note: "پر، حدود ۲۰۰ لیتر", rel: 1.7 },
  { id: "oil-barrel", name: "بشکه نفت", emoji: "🛢️", category: "volume", size: 159, note: "۱۵۹ لیتر استاندارد", rel: 1.6 },
  { id: "fuel-tanker", name: "تانکر سوخت", emoji: "🚛", category: "volume", size: 30_000, note: "حدود ۳۰ متر مکعب", rel: 1.5 },
  { id: "family-water", name: "آب سالانه خانواده ۴ نفره", emoji: "🚿", category: "volume", size: 365_000, note: "حدود ۳۶۵ متر مکعب", rel: 1.5 },
  { id: "olympic-pool", name: "استخر المپیک (پر)", emoji: "🏊", category: "volume", size: 2_500_000, note: "۲٬۵۰۰ متر مکعب آب", rel: 1.7 },
  /* ---------- انرژی ---------- */
  { id: "apple-energy", name: "انرژی یک سیب", emoji: "🍎", category: "energy", size: 0.105, note: "حدود ۹۰ کیلوکالری", rel: 1.6 },
  { id: "phone-battery", name: "باتری گوشی", emoji: "📱", category: "energy", size: 0.015, note: "حدود ۱۵ وات‌ساعت", rel: 1.8 },
  { id: "gasoline", name: "یک لیتر بنزین", emoji: "⛽", category: "energy", size: 8.9, note: "حدود ۸٫۹ کیلووات‌ساعت حرارتی", rel: 1.7 },
  { id: "home-day", name: "برق روزانه یک خانه", emoji: "🏠", category: "energy", size: 8, note: "حدود ۸ کیلووات‌ساعت", rel: 1.8 },
  { id: "ev-battery", name: "باتری خودرو برقی", emoji: "🔋", category: "energy", size: 60, note: "معمول ۶۰ کیلووات‌ساعت", rel: 1.6 },
  { id: "home-year", name: "برق سالانه یک خانوار", emoji: "🏠", category: "energy", size: 3_000, note: "حدود ۳٬۰۰۰ کیلووات‌ساعت", rel: 1.8 },
  { id: "solar-panel", name: "تولید سالانه پنل خورشیدی ۵۰۰W", emoji: "☀️", category: "energy", size: 900, note: "با تابش متوسط ایران", rel: 1.5 },
  { id: "city-power", name: "برق سالانه شهر ۱۰۰هزارنفری", emoji: "🏙️", category: "energy", size: 450_000_000, note: "حدود ۴۵۰ گیگاوات‌ساعت", rel: 1.3 },
  { id: "iran-power", name: "برق سالانه ایران", emoji: "⚡", category: "energy", size: 360_000_000_000, note: "حدود ۳۶۰ تراوات‌ساعت", rel: 1.4 },
  /* ---------- داده ---------- */
  { id: "sms", name: "یک پیامک", emoji: "💬", category: "data", size: 0.00016, note: "۱۶۰ بایت", rel: 1.7 },
  { id: "ebook", name: "یک کتاب متنی", emoji: "📕", category: "data", size: 1, note: "حدود ۱ مگابایت", rel: 1.6 },
  { id: "photo", name: "عکس با گوشی", emoji: "📸", category: "data", size: 4, note: "کیفیت معمول ۴ مگابایت", rel: 1.9 },
  { id: "song", name: "یک آهنگ", emoji: "🎵", category: "data", size: 5, note: "کیفیت خوب، ۵ مگابایت", rel: 1.8 },
  { id: "movie-hd", name: "فیلم HD دو ساعته", emoji: "🎬", category: "data", size: 4_000, note: "حدود ۴ گیگابایت", rel: 1.8 },
  { id: "dvd", name: "یک دی‌وی‌دی", emoji: "💿", category: "data", size: 4_700, note: "۴٫۷ گیگابایت", rel: 1.6 },
  { id: "bluray", name: "یک دیسک بلوری", emoji: "📀", category: "data", size: 25_000, note: "۲۵ گیگابایت", rel: 1.5 },
  { id: "laptop-hdd", name: "هارد لپ‌تاپ", emoji: "💾", category: "data", size: 512_000, note: "۵۱۲ گیگابایت", rel: 1.6 },
  { id: "dna", name: "ژنوم یک انسان", emoji: "🧬", category: "data", size: 6_000, note: "حدود ۶ گیگابایت", rel: 1.4 },
  { id: "brain", name: "حافظه مغز انسان", emoji: "🧠", category: "data", size: 2_500_000_000, note: "حدود ۲٫۵ پتابایت (تخمین)", rel: 1.5 },
  { id: "internet", name: "کل داده‌های اینترنت", emoji: "🌐", category: "data", size: 1.8e14, note: "حدود ۱۸۰ زتابایت (تخمینی)", rel: 1.3 },
  /* ---------- زمان ---------- */
  { id: "blink", name: "یک پلک‌زدن", emoji: "👁️", category: "time", size: 0.3, note: "حدود ۰٫۳ ثانیه", rel: 1.7 },
  { id: "song-time", name: "یک آهنگ", emoji: "🎵", category: "time", size: 210, note: "۳٫۵ دقیقه", rel: 1.8 },
  { id: "series-ep", name: "یک قسمت سریال", emoji: "📺", category: "time", size: 2_700, note: "۴۵ دقیقه", rel: 1.8 },
  { id: "football-match", name: "یک بازی فوتبال", emoji: "⚽", category: "time", size: 5_400, note: "۹۰ دقیقه", rel: 1.9 },
  { id: "movie-time", name: "یک فیلم سینمایی", emoji: "🎬", category: "time", size: 7_200, note: "۲ ساعت", rel: 1.8 },
  { id: "workday", name: "یک روز کاری", emoji: "💼", category: "time", size: 28_800, note: "۸ ساعت", rel: 1.8 },
  { id: "train-tm", name: "قطار تهران–مشهد", emoji: "🚆", category: "time", size: 43_200, note: "حدود ۱۲ ساعت", rel: 1.6 },
  { id: "pregnancy", name: "دوره بارداری", emoji: "🤰", category: "time", size: 24_192_000, note: "۲۸۰ روز", rel: 1.6 },
  { id: "dog-life", name: "عمر یک سگ", emoji: "🐶", category: "time", size: 378_432_000, note: "متوسط ۱۲ سال", rel: 1.7 },
  { id: "human-life", name: "عمر یک انسان", emoji: "🧓", category: "time", size: 2_366_820_000, note: "متوسط ۷۵ سال", rel: 1.8 },
  /* ---------- سرعت ---------- */
  { id: "snail", name: "سرعت حلزون", emoji: "🐌", category: "speed", size: 0.05, note: "حدود ۵۰ متر در ساعت", rel: 1.6 },
  { id: "walking", name: "پیاده‌روی", emoji: "🚶", category: "speed", size: 5, note: "متوسط ۵ کیلومتر بر ساعت", rel: 1.9 },
  { id: "bicycle", name: "دوچرخه", emoji: "🚲", category: "speed", size: 20, note: "شهر، ۲۰ کیلومتر بر ساعت", rel: 1.8 },
  { id: "bolt", name: "رکورد اوسین بولت", emoji: "🏃", category: "speed", size: 44, note: "حدود ۴۴ کیلومتر بر ساعت", rel: 1.7 },
  { id: "highway", name: "خودرو در اتوبان", emoji: "🚗", category: "speed", size: 120, note: "۱۲۰ کیلومتر بر ساعت", rel: 1.9 },
  { id: "train-fast", name: "قطار تندرو", emoji: "🚄", category: "speed", size: 300, note: "۳۰۰ کیلومتر بر ساعت", rel: 1.7 },
  { id: "jet", name: "هواپیمای مسافربری", emoji: "✈️", category: "speed", size: 900, note: "سرعت کروز ۹۰۰", rel: 1.8 },
  { id: "sound", name: "سرعت صوت", emoji: "🔊", category: "speed", size: 1_235, note: "در هوای ۱۵ درجه", rel: 1.6 },
  { id: "iss-speed", name: "ایستگاه فضایی", emoji: "🛰️", category: "speed", size: 28_000, note: "حدود ۲۸ هزار کیلومتر بر ساعت", rel: 1.4 },
  { id: "light", name: "سرعت نور", emoji: "💡", category: "speed", size: 1.08e9, note: "۱٫۰۸ میلیارد کیلومتر بر ساعت", rel: 1.5 },
  /* ---------- جمعیت ---------- */
  { id: "family", name: "خانواده ۴ نفره", emoji: "👨‍👩‍👧‍👦", category: "population", size: 4, note: "۴ نفر", rel: 1.8 },
  { id: "classroom", name: "یک کلاس درس", emoji: "🏫", category: "population", size: 30, note: "حدود ۳۰ دانش‌آموز", rel: 1.8 },
  { id: "jumbo-pax", name: "مسافران یک بوینگ ۷۴۷", emoji: "✈️", category: "population", size: 400, note: "حدود ۴۰۰ نفر", rel: 1.6 },
  { id: "school", name: "یک مدرسه", emoji: "🎒", category: "population", size: 500, note: "حدود ۵۰۰ دانش‌آموز", rel: 1.7 },
  { id: "azadi-cap", name: "ظرفیت استادیوم آزادی", emoji: "🏟️", category: "population", size: 78_000, note: "حدود ۷۸ هزار تماشاگر", rel: 1.9 },
  { id: "city100", name: "یک شهر ۱۰۰هزارنفری", emoji: "🏘️", category: "population", size: 100_000, note: "مثل یک شهرستان کوچک", rel: 1.6 },
  { id: "tehran-pop", name: "جمعیت تهران", emoji: "🌆", category: "population", size: 9_000_000, note: "حدود ۹ میلیون نفر", rel: 1.8 },
  { id: "iran-pop", name: "جمعیت ایران", emoji: "🇮🇷", category: "population", size: 85_000_000, note: "حدود ۸۵ میلیون نفر", rel: 1.8 },
  { id: "world-pop", name: "جمعیت جهان", emoji: "🌍", category: "population", size: 8_000_000_000, note: "حدود ۸ میلیارد نفر", rel: 1.7 },
  /* ---------- پول (دلار) ---------- */
  { id: "coffee", name: "یک فنجان قهوه", emoji: "☕", category: "money", size: 3, note: "کافه، حدود ۳ دلار", rel: 1.8 },
  { id: "phone-flagship", name: "گوشی پرچمدار", emoji: "📱", category: "money", size: 1_000, note: "حدود ۱٬۰۰۰ دلار", rel: 1.8 },
  { id: "car-price", name: "خودروی اقتصادی", emoji: "🚗", category: "money", size: 20_000, note: "حدود ۲۰ هزار دلار", rel: 1.7 },
  { id: "apartment", name: "آپارتمان ۶۰متری تهران", emoji: "🏠", category: "money", size: 90_000, note: "تقریبی، بسته به منطقه", rel: 1.6 },
  { id: "private-jet", name: "هواپیمای جت شخصی", emoji: "🛩️", category: "money", size: 10_000_000, note: "حدود ۱۰ میلیون دلار", rel: 1.5 },
  { id: "mars-mission", name: "مأموریت مریخ (کیوریاسیتی)", emoji: "🔴", category: "money", size: 2_500_000_000, note: "۲٫۵ میلیارد دلار", rel: 1.4 },
  { id: "jwst", name: "تلسکوپ جیمز وب", emoji: "🔭", category: "money", size: 10_000_000_000, note: "۱۰ میلیارد دلار", rel: 1.4 },
  { id: "carrier", name: "ناو هواپیمابر", emoji: "🚢", category: "money", size: 13_000_000_000, note: "کلاس جرالد فورد، ۱۳ میلیارد دلار", rel: 1.4 },
];

/* ---------------- ابزارها ---------------- */

export function getUnit(id: string): UnitDef | undefined {
  return UNITS.find((u) => u.id === id);
}

export function objectsOf(category: UnitCategory): RefObject[] {
  return REF_OBJECTS.filter((o) => o.category === category);
}

let rowUid = 0;
export function newRowId(): string {
  rowUid += 1;
  return `row-${Date.now()}-${rowUid}`;
}

/** قالب‌بندی مضرب به فارسی: ۰٫۳۳ / ۴ / ۲۸ / ۱۶٬۰۰۰ / ۳٫۲ میلیون */
export function formatCount(n: number): string {
  if (!Number.isFinite(n)) return "۰";
  const abs = Math.abs(n);
  if (abs >= 1e12) return `${trimNum(n / 1e12)} تریلیون`;
  if (abs >= 1e9) return `${trimNum(n / 1e9)} میلیارد`;
  if (abs >= 1e6) return `${trimNum(n / 1e6)} میلیون`;
  if (abs >= 100) return fmtIntFa(Math.round(n));
  if (abs >= 10) return faText(n % 1 > 0.05 ? n.toFixed(1) : String(Math.round(n)));
  if (abs >= 1) return faText(n % 1 > 0.005 ? n.toFixed(1) : String(Math.round(n)));
  return faText(n.toFixed(2));
}

function trimNum(n: number): string {
  const v = n >= 100 ? Math.round(n) : Number(n.toFixed(n >= 10 ? 1 : 2));
  return fmtIntFa(v).replace(/٫00$/, "");
}

function fmtIntFa(n: number): string {
  return toFaDigits(Math.round(n).toLocaleString("en-US")).replace(/,/g, "٬");
}

const FA_DIGITS = "۰۱۲۳۴۵۶۷۸۹";
export function faText(s: string): string {
  return s
    .replace(/[0-9]/g, (d) => FA_DIGITS[Number(d)])
    .replace(/,/g, "٬")
    .replace(/\./g, "٫");
}

export interface CompareSuggestion {
  /** شناسه مرجع در کتابخانه */
  refId: string;
  emoji: string;
  name: string;
  count: number;
  note: string;
}

/**
 * پیشنهاد بهترین مقایسه‌های شهودی برای یک مقدار و واحد.
 * امتیازدهی: نزدیک‌ترین مضرب‌ها به «محدوده حساس» ۲ تا ۲۰۰ در اولویت،
 * مراجع ملموس‌تر جلوتر، و در انتها یک مورد «باورنکردنی» برای شگفتی.
 */
export function suggestComparisons(
  value: number,
  unitId: string,
  limit = 4
): CompareSuggestion[] {
  const unit = getUnit(unitId);
  if (!unit || !Number.isFinite(value) || value <= 0) return [];
  const base = value * unit.toBase;

  const scored = objectsOf(unit.category)
    .map((o) => {
      const n = base / o.size;
      let zone: number;
      if (n < 2) zone = Math.log10(2 / Math.max(n, 1e-4)) * 2.2;
      else if (n > 200) zone = Math.log10(n / 200);
      else zone = 0;
      if (n < 0.15) zone += 3;
      if (n > 5e8) zone += 1.5;
      return { obj: o, n, zone, score: zone };
    })
    .filter((x) => Number.isFinite(x.n) && x.n > 0.1);

  scored.sort((a, b) => {
    if (Math.abs(a.score - b.score) > 0.001) return a.score - b.score;
    return b.obj.rel - a.obj.rel;
  });

  const picked = scored.slice(0, Math.max(limit - 1, 1));
  // یک مورد «شگفتی»: بزرگ‌ترین مضرب معقول (مثل میلیون‌ها برگ کاغذ)
  const extreme = [...scored]
    .filter((x) => x.n >= 50)
    .sort((a, b) => b.n - a.n)
    .find((x) => x.zone < 6);
  if (
    extreme &&
    picked.length < limit &&
    !picked.some((x) => x.obj.id === extreme.obj.id)
  ) {
    picked.push(extreme);
  }

  return picked.map(({ obj, n }) => ({
    refId: obj.id,
    emoji: obj.emoji,
    name: obj.name,
    count: roundCount(n),
    note: obj.note,
  }));
}

/** گِردکردن مضرب برای نمایش: <۱ دو اعشار، <۱۰ یک اعشار، بزرگ‌تر صحیح */
export function roundCount(n: number): number {
  if (n < 1) return Number(n.toFixed(2));
  if (n < 10) return Number(n.toFixed(1));
  if (n < 100) return Number(n.toFixed(n % 1 > 0.05 ? 1 : 0));
  return Math.round(n);
}

/** نام واحد پایه‌ی هر دسته برای نمایش معادل‌سازی */
export const BASE_UNIT_NAME: Record<UnitCategory, string> = {
  area: "متر مربع",
  mass: "کیلوگرم",
  length: "متر",
  volume: "لیتر",
  energy: "کیلووات‌ساعت",
  data: "مگابایت",
  time: "ثانیه",
  speed: "کیلومتر بر ساعت",
  population: "نفر",
  money: "دلار",
};

/** متن پیشنهادی «سؤال» بر اساس دسته واحد */
export function questionFor(unitId: string): string {
  const unit = getUnit(unitId);
  if (!unit) return "چقدر است؟";
  switch (unit.category) {
    case "area":
      return "چقدر بزرگ است؟";
    case "mass":
      return "چقدر سنگین است؟";
    case "length":
      return "چقدر بلند یا دور است؟";
    case "volume":
      return "چقدر جا می‌برد؟";
    case "energy":
      return "چقدر انرژی است؟";
    case "data":
      return "چقدر داده است؟";
    case "time":
      return "چه مدت است؟";
    case "speed":
      return "چقدر سریع است؟";
    case "population":
      return "چه تعداد انسان است؟";
    case "money":
      return "چه ارزشی دارد؟";
  }
}
