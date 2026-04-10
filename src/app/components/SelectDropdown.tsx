"use client";

import { useEffect, useRef, useState } from "react";
import "@/app/styles/SelectDropdown.css";

export type SelectOption = {
  value: string;
  label: string;
};

type SelectDropdownProps = {
  label: string;
  value: string;
  options: SelectOption[];
  onChange: (value: string) => void;
  ariaLabel: string;
  className?: string;
};

export default function SelectDropdown({
  label,
  value,
  options,
  onChange,
  ariaLabel,
  className,
}: SelectDropdownProps) {
  const [open, setOpen] = useState(false);
  const rootRef = useRef<HTMLDivElement>(null);
  const selected = options.find((option) => option.value === value);

  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (!rootRef.current?.contains(event.target as Node)) {
        setOpen(false);
      }
    }

    window.addEventListener("mousedown", handleClickOutside);
    return () => window.removeEventListener("mousedown", handleClickOutside);
  }, []);

  return (
    <div className={`app-select ${className ?? ""}`.trim()} ref={rootRef}>
      <span className="app-select__label">{label}</span>
      <button
        type="button"
        className="app-select__trigger"
        onClick={() => setOpen((prev) => !prev)}
        aria-expanded={open}
      >
        {selected?.label ?? value}
      </button>
      {open && (
        <div className="app-select__menu" role="listbox" aria-label={ariaLabel}>
          {options.map((option) => (
            <button
              key={option.value}
              type="button"
              className={`app-select__option ${value === option.value ? "app-select__option--active" : ""}`}
              onClick={() => {
                onChange(option.value);
                setOpen(false);
              }}
            >
              {option.label}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
