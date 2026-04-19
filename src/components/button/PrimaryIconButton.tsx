import "@/styles/PrimaryButton.css";
import { LucideIcon } from "lucide-react";
import ButtonBase from "./ButtonBase";

interface PrimaryIconButtonProps {
  text: string;
  icon: LucideIcon;
  width?: string;
  onClick?: () => void;
  className?: string;
  disabled?: boolean;
  glowEffect?: boolean;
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
