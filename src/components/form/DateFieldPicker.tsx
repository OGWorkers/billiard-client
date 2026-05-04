"use client";

import "@/styles/forms/DateFieldPicker.css";
import { CalendarDays, ChevronDown } from "lucide-react";
import { useState } from "react";
import { Calendar } from "@/components/ui/calendar";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";

type DateFieldPickerProps = {
  value?: string;
  onChange?: (value: string) => void;
  placeholder?: string;
  ariaLabel: string;
  className?: string;
  disabled?: boolean;
  min?: string;
  max?: string;
};

function parseIsoDate(value?: string): Date | undefined {
  if (!value) return undefined;

  const [yearRaw, monthRaw, dayRaw] = value.split("-");
  const year = Number(yearRaw);
  const month = Number(monthRaw);
  const day = Number(dayRaw);

  if (!Number.isFinite(year) || !Number.isFinite(month) || !Number.isFinite(day)) {
    return undefined;
  }

  const parsed = new Date(year, month - 1, day);
  if (Number.isNaN(parsed.getTime())) return undefined;

  return parsed;
}

function formatIsoDate(date: Date): string {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");

  return `${year}-${month}-${day}`;
}

function formatDisplayDate(value?: string): string {
  const parsed = parseIsoDate(value);
  if (!parsed) return "";

  return parsed.toLocaleDateString("ru-RU", {
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
  });
}

function isOutsideBounds(date: Date, minDate?: Date, maxDate?: Date): boolean {
  const safe = new Date(date.getFullYear(), date.getMonth(), date.getDate());

  if (minDate) {
    const min = new Date(minDate.getFullYear(), minDate.getMonth(), minDate.getDate());
    if (safe < min) return true;
  }

  if (maxDate) {
    const max = new Date(maxDate.getFullYear(), maxDate.getMonth(), maxDate.getDate());
    if (safe > max) return true;
  }

  return false;
}

export default function DateFieldPicker({
  value,
  onChange,
  placeholder,
  ariaLabel,
  className,
  disabled = false,
  min,
  max,
}: DateFieldPickerProps) {
  const [open, setOpen] = useState(false);
  const selected = parseIsoDate(value);
  const minDate = parseIsoDate(min);
  const maxDate = parseIsoDate(max);
  const displayValue = formatDisplayDate(value);
  const today = new Date();
  const isTodayDisabled = isOutsideBounds(today, minDate, maxDate);
  const disabledMatchers = [
    ...(minDate ? [{ before: minDate }] : []),
    ...(maxDate ? [{ after: maxDate }] : []),
  ];

  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger asChild>
        <button
          type="button"
          className={["app-date-field__trigger", className ?? ""].filter(Boolean).join(" ")}
          aria-label={ariaLabel}
          disabled={disabled}
        >
          <span className="app-date-field__leading" aria-hidden="true">
            <CalendarDays size={16} />
          </span>
          <span
            className={[
              "app-date-field__value",
              displayValue ? "" : "app-date-field__value--placeholder",
            ]
              .filter(Boolean)
              .join(" ")}
          >
            {displayValue || placeholder || "Выберите дату"}
          </span>
          <ChevronDown size={16} className="app-date-field__chevron" aria-hidden="true" />
        </button>
      </PopoverTrigger>
      <PopoverContent className="app-date-field__popover" align="start">
        <Calendar
          mode="single"
          selected={selected}
          defaultMonth={selected ?? new Date()}
          className="app-date-field__calendar"
          onSelect={(date) => {
            if (!date) return;
            onChange?.(formatIsoDate(date));
            setOpen(false);
          }}
          locale={{ code: "ru" }}
          disabled={disabledMatchers.length ? disabledMatchers : undefined}
        />
        <div className="app-date-field__actions">
          <button
            type="button"
            className="app-date-field__action"
            onClick={() => {
              onChange?.(formatIsoDate(today));
              setOpen(false);
            }}
            disabled={isTodayDisabled}
          >
            Сегодня
          </button>
          <button
            type="button"
            className="app-date-field__action app-date-field__action--muted"
            onClick={() => {
              onChange?.("");
              setOpen(false);
            }}
            disabled={!value}
          >
            Сбросить
          </button>
        </div>
      </PopoverContent>
    </Popover>
  );
}
