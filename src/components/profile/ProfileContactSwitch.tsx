"use client";

type ProfileContactSwitchProps = {
  checked: boolean;
  disabled?: boolean;
  onCheckedChange: (checked: boolean) => void;
  ariaLabel: string;
};

/** Переключатель в стиле iOS / Material — только UI, без запросов */
export default function ProfileContactSwitch({
  checked,
  disabled,
  onCheckedChange,
  ariaLabel,
}: ProfileContactSwitchProps) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      aria-label={ariaLabel}
      disabled={disabled}
      className={["profile-contact-switch", checked ? "profile-contact-switch--on" : ""]
        .filter(Boolean)
        .join(" ")}
      onClick={() => {
        if (!disabled) onCheckedChange(!checked);
      }}
    >
      <span className="profile-contact-switch__thumb" aria-hidden />
    </button>
  );
}
