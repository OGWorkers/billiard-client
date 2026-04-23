import "@/styles/buttons/PrimaryButton.css";
import { LucideIcon } from "lucide-react";
import ButtonBase, { type ButtonClickHandler } from "./ButtonBase";

interface PrimaryIconArrowButtonProps {
  text: string;
  icon: LucideIcon;
  arrow: LucideIcon;
  width?: string;
  onClick?: ButtonClickHandler;
  className?: string;
  disabled?: boolean;
  glowEffect?: boolean;
}

export default function PrimaryIconArrowButton({
  text,
  icon,
  arrow,
  width,
  onClick,
  className,
  disabled = false,
  glowEffect = false,
}: PrimaryIconArrowButtonProps) {
  const Icon = icon;
  const Arrow = arrow;

  return (
    <ButtonBase
      width={width}
      onClick={onClick}
      className={className}
      disabled={disabled}
      variantClassName={`custom-button primary-button ${glowEffect ? "glow" : ""}`.trim()}
    >
      <Icon size={20} />
      {text}
      <Arrow size={14} />
    </ButtonBase>
  );
}
