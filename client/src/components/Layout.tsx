/**
 * Main Layout Component
 * Video Editor Platform - Client Layout
 */

import React, { useState, useEffect } from 'react';
import { Outlet, Link, useLocation } from 'react-router-dom';
import { Menu, X, User, LogOut, Package, Home, Image, Briefcase, ShoppingCart, Bell, ChevronDown } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useNotifications } from '../context/NotificationContext';
import { useOrders } from '../context/OrderContext';

export function Layout() {
  const location = useLocation();
  const { user, signOut, isAdmin } = useAuth();
  const { unreadCount } = useNotifications();
  const { orders } = useOrders();

  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [userMenuOpen, setUserMenuOpen] = useState(false);
  const [notificationsOpen, setNotificationsOpen] = useState(false);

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

  const navLinks = [
    { path: '/', label: 'Home', icon: Home },
    { path: '/portfolio', label: 'Portfolio', icon: Image },
    { path: '/services', label: 'Services', icon: Briefcase },
    { path: '/dashboard', label: 'Dashboard', icon: ShoppingCart, badge: pendingOrders > 0 ? pendingOrders : undefined },
  ];

  return (
    <div className="nb-flex nb-flex-col min-h-screen">
      {/* Skip Link */}
      <a href="#main-content" className="skip-link">
        Skip to main content
      </a>

      {/* Header */}
      <header className="nb-header" role="banner">
        <div className="nb-container nb-header__inner">
          {/* Logo */}
          <Link to="/" className="nb-header__logo" aria-label="Video Editor Platform - Home">
            <svg className="nb-header__logo-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
              <polygon points="23 7 16 12 23 17 23 7" />
              <rect x="1" y="5" width="15" height="14" rx="2" ry="2" />
            </svg>
            <span>VideoEdit Pro</span>
          </Link>

          {/* Desktop Navigation */}
          <nav className="nb-header__nav" role="navigation" aria-label="Main navigation">
            {navLinks.map(({ path, label, icon: Icon, badge }) => (
              <Link
                key={path}
                to={path}
                className={`nb-header__link ${location.pathname === path || (path !== '/' && location.pathname.startsWith(path)) ? 'nb-header__link--active' : ''}`}
                aria-current={location.pathname === path ? 'page' : undefined}
              >
                <Icon className="nb-flex nb-items-center nb-gap-1" size={18} aria-hidden="true" />
                {label}
                {badge && (
                  <span className="nb-badge nb-badge--accent" style={{ fontSize: '0.625rem', padding: '0.125rem 0.5rem' }}>
                    {badge}
                  </span>
                )}
              </Link>
            ))}
          </nav>

          {/* Mobile Menu Button */}
          <button
            className="nb-header__menu-btn"
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            aria-expanded={mobileMenuOpen}
            aria-controls="mobile-menu"
            aria-label={mobileMenuOpen ? 'Close menu' : 'Open menu'}
          >
            {mobileMenuOpen ? <X size={24} /> : <Menu size={24} />}
          </button>

          {/* Header Actions */}
          <div className="nb-header__actions nb-flex nb-items-center nb-gap-2">
            {/* Notifications */}
            {user && (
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
                      {unreadCount > 0 && (
                        <button className="nb-btn nb-btn--ghost nb-btn--sm" onClick={() => { /* mark all read */ }}>
                          Mark all read
                        </button>
                      )}
                    </div>
                    <div className="nb-max-h-96 nb-overflow-auto">
                      {/* Notification items would go here */}
                      <div className="nb-p-4 nb-text-center nb-text-muted">
                        No new notifications
                      </div>
                    </div>
                  </div>
                )}
              </div>
            )}

            {/* User Menu */}
            {user ? (
              <div className="nb-dropdown nb-relative">
                <button
                  className="nb-header__link nb-flex nb-items-center nb-gap-2 nb-p-1"
                  onClick={() => setUserMenuOpen(!userMenuOpen)}
                  aria-expanded={userMenuOpen}
                  aria-haspopup="true"
                  aria-label="User menu"
                >
                  <div className="nb-avatar nb-avatar--sm" style={{ backgroundColor: 'var(--nb-accent)' }}>
                    {user.photoURL ? (
                      <img src={user.photoURL} alt="" aria-hidden="true" style={{ width: '100%', height: '100%', borderRadius: '50%', objectFit: 'cover' }} />
                    ) : (
                      user.displayName?.charAt(0).toUpperCase() || user.email?.charAt(0).toUpperCase()
                    )}
                  </div>
                  <span className="nb-hidden nb-sm:block nb-font-medium" style={{ maxWidth: '120px', textOverflow: 'ellipsis', overflow: 'hidden', whiteSpace: 'nowrap' }}>
                    {user.displayName || 'User'}
                  </span>
                  <ChevronDown size={16} aria-hidden="true" />
                </button>

                {userMenuOpen && (
                  <div className="nb-dropdown__menu" style={{ width: '240px' }}>
                    <div className="nb-p-3 nb-border-b" style={{ borderBottomWidth: 'var(--nb-border-width)', borderBottomColor: 'var(--nb-border)', margin: 'calc(var(--nb-border-width) * -1) calc(var(--nb-border-width) * -1) 0' }}>
                      <p className="nb-font-bold nb-text-sm" style={{ whiteSpace: 'nowrap', textOverflow: 'ellipsis', overflow: 'hidden' }}>
                        {user.displayName || 'User'}
                      </p>
                      <p className="nb-text-muted nb-text-xs nb-mt-1" style={{ whiteSpace: 'nowrap', textOverflow: 'ellipsis', overflow: 'hidden' }}>
                        {user.email}
                      </p>
                      {isAdmin && (
                        <span className="nb-badge nb-badge--accent nb-mt-2 nb-inline-flex">Admin</span>
                      )}
                    </div>

                    <Link to="/dashboard" className="nb-dropdown__item" onClick={() => setUserMenuOpen(false)}>
                      <ShoppingCart size={18} aria-hidden="true" />
                      My Orders
                    </Link>
                    <Link to="/profile" className="nb-dropdown__item" onClick={() => setUserMenuOpen(false)}>
                      <User size={18} aria-hidden="true" />
                      Profile
                    </Link>
                    {isAdmin && (
                      <>
                        <hr className="nb-dropdown__divider" />
                        <Link to="/admin/dashboard" className="nb-dropdown__item" onClick={() => setUserMenuOpen(false)}>
                          <Package size={18} aria-hidden="true" />
                          Admin Dashboard
                        </Link>
                      </>
                    )}
                    <hr className="nb-dropdown__divider" />
                    <button className="nb-dropdown__item nb-dropdown__item--danger nb-w-full" onClick={handleSignOut}>
                      <LogOut size={18} aria-hidden="true" />
                      Sign Out
                    </button>
                  </div>
                )}
              </div>
            ) : (
              <Link to="/login" className="nb-btn nb-btn--primary nb-btn--sm">
                Sign In
              </Link>
            )}
          </div>
        </div>

        {/* Mobile Menu */}
        {mobileMenuOpen && (
          <div id="mobile-menu" className="nb-header__nav nb-header__nav--open nb-flex-col nb-p-4" style={{ backgroundColor: 'var(--nb-bg)' }}>
            {navLinks.map(({ path, label, icon: Icon }) => (
              <Link
                key={path}
                to={path}
                className={`nb-header__link nb-w-full nb-text-center ${location.pathname === path ? 'nb-header__link--active' : ''}`}
                onClick={() => setMobileMenuOpen(false)}
              >
                <Icon className="nb-inline-flex nb-items-center nb-gap-2" size={20} aria-hidden="true" />
                {label}
              </Link>
            ))}
            {!user && (
              <Link to="/login" className="nb-btn nb-btn--primary nb-btn--full nb-mt-4" onClick={() => setMobileMenuOpen(false)}>
                Sign In
              </Link>
            )}
          </div>
        )}
      </header>

      {/* Main Content */}
      <main id="main-content" className="nb-flex-1" role="main">
        <Outlet />
      </main>

      {/* Footer */}
      <footer className="nb-footer" role="contentinfo">
        <div className="nb-container">
          <div className="nb-footer__grid">
            <div className="nb-footer__brand">
              <Link to="/" className="nb-footer__logo">
                VideoEdit Pro
              </Link>
              <p className="nb-footer__tagline">
                Professional video editing services delivered with neo-brutalist precision.
              </p>
            </div>

            <nav aria-label="Services">
              <h4 className="nb-footer__title">Services</h4>
              <div className="nb-footer__links">
                <Link to="/services" className="nb-footer__link">Reels & Shorts</Link>
                <Link to="/services" className="nb-footer__link">YouTube Videos</Link>
                <Link to="/services" className="nb-footer__link">Wedding Films</Link>
                <Link to="/services" className="nb-footer__link">Corporate Videos</Link>
              </div>
            </nav>

            <nav aria-label="Company">
              <h4 className="nb-footer__title">Company</h4>
              <div className="nb-footer__links">
                <Link to="/portfolio" className="nb-footer__link">Portfolio</Link>
                <Link href="#about" className="nb-footer__link">About Us</Link>
                <Link href="#contact" className="nb-footer__link">Contact</Link>
                <Link href="#faq" className="nb-footer__link">FAQ</Link>
              </div>
            </nav>

            <nav aria-label="Legal">
              <h4 className="nb-footer__title">Legal</h4>
              <div className="nb-footer__links">
                <Link href="#privacy" className="nb-footer__link">Privacy Policy</Link>
                <Link href="#terms" className="nb-footer__link">Terms of Service</Link>
                <Link href="#refund" className="nb-footer__link">Refund Policy</Link>
                <Link href="#license" className="nb-footer__link">License</Link>
              </div>
            </nav>
          </div>

          <div className="nb-footer__bottom">
            <p>&copy; {new Date().getFullYear()} VideoEdit Pro. All rights reserved.</p>
            <div className="nb-footer__social">
              <a href="https://instagram.com" target="_blank" rel="noopener noreferrer" className="nb-footer__social-link" aria-label="Instagram">
                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                  <rect x="2" y="2" width="20" height="20" rx="5" ry="5" />
                  <path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z" />
                  <line x1="17.5" y1="6.5" x2="17.51" y2="6.5" />
                </svg>
              </a>
              <a href="https://youtube.com" target="_blank" rel="noopener noreferrer" className="nb-footer__social-link" aria-label="YouTube">
                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                  <path d="M2.5 17a24.12 24.12 0 0 1 0-10 2 2 0 0 1 1.4-1.44 24.12 24.12 0 0 1 16.2 0A2 2 0 0 1 21.5 7a24.12 24.12 0 0 1 0 10 2 2 0 0 1-1.4 1.44 24.12 24.12 0 0 1-16.2 0A2 2 0 0 1 2.5 17" />
                  <path d="M10 10.5v3l4-1.5-4-1.5v3z" />
                </svg>
              </a>
              <a href="https://twitter.com" target="_blank" rel="noopener noreferrer" className="nb-footer__social-link" aria-label="Twitter">
                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                  <path d="M22 4s-.7 2.1-2 3.4c1.6 10-9.4 17.3-18 11.6 2.2.1 4.4-.6 6-2C3 15.5.5 9.6 3 5c2.2 2.6 5.6 4.1 9 4-.9-4.2 4-6.6 7-3.8 1.1 0 3-1.2 3-1.2z" />
                </svg>
              </a>
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
}