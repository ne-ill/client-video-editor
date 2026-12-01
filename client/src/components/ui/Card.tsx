/**
 * Card Component
 * Neo Brutalism styled card
 */

import React, { forwardRef } from 'react';
import type { HTMLAttributes, ReactNode } from 'react';
import { CATEGORY_CONFIG } from '@shared/constants';
import type { VideoCategory } from '@shared/types';

export interface CardProps extends HTMLAttributes<HTMLDivElement> {
  variant?: 'default' | 'portfolio' | 'package' | 'order';
  accent?: 'yellow' | 'pink' | 'blue' | 'green' | 'orange' | 'purple';
  children: ReactNode;
  image?: {
    src: string;
    alt: string;
  };
  title?: string;
  subtitle?: string;
  description?: string;
  footer?: ReactNode;
  category?: VideoCategory;
  price?: string;
  features?: string[];
  popular?: boolean;
}

export const Card = forwardRef<HTMLDivElement, CardProps>(
  (
    {
      variant = 'default',
      accent = 'yellow',
      children,
      image,
      title,
      subtitle,
      description,
      footer,
      category,
      price,
      features,
      popular,
      className = '',
      ...props
    },
    ref
  ) => {
    const accentClasses = {
      yellow: 'nb-card--yellow',
      pink: 'nb-card--pink',
      blue: 'nb-card--blue',
      green: 'nb-card--green',
      orange: 'nb-card--orange',
      purple: 'nb-card--purple',
    };

    const cardClasses = [
      'nb-card',
      accentClasses[accent],
      variant === 'portfolio' ? 'nb-card--portfolio' : '',
      variant === 'package' ? 'nb-card--package' : '',
      variant === 'order' ? 'nb-card--order' : '',
      className,
    ].filter(Boolean).join(' ');

    if (variant === 'portfolio') {
      return (
        <article ref={ref} className={cardClasses} {...props}>
          {image && (
            <figure className="nb-card__figure">
              <img src={image.src} alt={image.alt} className="nb-card__image" loading="lazy" />
              {category && (
                <div className="nb-absolute nb-top-3 nb-left-3 nb-badge" style={{ backgroundColor: CATEGORY_CONFIG[category].color }}>
                  {CATEGORY_CONFIG[category].label}
                </div>
              )}
              {popular && (
                <div className="nb-absolute nb-top-3 nb-right-3 nb-badge nb-badge--accent">
                  Popular
                </div>
              )}
            </figure>
          )}
          <div className="nb-card__content nb-flex nb-flex-col nb-flex-1">
            {title && <h3 className="nb-card__title">{title}</h3>}
            {subtitle && <p className="nb-card__date">{subtitle}</p>}
            {description && <p className="nb-card__description">{description}</p>}
            {features && features.length > 0 && (
              <ul className="nb-flex nb-flex-col nb-gap-2 nb-mt-2" style={{ listStyle: 'none', padding: 0 }}>
                {features.map((feature, i) => (
                  <li key={i} className="nb-flex nb-items-center nb-gap-2 nb-text-sm">
                    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" style={{ color: 'var(--nb-success)', flexShrink: 0 }}>
                      <polyline points="20 6 9 17 4 12" />
                    </svg>
                    {feature}
                  </li>
                ))}
              </ul>
            )}
            {price && (
              <div className="nb-card__footer nb-flex nb-items-center nb-justify-between">
                <span className="nb-card__price">{price}</span>
                <slot>{footer}</slot>
              </div>
            )}
            {footer && !price && (
              <div className="nb-card__footer">{footer}</div>
            )}
          </div>
        </article>
      );
    }

    if (variant === 'package') {
      return (
        <article ref={ref} className={cardClasses} {...props}>
          <div className="nb-card__content nb-flex nb-flex-col nb-h-full nb-p-6">
            {popular && (
              <div className="nb-badge nb-badge--accent nb-self-start nb-mb-3">Most Popular</div>
            )}
            <h3 className="nb-card__title">{title}</h3>
            {subtitle && <p className="nb-card__date">{subtitle}</p>}
            {price && <p className="nb-card__price nb-mb-4" style={{ fontSize: '2rem' }}>{price}</p>}
            {description && <p className="nb-card__description nb-mb-4">{description}</p>}
            {features && features.length > 0 && (
              <ul className="nb-flex nb-flex-col nb-gap-2 nb-flex-1 nb-mb-6" style={{ listStyle: 'none', padding: 0 }}>
                {features.map((feature, i) => (
                  <li key={i} className="nb-flex nb-items-start nb-gap-2 nb-text-sm">
                    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" style={{ color: 'var(--nb-success)', flexShrink: 0, marginTop: 2 }}>
                      <polyline points="20 6 9 17 4 12" />
                    </svg>
                    {feature}
                  </li>
                ))}
              </ul>
            )}
            {footer && <div className="nb-card__footer">{footer}</div>}
          </div>
        </article>
      );
    }

    // Default/Order variant
    return (
      <div ref={ref} className={cardClasses} {...props}>
        {image && (
          <figure className="nb-card__figure">
            <img src={image.src} alt={image.alt} className="nb-card__image" loading="lazy" />
          </figure>
        )}
        <div className="nb-card__content nb-flex nb-flex-col nb-flex-1">
          {children}
          {footer && <div className="nb-card__footer">{footer}</div>}
        </div>
      </div>
    );
  }
);

Card.displayName = 'Card';