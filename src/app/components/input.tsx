import "@/app/styles/Input.css";

interface InputProps {
  label?: string;
  placeholder?: string;
  type?: "text" | "email" | "password" | "number";
  value?: string;
}

export default function Input({
  label,
  placeholder,
  type = "text",
  value,
}: InputProps) {
  return (
    <label className="app-input">
      {label ? <span className="app-input__label">{label}</span> : null}
      <input
        className="app-input__field"
        type={type}
        placeholder={placeholder}
        defaultValue={value}
      />
    </label>
  );
}
