"use client";

import { useEffect, useRef, useState } from "react";

export type Discipline = "Снукер" | "Пирамида" | "Пул" | "Китайский бильярд";

const options: Discipline[] = ["Снукер", "Пирамида", "Пул", "Китайский бильярд"];

type DisciplineFilterProps = {
  value: Discipline;
  onChange: (value: Discipline) => void;
};

export default function DisciplineFilter({ value, onChange }: DisciplineFilterProps) {
  const [open, setOpen] = useState(false);
  const rootRef = useRef<HTMLDivElement>(null);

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
    <div className="gender-filter discipline-filter" ref={rootRef}>
      <span className="gender-filter__label">Вид бильярда</span>
      <button
        type="button"
        className="gender-filter__trigger"
        onClick={() => setOpen((prev) => !prev)}
        aria-expanded={open}
      >
        {value}
      </button>
      {open && (
        <div className="gender-filter__menu" role="listbox" aria-label="Фильтр дисциплины">
          {options.map((option) => (
            <button
              key={option}
              type="button"
              className={`gender-filter__option ${value === option ? "gender-filter__option--active" : ""}`}
              onClick={() => {
                onChange(option);
                setOpen(false);
              }}
            >
              {option}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}

type Gender = "male" | "female";

type GenderFilterProps = {
  value: Gender;
  onChange: (value: Gender) => void;
};

const labels: Record<Gender, string> = {
  male: "Мужская",
  female: "Женская",
};

export function GenderFilter({ value, onChange }: GenderFilterProps) {
  const [open, setOpen] = useState(false);
  const rootRef = useRef<HTMLDivElement>(null);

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
    <div className="gender-filter" ref={rootRef}>
      <span className="gender-filter__label">Категория</span>
      <button
        type="button"
        className="gender-filter__trigger"
        onClick={() => setOpen((prev) => !prev)}
        aria-expanded={open}
      >
        {labels[value]}
      </button>
      {open && (
        <div className="gender-filter__menu" role="listbox" aria-label="Фильтр пола">
          <button
            type="button"
            className={`gender-filter__option ${value === "male" ? "gender-filter__option--active" : ""}`}
            onClick={() => {
              onChange("male");
              setOpen(false);
            }}
          >
            Мужская
          </button>
          <button
            type="button"
            className={`gender-filter__option ${value === "female" ? "gender-filter__option--active" : ""}`}
            onClick={() => {
              onChange("female");
              setOpen(false);
            }}
          >
            Женская
          </button>
        </div>
      )}
    </div>
  );
}