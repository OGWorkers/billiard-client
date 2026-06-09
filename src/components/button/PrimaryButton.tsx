import "@/styles/buttons/PrimaryButton.css";
import Link from "next/link";
import ButtonBase, { type ButtonClickHandler } from "./ButtonBase";

interface PrimaryButtonProps {
  text: string;
  width?: string;
  onClick?: ButtonClickHandler;
  className?: string;
  disabled?: boolean;
  glowEffect?: boolean;
  href?: string;
  htmlType?: "button" | "submit";
}

export default function PrimaryButton({
  text,
  width,
  onClick,
  className,
  disabled = false,
  glowEffect = false,
  href,
  htmlType,
}: PrimaryButtonProps) {
  const mergedClassName = `custom-button primary-button ${glowEffect ? "glow" : ""} ${className ?? ""}`.trim();

  if (href) {
    return (
      <Link href={href} className={mergedClassName} style={width ? { width } : undefined}>
        {text}
      </Link>
    );
  }

  return (
    <ButtonBase
      width={width}
      onClick={onClick}
      className={className}
      disabled={disabled}
      htmlType={htmlType}
      variantClassName={`custom-button primary-button ${glowEffect ? "glow" : ""}`.trim()}
    >
      {text}
    </ButtonBase>
  );
}
