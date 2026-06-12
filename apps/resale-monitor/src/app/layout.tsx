import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Resale Monitor",
  description: "Prywatny dashboard do monitoringu zakupow i sprzedazy ubran."
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="pl" suppressHydrationWarning>
      <body suppressHydrationWarning>{children}</body>
    </html>
  );
}
