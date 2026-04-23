import { ReactNode } from "react";
import LayoutChrome from "@/components/layout/LayoutChrome";

export default function PublicLayout({ children }: { children: ReactNode }) {
  return <LayoutChrome>{children}</LayoutChrome>;
}
