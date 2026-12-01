/**
 * Tabs Component
 * Neo Brutalism styled tabs
 */

import React from 'react';
import type { ReactNode } from 'react';

export interface TabItem {
  id: string;
  label: string;
  icon?: ReactNode;
  disabled?: boolean;
}

export interface TabsProps {
  tabs: TabItem[];
  activeTab: string;
  onChange: (tabId: string) => void;
  className?: string;
  children?: ReactNode;
  renderPanel?: (tabId: string) => ReactNode;
}

export function Tabs({ tabs, activeTab, onChange, className = '', children, renderPanel }: TabsProps) {
  return (
    <div className={className}>
      <div className="nb-tabs" role="tablist" aria-label="Tabs">
        {tabs.map((tab) => (
          <button
            key={tab.id}
            role="tab"
            id={`tab-${tab.id}`}
            aria-selected={activeTab === tab.id}
            aria-controls={`panel-${tab.id}`}
            tabIndex={activeTab === tab.id ? 0 : -1}
            className={`nb-tab ${activeTab === tab.id ? 'nb-tab--active' : ''} ${tab.disabled ? 'nb-opacity-50 nb-pointer-events-none' : ''}`}
            onClick={() => !tab.disabled && onChange(tab.id)}
            disabled={tab.disabled}
          >
            {tab.icon && <span className="nb-inline-flex nb-items-center nb-mr-2" aria-hidden="true">{tab.icon}</span>}
            {tab.label}
          </button>
        ))}
      </div>
      {renderPanel && (
        <div className="nb-mt-4">
          {renderPanel(activeTab)}
        </div>
      )}
      {children && (
        <div className="nb-mt-4">
          {children}
        </div>
      )}
    </div>
  );
}

export interface TabPanelProps {
  tabId: string;
  activeTab: string;
  children: ReactNode;
  className?: string;
}

export function TabPanel({ tabId, activeTab, children, className = '' }: TabPanelProps) {
  if (activeTab !== tabId) return null;

  return (
    <div
      role="tabpanel"
      id={`panel-${tabId}`}
      aria-labelledby={`tab-${tabId}`}
      className={className}
    >
      {children}
    </div>
  );
}