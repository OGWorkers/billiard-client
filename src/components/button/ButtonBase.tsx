"use client";

import type { MouseEvent, ReactNode } from "react";
import { useCallback, useEffect, useRef, useState } from "react";

export type ButtonClickHandler = (e?: React.MouseEvent<HTMLButtonElement>) => void | Promise<void>;

type ButtonBaseProps = {
  children: ReactNode;
  width?: string;
  onClick?: ButtonClickHandler;
  className?: string;
  disabled?: boolean;
  variantClassName: string;
  busySettleMs?: number;
  /** Для отправки через `<form>` (иначе остаётся `button`) */
  htmlType?: "button" | "submit";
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
  busySettleMs = 0,
  htmlType = "button",
}: ButtonBaseProps) {
  const [busy, setBusy] = useState(false);
  const busyRef = useRef(false);
  const settleTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    return () => {
      if (settleTimerRef.current) {
        clearTimeout(settleTimerRef.current);
      }
    };
  }, []);

  const handleClick = useCallback((e: MouseEvent<HTMLButtonElement>) => {
    if (!onClick || disabled || busyRef.current) return;

    const result = onClick(e);

    if (isPromiseLike(result)) {
      busyRef.current = true;
      setBusy(true);
      Promise.resolve(result).finally(() => {
        if (settleTimerRef.current) {
          clearTimeout(settleTimerRef.current);
        }
        settleTimerRef.current = setTimeout(() => {
          busyRef.current = false;
          setBusy(false);
          settleTimerRef.current = null;
        }, Math.max(0, busySettleMs));
      });
    }
  }, [busySettleMs, disabled, onClick]);

  const isDisabled = disabled || busy;

  return (
    <button
      type={htmlType}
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
