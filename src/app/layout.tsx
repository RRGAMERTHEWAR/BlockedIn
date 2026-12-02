import type { Metadata } from "next";
import { Suspense } from "react";
import { Inter, JetBrains_Mono } from "next/font/google";
import "./globals.css";
import { Providers } from "@/components/providers";

const inter = Inter({ subsets: ["latin"], variable: "--font-sans" });
const jetbrainsMono = JetBrains_Mono({
  subsets: ["latin"],
  variable: "--font-mono",
});

export const metadata: Metadata = {
  title: "CraftedIn — DemocracyCraft Professional Network",
  description:
    "Showcase your DemocracyCraft career, businesses, government roles, and skills. Find jobs, hire staff, and network across Redmont.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body
        className={`${inter.variable} ${jetbrainsMono.variable} font-sans antialiased min-h-screen bg-[var(--background)] text-[var(--foreground)]`}
      >
        <Suspense fallback={<div className="min-h-screen bg-[var(--background)]" />}>
          <Providers>{children}</Providers>
        </Suspense>
      </body>
    </html>
  );
}
