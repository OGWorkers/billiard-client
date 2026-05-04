"use client";

import { useCallback, useEffect, useId, useRef, useState } from "react";
import type { ReactNode } from "react";
import React from "react";
import { createPortal } from "react-dom";
import { ChevronDown } from "lucide-react";
import "@/styles/forms/SelectDropdown.css";

export type SelectOption = {
  value: string;
  label: ReactNode;
  disabled?: boolean;
};

type SelectDropdownProps = {
  /** Если не задан — подпись над полем не показывается. */
  label?: string;
  /** Показать красную звёздочку (обязательное поле) */
  required?: boolean;
  /** Ошибка валидации — красная обводка как у `Input` */
  invalid?: boolean;
  /** Блокировка выбора (состояние формы, загрузка) */
  disabled?: boolean;
  value: string;
  options: SelectOption[];
  onChange: (value: string) => void;
  ariaLabel: string;
  leadingIcon?: ReactNode;
  className?: string;
  menuClassName?: string;
};

export default function SelectDropdown({
  label,
  required,
  invalid = false,
  disabled = false,
  value,
  options,
  onChange,
  ariaLabel,
  leadingIcon,
  className,
  menuClassName,
}: SelectDropdownProps) {
  const [open, setOpen] = useState(false);
  const rootRef = useRef<HTMLDivElement>(null);
  const menuRef = useRef<HTMLDivElement>(null);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const menuId = useId();
  const [menuStyle, setMenuStyle] = useState<{ top: number; left: number; width: number } | null>(null);
  const selected = options.find((option) => option.value === value);

  const updatePosition = useCallback(() => {
    if (triggerRef.current) {
      const rect = triggerRef.current.getBoundingClientRect();
      const scrollY = window.scrollY;

      setMenuStyle({
        top: rect.bottom + scrollY + 4,
        left: rect.left + window.scrollX,
        width: rect.width,
      });
    }
  }, []);

  const toggleMenu = () => {
    if (disabled) return;
    if (!open) {
      updatePosition();
    }

    setOpen(!open);
  };

  const menuVisible = open && !disabled;

  useEffect(() => {
    if (!menuVisible) return;

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") setOpen(false);
    };

    const handleClickOutside = (event: MouseEvent) => {
      const target = event.target as Node;

      if (rootRef.current?.contains(target) || menuRef.current?.contains(target)) {
        return;
      }

      setOpen(false);
    };

    window.addEventListener("keydown", handleKeyDown);
    window.addEventListener("mousedown", handleClickOutside);
    window.addEventListener("resize", updatePosition);
    window.addEventListener("scroll", updatePosition, true);

    return () => {
      window.removeEventListener("keydown", handleKeyDown);
      window.removeEventListener("mousedown", handleClickOutside);
      window.removeEventListener("resize", updatePosition);
      window.removeEventListener("scroll", updatePosition, true);
    };
  }, [menuVisible, updatePosition]);

  return (
    <div className={`app-select ${className ?? ""}`.trim()} ref={rootRef}>
      {label && (
        <span className="app-select__label">
          {label}
          {required ? (
            <span className="app-input__label-star" aria-hidden="true">
              {" *"}
            </span>
          ) : null}
        </span>
      )}
      <button
        ref={triggerRef}
        type="button"
        disabled={disabled}
        className={[
          "app-select__trigger",
          !value ? "app-select__trigger--placeholder" : "",
          invalid ? "app-select__trigger--invalid" : "",
          leadingIcon ? "app-select__trigger--with-leading" : "",
        ]
          .filter(Boolean)
          .join(" ")}
        onClick={toggleMenu}
        aria-expanded={menuVisible}
        aria-haspopup="listbox"
        aria-controls={menuId}
        aria-label={ariaLabel}
        aria-disabled={disabled ? "true" : "false"}
      >
        {leadingIcon ? <span className="app-select__leading-icon">{leadingIcon}</span> : null}
        <span className="app-select__value">{selected?.label ?? "Выберите..."}</span>
        <span className={`app-select__icon ${menuVisible ? "app-select__icon--open" : ""}`}>
          <ChevronDown size={18} />
        </span>
      </button>
      {menuVisible &&
        menuStyle &&
        createPortal(
          <div
            ref={menuRef}
            id={menuId}
            role="listbox"
            className={["app-select__menu", menuClassName ?? ""].filter(Boolean).join(" ")}
            style={{
              position: "absolute",
              top: `${menuStyle.top}px`,
              left: `${menuStyle.left}px`,
              width: `${menuStyle.width}px`,
            }}
          >
            {options.map((option) => (
              <button
                key={option.value}
                type="button"
                role="option"
                aria-selected={value === option.value}
                aria-disabled={option.disabled ? "true" : "false"}
                disabled={option.disabled}
                className={[
                  "app-select__option",
                  value === option.value ? "app-select__option--active" : "",
                  option.disabled ? "app-select__option--disabled" : "",
                ]
                  .filter(Boolean)
                  .join(" ")}
                onClick={() => {
                  if (option.disabled) return;
                  onChange(option.value);
                  setOpen(false);
                  triggerRef.current?.focus();
                }}
              >
                {option.label}
              </button>
            ))}
          </div>,
          document.body
        )}
    </div>
  );
}
