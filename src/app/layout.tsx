import type { Metadata, Viewport } from "next";
import localFont from "next/font/local";
import type { ReactNode } from "react";
import { Shell } from "@/components/Shell";
import "./globals.css";

const literata = localFont({ variable: "--font-literata", display: "swap", src: [{ path: "./fonts/literata-latin-wght-normal.woff2", style: "normal", weight: "200 900" }, { path: "./fonts/literata-latin-wght-italic.woff2", style: "italic", weight: "200 900" }] });
const fell = localFont({ variable: "--font-fell", display: "swap", adjustFontFallback: false, declarations: [{ prop: "unicode-range", value: "U+0-2F, U+3A-10FFFF" }], src: [{ path: "./fonts/im-fell-english-latin-400-normal.woff2", style: "normal", weight: "400" }, { path: "./fonts/im-fell-english-latin-400-italic.woff2", style: "italic", weight: "400" }] });
const atkinson = localFont({ variable: "--font-atkinson", display: "swap", src: [{ path: "./fonts/atkinson-hyperlegible-latin-400-normal.woff2", style: "normal", weight: "400" }, { path: "./fonts/atkinson-hyperlegible-latin-400-italic.woff2", style: "italic", weight: "400" }, { path: "./fonts/atkinson-hyperlegible-latin-700-normal.woff2", style: "normal", weight: "700" }] });

export const metadata: Metadata = {
  title: { default: "Snail & Lantern", template: "%s · Snail & Lantern" },
  description: "A quiet companion for reading the Bible, praying, and then going outside.",
  manifest: "/manifest.webmanifest",
  icons: { icon: [{ url: "/icons/icon.svg", type: "image/svg+xml" }, { url: "/icons/icon-192.png", sizes: "192x192" }], apple: "/icons/apple.png" },
  appleWebApp: { capable: true, title: "Snail & Lantern", statusBarStyle: "default" },
};
export const viewport: Viewport = { width: "device-width", initialScale: 1, viewportFit: "cover", themeColor: [{ media: "(prefers-color-scheme: light)", color: "#e9f0ea" }, { media: "(prefers-color-scheme: dark)", color: "#14213a" }] };

// Runs before the first paint so the page never flashes the wrong colours. It only reads what this device saved.
const look = `try{var l=JSON.parse(localStorage.getItem("look")||"{}"),d=document.documentElement;d.dataset.theme=l.theme==="dark"||(l.theme!=="light"&&matchMedia("(prefers-color-scheme: dark)").matches)?"dark":"light";d.dataset.size=l.size==null?1:l.size}catch(e){}`;

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en" className={`${literata.variable} ${fell.variable} ${atkinson.variable}`} suppressHydrationWarning>
      <head><script dangerouslySetInnerHTML={{ __html: look }} /></head>
      <body><Shell>{children}</Shell></body>
    </html>
  );
}
