/**
 * Radio Component
 * Neo Brutalism styled radio button
 */

import React, { forwardRef } from 'react';
import type { InputHTMLAttributes } from 'react';

export interface RadioOption {
  value: string;
  label: string;
  description?: string;
  disabled?: boolean;
}

export interface RadioGroupProps {
  name: string;
  label?: string;
  options: RadioOption[];
  value: string;
  onChange: (value: string) => void;
  error?: string;
  hint?: string;
  direction?: 'vertical' | 'horizontal';
  fullWidth?: boolean;
}

export function RadioGroup({
  name,
  label,
  options,
  value,
  onChange,
  error,
  hint,
  direction = 'vertical',
  fullWidth = true,
}: RadioGroupProps) {
  const groupId = `radio-group-${React.useId()}`;
  const errorId = error ? `${groupId}-error` : undefined;
  const hintId = hint ? `${groupId}-hint` : undefined;

  return (
    <fieldset className={`nb-form-group ${fullWidth ? 'nb-w-full' : ''} ${error ? 'nb-form-group--error' : ''}`} role="radiogroup" aria-labelledby={label ? `${groupId}-label` : undefined} aria-describedby={`${errorId || ''} ${hintId || ''}`.trim() || undefined} aria-invalid={error ? 'true' : 'false'}>
      {label && (
        <legend id={`${groupId}-label`} className="nb-label">
          {label}
        </legend>
      )}
      <div className={`nb-flex nb-gap-3 ${direction === 'vertical' ? 'nb-flex-col' : 'nb-flex-wrap'}`}>
        {options.map((option) => (
          <Radio
            key={option.value}
            id={`${groupId}-${option.value}`}
            name={name}
            value={option.value}
            label={option.label}
            description={option.description}
            checked={value === option.value}
            onChange={onChange}
            disabled={option.disabled}
          />
        ))}
      </div>
      {error && <p id={errorId} className="nb-error-message" role="alert">{error}</p>}
      {hint && !error && <p id={hintId} className="nb-text-muted nb-text-sm nb-mt-1">{hint}</p>}
    </fieldset>
  );
}

interface RadioProps {
  id: string;
  name: string;
  value: string;
  label: string;
  description?: string;
  checked: boolean;
  onChange: (value: string) => void;
  disabled?: boolean;
}

export const Radio = forwardRef<HTMLInputElement, RadioProps>(
  ({ id, name, value, label, description, checked, onChange, disabled }, ref) => {
    const descId = description ? `${id}-desc` : undefined;

    const handleChange = () => {
      if (!disabled) onChange(value);
    };

    return (
      <label className={`nb-radio nb-flex nb-items-start nb-gap-3 nb-flex-1 ${direction === 'horizontal' ? 'nb-min-w-[200px]' : ''}`}>
        <input
          ref={ref}
          type="radio"
          id={id}
          name={name}
          value={value}
          checked={checked}
          onChange={handleChange}
          disabled={disabled}
          className="nb-sr-only"
          aria-describedby={descId}
        />
        <span className="nb-radio__circle" aria-hidden="true" />
        <div className="nb-flex nb-flex-col nb-gap-1">
          <span className="nb-radio__label nb-font-medium">{label}</span>
          {description && <span id={descId} className="nb-text-muted nb-text-sm nb-font-normal">{description}</span>}
        </div>
      </label>
    );
  }
);

Radio.displayName = 'Radio';
RadioGroup.displayName = 'RadioGroup';