/**
 * Avatar Component
 * Neo Brutalism styled avatar
 */

import React from 'react';
import type { HTMLAttributes } from 'react';

export interface AvatarProps extends HTMLAttributes<HTMLDivElement> {
  src?: string;
  alt?: string;
  name?: string;
  size?: 'sm' | 'md' | 'lg' | 'xl';
  shape?: 'circle' | 'square';
  status?: 'online' | 'offline' | 'busy' | 'away';
}

export function Avatar({
  src,
  alt,
  name,
  size = 'md',
  shape = 'circle',
  status,
  className = '',
  ...props
}: AvatarProps) {
  const sizeClasses = {
    sm: 'nb-avatar--sm',
    md: '',
    lg: 'nb-avatar--lg',
    xl: 'nb-avatar--xl',
  };

  const shapeClasses = {
    circle: 'nb-rounded-full',
    square: 'nb-rounded',
  };

  const initials = name
    ?.split(' ')
    .map(n => n[0])
    .join('')
    .toUpperCase()
    .slice(0, 2);

  const classes = [
    'nb-avatar',
    sizeClasses[size],
    shapeClasses[shape],
    className,
  ].filter(Boolean).join(' ');

  return (
    <div className={classes} {...props}>
      {src ? (
        <img src={src} alt={alt || name || 'Avatar'} aria-hidden="true" style={{ width: '100%', height: '100%', objectFit: 'cover', borderRadius: shape === 'circle' ? '50%' : 'var(--nb-radius)' }} />
      ) : (
        initials
      )}
      {status && (
        <span
          className="nb-absolute nb-bottom-0 nb-right-0 nb-flex nb-items-center nb-justify-center nb-border-2"
          style={{
            width: '0.75rem',
            height: '0.75rem',
            borderColor: 'var(--nb-bg)',
            borderRadius: '50%',
            backgroundColor: getStatusColor(status),
          }}
          aria-label={`Status: ${status}`}
        />
      )}
    </div>
  );
}

function getStatusColor(status: string): string {
  switch (status) {
    case 'online': return 'var(--nb-success)';
    case 'busy': return 'var(--nb-error)';
    case 'away': return 'var(--nb-warning)';
    default: return 'var(--nb-text-muted)';
  }
}

export interface AvatarGroupProps {
  avatars: Array<{ src?: string; name?: string; alt?: string }>;
  max?: number;
  size?: 'sm' | 'md' | 'lg';
  className?: string;
}

export function AvatarGroup({ avatars, max = 5, size = 'md', className = '' }: AvatarGroupProps) {
  const visibleAvatars = avatars.slice(0, max);
  const remaining = avatars.length - max;

  return (
    <div className={`nb-flex ${className}`} role="group" aria-label="User avatars">
      {visibleAvatars.map((avatar, index) => (
        <Avatar
          key={index}
          src={avatar.src}
          name={avatar.name}
          alt={avatar.alt}
          size={size}
          className={index > 0 ? '-ml-4' : ''}
          style={{ zIndex: visibleAvatars.length - index }}
        />
      ))}
      {remaining > 0 && (
        <Avatar
          name={`+${remaining}`}
          size={size}
          className="-ml-4"
          style={{ backgroundColor: 'var(--nb-bg-alt)', color: 'var(--nb-text-muted)', zIndex: 0 }}
        />
      )}
    </div>
  );
}