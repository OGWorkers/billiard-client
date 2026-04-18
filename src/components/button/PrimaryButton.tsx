import "@/styles/PrimaryButton.css";
import { LucideIcon } from "lucide-react";

interface PrimaryButtonProps {
  text: string;
  width?: string;
  onClick?: () => void;
  className?: string;
  disabled?: boolean;
  buttonIcon?: LucideIcon;
  buttonArrow?: LucideIcon;
  glowEffect?: boolean;
}

export default function PrimaryButton({
  text,
  width,
  onClick,
  className,
  disabled = false,
  buttonIcon,
  buttonArrow,
  glowEffect,
}: PrimaryButtonProps) {
  const BtnIcon = buttonIcon;
  const BtnArrow = buttonArrow;
  return (
    <button
      type="button"
      className={`custom-button 
                    primary-button 
                    ${className ?? ""} 
                    ${glowEffect ? "glow" : ""}
                `}
      style={{ width: width }}
      onClick={onClick}
      disabled={disabled}
    >
      {BtnIcon && <BtnIcon size={20}/>}
      {text}
      {BtnArrow && <BtnArrow size={14}/>}
    </button>
  );
}
