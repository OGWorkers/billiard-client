import type { Metadata } from "next";
import { Unbounded } from "next/font/google";
import "./(public)/globals.css";
import "../styles/base/classes.css";
import { AuthBootstrap } from "@/providers/AuthBootstrap";
import { cn } from "@/lib/utils";
import { ToastProvider } from "@/components/toast/ToastProvider";

const unbounded = Unbounded({
  subsets: ["latin"],
  variable: "--font-unbounded",
  display: "swap",
});

export const metadata: Metadata = {
  title: {
    default: "BilliardFlow — турниры и объявления по бильярду",
    template: "%s | BilliardFlow",
  },
  description:
    "Платформа для турниров и объявлений по бильярду: расписание, регистрация на турниры, клубы и рейтинги игроков.",
  icons: {
    icon: "/logo.png",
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
      data-scroll-behavior="smooth"
      className={cn(
        "h-full",
        "antialiased",
        unbounded.variable,
        "font-sans",
      )}
    >
      <body className="min-h-full flex flex-col">
        <AuthBootstrap>
          <ToastProvider>{children}</ToastProvider>
        </AuthBootstrap>
      </body>
    </html>
  );
}
