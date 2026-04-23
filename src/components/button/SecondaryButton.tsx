import "@/styles/buttons/SecondaryButton.css";
import ButtonBase, { type ButtonClickHandler } from "./ButtonBase";

interface SecondaryButtonProps {
  text: string;
  width?: string;
  onClick?: ButtonClickHandler;
  className?: string;
  disabled?: boolean;
}

export default function SecondaryButton({
  text,
  width,
  onClick,
  className,
  disabled = false,
}: SecondaryButtonProps) {
  return (
    <ButtonBase
      width={width}
      onClick={onClick}
      className={className}
      disabled={disabled}
      variantClassName="secondary-button"
    >
      {text}
    </ButtonBase>
  );
}
