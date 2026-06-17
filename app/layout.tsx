import type { Metadata } from "next";
import type { ReactNode } from "react";
import "./globals.css";
import "./studio.css";

export const metadata: Metadata = {
  title: "Hibi — 价值模型",
  description:
    "拖变量实时看 Hibi 对单店 / 街区 / NYC 创造多少价值，与传统营销公允对照。",
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="zh">
      <body>{children}</body>
    </html>
  );
}
