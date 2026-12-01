/**
 * Alert Component
 * Neo Brutalism styled alert/notification
 */

import React from 'react';
import type { HTMLAttributes, ReactNode } from 'react';
import { X, CheckCircle, AlertTriangle, AlertCircle, Info } from 'lucide-react';

export interface AlertProps extends HTMLAttributes<HTMLDivElement> {
  variant?: 'success' | 'warning' | 'error' | 'info';
  title?: string;
  children: ReactNode;
  dismissible?: boolean;
  onDismiss?: () => void;
}

export function Alert({
  variant = 'info',
  title,
  children,
  dismissible = false,
  onDismiss,
  className = '',
  ...props
}: AlertProps) {
  const variantClasses = {
    success: 'nb-alert--success',
    warning: 'nb-alert--warning',
    error: 'nb-alert--error',
    info: 'nb-alert--info',
  };

  const variantIcons = {
    success: <CheckCircle size={20} aria-hidden="true" />,
    warning: <AlertTriangle size={20} aria-hidden="true" />,
    error: <AlertCircle size={20} aria-hidden="true" />,
    info: <Info size={20} aria-hidden="true" />,
  };

  const classes = ['nb-alert', variantClasses[variant], className].filter(Boolean).join(' ');

  return (
    <div className={classes} role="alert" {...props}>
      <div className="nb-alert__icon" style={{ color: getIconColor(variant) }}>
        {variantIcons[variant]}
      </div>
      <div className="nb-alert__content nb-flex-1">
        {title && <h4 className="nb-alert__title">{title}</h4>}
        <div className="nb-alert__message">{children}</div>
      </div>
      {dismissible && (
        <button
          type="button"
          onClick={onDismiss}
          className="nb-btn nb-btn--ghost nb-btn--sm nb-shrink-0"
          aria-label="Dismiss alert"
        >
          <X size={18} aria-hidden="true" />
        </button>
      )}
    </div>
  );
}

function getIconColor(variant: string): string {
  switch (variant) {
    case 'success': return 'var(--nb-success)';
    case 'warning': return 'var(--nb-warning)';
    case 'error': return 'var(--nb-error)';
    default: return 'var(--nb-info)';
  }
}