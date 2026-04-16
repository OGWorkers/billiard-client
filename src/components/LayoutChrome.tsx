"use client";

import type { ReactNode } from "react";
import { usePathname } from "next/navigation";

import HeaderComponent from "@/components/HeaderComponent";
import FooterComponent from "@/components/FooterComponent";

type LayoutChromeProps = {
  children: ReactNode;
};

const HIDE_CHROME_PATHS = new Set(["/login", "/register"]);

export default function LayoutChrome({ children }: LayoutChromeProps) {
  const pathname = usePathname();
  const shouldHideChrome = pathname != null && HIDE_CHROME_PATHS.has(pathname);

  if (shouldHideChrome) {
    return <>{children}</>;
  }

  return (
    <>
      <HeaderComponent />
      {children}
      <FooterComponent />
    </>
  );
}
