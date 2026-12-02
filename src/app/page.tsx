"use client";

import dynamic from "next/dynamic";

/**
 * استودیو کاملاً سمت مرورگر کار می‌کند (بوم canvas، شناسه‌های زمانی و
 * ضبط ویدیو)؛ بارگذاری بدون SSR هم از هشدار hydration جلوگیری می‌کند و
 * هم به‌روزرسانی فوری پیش‌نمایش را تضمین می‌کند.
 */
const Studio = dynamic(() => import("@/components/reel/studio"), {
  ssr: false,
  loading: () => (
    <div className="reel-dark flex min-h-screen items-center justify-center bg-[#0b1226] text-slate-300">
      <p className="text-sm">در حال آماده‌سازی استودیو…</p>
    </div>
  ),
});

export default function Home() {
  return <Studio />;
}
