import type { Metadata } from "next";
import { Inter, JetBrains_Mono } from "next/font/google";
import "./globals.css";
import { AppShell } from "@/components/AppShell";

const inter = Inter({
  subsets: ["latin"],
  variable: "--font-geist-sans",
  display: "swap",
});

const jetbrains = JetBrains_Mono({
  subsets: ["latin"],
  variable: "--font-geist-mono",
  display: "swap",
});

export const metadata: Metadata = {
  title: {
    default: "Post-Quantum Cryptography Framework",
    template: "%s · PQ Crypto Framework",
  },
  description:
    "Inventory asymmetric cryptography, plan PQ migration phases, and experiment with ML-KEM and ML-DSA in a portable lab.",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`dark ${inter.variable} ${jetbrains.variable}`}>
      <body>
        <a
          href="#main"
          className="absolute left-[-10000px] top-auto z-[100] rounded-md bg-primary px-3 py-2 text-sm font-semibold text-white focus:left-4 focus:top-4 focus:outline-none focus:ring-2 focus:ring-primary/50"
        >
          Skip to content
        </a>
        <AppShell>{children}</AppShell>
      </body>
    </html>
  );
}
