import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Eric Scott",
  description: "Portfolio site with content from ButterCMS.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
