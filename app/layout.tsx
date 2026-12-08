import type { Metadata } from "next";
import { Radley } from "next/font/google";
import "./globals.css";

const radley = Radley({
  weight: "400",
  style: "italic",
  subsets: ["latin"],
  variable: "--font-radley",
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
    <html lang="en">
      <body className={radley.variable}>{children}</body>
    </html>
  );
}
