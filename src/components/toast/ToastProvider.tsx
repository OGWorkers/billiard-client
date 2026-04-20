"use client";

import { createContext, useCallback, useContext, useMemo, useState } from "react";
import type { ReactNode } from "react";
import { AlertCircle, CheckCircle2, Info } from "lucide-react";
import "@/styles/Toast.css";

type ToastVariant = "success" | "error" | "info";

type ToastInput = {
  title?: string;
  message: string;
  variant?: ToastVariant;
  durationMs?: number;
};

type ToastItem = {
  id: number;
  title: string;
  message: string;
  variant: ToastVariant;
  durationMs: number;
};

type ToastContextValue = {
  showToast: (input: ToastInput) => void;
};

const ToastContext = createContext<ToastContextValue | null>(null);

function toastDefaultTitle(variant: ToastVariant): string {
  if (variant === "success") return "Успешно";
  if (variant === "error") return "Ошибка";
  return "Информация";
}

function ToastIcon({ variant }: { variant: ToastVariant }) {
  if (variant === "success") return <CheckCircle2 size={16} className="app-toast__icon" aria-hidden />;
  if (variant === "error") return <AlertCircle size={16} className="app-toast__icon" aria-hidden />;
  return <Info size={16} className="app-toast__icon" aria-hidden />;
}

export function ToastProvider({ children }: { children: ReactNode }) {
  const [toasts, setToasts] = useState<ToastItem[]>([]);

  const showToast = useCallback((input: ToastInput) => {
    const variant: ToastVariant = input.variant ?? "info";
    const id = Date.now() + Math.floor(Math.random() * 10000);
    const durationMs = input.durationMs ?? 3000;
    const item: ToastItem = {
      id,
      title: input.title ?? toastDefaultTitle(variant),
      message: input.message,
      variant,
      durationMs,
    };

    setToasts((prev) => [...prev, item]);
    window.setTimeout(() => {
      setToasts((prev) => prev.filter((toast) => toast.id !== id));
    }, durationMs);
  }, []);

  const contextValue = useMemo<ToastContextValue>(
    () => ({ showToast }),
    [showToast],
  );

  return (
    <ToastContext.Provider value={contextValue}>
      {children}
      <div className="app-toast-host" aria-live="polite" aria-atomic="true">
        {toasts.map((toast) => (
          <div key={toast.id} className={`app-toast app-toast--${toast.variant}`} role="status">
            <ToastIcon variant={toast.variant} />
            <div className="app-toast__content">
              <p className="app-toast__title">{toast.title}</p>
              <p className="app-toast__message">{toast.message}</p>
            </div>
          </div>
        ))}
      </div>
    </ToastContext.Provider>
  );
}

export function useToast() {
  const ctx = useContext(ToastContext);
  if (!ctx) {
    throw new Error("useToast must be used within ToastProvider");
  }
  return ctx;
}
