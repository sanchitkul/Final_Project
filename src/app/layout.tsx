import "./globals.css";
import type { Metadata, Viewport } from "next";
import { Inter } from "next/font/google";

const inter = Inter({ subsets: ["latin"], variable: "--font-inter", display: "swap" });

export const metadata: Metadata = {
  title: "Tempus — AI-native task scheduler",
  description:
    "Write tasks the way you talk. Tempus uses Claude to parse natural language and help you focus on what matters.",
};

export const viewport: Viewport = { themeColor: "#0a0f1f" };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${inter.variable} dark`}>
      <body>{children}</body>
    </html>
  );
}
