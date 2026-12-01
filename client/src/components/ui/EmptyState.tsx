/**
 * Empty State Component
 * Neo Brutalism styled empty state
 */

import React from 'react';
import type { ReactNode } from 'react';
import { Package, Image, Video, ShoppingCart, Plus, Search, Filter, Clock, CheckCircle, AlertTriangle } from 'lucide-react';

export interface EmptyStateProps {
  variant?: 'default' | 'orders' | 'portfolio' | 'files' | 'search' | 'filter' | 'success' | 'error';
  title: string;
  description?: string;
  action?: {
    label: string;
    onClick: () => void;
    variant?: 'primary' | 'secondary' | 'ghost';
  };
  secondaryAction?: {
    label: string;
    onClick: () => void;
  };
  icon?: ReactNode;
  className?: string;
  illustration?: boolean;
}

export function EmptyState({
  variant = 'default',
  title,
  description,
  action,
  secondaryAction,
  icon,
  className = '',
  illustration = true,
}: EmptyStateProps) {
  const variantConfigs = {
    default: { icon: Package, color: 'var(--nb-accent)', bg: 'var(--nb-bg-alt)' },
    orders: { icon: ShoppingCart, color: 'var(--nb-blue)', bg: 'var(--nb-info-bg)' },
    portfolio: { icon: Image, color: 'var(--nb-purple)', bg: 'var(--nb-purple)/10' },
    files: { icon: Video, color: 'var(--nb-green)', bg: 'var(--nb-green)/10' },
    search: { icon: Search, color: 'var(--nb-orange)', bg: 'var(--nb-orange)/10' },
    filter: { icon: Filter, color: 'var(--nb-pink)', bg: 'var(--nb-pink)/10' },
    success: { icon: CheckCircle, color: 'var(--nb-success)', bg: 'var(--nb-success-bg)' },
    error: { icon: AlertTriangle, color: 'var(--nb-error)', bg: 'var(--nb-error-bg)' },
  };

  const config = variantConfigs[variant];
  const Icon = icon ? null : config.icon;

  return (
    <div className={`nb-flex nb-flex-col nb-items-center nb-justify-center nb-text-center nb-p-8 nb-gap-4 ${className}`} style={{ minHeight: '300px' }}>
      {illustration && (
        <div
          className="nb-flex nb-items-center nb-justify-center nb-rounded-full nb-flex-shrink-0"
          style={{
            width: '120px',
            height: '120px',
            backgroundColor: config.bg,
            border: 'var(--nb-border-width) solid var(--nb-border)',
            boxShadow: '6px 6px 0 var(--nb-shadow)',
          }}
        >
          {icon ? (
            <span style={{ fontSize: '48px' }}>{icon}</span>
          ) : (
            <Icon size={48} style={{ color: config.color }} aria-hidden="true" />
          )}
        </div>
      )}

      <div className="nb-flex nb-flex-col nb-gap-2">
        <h3 className="nb-font-black" style={{ fontSize: 'clamp(1.5rem, 4vw, 2rem)' }}>{title}</h3>
        {description && (
          <p className="nb-text-muted nb-text-base" style={{ maxWidth: '400px' }}>{description}</p>
        )}
      </div>

      {(action || secondaryAction) && (
        <div className="nb-flex nb-flex-wrap nb-items-center nb-justify-center nb-gap-3 nb-mt-2">
          {action && (
            <button
              type="button"
              className={`nb-btn ${action.variant === 'primary' ? 'nb-btn--primary' : action.variant === 'secondary' ? 'nb-btn--secondary' : 'nb-btn--ghost'}`}
              onClick={action.onClick}
            >
              {action.label}
            </button>
          )}
          {secondaryAction && (
            <button
              type="button"
              className="nb-btn nb-btn--ghost"
              onClick={secondaryAction.onClick}
            >
              {secondaryAction.label}
            </button>
          )}
        </div>
      )}
    </div>
  );
}

export interface OrderEmptyStateProps {
  filter?: 'all' | 'pending' | 'active' | 'completed';
  onCreateOrder?: () => void;
  onClearFilter?: () => void;
}

export function OrderEmptyState({ filter = 'all', onCreateOrder, onClearFilter }: OrderEmptyStateProps) {
  const messages = {
    all: {
      title: 'No Orders Yet',
      description: 'Start your first video editing project by placing an order.',
      actionLabel: 'Browse Services',
    },
    pending: {
      title: 'No Pending Orders',
      description: 'Orders awaiting payment will appear here.',
      actionLabel: 'View All Orders',
    },
    active: {
      title: 'No Active Orders',
      description: 'Your in-progress orders will show up here.',
      actionLabel: 'View All Orders',
    },
    completed: {
      title: 'No Completed Orders',
      description: 'Your delivered projects will appear here.',
      actionLabel: 'View All Orders',
    },
  };

  const msg = messages[filter];

  return (
    <EmptyState
      variant="orders"
      title={msg.title}
      description={msg.description}
      action={onCreateOrder ? { label: msg.actionLabel, onClick: onCreateOrder, variant: 'primary' } : undefined}
      secondaryAction={filter !== 'all' && onClearFilter ? { label: 'Clear Filter', onClick: onClearFilter } : undefined}
    />
  );
}