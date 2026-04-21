"use client";

import { createContext, useCallback, useContext, useMemo } from "react";
import type { ReactNode } from "react";
import { Toaster, toast } from "sonner";
import "@/styles/Toast.css";

type ToastVariant = "success" | "error" | "info";

type ToastInput = {
  title?: string;
  message: string;
  variant?: ToastVariant;
  durationMs?: number;
};

type ToastItem = {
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

export function ToastProvider({ children }: { children: ReactNode }) {
  const showToast = useCallback((input: ToastInput) => {
    const variant: ToastVariant = input.variant ?? "info";
    const durationMs = input.durationMs ?? 3000;
    const toastId = `${Date.now()}-${Math.floor(Math.random() * 10000)}`;
    const item: ToastItem = {
      title: input.title ?? toastDefaultTitle(variant),
      message: input.message,
      variant,
      durationMs,
    };
    const commonOptions = {
      id: toastId,
      description: item.message,
      duration: item.durationMs,
      action: {
        label: "Закрыть",
        onClick: () => toast.dismiss(toastId),
      },
    };

    if (item.variant === "success") {
      toast.success(item.title, commonOptions);
      return;
    }

    if (item.variant === "error") {
      toast.error(item.title, commonOptions);
      return;
    }

    toast(item.title, commonOptions);
  }, []);

  const contextValue = useMemo<ToastContextValue>(
    () => ({ showToast }),
    [showToast],
  );

  return (
    <ToastContext.Provider value={contextValue}>
      {children}
      <Toaster
        position="bottom-right"
        closeButton={false}
        richColors={false}
        toastOptions={{
          classNames: {
            toast: "app-sonner-toast",
            title: "app-sonner-toast__title",
            description: "app-sonner-toast__description",
            icon: "app-sonner-toast__icon",
            actionButton: "app-sonner-toast__action",
            success: "app-sonner-toast--success",
            error: "app-sonner-toast--error",
            info: "app-sonner-toast--info",
          },
        }}
      />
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
