"use client";

import "@/styles/Input.css";

interface InputProps {
  label?: string;
  placeholder?: string;
  type?: "text" | "email" | "password" | "number" | "date" | "datetime-local";
  value?: string;
  onChange?: (value: string) => void;
  disabled?: boolean;
  className?: string;
  fieldClassName?: string;
}

export default function Input({
  label,
  placeholder,
  type = "text",
  value,
  onChange,
  disabled = false,
  className,
  fieldClassName,
}: InputProps) {
  return (
    <label className={`app-input ${className ?? ""}`.trim()}>
      {label ? <span className="app-input__label">{label}</span> : null}
      <input
        className={`app-input__field ${fieldClassName ?? ""}`.trim()}
        type={type}
        placeholder={placeholder}
        value={value ?? ""}
        disabled={disabled}
        onChange={(event) => onChange?.(event.target.value)}
      />
    </label>
  );
}
