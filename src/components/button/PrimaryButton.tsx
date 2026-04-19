import "@/styles/PrimaryButton.css";
import ButtonBase from "./ButtonBase";

interface PrimaryButtonProps {
  text: string;
  width?: string;
  onClick?: () => void;
  className?: string;
  disabled?: boolean;
  glowEffect?: boolean;
}

export default function PrimaryButton({
  text,
  width,
  onClick,
  className,
  disabled = false,
  glowEffect = false,
}: PrimaryButtonProps) {
  return (
    <ButtonBase
      width={width}
      onClick={onClick}
      className={className}
      disabled={disabled}
      variantClassName={`custom-button primary-button ${glowEffect ? "glow" : ""}`.trim()}
    >
      {text}
    </ButtonBase>
  );
}
