"use client";

import { ReactNode } from "react";
import "@/styles/feedback/Tooltip.css";

type TooltipProps = {
  text: string;
  children: ReactNode;
  className?: string;
};

export default function Tooltip({ text, children, className }: TooltipProps) {
  return (
    <span className={["app-tooltip", className].filter(Boolean).join(" ")}>
      <span className="app-tooltip__trigger">{children}</span>
      <span className="app-tooltip__content" role="tooltip">
        {text}
      </span>
    </span>
  );
}
