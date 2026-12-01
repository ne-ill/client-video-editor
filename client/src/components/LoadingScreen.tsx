/**
 * Loading Screen Component
 * Neo Brutalism styled loading indicator
 */

import React from 'react';
import { Loader2, Video } from 'lucide-react';

interface LoadingScreenProps {
  message?: string;
  size?: 'sm' | 'md' | 'lg';
}

export function LoadingScreen({ message = 'Loading...', size = 'md' }: LoadingScreenProps) {
  const sizeStyles = {
    sm: { spinner: 'nb-w-6 nb-h-6', icon: 20, text: 'nb-text-sm' },
    md: { spinner: 'nb-w-10 nb-h-10', icon: 32, text: 'nb-text-base' },
    lg: { spinner: 'nb-w-14 nb-h-14', icon: 48, text: 'nb-text-lg' },
  };

  const styles = sizeStyles[size];

  return (
    <div className="nb-flex nb-flex-col nb-items-center nb-justify-center nb-gap-4 nb-py-12">
      <div className={`nb-relative ${styles.spinner} nb-border-3 nb-rounded-full`} style={{
        borderColor: 'var(--nb-border)',
        borderRightColor: 'transparent',
        borderTopColor: 'transparent',
        animation: 'nb-spin 1s linear infinite',
      }}>
        <Video className="nb-absolute nb-top-1/2 nb-left-1/2 -translate-x-1/2 -translate-y-1/2" size={styles.icon} style={{ color: 'var(--nb-accent)' }} aria-hidden="true" />
      </div>
      <p className={`nb-font-medium ${styles.text} nb-text-muted`}>{message}</p>
      <style jsx>{`
        @keyframes nb-spin {
          to { transform: rotate(360deg); }
        }
      `}</style>
    </div>
  );
}

export function LoadingOverlay({ message = 'Processing...' }: { message?: string }) {
  return (
    <div className="nb-fixed nb-inset-0 nb-flex nb-items-center nb-justify-center" style={{
      backgroundColor: 'rgba(0,0,0,0.5)',
      zIndex: 'var(--nb-z-modal)',
    }}>
      <div className="nb-card nb-p-8 nb-text-center nb-max-w-sm" style={{ backgroundColor: 'var(--bg-card)' }}>
        <LoadingScreen message={message} size="md" />
      </div>
    </div>
  );
}

export function ButtonLoading({ size = 'md' }: { size?: 'sm' | 'md' | 'lg' }) {
  const sizeStyles = {
    sm: { spinner: 'nb-w-4 nb-h-4' },
    md: { spinner: 'nb-w-5 nb-h-5' },
    lg: { spinner: 'nb-w-6 nb-h-6' },
  };

  const styles = sizeStyles[size];

  return (
    <div className="nb-flex nb-items-center nb-justify-center nb-gap-2">
      <div className={`${styles.spinner} nb-border-2 nb-rounded-full`} style={{
        borderColor: 'currentColor',
        borderRightColor: 'transparent',
        animation: 'nb-spin 0.6s linear infinite',
      }} />
      <style jsx>{`
        @keyframes nb-spin {
          to { transform: rotate(360deg); }
        }
      `}</style>
    </div>
  );
}