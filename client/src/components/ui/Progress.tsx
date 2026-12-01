/**
 * Progress Component
 * Neo Brutalism styled progress indicators
 */

import React from 'react';
import type { HTMLAttributes } from 'react';

export interface ProgressProps extends HTMLAttributes<HTMLDivElement> {
  value: number;
  max?: number;
  size?: 'sm' | 'md' | 'lg';
  showLabel?: boolean;
  label?: string;
  variant?: 'default' | 'success' | 'warning' | 'error';
  striped?: boolean;
  animated?: boolean;
}

export function Progress({
  value,
  max = 100,
  size = 'md',
  showLabel = false,
  label,
  variant = 'default',
  striped = false,
  animated = false,
  className = '',
  ...props
}: ProgressProps) {
  const percentage = Math.min(Math.max((value / max) * 100, 0), 100);

  const sizeClasses = {
    sm: 'nb-h-1.5',
    md: 'nb-h-3',
    lg: 'nb-h-5',
  };

  const variantColors = {
    default: 'var(--nb-accent)',
    success: 'var(--nb-success)',
    warning: 'var(--nb-warning)',
    error: 'var(--nb-error)',
  };

  const classes = [
    'nb-flex nb-flex-col nb-gap-1.5',
    className,
  ].filter(Boolean).join(' ');

  const barClasses = [
    'nb-relative nb-overflow-hidden nb-rounded',
    sizeClasses[size],
    striped ? 'nb-bg-striped' : '',
    animated ? 'nb-animate-progress' : '',
  ].filter(Boolean).join(' ');

  return (
    <div className={classes} {...props} role="progressbar" aria-valuenow={value} aria-valuemin={0} aria-valuemax={max} aria-label={label}>
      {(showLabel || label) && (
        <div className="nb-flex nb-items-center nb-justify-between nb-text-sm">
          <span className="nb-font-medium">{label || 'Progress'}</span>
          <span className="nb-font-bold nb-tabular-nums">{Math.round(percentage)}%</span>
        </div>
      )}
      <div className={barClasses} style={{ backgroundColor: 'var(--nb-bg-alt)', border: '2px solid var(--nb-border)' }}>
        <div
          className="nb-h-full nb-transition-all nb-duration-300 nb-ease-out"
          style={{
            width: `${percentage}%`,
            backgroundColor: variantColors[variant],
          }}
        />
        {striped && (
          <div
            className="nb-absolute nb-inset-0 nb-bg-striped nb-animate-stripes"
            style={{
              backgroundImage: `linear-gradient(45deg, rgba(255,255,255,.15) 25%, transparent 25%, transparent 50%, rgba(255,255,255,.15) 50%, rgba(255,255,255,.15) 75%, transparent 75%, transparent)`,
              backgroundSize: '1rem 1rem',
            }}
            aria-hidden="true"
          />
        )}
      </div>
    </div>
  );
}

export interface CircularProgressProps extends HTMLAttributes<HTMLDivElement> {
  value: number;
  max?: number;
  size?: number;
  strokeWidth?: number;
  showLabel?: boolean;
  label?: string;
  variant?: 'default' | 'success' | 'warning' | 'error';
}

export function CircularProgress({
  value,
  max = 100,
  size = 64,
  strokeWidth = 6,
  showLabel = true,
  label,
  variant = 'default',
  className = '',
  ...props
}: CircularProgressProps) {
  const percentage = Math.min(Math.max((value / max) * 100, 0), 100);
  const radius = (size - strokeWidth) / 2;
  const circumference = 2 * Math.PI * radius;
  const offset = circumference - (percentage / 100) * circumference;

  const variantColors = {
    default: 'var(--nb-accent)',
    success: 'var(--nb-success)',
    warning: 'var(--nb-warning)',
    error: 'var(--nb-error)',
  };

  const trackColor = 'var(--nb-border)';
  const progressColor = variantColors[variant];

  return (
    <div className={`nb-flex nb-flex-col nb-items-center nb-gap-2 ${className}`} {...props} role="progressbar" aria-valuenow={value} aria-valuemin={0} aria-valuemax={max} aria-label={label}>
      <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`} className="nb-transform nb-rotate-[-90deg]">
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="none"
          stroke={trackColor}
          strokeWidth={strokeWidth}
          className="nb-bg-alt"
        />
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="none"
          stroke={progressColor}
          strokeWidth={strokeWidth}
          strokeLinecap="round"
          strokeDasharray={circumference}
          strokeDashoffset={offset}
          className="nb-transition-all nb-duration-500 nb-ease-out"
          style={{ filter: 'drop-shadow(2px 2px 0 var(--nb-shadow))' }}
        />
      </svg>
      {showLabel && (
        <div className="nb-text-center">
          <div className="nb-font-black" style={{ fontSize: `${size * 0.2}px` }}>
            {label ? label : `${Math.round(percentage)}%`}
          </div>
        </div>
      )}
    </div>
  );
}

export interface StepProgressProps {
  steps: Array<{ id: string; label: string; completed?: boolean; active?: boolean; error?: boolean }>;
  orientation?: 'horizontal' | 'vertical';
  className?: string;
}

export function StepProgress({ steps, orientation = 'horizontal', className = '' }: StepProgressProps) {
  return (
    <div className={`nb-flex ${orientation === 'vertical' ? 'nb-flex-col' : ''} ${className}`} role="list" aria-label="Step progress">
      {steps.map((step, index) => {
        const isLast = index === steps.length - 1;

        return (
          <div key={step.id} className={`nb-flex ${orientation === 'horizontal' ? 'nb-flex-1' : ''} nb-items-center`} role="listitem">
            <div className="nb-flex nb-items-center nb-gap-3">
              <div
                className="nb-flex nb-items-center nb-justify-center nb-rounded-full nb-border nb-flex-shrink-0"
                style={{
                  width: '2.5rem',
                  height: '2.5rem',
                  borderWidth: 'var(--nb-border-width)',
                  borderColor: step.error ? 'var(--nb-error)' : step.completed || step.active ? 'var(--nb-border)' : 'var(--nb-border)',
                  backgroundColor: step.error ? 'var(--nb-error)' : step.completed ? 'var(--nb-success)' : step.active ? 'var(--nb-accent)' : 'var(--nb-bg-card)',
                  color: step.error || step.completed || step.active ? (step.error ? '#fff' : step.completed ? '#fff' : 'var(--nb-accent-text)') : 'var(--nb-text-muted)',
                  boxShadow: step.active ? '3px 3px 0 var(--nb-shadow)' : 'none',
                }}
                aria-current={step.active ? 'step' : undefined}
              >
                {step.completed && !step.error && (
                  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="4" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                    <polyline points="20 6 9 17 4 12" />
                  </svg>
                )}
                {step.error && (
                  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="4" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                    <circle cx="12" cy="12" r="10" />
                    <line x1="15" y1="9" x2="9" y2="15" />
                    <line x1="9" y1="9" x2="15" y2="15" />
                  </svg>
                )}
                {!step.completed && !step.error && !step.active && (
                  <span className="nb-font-black nb-text-sm">{index + 1}</span>
                )}
              </div>
              <span className={`nb-font-bold nb-text-sm nb-uppercase nb-track-wide ${step.active ? 'nb-text-accent' : step.completed ? 'nb-text-success' : step.error ? 'nb-text-error' : 'nb-text-muted'}`}>
                {step.label}
              </span>
            </div>
            {!isLast && orientation === 'horizontal' && (
              <div className="nb-flex-1 nb-h-[3px] nb-mx-2" style={{
                backgroundColor: step.completed && !step.error ? 'var(--nb-accent)' : 'var(--nb-border)',
              }} />
            )}
            {!isLast && orientation === 'vertical' && (
              <div className="nb-w-[3px] nb-flex-1 nb-ml-[1.25rem] nb-mt-2" style={{
                backgroundColor: step.completed && !step.error ? 'var(--nb-accent)' : 'var(--nb-border)',
              }} />
            )}
          </div>
        );
      })}
    </div>
  );
}