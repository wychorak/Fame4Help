import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Fame4Help Admin",
  description: "Moderation and operations dashboard for Fame4Help."
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
