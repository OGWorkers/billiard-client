import "@/styles/SecondaryButton.css";
import { LucideIcon } from "lucide-react";

interface SecondaryButtonProps {
  text: string;
  width?: string;
  onClick?: () => void;
  className?: string;
  disabled?: boolean;
  buttonIcon?: LucideIcon;
  buttonArrow?: LucideIcon;
}

export default function SecondaryButton({
  text,
  width,
  onClick,
  className,
  disabled = false,
  buttonIcon,
  buttonArrow,
}: SecondaryButtonProps) {
  const BtnIcon = buttonIcon;
  const BtnArrow = buttonArrow;

  return (
    <button
      type="button"
      className={`secondary-button ${className ?? ""}`}
      style={{ width }}
      onClick={onClick}
      disabled={disabled}
    >
      {BtnIcon && <BtnIcon size={20} />}
      {text}
      {BtnArrow && <BtnArrow size={14} />}
    </button>
  );
}
