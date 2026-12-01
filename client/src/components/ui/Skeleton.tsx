/**
 * Skeleton Component
 * Neo Brutalism styled loading skeleton
 */

import React from 'react';
import type { HTMLAttributes } from 'react';

export interface SkeletonProps extends HTMLAttributes<HTMLDivElement> {
  variant?: 'text' | 'title' | 'card' | 'circle' | 'button' | 'avatar' | 'rectangular';
  width?: string | number;
  height?: string | number;
  lines?: number;
}

export function Skeleton({
  variant = 'text',
  width,
  height,
  lines = 1,
  className = '',
  ...props
}: SkeletonProps) {
  const variantClasses = {
    text: 'nb-skeleton--text',
    title: 'nb-skeleton--title',
    card: 'nb-skeleton--card',
    circle: 'nb-skeleton--circle',
    button: 'nb-skeleton--btn',
    avatar: 'nb-skeleton--circle',
    rectangular: '',
  };

  const classes = [
    'nb-skeleton',
    variantClasses[variant],
    className,
  ].filter(Boolean).join(' ');

  const style: React.CSSProperties = {
    width: width ? (typeof width === 'number' ? `${width}px` : width) : undefined,
    height: height ? (typeof height === 'number' ? `${height}px` : height) : undefined,
  };

  if (variant === 'text' && lines > 1) {
    return (
      <div className="nb-flex nb-flex-col nb-gap-2" {...props}>
        {Array.from({ length: lines }).map((_, i) => (
          <div key={i} className={classes} style={i === lines - 1 ? { ...style, width: '60%' } : style} />
        ))}
      </div>
    );
  }

  return <div className={classes} style={style} {...props} />;
}

export interface SkeletonCardProps {
  hasImage?: boolean;
  lines?: number;
  className?: string;
}

export function SkeletonCard({ hasImage = true, lines = 3, className = '' }: SkeletonCardProps) {
  return (
    <article className={`nb-card ${className}`} aria-hidden="true">
      {hasImage && (
        <figure className="nb-card__figure">
          <div className="nb-skeleton nb-h-full nb-w-full" style={{ height: '200px' }} />
        </figure>
      )}
      <div className="nb-card__content nb-flex nb-flex-col nb-gap-3">
        <Skeleton variant="title" width="70%" />
        {Array.from({ length: lines }).map((_, i) => (
          <Skeleton key={i} variant="text" width={i === lines - 1 ? '50%' : '100%'} />
        ))}
        <div className="nb-flex nb-items-center nb-justify-between nb-mt-auto nb-pb-2">
          <Skeleton variant="button" width="80px" />
          <Skeleton variant="text" width="60px" />
        </div>
      </div>
    </article>
  );
}

export function SkeletonTable({ rows = 5, columns = 4 }: { rows?: number; columns?: number }) {
  return (
    <div className="nb-table-wrapper">
      <table className="nb-table" role="grid" aria-label="Loading table">
        <thead>
          <tr>
            {Array.from({ length: columns }).map((_, i) => (
              <th key={i} scope="col">
                <Skeleton variant="text" width="80%" />
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {Array.from({ length: rows }).map((_, rowIndex) => (
            <tr key={rowIndex}>
              {Array.from({ length: columns }).map((_, colIndex) => (
                <td key={colIndex}>
                  <Skeleton variant="text" width="100%" height="1.5rem" />
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

export function SkeletonList({ items = 5, hasAvatar = true, lines = 2 }: { items?: number; hasAvatar?: boolean; lines?: number }) {
  return (
    <div className="nb-flex nb-flex-col nb-gap-4" aria-hidden="true">
      {Array.from({ length: items }).map((_, i) => (
        <div key={i} className="nb-flex nb-items-start nb-gap-4 nb-p-4 nb-bg-card nb-border nb-rounded nb-shadow" style={{ borderWidth: 'var(--nb-border-width)', borderColor: 'var(--nb-border)', boxShadow: '4px 4px 0 var(--nb-shadow)' }}>
          {hasAvatar && <Skeleton variant="avatar" width="48px" height="48px" />}
          <div className="nb-flex-1 nb-flex nb-flex-col nb-gap-2 nb-min-w-0">
            <Skeleton variant="title" width="40%" />
            {Array.from({ length: lines }).map((_, j) => (
              <Skeleton key={j} variant="text" width={j === lines - 1 ? '60%' : '100%'} />
            ))}
          </div>
        </div>
      ))}
    </div>
  );
}