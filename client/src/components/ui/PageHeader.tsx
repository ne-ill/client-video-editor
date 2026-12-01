/**
 * Page Header Component
 * Neo Brutalism styled page header
 */

import React from 'react';
import type { ReactNode } from 'react';
import { ChevronLeft } from 'lucide-react';
import { Link } from 'react-router-dom';

export interface PageHeaderProps {
  title: string;
  subtitle?: string;
  breadcrumbs?: Array<{ label: string; href?: string }>;
  actions?: ReactNode;
  backLink?: string;
  className?: string;
}

export function PageHeader({
  title,
  subtitle,
  breadcrumbs,
  actions,
  backLink,
  className = '',
}: PageHeaderProps) {
  return (
    <header className={`nb-flex nb-flex-col nb-sm:flex-row nb-sm:items-center nb-sm:justify-between nb-gap-4 nb-mb-8 ${className}`}>
      <div className="nb-flex nb-flex-col nb-gap-2 nb-flex-1">
        {breadcrumbs && breadcrumbs.length > 0 && (
          <nav className="nb-flex nb-items-center nb-gap-2 nb-text-sm nb-text-muted" aria-label="Breadcrumb">
            {breadcrumbs.map((crumb, index) => (
              <React.Fragment key={index}>
                {index > 0 && (
                  <ChevronLeft size={14} aria-hidden="true" />
                )}
                {crumb.href ? (
                  <Link to={crumb.href} className="nb-hover:nb-text-accent nb-transition-colors">
                    {crumb.label}
                  </Link>
                ) : (
                  <span className="nb-font-bold nb-text-text">{crumb.label}</span>
                )}
              </React.Fragment>
            ))}
          </nav>
        )}
        <div className="nb-flex nb-flex-col nb-gap-1">
          <h1 className="nb-font-black" style={{ fontSize: 'clamp(2rem, 5vw, 3rem)' }}>{title}</h1>
          {subtitle && <p className="nb-text-muted nb-text-lg">{subtitle}</p>}
        </div>
      </div>

      {actions && (
        <div className="nb-flex nb-items-center nb-gap-3 nb-shrink-0 nb-mt-4 nb-sm:mt-0">
          {backLink && (
            <Link to={backLink} className="nb-btn nb-btn--ghost">
              <ChevronLeft size={18} aria-hidden="true" />
              Back
            </Link>
          )}
          {actions}
        </div>
      )}
    </header>
  );
}

export interface SectionHeaderProps {
  title: string;
  subtitle?: string;
  action?: ReactNode;
  className?: string;
}

export function SectionHeader({ title, subtitle, action, className = '' }: SectionHeaderProps) {
  return (
    <div className={`nb-flex nb-flex-col nb-sm:flex-row nb-sm:items-end nb-sm:justify-between nb-gap-4 ${className}`}>
      <div>
        <h2 className="nb-font-black nb-mb-1" style={{ fontSize: 'clamp(1.5rem, 4vw, 2rem)' }}>{title}</h2>
        {subtitle && <p className="nb-text-muted">{subtitle}</p>}
      </div>
      {action && <div className="nb-shrink-0">{action}</div>}
    </div>
  );
}