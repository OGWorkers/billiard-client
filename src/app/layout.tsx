import type { Metadata } from "next";
import { Geist, Geist_Mono, Unbounded, Inter } from "next/font/google";
import "./globals.css";
import "../styles/classes.css";
import LayoutChrome from "@/components/LayoutChrome";
import { AuthBootstrap } from "@/providers/AuthBootstrap";
import { cn } from "@/lib/utils";

const inter = Inter({subsets:['latin'],variable:'--font-sans'});

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

const unbounded = Unbounded({
  subsets: ["latin"],
  variable: "--font-unbounded",
  display: "swap",
});

export const metadata: Metadata = {
  title: {
    default: "Billiard",
    template: "%s | Billiard",
  },
  description: "Billiard - платформа для игроков: турниры, рейтинги, клубы и маркет.",
  icons: {
    icon: "/logo.svg",
    shortcut: "/logo.png",
    apple: "/logo.png",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      className={cn("h-full", "antialiased", geistSans.variable, geistMono.variable, unbounded.variable, "font-sans", inter.variable)}
    >
      <body className="min-h-full flex flex-col">
        <AuthBootstrap>
          <LayoutChrome>{children}</LayoutChrome>
        </AuthBootstrap>
      </body>
    </html>
  );
}
