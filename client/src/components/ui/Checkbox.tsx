/**
 * Checkbox Component
 * Neo Brutalism styled checkbox
 */

import React, { forwardRef } from 'react';
import type { InputHTMLAttributes } from 'react';

export interface CheckboxProps extends Omit<InputHTMLAttributes<HTMLInputElement>, 'type'> {
  label: string;
  description?: string;
  error?: string;
}

export const Checkbox = forwardRef<HTMLInputElement, CheckboxProps>(
  ({ label, description, error, className = '', id, ...props }, ref) => {
    const checkboxId = id || `checkbox-${React.useId()}`;
    const errorId = error ? `${checkboxId}-error` : undefined;
    const descId = description ? `${checkboxId}-desc` : undefined;

    const wrapperClasses = ['nb-checkbox', error ? 'nb-form-group--error' : '', className].filter(Boolean).join(' ');

    return (
      <div className={wrapperClasses}>
        <input
          ref={ref}
          type="checkbox"
          id={checkboxId}
          className="nb-sr-only"
          aria-invalid={error ? 'true' : 'false'}
          aria-describedby={`${errorId || ''} ${descId || ''}`.trim() || undefined}
          {...props}
        />
        <span className="nb-checkbox__box" aria-hidden="true" />
        <label htmlFor={checkboxId} className="nb-checkbox__label nb-flex nb-flex-col nb-gap-1">
          <span className="nb-font-medium">{label}</span>
          {description && <span id={descId} className="nb-text-muted nb-text-sm nb-font-normal"> {description}</span>}
        </label>
        {error && <p id={errorId} className="nb-error-message" role="alert">{error}</p>}
      </div>
    );
  }
);

Checkbox.displayName = 'Checkbox';