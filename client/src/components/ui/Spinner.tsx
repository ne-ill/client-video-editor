/**
 * Spinner Component
 * Neo Brutalism styled loading spinner
 */

import React from 'react';
import type { HTMLAttributes } from 'react';

export interface SpinnerProps extends HTMLAttributes<HTMLDivElement> {
  size?: 'sm' | 'md' | 'lg' | 'xl';
  variant?: 'default' | 'inverse';
  label?: string;
}

export function Spinner({
  size = 'md',
  variant = 'default',
  label,
  className = '',
  ...props
}: SpinnerProps) {
  const sizeClasses = {
    sm: 'nb-w-6 nb-h-6 nb-border-2',
    md: 'nb-w-10 nb-h-10 nb-border-3',
    lg: 'nb-w-14 nb-h-14 nb-border-4',
    xl: 'nb-w-20 nb-h-20 nb-border-4',
  };

  const variantStyles = {
    default: {
      borderColor: 'var(--nb-border)',
      borderRightColor: 'transparent',
    },
    inverse: {
      borderColor: 'var(--nb-bg)',
      borderRightColor: 'var(--nb-accent)',
    },
  };

  const classes = [
    'nb-flex nb-flex-col nb-items-center nb-gap-3',
    className,
  ].filter(Boolean).join(' ');

  return (
    <div className={classes} {...props} role="status" aria-live="polite" aria-label={label || 'Loading'}>
      <div
        className={sizeClasses[size]}
        style={{
          borderRadius: '50%',
          borderStyle: 'solid',
          borderTopColor: variantStyles[variant].borderColor,
          borderRightColor: variantStyles[variant].borderRightColor,
          borderBottomColor: variantStyles[variant].borderColor,
          borderLeftColor: variantStyles[variant].borderColor,
        }}
        aria-hidden="true"
      />
      {label && <span className="nb-font-medium nb-text-sm">{label}</span>}
    </div>
  );
}

export interface DotsSpinnerProps extends HTMLAttributes<HTMLDivElement> {
  size?: 'sm' | 'md' | 'lg';
  color?: string;
  count?: number;
}

export function DotsSpinner({
  size = 'md',
  color = 'var(--nb-accent)',
  count = 3,
  className = '',
  ...props
}: DotsSpinnerProps) {
  const sizeValues = {
    sm: { dot: 8, gap: 4 },
    md: { dot: 12, gap: 6 },
    lg: { dot: 16, gap: 8 },
  };

  const { dot, gap } = sizeValues[size];

  return (
    <div
      className={`nb-flex nb-items-center nb-gap-${gap === 4 ? '1' : gap === 6 ? '1.5' : '2'} ${className}`}
      {...props}
      role="status"
      aria-live="polite"
      aria-label="Loading"
    >
      {Array.from({ length: count }).map((_, i) => (
        <div
          key={i}
          className="nb-rounded-full"
          style={{
            width: `${dot}px`,
            height: `${dot}px`,
            backgroundColor: color,
            animation: `nb-dot-bounce 0.6s ease-in-out infinite`,
            animationDelay: `${i * 0.15}s`,
          }}
          aria-hidden="true"
        />
      ))}
      <style jsx>{`
        @keyframes nb-dot-bounce {
          0%, 80%, 100% { transform: scale(0.5); opacity: 0.5; }
          40% { transform: scale(1); opacity: 1; }
        }
      `}</style>
    </div>
  );
}

export interface PulseProps extends HTMLAttributes<HTMLDivElement> {
  size?: number;
  color?: string;
}

export function Pulse({ size = 40, color = 'var(--nb-accent)', className = '', ...props }: PulseProps) {
  return (
    <div
      className={`nb-relative ${className}`}
      {...props}
      role="status"
      aria-live="polite"
      aria-label="Loading"
    >
      <div
        className="nb-absolute nb-inset-0 nb-rounded-full"
        style={{
          width: `${size}px`,
          height: `${size}px`,
          backgroundColor: color,
          opacity: 0.3,
          animation: 'nb-pulse-ring 2s ease-out infinite',
        }}
        aria-hidden="true"
      />
      <div
        className="nb-absolute nb-inset-0 nb-rounded-full"
        style={{
          width: `${size}px`,
          height: `${size}px`,
          backgroundColor: color,
          opacity: 0.5,
          animation: 'nb-pulse-ring 2s ease-out 0.5s infinite',
        }}
        aria-hidden="true"
      />
      <div
        className="nb-relative nb-rounded-full"
        style={{
          width: `${size}px`,
          height: `${size}px`,
          backgroundColor: color,
        }}
        aria-hidden="true"
      />
      <style jsx>{`
        @keyframes nb-pulse-ring {
          0% { transform: scale(0.5); opacity: 0.5; }
          100% { transform: scale(1.5); opacity: 0; }
        }
      `}</style>
    </div>
  );
}

export interface SkeletonSpinnerProps extends HTMLAttributes<HTMLDivElement> {
  width?: string | number;
  height?: string | number;
  variant?: 'text' | 'card' | 'circle' | 'button';
}

export function SkeletonSpinner({
  width = '100%',
  height = '1rem',
  variant = 'text',
  className = '',
  ...props
}: SkeletonSpinnerProps) {
  const variantStyles = {
    text: { borderRadius: 'var(--nb-radius)', height: typeof height === 'number' ? `${height}px` : height },
    card: { borderRadius: 'var(--nb-radius)', border: 'var(--nb-border-width) solid var(--nb-border)', boxShadow: 'var(--nb-shadow-offset) var(--nb-shadow-offset) 0 var(--nb-shadow)' },
    circle: { borderRadius: '50%' },
    button: { borderRadius: 'var(--nb-radius)', height: '3rem', width: '120px' },
  };

  const style: React.CSSProperties = {
    width: typeof width === 'number' ? `${width}px` : width,
    ...variantStyles[variant],
    background: 'linear-gradient(90deg, var(--nb-bg-alt) 25%, var(--nb-bg) 50%, var(--nb-bg-alt) 75%)',
    backgroundSize: '200% 100%',
    animation: 'nb-shimmer 1.5s infinite',
  };

  return (
    <div className={className} style={style} {...props} aria-hidden="true" />
  );
}