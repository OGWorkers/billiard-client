"use client";

import "@/styles/forms/Input.css";
import { ReactNode } from "react";

export type InputLeadingIcon = "search" | "location";

type InputBase = {
  label?: string;
  /** Показать красную звёздочку (обязательное поле) */
  required?: boolean;
  readOnly?: boolean;
  /** Красное подчёркивание (ошибка валидации) */
  invalid?: boolean;
  placeholder?: string;
  type?: "text" | "email" | "password" | "number" | "date" | "time" | "datetime-local" | "tel";
  value?: string;
  onChange?: (value: string) => void;
  disabled?: boolean;
  className?: string;
  fieldClassName?: string;
  controlClassName?: string;
  id?: string;
  leadingIcon?: InputLeadingIcon | ReactNode;
  trailingContent?: ReactNode;
  min?: number;
  max?: number;
  /** Для `type="number"`: шаг (целые годы/мм — `1`) */
  step?: number | string;
};

type InputDefault = InputBase & {
  variant?: "default";
};

type InputThemeSearch = InputBase & {
  variant: "theme-search";
};

export type InputProps = InputDefault | InputThemeSearch;

function IconSearch() {
  return (
    <svg className="app-input__leading-icon" viewBox="0 0 24 24" fill="none" aria-hidden>
      <circle cx="11" cy="11" r="6.5" stroke="currentColor" strokeWidth="1.65" />
      <path d="M16.5 16.5L21 21" stroke="currentColor" strokeWidth="1.65" strokeLinecap="round" />
    </svg>
  );
}

function IconLocation() {
  return (
    <svg className="app-input__leading-icon" viewBox="0 0 24 24" fill="none" aria-hidden>
      <path
        d="M12 21s6-5.25 6-10.5a6 6 0 1 0-12 0C6 15.75 12 21 12 21z"
        stroke="currentColor"
        strokeWidth="1.65"
        strokeLinejoin="round"
      />
      <circle cx="12" cy="10.5" r="2.2" stroke="currentColor" strokeWidth="1.65" />
    </svg>
  );
}

function resolveLeadingIcon(icon?: InputLeadingIcon | ReactNode) {
  if (icon === "location") return <IconLocation />;
  if (icon === "search") return <IconSearch />;
  if (!icon) return null;

  return <span className="app-input__leading-icon">{icon}</span>;
}

export default function Input(props: InputProps) {
  const variant = props.variant ?? "default";

  if (variant === "theme-search") {
    const {
      label,
      required,
      invalid,
      placeholder,
      value,
      onChange,
      disabled = false,
      className,
      fieldClassName,
      controlClassName,
      id,
      leadingIcon = "search",
      trailingContent,
    } = props as InputThemeSearch;

    const fieldId =
      id ??
      (label ? label.replace(/\s+/g, "-").toLowerCase() : undefined) ??
      "theme-search-input";

    return (
      <label
        className={[
          "app-input",
          "app-input--theme-search",
          resolveLeadingIcon(leadingIcon) ? "app-input--with-leading" : "",
          trailingContent ? "app-input--with-trailing" : "",
          className ?? "",
        ]
          .filter(Boolean)
          .join(" ")}
        htmlFor={fieldId}
      >
        {label ? (
          <span className="app-input__label">
            {label}
            {required ? (
              <span className="app-input__label-star" aria-hidden="true">
                {" *"}
              </span>
            ) : null}
          </span>
        ) : null}
        <span className={["app-input__control", controlClassName ?? ""].filter(Boolean).join(" ")}>
          {resolveLeadingIcon(leadingIcon)}
          <input
            id={fieldId}
            className={[`app-input__field`, invalid ? "app-input__field--invalid" : "", fieldClassName ?? ""]
              .filter(Boolean)
              .join(" ")}
            type="text"
            inputMode="search"
            placeholder={placeholder}
            value={value ?? ""}
            disabled={disabled}
            autoComplete="off"
            onChange={(event) => onChange?.(event.target.value)}
          />
          {trailingContent ? <span className="app-input__trailing">{trailingContent}</span> : null}
        </span>
      </label>
    );
  }

  const {
    label,
    required,
    invalid,
    placeholder,
    type = "text",
    value,
    onChange,
    disabled = false,
    className,
    fieldClassName,
    controlClassName,
    id,
    leadingIcon,
    trailingContent,
    min,
    max,
    step,
  } = props;

  const fieldId = id ?? (label ? label.replace(/\s+/g, "-").toLowerCase() : undefined);
  const resolvedLeadingIcon = resolveLeadingIcon(leadingIcon);
  const hasDecorators = Boolean(resolvedLeadingIcon || trailingContent);

  return (
    <label
      className={[
        "app-input",
        resolvedLeadingIcon ? "app-input--with-leading" : "",
        trailingContent ? "app-input--with-trailing" : "",
        className ?? "",
      ]
        .filter(Boolean)
        .join(" ")}
      htmlFor={fieldId}
    >
      {label ? (
        <span className="app-input__label">
          {label}
          {required ? (
            <span className="app-input__label-star" aria-hidden="true">
              {" *"}
            </span>
          ) : null}
        </span>
      ) : null}
      {hasDecorators ? (
        <span className={["app-input__control", controlClassName ?? ""].filter(Boolean).join(" ")}>
          {resolvedLeadingIcon}
          <input
            id={fieldId}
            className={[`app-input__field`, invalid ? "app-input__field--invalid" : "", fieldClassName ?? ""]
              .filter(Boolean)
              .join(" ")}
            type={type}
            placeholder={placeholder}
            value={value ?? ""}
            disabled={disabled}
            min={min}
            max={max}
            step={step}
            onChange={(event) => onChange?.(event.target.value)}
          />
          {trailingContent ? <span className="app-input__trailing">{trailingContent}</span> : null}
        </span>
      ) : (
        <input
          id={fieldId}
          className={[`app-input__field`, invalid ? "app-input__field--invalid" : "", fieldClassName ?? ""]
            .filter(Boolean)
            .join(" ")}
          type={type}
          placeholder={placeholder}
          value={value ?? ""}
          disabled={disabled}
          min={min}
          max={max}
          step={step}
          onChange={(event) => onChange?.(event.target.value)}
        />
      )}
    </label>
  );
}
