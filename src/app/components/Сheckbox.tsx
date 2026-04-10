import "@/app/styles/Checkbox.css";

interface CheckboxProps {
  label: string;
  checked?: boolean;
}

export default function Checkbox({ label, checked = false }: CheckboxProps) {
  return (
    <label className="app-checkbox">
      <input className="app-checkbox__input" type="checkbox" defaultChecked={checked} />
      <span className="app-checkbox__label">{label}</span>
    </label>
  );
}
