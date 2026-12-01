/**
 * Accordion Component
 * Neo Brutalism styled collapsible sections
 */

import React, { useState } from 'react';
import type { ReactNode } from 'react';
import { ChevronDown } from 'lucide-react';

export interface AccordionProps {
  children: ReactNode;
  type?: 'single' | 'multiple';
  className?: string;
  defaultValue?: string | string[];
}

export interface AccordionItemProps {
  value: string;
  children: ReactNode;
  className?: string;
}

export interface AccordionTriggerProps {
  children: ReactNode;
  className?: string;
}

export interface AccordionContentProps {
  children: ReactNode;
  className?: string;
}

export function Accordion({ children, type = 'single', className = '', defaultValue }: AccordionProps) {
  const [openValues, setOpenValues] = useState<string | string[]>(() => {
    if (defaultValue === undefined) return type === 'single' ? '' : [];
    return defaultValue;
  });

  const toggle = (value: string) => {
    setOpenValues(prev => {
      if (type === 'single') {
        return prev === value ? '' : value;
      }
      const arr = Array.isArray(prev) ? [...prev] : [prev];
      const index = arr.indexOf(value);
      if (index === -1) arr.push(value);
      else arr.splice(index, 1);
      return arr;
    });
  };

  const isOpen = (value: string) => {
    if (type === 'single') return openValues === value;
    return Array.isArray(openValues) && openValues.includes(value);
  };

  const contextValue = { openValues, toggle, isOpen, type };

  return (
    <AccordionContext.Provider value={contextValue}>
      <div className={`nb-flex nb-flex-col nb-gap-3 ${className}`}>{children}</div>
    </AccordionContext.Provider>
  );
}

const AccordionContext = React.createContext<{
  openValues: string | string[];
  toggle: (value: string) => void;
  isOpen: (value: string) => boolean;
  type: 'single' | 'multiple';
} | null>(null);

function useAccordion() {
  const context = React.useContext(AccordionContext);
  if (!context) throw new Error('Accordion components must be used within Accordion');
  return context;
}

export function AccordionItem({ value, children, className = '' }: AccordionItemProps) {
  const { isOpen, toggle, type } = useAccordion();
  const open = isOpen(value);

  return (
    <div className={`nb-border nb-rounded ${className}`} style={{ borderWidth: 'var(--nb-border-width)', borderColor: 'var(--nb-border)' }}>
      {React.Children.map(children, child =>
        React.isValidElement(child) ? React.cloneElement(child, { value, open, toggle, type }) : child
      )}
    </div>
  );
}

export function AccordionTrigger({ children, className = '', value, open, toggle, type }: AccordionTriggerProps & { value: string; open: boolean; toggle: (value: string) => void; type: 'single' | 'multiple' }) {
  return (
    <button
      type="button"
      onClick={() => toggle(value)}
      className={`nb-flex nb-items-center nb-justify-between nb-w-full nb-p-4 nb-text-left ${className}`}
      style={{ backgroundColor: open ? 'var(--bg-alt)' : 'transparent' }}
      aria-expanded={open}
      aria-controls={`accordion-content-${value}`}
    >
      <span className="nb-flex nb-items-center nb-gap-3 nb-flex-1">
        <span className="nb-font-bold nb-text-lg">{children}</span>
      </span>
      <ChevronDown size={20} className={`nb-transition-transform ${open ? 'nb-rotate-180' : ''}`} style={{ color: 'var(--nb-text-muted)' }} />
    </button>
  );
}

export function AccordionContent({ children, className = '', value, open }: AccordionContentProps & { value: string; open: boolean }) {
  if (!open) return null;

  return (
    <div id={`accordion-content-${value}`} className={`nb-p-4 nb-border-t ${className}`} style={{ borderTopWidth: 'var(--nb-border-width)', borderTopColor: 'var(--nb-border)' }}>
      {children}
    </div>
  );
}