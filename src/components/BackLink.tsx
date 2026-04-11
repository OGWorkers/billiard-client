import Link from "next/link";
import type { ReactNode } from "react";

import "@/styles/BackLink.css";

type Props = {
  href: string;
  children: ReactNode;
  className?: string;
};

export default function BackLink({ href, children, className }: Props) {
  return (
    <Link href={href} className={["back-link", className].filter(Boolean).join(" ")}>
      {children}
    </Link>
  );
}
