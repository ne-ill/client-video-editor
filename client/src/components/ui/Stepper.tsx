/**
 * Stepper Component
 * Neo Brutalism styled step progress indicator
 */

import React from 'react';
import type { ReactNode } from 'react';

export interface Step {
  id: string;
  label: string;
  description?: string;
  icon?: ReactNode;
  status?: 'pending' | 'active' | 'completed' | 'error';
}

export interface StepperProps {
  steps: Step[];
  activeStep: string;
  orientation?: 'horizontal' | 'vertical';
  className?: string;
  showLabels?: boolean;
}

export function Stepper({
  steps,
  activeStep,
  orientation = 'horizontal',
  className = '',
  showLabels = true,
}: StepperProps) {
  const activeIndex = steps.findIndex(s => s.id === activeStep);
  const completedSteps = new Set(steps.slice(0, activeIndex + 1).map(s => s.id));

  return (
    <div className={`nb-stepper ${orientation === 'vertical' ? 'nb-flex-col' : ''} ${className}`} role="navigation" aria-label="Progress steps">
      {steps.map((step, index) => {
        const isActive = step.id === activeStep;
        const isCompleted = completedSteps.has(step.id) && !isActive;
        const isError = step.status === 'error';
        const isLast = index === steps.length - 1;

        return (
          <div
            key={step.id}
            className={`nb-stepper__item ${isActive ? 'nb-stepper__item--active' : ''} ${isCompleted ? 'nb-stepper__item--completed' : ''} ${isError ? 'nb-stepper__item--error' : ''}`}
            style={{
              flex: orientation === 'horizontal' ? '1 1 0%' : 'none',
              width: orientation === 'horizontal' ? '100%' : 'auto',
            }}
          >
            <div className="nb-flex nb-items-center nb-gap-3" style={orientation === 'vertical' ? { width: '100%' } : {}}>
              <div
                className={`nb-stepper__circle ${isActive ? 'nb-stepper__item--active' : ''} ${isCompleted ? 'nb-stepper__item--completed' : ''}`}
                style={{
                  backgroundColor: isCompleted ? 'var(--nb-success)' : isActive ? 'var(--nb-accent)' : 'var(--nb-bg-card)',
                  borderColor: isError ? 'var(--nb-error)' : 'var(--nb-border)',
                  color: isCompleted || isActive ? (isCompleted ? '#fff' : 'var(--nb-accent-text)') : 'var(--nb-text-muted)',
                }}
                aria-current={isActive ? 'step' : undefined}
              >
                {isCompleted ? (
                  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="4" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                    <polyline points="20 6 9 17 4 12" />
                  </svg>
                ) : !isCompleted && !isActive && step.icon ? (
                  <span aria-hidden="true">{step.icon}</span>
                ) : !isCompleted && !isActive && !step.icon ? (
                  <span>{index + 1}</span>
                ) : null}
              </div>

              {showLabels && (
                <div className={`nb-stepper__label ${isActive ? 'nb-stepper__item--active' : ''} ${isCompleted ? 'nb-stepper__item--completed' : ''}`} style={{ textAlign: orientation === 'horizontal' ? 'center' : 'left' }}>
                  <div className="nb-font-bold nb-uppercase nb-track-wide">{step.label}</div>
                  {step.description && <div className="nb-text-xs nb-font-normal nb-mt-1" style={{ color: isCompleted ? 'var(--nb-success)' : isActive ? 'var(--nb-accent)' : 'var(--nb-text-muted)' }}>{step.description}</div>}
                </div>
              )}
            </div>

            {/* Connector line */}
            {!isLast && orientation === 'horizontal' && (
              <div className="nb-absolute nb-top-[3.5rem] nb-left-1/2 nb-w-full nb-h-[3px]" style={{
                backgroundColor: isCompleted ? 'var(--nb-accent)' : 'var(--nb-border)',
                transform: 'translateX(-50%)',
                zIndex: 0,
              }} />
            )}
            {!isLast && orientation === 'vertical' && (
              <div className="nb-absolute nb-left-[1.25rem] nb-top-[2.5rem] nb-w-[3px] nb-h-full" style={{
                backgroundColor: isCompleted ? 'var(--nb-accent)' : 'var(--nb-border)',
                zIndex: 0,
              }} />
            )}
          </div>
        );
      })}
    </div>
  );
}

export interface StepContentProps {
  stepId: string;
  activeStep: string;
  children: ReactNode;
  className?: string;
}

export function StepContent({ stepId, activeStep, children, className = '' }: StepContentProps) {
  if (activeStep !== stepId) return null;

  return (
    <div role="tabpanel" aria-labelledby={`step-${stepId}`} className={className}>
      {children}
    </div>
  );
}