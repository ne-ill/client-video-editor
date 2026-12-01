/**
 * Badge Component
 * Neo Brutalism styled badge/tag
 */

import React from 'react';
import type { HTMLAttributes } from 'react';

export interface BadgeProps extends HTMLAttributes<HTMLSpanElement> {
  variant?: 'default' | 'accent' | 'success' | 'warning' | 'error' | 'info' | 'yellow' | 'pink' | 'blue' | 'green' | 'orange' | 'purple';
  size?: 'sm' | 'md' | 'lg';
  dot?: boolean;
}

export function Badge({
  variant = 'default',
  size = 'md',
  dot = false,
  children,
  className = '',
  ...props
}: BadgeProps) {
  const variantClasses = {
    default: '',
    accent: 'nb-badge--accent',
    success: 'nb-badge--success',
    warning: 'nb-badge--warning',
    error: 'nb-badge--error',
    info: 'nb-badge--info',
    yellow: 'nb-badge--yellow',
    pink: 'nb-badge--pink',
    blue: 'nb-badge--blue',
    green: 'nb-badge--green',
    orange: 'nb-badge--orange',
    purple: 'nb-badge--purple',
  };

  const sizeClasses = {
    sm: 'nb-text-xs nb-py-1 nb-px-2',
    md: '',
    lg: 'nb-text-sm nb-py-1.5 nb-px-3',
  };

  const classes = [
    'nb-badge',
    'nb-inline-flex',
    'nb-items-center',
    'nb-gap-1.5',
    variantClasses[variant],
    sizeClasses[size],
    className,
  ].filter(Boolean).join(' ');

  return (
    <span className={classes} {...props}>
      {dot && <span className="nb-w-1.5 nb-h-1.5 nb-rounded-full" style={{ backgroundColor: 'currentColor' }} aria-hidden="true" />}
      {children}
    </span>
  );
}