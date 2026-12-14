import React from "react";

interface OptionPickerProps<T extends string | number> {
  label: string;
  items: readonly T[];
  value: T;
  onChange: (value: T) => void;
  disabled?: boolean;
}

export function OptionPicker<T extends string | number>({
  label,
  items,
  value,
  onChange,
  disabled = false,
}: OptionPickerProps<T>): React.ReactElement {
  return (
    <>
      <span className="label">{label}</span>
      <div className="row scroll">
        {items.map((item) => (
          <button
            key={String(item)}
            type="button"
            disabled={disabled}
            className={item === value ? "on" : ""}
            aria-pressed={item === value}
            onClick={() => onChange(item)}
          >
            {item}
          </button>
        ))}
      </div>
    </>
  );
}