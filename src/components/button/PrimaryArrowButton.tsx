import "@/styles/buttons/PrimaryButton.css";
import { LucideIcon } from "lucide-react";
import Link from "next/link";
import ButtonBase, { type ButtonClickHandler } from "./ButtonBase";

interface PrimaryArrowButtonProps {
  text: string;
  arrow: LucideIcon;
  width?: string;
  onClick?: ButtonClickHandler;
  className?: string;
  disabled?: boolean;
  glowEffect?: boolean;
  href?: string;
  busySettleMs?: number;
  htmlType?: "button" | "submit";
}

export default function PrimaryArrowButton({
  text,
  arrow,
  width,
  onClick,
  className,
  disabled = false,
  glowEffect = false,
  href,
  busySettleMs = 0,
  htmlType = "button",
}: PrimaryArrowButtonProps) {
  const Arrow = arrow;
  const mergedClassName = `custom-button primary-button ${glowEffect ? "glow" : ""} ${className ?? ""}`.trim();

  if (href) {
    return (
      <Link href={href} className={mergedClassName} style={width ? { width } : undefined}>
        {text}
        <Arrow size={14} />
      </Link>
    );
  }

  return (
    <ButtonBase
      width={width}
      onClick={onClick}
      className={className}
      disabled={disabled}
      variantClassName={`custom-button primary-button ${glowEffect ? "glow" : ""}`.trim()}
      busySettleMs={busySettleMs}
      htmlType={htmlType}
    >
      {text}
      <Arrow size={14} />
    </ButtonBase>
  );
}
