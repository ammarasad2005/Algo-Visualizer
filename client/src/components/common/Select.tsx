import React from 'react';

interface SelectProps<T extends string> {
  label?: string;
  value: T;
  options: Array<{ value: T; label: string; disabled?: boolean }>;
  onChange: (value: T) => void;
  className?: string;
  disabled?: boolean;
}

/**
 * Select/dropdown component
 */
function Select<T extends string>({
  label,
  value,
  options,
  onChange,
  className = '',
  disabled = false,
}: SelectProps<T>) {
  return (
    <div className={`flex flex-col gap-1 ${className}`}>
      {label && <span className="label">{label}</span>}
      <select
        value={value}
        onChange={e => onChange(e.target.value as T)}
        disabled={disabled}
        className="input pr-8 appearance-none cursor-pointer"
        aria-label={label}
      >
        {options.map(opt => (
          <option key={opt.value} value={opt.value} disabled={opt.disabled}>
            {opt.label}
          </option>
        ))}
      </select>
    </div>
  );
}

export default Select;
