import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Rural Bus Guide",
  description:
    "Find bus stops and routes in Japan's countryside. Multilingual web app prototype.",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
