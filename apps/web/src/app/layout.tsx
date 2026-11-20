import type { Metadata, Viewport } from "next";
import localFont from "next/font/local";
import { copy } from "../landing/content/copy";
import "@repo/ui/tokens.css";
import "@repo/ui/components.css";
import "./globals.css";

const nunito = localFont({
  src: [
    { path: "../landing/fonts/nunito-400.ttf", weight: "400" },
    { path: "../landing/fonts/nunito-600.ttf", weight: "600" },
    { path: "../landing/fonts/nunito-700.ttf", weight: "700" },
    { path: "../landing/fonts/nunito-800.ttf", weight: "800" },
    { path: "../landing/fonts/nunito-900.ttf", weight: "900" },
  ],
  variable: "--font-nunito",
  display: "swap",
});

export const metadata: Metadata = {
  title: copy.meta.title,
  description: copy.meta.description,
  icons: { icon: "/landing/brand/favicon.svg" },
};

export const viewport: Viewport = {
  themeColor: "#FFF9F8",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="vi" className={nunito.variable}>
      <body>{children}</body>
    </html>
  );
}
