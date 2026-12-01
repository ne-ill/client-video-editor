/**
 * Dropdown Component
 * Neo Brutalism styled dropdown menu
 */

import React, { useRef, useEffect, useState } from 'react';
import type { ReactNode, MouseEvent } from 'react';
import { createPortal } from 'react-dom';
import { ChevronDown } from 'lucide-react';

export interface DropdownItem {
  id: string;
  label: string;
  icon?: ReactNode;
  onClick?: () => void;
  disabled?: boolean;
  danger?: boolean;
  divider?: boolean;
}

export interface DropdownProps {
  trigger: ReactNode;
  items: DropdownItem[];
  align?: 'left' | 'right';
  className?: string;
  closeOnClick?: boolean;
}

export function Dropdown({
  trigger,
  items,
  align = 'right',
  className = '',
  closeOnClick = true,
}: DropdownProps) {
  const [isOpen, setIsOpen] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);
  const triggerRef = useRef<HTMLButtonElement>(null);

  // Close on outside click
  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target as Node)) {
        setIsOpen(false);
      }
    };

    if (isOpen) {
      document.addEventListener('mousedown', handleClickOutside);
    }
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, [isOpen]);

  // Close on escape
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setIsOpen(false);
    };

    if (isOpen) {
      document.addEventListener('keydown', handleKeyDown);
    }
    return () => document.removeEventListener('keydown', handleKeyDown);
  }, [isOpen]);

  const handleTriggerClick = (e: React.MouseEvent) => {
    e.stopPropagation();
    setIsOpen(!isOpen);
  };

  const handleItemClick = (item: DropdownItem) => {
    if (item.onClick) item.onClick();
    if (closeOnClick) setIsOpen(false);
  };

  const dropdownContent = isOpen ? (
    <div
      ref={dropdownRef}
      className={`nb-dropdown__menu ${align === 'left' ? 'nb-left-0' : 'nb-right-0'}`}
      style={{ minWidth: '200px', zIndex: 'var(--nb-z-dropdown)' }}
      role="menu"
    >
      {items.map((item, index) => (
        <React.Fragment key={item.id}>
          {item.divider && index > 0 && (
            <hr className="nb-dropdown__divider" role="separator" />
          )}
          {!item.divider && (
            <button
              type="button"
              role="menuitem"
              className={`nb-dropdown__item ${item.danger ? 'nb-dropdown__item--danger' : ''} ${item.disabled ? 'nb-opacity-50 nb-pointer-events-none' : ''}`}
              onClick={() => handleItemClick(item)}
              disabled={item.disabled}
              tabIndex={-1}
            >
              {item.icon && <span className="nb-inline-flex nb-items-center nb-mr-2" aria-hidden="true">{item.icon}</span>}
              {item.label}
            </button>
          )}
        </React.Fragment>
      ))}
    </div>
  ) : null;

  return (
    <div className={`nb-dropdown nb-relative ${className}`}>
      <div
        ref={triggerRef}
        onClick={handleTriggerClick}
        className="nb-inline-block"
      >
        {trigger}
      </div>
      {isOpen && createPortal(dropdownContent, document.body)}
    </div>
  );
}

export interface DropdownTriggerProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  children: ReactNode;
  caret?: boolean;
}

export function DropdownTrigger({ children, caret = true, className = '', ...props }: DropdownTriggerProps) {
  return (
    <button
      type="button"
      className={`nb-btn nb-btn--ghost nb-flex nb-items-center nb-gap-2 ${className}`}
      {...props}
    >
      {children}
      {caret && <ChevronDown size={16} aria-hidden="true" />}
    </button>
  );
}