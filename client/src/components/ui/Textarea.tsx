/**
 * Textarea Component
 * Neo Brutalism styled textarea
 */

import React, { forwardRef } from 'react';
import type { TextareaHTMLAttributes, ReactNode } from 'react';

export interface TextareaProps extends TextareaHTMLAttributes<HTMLTextAreaElement> {
  label?: string;
  error?: string;
  hint?: string;
  fullWidth?: boolean;
  showCharCount?: boolean;
  maxLength?: number;
}

export const Textarea = forwardRef<HTMLTextAreaElement, TextareaProps>(
  (
    {
      label,
      error,
      hint,
      fullWidth = true,
      showCharCount = false,
      maxLength,
      className = '',
      id,
      ...props
    },
    ref
  ) => {
    const textareaId = id || `textarea-${React.useId()}`;
    const errorId = error ? `${textareaId}-error` : undefined;
    const hintId = hint ? `${textareaId}-hint` : undefined;

    const wrapperClasses = [
      'nb-form-group',
      fullWidth ? 'nb-w-full' : '',
      error ? 'nb-form-group--error' : '',
      className,
    ].filter(Boolean).join(' ');

    const charCount = props.value?.length || 0;

    return (
      <div className={wrapperClasses}>
        {label && (
          <label htmlFor={textareaId} className="nb-label">
            {label}
            {showCharCount && maxLength && (
              <span className="nb-text-muted nb-font-normal nb-ml-2 nb-text-sm nb-uppercase nb-tracking-normal">
                ({charCount}/{maxLength})
              </span>
            )}
          </label>
        )}
        <textarea
          ref={ref}
          id={textareaId}
          className="nb-textarea"
          aria-invalid={error ? 'true' : 'false'}
          aria-describedby={`${errorId || ''} ${hintId || ''}`.trim() || undefined}
          maxLength={maxLength}
          {...props}
        />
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
        {showCharCount && maxLength && !error && (
          <p className={`nb-text-sm nb-mt-1 nb-text-right ${charCount > maxLength * 0.9 ? 'nb-text-warning' : 'nb-text-muted'}`}>
            {charCount}/{maxLength} characters
          </p>
        )}
      </div>
    );
  }
);

Textarea.displayName = 'Textarea';