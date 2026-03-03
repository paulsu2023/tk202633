import type { Metadata } from "next";
import { Inter } from "next/font/google";
import "./globals.css";
import { Toaster } from "sonner";

const inter = Inter({
  subsets: ["latin"],
  display: "swap",
  variable: "--font-inter",
});

export const metadata: Metadata = {
  title: {
    default: "AI带货创作站 — 一键生成电商爆款内容",
    template: "%s | AI带货创作站",
  },
  description:
    "上传产品信息，AI自动分析卖点、生成多平台推广文案、制作社交媒体图片与视频，电商带货内容一站搞定。",
  keywords: ["AI带货", "电商内容", "AI图片生成", "推广文案", "社交媒体"],
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="zh-CN" className={`dark ${inter.variable}`} suppressHydrationWarning>
      <body className={inter.className}>
        {children}
        <Toaster
          position="top-right"
          toastOptions={{
            style: {
              background: "oklch(0.15 0.025 260)",
              border: "1px solid oklch(0.22 0.025 260)",
              color: "oklch(0.97 0.005 240)",
            },
          }}
        />
      </body>
    </html>
  );
}
