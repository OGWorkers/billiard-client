"use client";

import { useEffect, type ReactNode } from "react";
import "@/styles/feedback/Modal.css";

type ModalProps = {
  isOpen: boolean;
  title?: string;
  onClose: () => void;
  children: ReactNode;
  className?: string;
};

export default function Modal({ isOpen, title, onClose, children, className }: ModalProps) {
  useEffect(() => {
    if (!isOpen) {
      return;
    }

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    function handleEscape(event: KeyboardEvent) {
      if (event.key === "Escape") {
        onClose();
      }
    }

    window.addEventListener("keydown", handleEscape);
    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener("keydown", handleEscape);
    };
  }, [isOpen, onClose]);

  if (!isOpen) {
    return null;
  }

  return (
    <div className="app-modal-backdrop" role="presentation" onClick={onClose}>
      <div
        className={`app-modal ${className ?? ""}`.trim()}
        role="dialog"
        aria-modal="true"
        aria-label={title ?? "Модальное окно"}
        onClick={(event) => event.stopPropagation()}
      >
        <div className="app-modal__header">
          {title ? <h2 className="app-modal__title">{title}</h2> : <span />}
          <button type="button" className="app-modal__close" aria-label="Закрыть" onClick={onClose}>
            x
          </button>
        </div>
        <div className="app-modal__content">{children}</div>
      </div>
    </div>
  );
}
