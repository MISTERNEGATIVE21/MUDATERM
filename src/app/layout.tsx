import type { Metadata } from "next";
import { GeistSans, GeistMono } from "geist/font";
import "./globals.css";
import { Toaster } from "@/components/ui/toaster";

const geistSans = GeistSans({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = GeistMono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "MUDATERM - Advanced Terminal Manager for Linux",
  description: "A powerful terminal manager for Linux with SSH sessions, SFTP browser, network tools, and more. Inspired by MobaXterm.",
  keywords: ["Terminal", "SSH", "SFTP", "Linux", "MobaXterm", "Xterm", "Terminal Emulator", "MUDATERM"],
  authors: [{ name: "MUDATERM Team" }],
  icons: {
    icon: "/mudaterm-logo.svg",
  },
  openGraph: {
    title: "MUDATERM - Advanced Terminal Manager for Linux",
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
    <html lang="en" suppressHydrationWarning>
      <head>
        <meta name="viewport" content="width=device-width, initial-scale=1" />
        <script
          dangerouslySetInnerHTML={{
            __html: ``,
          }}
        />
      </head>
      <body
        className={`${geistSans.variable} ${geistMono.variable} font-sans antialiased`}
        suppressHydrationWarning
      >
        {children}
        <Toaster />
      </body>
    </html>
  );
}(function () {
  var key = "mudaterm-theme-preference";
  var pref = "system";
  try {
    var stored = window.localStorage.getItem(key);
    if (stored === "system" || stored === "light" || stored === "dark") pref = stored;
  } catch (e) {}

  var mql = window.matchMedia && window.matchMedia("(prefers-color-scheme: dark)");
  var resolved = pref === "dark" ? "dark" : (pref === "light" ? "light" : ((mql && mql.matches) ? "dark" : "light"));

  if (resolved === "dark") document.documentElement.classList.add("dark");
  else document.documentElement.classList.remove("dark");
})();
`,
          }}
        />
      </head>
      <body
        className={`${geistSans.variable} ${geistMono.variable} font-sans antialiased`}
      >
        {children}
        <Toaster />
      </body>
    </html>
  );
}
