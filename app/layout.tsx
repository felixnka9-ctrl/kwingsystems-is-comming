import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Kwingsystems | Coming Soon",
  description: "Kwingsystems is building something useful.",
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
