/**
 * Button Component
 * Neo Brutalism styled button
 */

import React, { forwardRef } from 'react';
import type { ButtonHTMLAttributes, ReactNode } from 'react';

export interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: 'primary' | 'secondary' | 'outline' | 'ghost' | 'danger' | 'success';
  size?: 'sm' | 'md' | 'lg' | 'xl';
  fullWidth?: boolean;
  loading?: boolean;
  leftIcon?: ReactNode;
  rightIcon?: ReactNode;
  children: ReactNode;
}

export const Button = forwardRef<HTMLButtonElement, ButtonProps>(
  (
    {
      variant = 'primary',
      size = 'md',
      fullWidth = false,
      loading = false,
      leftIcon,
      rightIcon,
      children,
      className = '',
      disabled,
      ...props
    },
    ref
  ) => {
    const variantClasses = {
      primary: 'nb-btn--primary',
      secondary: 'nb-btn--secondary',
      outline: 'nb-btn--outline',
      ghost: 'nb-btn--ghost',
      danger: 'nb-btn--danger',
      success: 'nb-btn--success',
    };

    const sizeClasses = {
      sm: 'nb-btn--sm',
      md: '',
      lg: 'nb-btn--lg',
      xl: 'nb-btn--xl',
    };

    const classes = [
      'nb-btn',
      variantClasses[variant],
      sizeClasses[size],
      fullWidth ? 'nb-btn--full' : '',
      loading ? 'nb-btn--loading' : '',
      className,
    ].filter(Boolean).join(' ');

    return (
      <button
        ref={ref}
        className={classes}
        disabled={disabled || loading}
        aria-busy={loading}
        aria-disabled={disabled || loading}
        {...props}
      >
        {!loading && leftIcon && <span className="nb-btn__icon" aria-hidden="true">{leftIcon}</span>}
        <span className={loading ? 'nb-sr-only' : ''}>{children}</span>
        {!loading && rightIcon && <span className="nb-btn__icon" aria-hidden="true">{rightIcon}</span>}
      </button>
    );
  }
);

Button.displayName = 'Button';