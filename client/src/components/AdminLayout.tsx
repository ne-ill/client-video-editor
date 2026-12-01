/**
 * Admin Layout Component
 * Video Editor Platform - Admin Dashboard Layout
 */

import React, { useState, useEffect } from 'react';
import { Outlet, Link, useLocation, Navigate } from 'react-router-dom';
import {
  LayoutDashboard,
  ShoppingCart,
  Image,
  Package,
  Settings,
  LogOut,
  Menu,
  X,
  ChevronDown,
  User,
  Bell,
  BarChart2,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useNotifications } from '../context/NotificationContext';
import { useOrders } from '../context/OrderContext';

export function AdminLayout() {
  const location = useLocation();
  const { user, signOut, isAdmin } = useAuth();
  const { unreadCount } = useNotifications();
  const { orders } = useOrders();

  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [userMenuOpen, setUserMenuOpen] = useState(false);
  const [notificationsOpen, setNotificationsOpen] = useState(false);

  // Redirect non-admins
  if (!isAdmin) {
    return <Navigate to="/" replace />;
  }

  // Close menus on route change
  useEffect(() => {
    setMobileMenuOpen(false);
    setUserMenuOpen(false);
    setNotificationsOpen(false);
  }, [location.pathname]);

  const handleSignOut = async () => {
    await signOut();
    setUserMenuOpen(false);
  };

  const pendingOrders = orders.filter(o =>
    ['paid', 'in_review', 'in_progress', 'review_ready', 'revision_requested', 'revision_in_progress'].includes(o.status)
  ).length;

  const navItems = [
    { path: '/admin/dashboard', label: 'Dashboard', icon: LayoutDashboard },
    { path: '/admin/orders', label: 'Orders', icon: ShoppingCart, badge: pendingOrders },
    { path: '/admin/portfolio', label: 'Portfolio', icon: Image },
    { path: '/admin/packages', label: 'Packages', icon: Package },
    { path: '/admin/settings', label: 'Settings', icon: Settings },
  ];

  const isActive = (path: string) => {
    if (path === '/admin/dashboard') return location.pathname === path;
    return location.pathname.startsWith(path);
  };

  return (
    <div className="nb-flex nb-flex-col min-h-screen nb-bg-alt">
      {/* Skip Link */}
      <a href="#admin-main-content" className="skip-link">
        Skip to main content
      </a>

      {/* Top Header */}
      <header className="nb-header" style={{ backgroundColor: 'var(--nb-bg)', zIndex: 200 }}>
        <div className="nb-container nb-header__inner">
          {/* Mobile Sidebar Toggle */}
          <button
            className="nb-header__menu-btn nb-lg:hidden"
            onClick={() => setSidebarOpen(!sidebarOpen)}
            aria-expanded={sidebarOpen}
            aria-controls="admin-sidebar"
            aria-label={sidebarOpen ? 'Close sidebar' : 'Open sidebar'}
          >
            {sidebarOpen ? <X size={24} /> : <Menu size={24} />}
          </button>

          {/* Logo */}
          <Link to="/admin/dashboard" className="nb-header__logo" aria-label="Admin Dashboard">
            <svg className="nb-header__logo-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
              <rect x="2" y="3" width="20" height="14" rx="2" ry="2" />
              <path d="M8 21h8" />
              <path d="M12 17v4" />
            </svg>
            <span>Admin Panel</span>
          </Link>

          {/* Header Actions */}
          <div className="nb-header__actions nb-flex nb-items-center nb-gap-2 nb-flex-1 nb-justify-end">
            {/* Notifications */}
            <div className="nb-dropdown nb-relative">
              <button
                className="nb-header__link nb-relative nb-p-2"
                onClick={() => setNotificationsOpen(!notificationsOpen)}
                aria-expanded={notificationsOpen}
                aria-haspopup="true"
                aria-label={`Notifications${unreadCount > 0 ? `, ${unreadCount} unread` : ''}`}
              >
                <Bell size={22} aria-hidden="true" />
                {unreadCount > 0 && (
                  <span className="nb-absolute -top-1 -right-1 nb-flex nb-items-center nb-justify-center nb-badge nb-badge--error" style={{ width: '18px', height: '18px', fontSize: '0.625rem', minWidth: '18px' }}>
                    {unreadCount > 9 ? '9+' : unreadCount}
                  </span>
                )}
              </button>

              {notificationsOpen && (
                <div className="nb-dropdown__menu" style={{ width: '360px', right: 0 }}>
                  <div className="nb-p-3 nb-flex nb-items-center nb-justify-between nb-border-b" style={{ borderBottomWidth: 'var(--nb-border-width)', borderBottomColor: 'var(--nb-border)', margin: 'calc(var(--nb-border-width) * -1) calc(var(--nb-border-width) * -1) 0.5rem' }}>
                    <h3 className="nb-font-bold nb-uppercase nb-track-wide">Notifications</h3>
                  </div>
                  <div className="nb-max-h-96 nb-overflow-auto">
                    <div className="nb-p-4 nb-text-center nb-text-muted">
                      Notification center coming soon
                    </div>
                  </div>
                </div>
              )}
            </div>

            {/* User Menu */}
            <div className="nb-dropdown nb-relative">
              <button
                className="nb-header__link nb-flex nb-items-center nb-gap-2 nb-p-1"
                onClick={() => setUserMenuOpen(!userMenuOpen)}
                aria-expanded={userMenuOpen}
                aria-haspopup="true"
                aria-label="User menu"
              >
                <div className="nb-avatar nb-avatar--sm" style={{ backgroundColor: 'var(--nb-purple)' }}>
                  {user?.photoURL ? (
                    <img src={user.photoURL} alt="" aria-hidden="true" style={{ width: '100%', height: '100%', borderRadius: '50%', objectFit: 'cover' }} />
                  ) : (
                    user?.displayName?.charAt(0).toUpperCase() || user?.email?.charAt(0).toUpperCase()
                  )}
                </div>
                <span className="nb-hidden nb-md:block nb-font-medium">
                  {user?.displayName || 'Admin'}
                </span>
                <ChevronDown size={16} aria-hidden="true" />
              </button>

              {userMenuOpen && (
                <div className="nb-dropdown__menu" style={{ width: '240px' }}>
                  <div className="nb-p-3 nb-border-b" style={{ borderBottomWidth: 'var(--nb-border-width)', borderBottomColor: 'var(--nb-border)', margin: 'calc(var(--nb-border-width) * -1) calc(var(--nb-border-width) * -1) 0' }}>
                    <p className="nb-font-bold nb-text-sm">{user?.displayName || 'Admin'}</p>
                    <p className="nb-text-muted nb-text-xs nb-mt-1">{user?.email}</p>
                    <span className="nb-badge nb-badge--purple nb-mt-2 nb-inline-flex">Administrator</span>
                  </div>

                  <Link to="/profile" className="nb-dropdown__item" onClick={() => setUserMenuOpen(false)}>
                    <User size={18} aria-hidden="true" />
                    Profile
                  </Link>
                  <Link to="/" className="nb-dropdown__item" onClick={() => setUserMenuOpen(false)}>
                    <LayoutDashboard size={18} aria-hidden="true" />
                    View Site
                  </Link>
                  <hr className="nb-dropdown__divider" />
                  <button className="nb-dropdown__item nb-dropdown__item--danger nb-w-full" onClick={handleSignOut}>
                    <LogOut size={18} aria-hidden="true" />
                    Sign Out
                  </button>
                </div>
              )}
            </div>
          </div>
        </div>
      </header>

      {/* Main Content Area */}
      <div className="nb-flex nb-flex-1">
        {/* Sidebar Overlay for Mobile */}
        {sidebarOpen && window.innerWidth < 1024 && (
          <div
            className="nb-fixed inset-0 nb-bg/50"
            style={{ zIndex: 150 }}
            onClick={() => setSidebarOpen(false)}
            aria-hidden="true"
          />
        )}

        {/* Sidebar */}
        <aside
          id="admin-sidebar"
          className={`nb-fixed nb-lg:static nb-top-16 nb-left-0 nb-h-[calc(100vh-4.5rem)] nb-lg:h-full nb-w-64 nb-border-r nb-flex nb-flex-col ${sidebarOpen ? 'translate-x-0' : '-translate-x-full'} nb-transition-transform nb-z-100`}
          style={{
            borderRightWidth: 'var(--nb-border-width)',
            borderRightColor: 'var(--nb-border)',
            backgroundColor: 'var(--nb-bg)',
            boxShadow: 'var(--nb-shadow-offset) 0 0 var(--nb-shadow)',
          }}
          aria-label="Admin navigation"
        >
          <nav className="nb-flex-1 nb-p-4 nb-overflow-y-auto" role="navigation" aria-label="Admin sidebar">
            <ul className="nb-flex nb-flex-col nb-gap-1" role="list">
              {navItems.map(({ path, label, icon: Icon, badge }) => (
                <li key={path}>
                  <Link
                    to={path}
                    className={`nb-flex nb-items-center nb-gap-3 nb-p-3 nb-rounded ${isActive(path)
                      ? 'nb-bg-accent nb-text-accent-text nb-shadow'
                      : 'nb-text-text hover:nb-bg-alt'}`}
                    style={{
                      borderWidth: 'var(--nb-border-width)',
                      borderColor: isActive(path) ? 'var(--nb-border)' : 'transparent',
                      boxShadow: isActive(path) ? '4px 4px 0 var(--nb-shadow)' : 'none',
                    }}
                    aria-current={isActive(path) ? 'page' : undefined}
                    onClick={() => setSidebarOpen(false)}
                  >
                    <Icon size={20} aria-hidden="true" style={{ flexShrink: 0 }} />
                    <span className="nb-font-bold nb-text-sm nb-uppercase nb-track-wide nb-truncate">{label}</span>
                    {badge !== undefined && badge > 0 && (
                      <span className="nb-badge nb-badge--error nb-ml-auto" style={{ fontSize: '0.625rem', padding: '0.125rem 0.5rem' }}>
                        {badge}
                      </span>
                    )}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>

          {/* Sidebar Footer */}
          <div className="nb-p-4 nb-border-t" style={{ borderTopWidth: 'var(--nb-border-width)', borderTopColor: 'var(--nb-border)' }}>
            <div className="nb-flex nb-items-center nb-gap-3 nb-p-2 nb-rounded nb-bg-alt">
              <div className="nb-avatar nb-avatar--sm" style={{ backgroundColor: 'var(--nb-blue)' }}>
                <BarChart2 size={16} aria-hidden="true" />
              </div>
              <div className="nb-flex-1 nb-min-w-0">
                <p className="nb-font-bold nb-text-xs nb-uppercase nb-track-wide nb-truncate">Quick Stats</p>
                <p className="nb-text-muted nb-text-xs">Orders: {orders.length}</p>
              </div>
            </div>
          </div>
        </aside>

        {/* Main Content */}
        <main
          id="admin-main-content"
          className="nb-flex-1 nb-lg:ml-0 nb-p-6 nb-overflow-auto"
          role="main"
          style={{
            marginLeft: window.innerWidth < 1024 && sidebarOpen ? '16rem' : 0,
            transition: 'margin-left 0.2s ease-out',
          }}
        >
          <Outlet />
        </main>
      </div>
    </div>
  );
}