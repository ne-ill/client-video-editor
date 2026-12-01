/**
 * Input Component
 * Neo Brutalism styled input
 */

import React, { forwardRef } from 'react';
import type { InputHTMLAttributes, ReactNode } from 'react';

export interface InputProps extends InputHTMLAttributes<HTMLInputElement> {
  label?: string;
  error?: string;
  hint?: string;
  leftIcon?: ReactNode;
  rightIcon?: ReactNode;
  fullWidth?: boolean;
}

export const Input = forwardRef<HTMLInputElement, InputProps>(
  (
    {
      label,
      error,
      hint,
      leftIcon,
      rightIcon,
      fullWidth = true,
      className = '',
      id,
      ...props
    },
    ref
  ) => {
    const inputId = id || `input-${React.useId()}`;
    const errorId = error ? `${inputId}-error` : undefined;
    const hintId = hint ? `${inputId}-hint` : undefined;

    const wrapperClasses = [
      'nb-form-group',
      fullWidth ? 'nb-w-full' : '',
      error ? 'nb-form-group--error' : '',
      className,
    ].filter(Boolean).join(' ');

    return (
      <div className={wrapperClasses}>
        {label && (
          <label htmlFor={inputId} className="nb-label">
            {label}
          </label>
        )}
        <div className="nb-relative">
          {leftIcon && (
            <div className="nb-absolute nb-left-3 nb-top-1/2 -translate-y-1/2 nb-text-muted" aria-hidden="true">
              {leftIcon}
            </div>
          )}
          <input
            ref={ref}
            id={inputId}
            className={`nb-input ${leftIcon ? 'nb-pl-10' : ''} ${rightIcon ? 'nb-pr-10' : ''}`}
            aria-invalid={error ? 'true' : 'false'}
            aria-describedby={`${errorId || ''} ${hintId || ''}`.trim() || undefined}
            {...props}
          />
          {rightIcon && (
            <div className="nb-absolute nb-right-3 nb-top-1/2 -translate-y-1/2 nb-text-muted" aria-hidden="true">
              {rightIcon}
            </div>
          )}
        </div>
        {error && (
          <p id={errorId} className="nb-error-message" role="alert">
            {error}
          </p>
        )}
        {hint && !error && (
          <p id={hintId} className="nb-text-muted nb-text-sm nb-mt-1">
            {hint}
          </p>
        )}
      </div>
    );
  }
);

Input.displayName = 'Input';