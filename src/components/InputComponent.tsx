"use client";

import "@/styles/Input.css";

interface InputProps {
  label?: string;
  placeholder?: string;
  type?: "text" | "email" | "password" | "number" | "date";
  value?: string;
  onChange?: (value: string) => void;
}

export default function Input({
  label,
  placeholder,
  type = "text",
  value,
  onChange,
}: InputProps) {
  return (
    <label className="app-input">
      {label ? <span className="app-input__label">{label}</span> : null}
      <input
        className="app-input__field"
        type={type}
        placeholder={placeholder}
        value={value ?? ""}
        onChange={(event) => onChange?.(event.target.value)}
      />
    </label>
  );
}
