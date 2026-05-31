import type { Metadata } from "next";
import { Inter, Outfit } from "next/font/google";
import "./globals.css";

const inter = Inter({
  subsets: ["latin"],
  variable: "--font-inter",
  display: "swap",
});

const outfit = Outfit({
  subsets: ["latin"],
  variable: "--font-outfit",
  display: "swap",
});

export const metadata: Metadata = {
  title: "WiraNusa AI",
  description:
    "AI-powered national resilience command system for Indonesia — WiraNusa AI",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.JSX.Element | React.ReactNode;
}>) {
  return (
    <html lang="id" className={`${inter.variable} ${outfit.variable}`}>
      <body style={{ background: "var(--space-bg)" }}>{children}</body>
    </html>
  );
}
// EOF: src/app/layout.tsx
