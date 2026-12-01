/**
 * Video Editor Platform - Client Entry Point
 */

import React from 'react';
import ReactDOM from 'react-dom/client';
import { BrowserRouter } from 'react-router-dom';
import { Toaster } from 'react-hot-toast';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';

// Styles
import './styles/neo-brutalism.css';
import './styles/global.css';

// App & Providers
import { App } from './App';
import { AuthProvider } from './context/AuthContext';
import { OrderProvider } from './context/OrderContext';
import { NotificationProvider } from './context/NotificationContext';

// React Query Client
const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      staleTime: 1000 * 60 * 5, // 5 minutes
      retry: 1,
      refetchOnWindowFocus: false,
    },
  },
});

ReactDOM.createRoot(document.getElementById('root')!).render(
  <React.StrictMode>
    <QueryClientProvider client={queryClient}>
      <BrowserRouter>
        <AuthProvider>
          <OrderProvider>
            <NotificationProvider>
              <App />
              <Toaster
                position="bottom-right"
                toastOptions={{
                  duration: 4000,
                  style: {
                    background: 'var(--nb-bg-card)',
                    color: 'var(--nb-text)',
                    border: '3px solid var(--nb-border)',
                    boxShadow: '8px 8px 0 rgba(0,0,0,1)',
                    borderRadius: '0',
                    padding: '1rem 1.5rem',
                    fontFamily: 'var(--nb-font-sans)',
                    fontWeight: '600',
                  },
                  success: {
                    iconTheme: {
                      primary: 'var(--nb-success)',
                      secondary: '#fff',
                    },
                  },
                  error: {
                    iconTheme: {
                      primary: 'var(--nb-error)',
                      secondary: '#fff',
                    },
                  },
                }}
              />
            </NotificationProvider>
          </OrderProvider>
        </AuthProvider>
      </BrowserRouter>
    </QueryClientProvider>
  </React.StrictMode>
);