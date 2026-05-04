"use client";

import {
  createContext,
  useCallback,
  useContext,
  useMemo,
  useSyncExternalStore,
} from "react";
import type { ReactNode } from "react";
import { createPortal } from "react-dom";
import { Toaster, toast } from "sonner";
import "@/styles/feedback/Toast.css";

type ToastVariant = "success" | "error" | "info" | "warning";

/** Длительность по умолчанию (мс), если не передан durationMs */
function defaultToastDurationMs(variant: ToastVariant): number {
  switch (variant) {
    case "success":
      return 2000; /* 1500–2000 */
    case "info":
      return 2250; /* 2000–2500 */
    case "warning":
      return 2750; /* 2500–3000 */
    case "error":
      return 4000; /* 3500–4500 */
    default:
      return 2250;
  }
}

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

/** Планшеты и уже — тост снизу по центру; совпадает с основными layout-брейкпоинтами */
const NARROW_TOAST_QUERY = "(max-width: 1024px)";

function subscribeNarrowViewport(onChange: () => void) {
  const mq = window.matchMedia(NARROW_TOAST_QUERY);
  mq.addEventListener("change", onChange);
  return () => mq.removeEventListener("change", onChange);
}

function useNarrowToastViewport(): boolean {
  return useSyncExternalStore(
    subscribeNarrowViewport,
    () => window.matchMedia(NARROW_TOAST_QUERY).matches,
    () => false,
  );
}

/** Портал в document.body только после гидрации: сервер и первый клиентский кадр без портала (без рассинхрона). */
function createToastPortalReadyStore() {
  let ready = false;
  return {
    subscribe(onStoreChange: () => void) {
      queueMicrotask(() => {
        ready = true;
        onStoreChange();
      });
      return () => {
        ready = false;
        onStoreChange();
      };
    },
    getSnapshot: () => ready,
    getServerSnapshot: () => false,
  };
}

function useToastPortalReady(): boolean {
  const store = useMemo(() => createToastPortalReadyStore(), []);
  return useSyncExternalStore(store.subscribe, store.getSnapshot, store.getServerSnapshot);
}

function toastDefaultTitle(variant: ToastVariant): string {
  if (variant === "success") return "Успешно";
  if (variant === "error") return "Ошибка";
  if (variant === "warning") return "Внимание";
  return "Информация";
}

export function ToastProvider({ children }: { children: ReactNode }) {
  const narrowViewport = useNarrowToastViewport();
  const toastPortalReady = useToastPortalReady();

  const showToast = useCallback((input: ToastInput) => {
    const variant: ToastVariant = input.variant ?? "info";
    const durationMs = input.durationMs ?? defaultToastDurationMs(variant);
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
    };

    if (item.variant === "success") {
      toast.success(item.title, commonOptions);
      return;
    }

    if (item.variant === "error") {
      toast.error(item.title, commonOptions);
      return;
    }

    if (item.variant === "warning") {
      toast.warning(item.title, commonOptions);
      return;
    }

    toast(item.title, commonOptions);
  }, []);

  const contextValue = useMemo<ToastContextValue>(
    () => ({ showToast }),
    [showToast],
  );

  const toaster = (
    <Toaster
      position={narrowViewport ? "bottom-center" : "bottom-right"}
      closeButton={true}
      richColors={false}
      expand
      visibleToasts={5}
      gap={12}
      offset={{ bottom: 24, right: 24 }}
      mobileOffset={{ bottom: 16, left: 16, right: 16 }}
      toastOptions={{
        classNames: {
          toast: "app-sonner-toast",
          title: "app-sonner-toast__title",
          description: "app-sonner-toast__description",
          icon: "app-sonner-toast__icon",
          closeButton: "app-sonner-toast__close",
          success: "app-sonner-toast--success",
          error: "app-sonner-toast--error",
          warning: "app-sonner-toast--warning",
          info: "app-sonner-toast--info",
        },
      }}
    />
  );

  return (
    <ToastContext.Provider value={contextValue}>
      {children}
      {toastPortalReady ? createPortal(toaster, document.body) : null}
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
