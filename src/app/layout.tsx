import type { Metadata } from "next";
import "./globals.css";
import { Toaster } from "@/components/ui/toaster";

export const metadata: Metadata = {
  title: "موتور ریلز آماری — تولید گرافیک داده‌محور",
  description:
    "ابزار تولید ویدیو و پوسترهای آماری به سبک پیج‌های اینستاگرامی: نقشه استان، آیکن و نمودار رتبه‌بندی با خروجی MP4/WebM و PNG",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="fa" dir="rtl" suppressHydrationWarning>
      <body className="antialiased bg-background text-foreground vazirmatn">
        <div className="reel-dark">{children}</div>
        <div className="reel-dark">
          <Toaster />
        </div>
      </body>
    </html>
  );
}
