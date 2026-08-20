import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Kwingsystems | Construction in Kenya | Coming Soon",
  description: "Kwingsystems is a construction company in Kenya. Our website is coming soon.",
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
