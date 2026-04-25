import "@/styles/buttons/PrimaryButton.css";
import { LucideIcon } from "lucide-react";
import ButtonBase, { type ButtonClickHandler } from "./ButtonBase";

interface PrimaryIconButtonProps {
  text: string;
  icon: LucideIcon;
  width?: string;
  onClick?: ButtonClickHandler;
  className?: string;
  disabled?: boolean;
  glowEffect?: boolean;
  type?: "button" | "submit" | "reset";
}

export default function PrimaryIconButton({
  text,
  icon,
  width,
  onClick,
  className,
  disabled = false,
  glowEffect = false,
}: PrimaryIconButtonProps) {
  const Icon = icon;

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
    </ButtonBase>
  );
}
