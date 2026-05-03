"use client";

import { useEffect } from "react";
import PrimaryButton from "@/components/button/PrimaryButton";
import "@/styles/feedback/ConfirmDialog.css";

type ConfirmDialogProps = {
  isOpen: boolean;
  title: string;
  description: string;
  confirmText: string;
  cancelText?: string;
  /** Текст на кнопке подтверждения во время запроса (по умолчанию «Удаляем…»). */
  pendingConfirmText?: string;
  isConfirming?: boolean;
  onCancel: () => void;
  onConfirm: () => void;
};

export default function ConfirmDialog({
  isOpen,
  title,
  description,
  confirmText,
  cancelText = "Отмена",
  pendingConfirmText = "Удаляем…",
  isConfirming = false,
  onCancel,
  onConfirm,
}: ConfirmDialogProps) {
  useEffect(() => {
    if (!isOpen) return;

    function handleEsc(event: KeyboardEvent) {
      if (event.key === "Escape" && !isConfirming) {
        onCancel();
      }
    }

    window.addEventListener("keydown", handleEsc);
    return () => {
      window.removeEventListener("keydown", handleEsc);
    };
  }, [isOpen, isConfirming, onCancel]);

  if (!isOpen) return null;

  return (
    <div className="confirm-dialog__overlay" onClick={isConfirming ? undefined : onCancel} role="presentation">
      <section
        className="confirm-dialog__panel"
        role="dialog"
        aria-modal="true"
        aria-labelledby="confirm-dialog-title"
        onClick={(event) => event.stopPropagation()}
      >
        <h2 id="confirm-dialog-title" className="confirm-dialog__title">
          {title}
        </h2>
        <p className="confirm-dialog__description">{description}</p>
        <div className="confirm-dialog__actions">
          <PrimaryButton text={cancelText} onClick={onCancel} />
          <PrimaryButton
            text={isConfirming ? pendingConfirmText : confirmText}
            onClick={onConfirm}
            disabled={isConfirming}
          />
        </div>
      </section>
    </div>
  );
}
