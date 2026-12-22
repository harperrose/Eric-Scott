import type { Metadata } from "next";
import localFont from "next/font/local";
import "./globals.css";

const lack = localFont({
  src: [
    { path: "./fonts/Lack-Regular.woff2", weight: "400", style: "normal" },
    { path: "./fonts/Lack-Italic.woff2", weight: "400", style: "italic" },
  ],
  display: "swap",
  variable: "--font-lack",
});

export const metadata: Metadata = {
  title: "Eric Daniel",
  description: "Portfolio of Eric Daniel.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className={lack.variable}>
      <body>{children}</body>
    </html>
  );
}
