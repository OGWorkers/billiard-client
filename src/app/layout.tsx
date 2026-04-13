import type { Metadata } from "next";
import { Geist, Geist_Mono, Unbounded  } from "next/font/google";
import "./globals.css";
import Header2 from "@/components/HeaderComponent";
import Footer from "@/components/FooterComponent";
import { AuthBootstrap } from "@/providers/AuthBootstrap";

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
  title: "Billiard",
  description: "Billiard - платформа для игроков: турниры, рейтинги, клубы и маркет.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      className={`${geistSans.variable} ${geistMono.variable} ${unbounded.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col">
        <AuthBootstrap>
          <Header2 />
          {children}
          <Footer />
        </AuthBootstrap>
      </body>
    </html>
  );
}
