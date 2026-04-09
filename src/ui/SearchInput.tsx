type SearchInputProps = {
  value: string;
  onChange: (value: string) => void;
  label?: string;
  placeholder?: string;
};

export default function SearchInput({
  value,
  onChange,
  label = "Поиск игрока по ФИО",
  placeholder = "Введите ФИО...",
}: SearchInputProps) {
  return (
    <label className="search-input">
      <span className="search-input__label">{label}</span>
      <input
        className="search-input__field"
        type="text"
        placeholder={placeholder}
        value={value}
        onChange={(event) => onChange(event.target.value)}
      />
    </label>
  );
}
