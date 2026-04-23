import "@/styles/buttons/SecondaryButton.css";
import { LucideIcon } from "lucide-react";
import ButtonBase, { type ButtonClickHandler } from "./ButtonBase";

interface SecondaryIconButtonProps {
  text: string;
  icon: LucideIcon;
  width?: string;
  onClick?: ButtonClickHandler;
  className?: string;
  disabled?: boolean;
}

export default function SecondaryIconButton({
  text,
  icon,
  width,
  onClick,
  className,
  disabled = false,
}: SecondaryIconButtonProps) {
  const Icon = icon;

  return (
    <ButtonBase
      width={width}
      onClick={onClick}
      className={className}
      disabled={disabled}
      variantClassName="secondary-button"
    >
      <Icon size={20} />
      {text}
    </ButtonBase>
  );
}
