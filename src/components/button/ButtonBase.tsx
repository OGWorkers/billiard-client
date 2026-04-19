import type { ReactNode } from "react";

type ButtonBaseProps = {
  children: ReactNode;
  width?: string;
  onClick?: () => void;
  className?: string;
  disabled?: boolean;
  variantClassName: string;
};

export default function ButtonBase({
  children,
  width,
  onClick,
  className,
  disabled = false,
  variantClassName,
}: ButtonBaseProps) {
  return (
    <button
      type="button"
      className={`${variantClassName} ${className ?? ""}`.trim()}
      style={width ? { width } : undefined}
      onClick={onClick}
      disabled={disabled}
    >
      {children}
    </button>
  );
}
