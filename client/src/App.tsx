/**
 * Main App Component with Routing
 * Video Editor Platform
 */

import React, { Suspense, lazy } from 'react';
import { Routes, Route, Navigate, Outlet } from 'react-router-dom';
import { useAuth } from './context/AuthContext';
import { useOrders } from './context/OrderContext';
import { Layout } from './components/Layout';
import { AdminLayout } from './components/AdminLayout';
import { LoadingScreen } from './components/LoadingScreen';
import { ErrorBoundary } from './components/ErrorBoundary';

// ---- Page Components (Lazy Loaded) ----
const Home = lazy(() => import('./pages/Home').then(m => ({ default: m.Home })));
const Portfolio = lazy(() => import('./pages/Portfolio').then(m => ({ default: m.Portfolio })));
const Services = lazy(() => import('./pages/Services').then(m => ({ default: m.Services })));
const OrderPage = lazy(() => import('./pages/OrderPage').then(m => ({ default: m.OrderPage })));
const OrderSuccess = lazy(() => import('./pages/OrderSuccess').then(m => ({ default: m.OrderSuccess })));
const Dashboard = lazy(() => import('./pages/Dashboard').then(m => ({ default: m.Dashboard })));
const OrderDetail = lazy(() => import('./pages/OrderDetail').then(m => ({ default: m.OrderDetail })));
const Login = lazy(() => import('./pages/Login').then(m => ({ default: m.Login })));
const Profile = lazy(() => import('./pages/Profile').then(m => ({ default: m.Profile })));
const DriveAuthCallback = lazy(() => import('./pages/DriveAuthCallback').then(m => ({ default: m.DriveAuthCallback })));

// Admin Pages
const AdminDashboard = lazy(() => import('./pages/admin/Dashboard').then(m => ({ default: m.AdminDashboard })));
const AdminOrders = lazy(() => import('./pages/admin/Orders').then(m => ({ default: m.AdminOrders })));
const AdminOrderDetail = lazy(() => import('./pages/admin/OrderDetail').then(m => ({ default: m.AdminOrderDetail })));
const AdminPortfolio = lazy(() => import('./pages/admin/Portfolio').then(m => ({ default: m.AdminPortfolio })));
const AdminPackages = lazy(() => import('./pages/admin/Packages').then(m => ({ default: m.AdminPackages })));
const AdminSettings = lazy(() => import('./pages/admin/Settings').then(m => ({ default: m.AdminSettings })));

// ---- Protected Route Wrappers ----
function ProtectedRoute({ children }: { children: React.ReactNode }) {
  const { user, loading } = useAuth();

  if (loading) {
    return <LoadingScreen message="Checking authentication..." />;
  }

  if (!user) {
    return <Navigate to="/login" replace state={{ from: window.location.pathname }} />;
  }

  return <>{children}</>;
}

function AdminRoute({ children }: { children: React.ReactNode }) {
  const { user, loading, isAdmin } = useAuth();

  if (loading) {
    return <LoadingScreen message="Checking permissions..." />;
  }

  if (!user || !isAdmin) {
    return <Navigate to="/" replace />;
  }

  return <>{children}</>;
}

function PublicOnlyRoute({ children }: { children: React.ReactNode }) {
  const { user, loading } = useAuth();

  if (loading) {
    return <LoadingScreen message="Loading..." />;
  }

  if (user) {
    return <Navigate to="/" replace />;
  }

  return <>{children}</>;
}

// ---- Layout Wrappers ----
function MainLayout({ children }: { children: React.ReactNode }) {
  return (
    <Layout>
      <Suspense fallback={<LoadingScreen message="Loading page..." />}>
        {children}
      </Suspense>
    </Layout>
  );
}

function AdminLayoutWrapper({ children }: { children: React.ReactNode }) {
  return (
    <AdminLayout>
      <Suspense fallback={<LoadingScreen message="Loading admin..." />}>
        {children}
      </Suspense>
    </AdminLayout>
  );
}

// ---- App Component ----
export function App() {
  const { loading: authLoading } = useAuth();
  const { fetchPackages, fetchAddons } = useOrders();

  // Initialize packages and addons on app load
  React.useEffect(() => {
    fetchPackages();
    fetchAddons();
  }, [fetchPackages, fetchAddons]);

  if (authLoading) {
    return <LoadingScreen message="Initializing..." />;
  }

  return (
    <ErrorBoundary>
      <Routes>
        {/* Public Routes */}
        <Route path="/" element={<MainLayout />}>
          <Route index element={<Home />} />
          <Route path="portfolio" element={<Portfolio />} />
          <Route path="services" element={<Services />} />
          <Route path="login" element={<PublicOnlyRoute><Login /></PublicOnlyRoute>} />
          <Route path="auth/drive/callback" element={<DriveAuthCallback />} />
        </Route>

        {/* Order Flow (Protected) */}
        <Route element={<ProtectedRoute><MainLayout /></ProtectedRoute>}>
          <Route path="order/:packageId?" element={<OrderPage />} />
          <Route path="order/success/:orderId" element={<OrderSuccess />} />
          <Route path="dashboard" element={<Dashboard />} />
          <Route path="orders/:orderId" element={<OrderDetail />} />
          <Route path="profile" element={<Profile />} />
        </Route>

        {/* Admin Routes */}
        <Route element={<AdminRoute><AdminLayoutWrapper /></AdminRoute>}>
          <Route path="admin" element={<Navigate to="admin/dashboard" replace />} />
          <Route path="admin/dashboard" element={<AdminDashboard />} />
          <Route path="admin/orders" element={<AdminOrders />} />
          <Route path="admin/orders/:orderId" element={<AdminOrderDetail />} />
          <Route path="admin/portfolio" element={<AdminPortfolio />} />
          <Route path="admin/packages" element={<AdminPackages />} />
          <Route path="admin/settings" element={<AdminSettings />} />
        </Route>

        {/* 404 */}
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </ErrorBoundary>
  );
}