import "@/styles/forms/Checkbox.css";
import type { ChangeEvent } from "react";

interface CheckboxProps {
  label: string;
  checked?: boolean;
  onChange?: (checked: boolean) => void;
  disabled?: boolean;
}

export default function Checkbox({ label, checked = false, onChange, disabled = false }: CheckboxProps) {
  const inputProps = onChange
    ? {
        checked,
        onChange: (event: ChangeEvent<HTMLInputElement>) => onChange(event.target.checked),
      }
    : {
        defaultChecked: checked,
      };

  return (
    <label className="app-checkbox">
      <input
        className="app-checkbox__input"
        type="checkbox"
        disabled={disabled}
        {...inputProps}
      />
      <span className="app-checkbox__label">{label}</span>
    </label>
  );
}
