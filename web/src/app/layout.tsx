import "./globals.css";
import type { Metadata } from "next";
import { Inter, Plus_Jakarta_Sans } from "next/font/google";
import ScrollProgress from "@/components/ScrollProgress";
import { ToastProvider } from "@/components/Toast";
import { AuthProvider } from "@/lib/auth";

const inter = Inter({
  subsets: ["latin"],
  variable: "--font-sans",
  display: "swap",
});

const plusJakarta = Plus_Jakarta_Sans({
  subsets: ["latin"],
  variable: "--font-display",
  display: "swap",
});

export const metadata: Metadata = {
  title: "WatchMyPaws — Pet boarding & care tracking",
  description: "Trusted pet boarding, daycare and caregivers in Sri Lanka, with transparent timestamped care updates.",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${inter.variable} ${plusJakarta.variable}`} suppressHydrationWarning>
      <body className="min-h-screen antialiased selection:bg-brand-500/20 selection:text-brand-700" suppressHydrationWarning>
        <a href="#main-content" className="skip-link">Skip to content</a>
        <ScrollProgress />
        <AuthProvider><ToastProvider><div id="main-content" tabIndex={-1} className="outline-none">{children}</div></ToastProvider></AuthProvider>
      </body>
    </html>
  );
}
