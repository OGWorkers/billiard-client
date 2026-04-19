import "@/styles/PrimaryButton.css";
import { LucideIcon } from "lucide-react";
import ButtonBase from "./ButtonBase";

interface PrimaryArrowButtonProps {
  text: string;
  arrow: LucideIcon;
  width?: string;
  onClick?: () => void;
  className?: string;
  disabled?: boolean;
  glowEffect?: boolean;
}

export default function PrimaryArrowButton({
  text,
  arrow,
  width,
  onClick,
  className,
  disabled = false,
  glowEffect = false,
}: PrimaryArrowButtonProps) {
  const Arrow = arrow;

  return (
    <ButtonBase
      width={width}
      onClick={onClick}
      className={className}
      disabled={disabled}
      variantClassName={`custom-button primary-button ${glowEffect ? "glow" : ""}`.trim()}
    >
      {text}
      <Arrow size={14} />
    </ButtonBase>
  );
}
