import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";
import { Toaster } from "@/components/ui/toaster";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "ZTerm - Terminal Manager for Linux",
  description: "A powerful terminal manager for Linux with SSH sessions, SFTP browser, network tools, and more. Inspired by MobaXterm.",
  keywords: ["Terminal", "SSH", "SFTP", "Linux", "MobaXterm", "Xterm", "Terminal Emulator"],
  authors: [{ name: "ZTerm Team" }],
  icons: {
    icon: "/logo.svg",
  },
  openGraph: {
    title: "ZTerm - Terminal Manager for Linux",
    description: "A powerful terminal manager with SSH sessions, SFTP browser, and network tools",
    type: "website",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className="dark" suppressHydrationWarning>
      <body
        className={`${geistSans.variable} ${geistMono.variable} antialiased bg-[#1e1e1e] text-white overflow-hidden`}
      >
        {children}
        <Toaster />
      </body>
    </html>
  );
}
