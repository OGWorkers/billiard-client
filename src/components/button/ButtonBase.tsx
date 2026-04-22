"use client";

import type { ReactNode } from "react";
import { useCallback, useRef, useState } from "react";

export type ButtonClickHandler = () => void | Promise<void>;

type ButtonBaseProps = {
  children: ReactNode;
  width?: string;
  onClick?: ButtonClickHandler;
  className?: string;
  disabled?: boolean;
  variantClassName: string;
};

function isPromiseLike(value: unknown): value is Promise<unknown> {
  return (
    typeof value === "object" &&
    value !== null &&
    "then" in value &&
    typeof (value as { then: unknown }).then === "function"
  );
}

export default function ButtonBase({
  children,
  width,
  onClick,
  className,
  disabled = false,
  variantClassName,
}: ButtonBaseProps) {
  const [busy, setBusy] = useState(false);
  const busyRef = useRef(false);

  const handleClick = useCallback(() => {
    if (!onClick || disabled || busyRef.current) return;

    const result = onClick();

    if (isPromiseLike(result)) {
      busyRef.current = true;
      setBusy(true);
      Promise.resolve(result).finally(() => {
        busyRef.current = false;
        setBusy(false);
      });
    }
  }, [disabled, onClick]);

  const isDisabled = disabled || busy;

  return (
    <button
      type="button"
      className={`${variantClassName} ${className ?? ""}`.trim()}
      style={width ? { width } : undefined}
      onClick={handleClick}
      disabled={isDisabled}
      aria-busy={busy || undefined}
    >
      {children}
    </button>
  );
}
