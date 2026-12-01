/**
 * Profile Page
 * Video Editor Platform - User Profile Settings
 */

import React, { useState } from 'react';
import { User, Mail, Shield, Camera, Save, Loader2 } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { PageHeader } from '../components/ui/PageHeader';
import { Button } from '../components/ui/Button';
import { Input } from '../components/ui/Input';
import { Card } from '../components/ui/Card';
import { Alert } from '../components/ui/Alert';

export function Profile() {
  const { user, updateUserProfile, loading } = useAuth();
  const [displayName, setDisplayName] = useState(user?.displayName || '');
  const [saving, setSaving] = useState(false);
  const [success, setSuccess] = useState(false);
  const [error, setError] = useState('');

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!displayName.trim()) {
      setError('Display name cannot be empty');
      return;
    }

    setSaving(true);
    setError('');
    setSuccess(false);

    try {
      await updateUserProfile({ displayName: displayName.trim() });
      setSuccess(true);
      setTimeout(() => setSuccess(false), 3000);
    } catch (err: any) {
      setError(err.message || 'Failed to update profile');
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <div className="nb-container nb-py-12 nb-text-center">
        <div className="nb-flex nb-items-center nb-justify-center nb-gap-3">
          <div className="nb-w-10 nb-h-10 nb-border-3 nb-rounded-full" style={{
            borderColor: 'var(--nb-border)',
            borderRightColor: 'transparent',
            borderTopColor: 'transparent',
            animation: 'nb-spin 1s linear infinite',
          }} />
          <span className="nb-font-medium">Loading profile...</span>
        </div>
        <style jsx>{`
          @keyframes nb-spin {
            to { transform: rotate(360deg); }
          }
        `}</style>
      </div>
    );
  }

  return (
    <div className="nb-flex nb-flex-col nb-min-h-[calc(100vh-200px)]">
      <PageHeader
        title="Profile Settings"
        subtitle="Manage your account information and preferences"
        breadcrumbs={[{ label: 'Home', href: '/' }, { label: 'Dashboard', href: '/dashboard' }, { label: 'Profile' }]}
      />

      <main className="nb-flex-1 nb-container nb-py-4">
        <div className="nb-max-w-2xl nb-mx-auto nb-w-full">
          <Card accent="yellow" className="nb-p-6">
            <h2 className="nb-font-black nb-mb-2">Profile Information</h2>
            <p className="nb-text-muted nb-mb-6">Update your display name and view account details.</p>

            {success && (
              <Alert variant="success" title="Saved!" className="nb-mb-4">
                Your profile has been updated successfully.
              </Alert>
            )}

            {error && (
              <Alert variant="error" title="Error" className="nb-mb-4">
                {error}
              </Alert>
            )}

            <form onSubmit={handleSave} className="nb-flex nb-flex-col nb-gap-6">
              <div className="nb-flex nb-items-center nb-gap-4 nb-p-4 nb-bg-alt nb-rounded" style={{ border: 'var(--nb-border-width) solid var(--nb-border)' }}>
                <div className="nb-flex nb-items-center nb-justify-center nb-rounded-full" style={{
                  width: '80px',
                  height: '80px',
                  backgroundColor: 'var(--nb-accent)',
                  color: 'var(--nb-accent-text)',
                }}>
                  {user?.photoURL ? (
                    <img src={user.photoURL} alt={user.displayName || 'Avatar'} className="nb-w-full nb-h-full nb-rounded-full" />
                  ) : (
                    <User size={40} />
                  )}
                </div>
                <div>
                  <p className="nb-font-bold nb-text-lg">Profile Photo</p>
                  <p className="nb-text-muted nb-text-sm">Google account photo (cannot be changed here)</p>
                </div>
              </div>

              <Input
                label="Display Name *"
                value={displayName}
                onChange={e => setDisplayName(e.target.value)}
                placeholder="Enter your display name"
                required
              />

              <div className="nb-flex nb-flex-col nb-gap-2 nb-p-4 nb-bg-alt nb-rounded" style={{ border: 'var(--nb-border-width) solid var(--nb-border)' }}>
                <h4 className="nb-font-bold nb-mb-2">Account Information</h4>
                <div className="nb-grid nb-grid-2 nb-gap-3">
                  <div>
                    <label className="nb-label">Email</label>
                    <p className="nb-text-muted nb-text-sm nb-truncate">{user?.email}</p>
                  </div>
                  <div>
                    <label className="nb-label">Role</label>
                    <p className="nb-text-sm nb-font-medium nb-text-accent">{user?.role === 'admin' ? 'Administrator' : 'Client'}</p>
                  </div>
                  <div>
                    <label className="nb-label">Member Since</label>
                    <p className="nb-text-muted nb-text-sm">{user?.createdAt ? new Date(user.createdAt).toLocaleDateString('en-IN', { year: 'numeric', month: 'long', day: 'numeric' }) : 'Unknown'}</p>
                  </div>
                  <div>
                    <label className="nb-label">Last Login</label>
                    <p className="nb-text-muted nb-text-sm">{user?.updatedAt ? new Date(user.updatedAt).toLocaleDateString('en-IN', { year: 'numeric', month: 'long', day: 'numeric' }) : 'Unknown'}</p>
                  </div>
                </div>
              </div>

              <div className="nb-flex nb-items-center nb-justify-end nb-gap-3 nb-pt-4 nb-border-t" style={{ borderTopWidth: 'var(--nb-border-width)', borderTopColor: 'var(--nb-border)' }}>
                <Button type="button" variant="ghost" onClick={() => setDisplayName(user?.displayName || '')}>
                  Cancel
                </Button>
                <Button type="submit" variant="primary" rightIcon={saving ? <Loader2 size={18} className="nb-animate-spin" /> : <Save size={18} />} loading={saving} disabled={saving}>
                  {saving ? 'Saving...' : 'Save Changes'}
                </Button>
              </div>
            </form>
          </Card>

          <Card accent="blue" className="nb-p-6 nb-mt-6">
            <h3 className="nb-font-black nb-mb-4 nb-flex nb-items-center nb-gap-2">
              <Shield size={24} /> Security
            </h3>
            <p className="nb-text-muted nb-mb-4">Your account is secured with Google Authentication. To change your password or enable 2FA, visit your Google Account settings.</p>
            <a href="https://myaccount.google.com/security" target="_blank" rel="noopener noreferrer" className="nb-btn nb-btn--ghost nb-flex nb-items-center nb-gap-2">
              <Shield size={18} /> Google Account Security
            </a>
          </Card>

          <Card accent="orange" className="nb-p-6 nb-mt-6">
            <h3 className="nb-font-black nb-mb-4 nb-flex nb-items-center nb-gap-2">
              <Mail size={24} /> Notifications
            </h3>
            <p className="nb-text-muted nb-mb-4">Email notifications for order updates, messages, and deliveries are sent to your Google account email.</p>
            <label className="nb-checkbox nb-flex nb-items-center nb-gap-3 nb-cursor-pointer">
              <input type="checkbox" checked defaultChecked />
              <span className="nb-checkbox__box" />
              <span className="nb-checkbox__label">Email notifications enabled</span>
            </label>
          </Card>
        </div>
      </main>
    </div>
  );
}