/**
 * Error Boundary Component
 * Catches React component errors and displays a friendly fallback
 */

import React, { Component, ErrorInfo, ReactNode } from 'react';
import { AlertTriangle, RefreshCw, Home } from 'lucide-react';
import { Button } from './ui/Button';

interface Props {
  children: ReactNode;
  fallback?: ReactNode;
}

interface State {
  hasError: boolean;
  error: Error | null;
}

export class ErrorBoundary extends Component<Props, State> {
  public state: State = { hasError: false, error: null };

  public static getDerivedStateFromError(error: Error): State {
    return { hasError: true, error };
  }

  public componentDidCatch(error: Error, errorInfo: ErrorInfo): void {
    console.error('ErrorBoundary caught:', error, errorInfo);
  }

  private handleRetry = (): void => {
    this.setState({ hasError: false, error: null });
  };

  public render(): ReactNode {
    if (this.state.hasError) {
      if (this.props.fallback) {
        return this.props.fallback;
      }

      return (
        <div className="nb-flex nb-flex-col nb-items-center nb-justify-center nb-min-h-[60vh] nb-p-4">
          <div className="nb-card nb-card--pink nb-p-8 nb-text-center nb-max-w-md nb-w-full">
            <div className="nb-flex nb-items-center nb-justify-center nb-mb-4">
              <div className="nb-flex nb-items-center nb-justify-center nb-rounded-full" style={{
                width: '80px',
                height: '80px',
                backgroundColor: 'var(--nb-error)',
                color: '#fff',
              }}>
                <AlertTriangle size={40} />
              </div>
            </div>
            <h2 className="nb-font-black nb-mb-2" style={{ color: 'var(--nb-error)' }}>
              Something Went Wrong
            </h2>
            <p className="nb-text-muted nb-mb-6">
              We caught an error and prevented the app from crashing.
            </p>
            {this.state.error && (
              <details className="nb-text-left nb-mb-4 nb-p-4 nb-bg-alt nb-rounded" style={{ border: 'var(--nb-border-width) solid var(--nb-border)' }}>
                <summary className="nb-font-bold nb-text-sm nb-uppercase nb-track-wide nb-mb-2">
                  Error Details
                </summary>
                <pre className="nb-text-xs nb-text-muted nb-overflow-auto" style={{ maxHeight: '200px' }}>
                  {this.state.error.toString()}
                </pre>
              </details>
            )}
            <div className="nb-flex nb-flex-col nb-sm:flex-row nb-items-center nb-justify-center nb-gap-3">
              <Button variant="primary" onClick={this.handleRetry} leftIcon={<RefreshCw size={18} />}>
                Try Again
              </Button>
              <Button variant="ghost" onClick={() => window.location.href = '/'} leftIcon={<Home size={18} />}>
                Go Home
              </Button>
            </div>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}