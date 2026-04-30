import {
  Combobox,
  ComboboxContent,
  ComboboxEmpty,
  ComboboxInput,
  ComboboxItem,
  ComboboxList,
  // ComboboxTrigger,
} from "@/components/ui/combobox";
import "@/styles/forms/ComboboxComponent.css";
import React, { ReactNode } from "react";

type ComboboxProps<T> = {
  items: T[];
  label?: string;
  value?: string;
  invalid?: boolean;
  required?: boolean;
  placeholder?: string;
  emptyText?: string;
  getKey: (item: T) => string;
  getValue: (item: T) => string;
  renderItem?: (item: T) => React.ReactNode;
  onChange: (key: string, value: string) => void;
  leadingIcon?: ReactNode;
};

export default function ComboboxComponent<T>({
  items,
  label,
  value,
  invalid = false,
  required = false,
  placeholder,
  emptyText = "Не найдено",
  getKey,
  getValue,
  renderItem,
  onChange,
  // leadingIcon,
}: ComboboxProps<T>) {
  const [open, setOpen] = React.useState(false);
  const containerRef = React.useRef<HTMLDivElement>(null);

  return (
    <div className="app-combobox" ref={containerRef}>
      {label && (
        <span className="app-combobox__label">
          {label}
          {required && (
            <span className="app-input__label-star" aria-hidden="true">
              {" *"}
            </span>
          )}
        </span>
      )}

      <Combobox items={items} open={open} onOpenChange={setOpen} value={value}>
        <ComboboxInput
          placeholder={placeholder}
          className={[
            "app-combobox__trigger",
            invalid ? "app-combobox__trigger--invalid" : "",
          ]
            .filter(Boolean)
            .join(" ")}
          open={open}
        />
        <ComboboxContent className="app-combobox__menu" anchor={containerRef}>
          <ComboboxEmpty className="app-combobox__empty">
            {emptyText}
          </ComboboxEmpty>

          <ComboboxList>
            {(item: T) => (
              <ComboboxItem
                key={getKey(item)}
                value={getValue(item)}
                className="app-combobox__option"
                onClick={() => {
                  onChange(getKey(item), getValue(item));
                  setOpen(false);
                }}
              >
                {renderItem ? renderItem(item) : getValue(item)}
              </ComboboxItem>
            )}
          </ComboboxList>
        </ComboboxContent>
      </Combobox>
    </div>
  );
}
