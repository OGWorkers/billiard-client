import "@/styles/buttons/SecondaryButton.css";
import { LucideIcon } from "lucide-react";
import ButtonBase, { type ButtonClickHandler } from "./ButtonBase";

interface SecondaryArrowButtonProps {
  text: string;
  arrow: LucideIcon;
  width?: string;
  onClick?: ButtonClickHandler;
  className?: string;
  disabled?: boolean;
}

export default function SecondaryArrowButton({
  text,
  arrow,
  width,
  onClick,
  className,
  disabled = false,
}: SecondaryArrowButtonProps) {
  const Arrow = arrow;

  return (
    <ButtonBase
      width={width}
      onClick={onClick}
      className={className}
      disabled={disabled}
      variantClassName="secondary-button"
    >
      {text}
      <Arrow size={14} />
    </ButtonBase>
  );
}
