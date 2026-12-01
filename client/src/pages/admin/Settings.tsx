/**
 * Admin Settings Page
 * Video Editor Platform - Platform Configuration
 */

import React, { useState, useEffect } from 'react';
import { Save, Shield, Bell, Palette, Globe, CreditCard, Database, RefreshCw, AlertCircle, CheckCircle } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useOrders } from '../../context/OrderContext';
import { PageHeader } from '../../components/ui/PageHeader';
import { Button } from '../../components/ui/Button';
import { Card } from '../../components/ui/Card';
import { Input } from '../../components/ui/Input';
import { Textarea } from '../../components/ui/Textarea';
import { Select } from '../../components/ui/Select';
import { Checkbox } from '../../components/ui/Checkbox';
import { Alert } from '../../components/ui/Alert';
import { Badge } from '../../components/ui/Badge';

export function AdminSettings() {
  const { isAdmin, user, updateUserProfile } = useAuth();
  const { showSuccess, showError, showLoading, dismissToast } = useNotifications();

  const [saving, setSaving] = useState(false);
  const [settings, setSettings] = useState({
    businessName: 'VideoEdit Pro',
    businessDescription: 'Professional video editing services delivered with neo-brutalist precision.',
    website: 'https://yourwebsite.com',
    contactEmail: user?.email || '',
    supportEmail: 'support@yourwebsite.com',
    instagramUrl: 'https://instagram.com/yourhandle',
    youtubeUrl: 'https://youtube.com/@yourhandle',
    twitterUrl: 'https://twitter.com/yourhandle',
    timezone: 'Asia/Kolkata',
    currency: 'INR',
    defaultDeliveryDays: 5,
    maxRevisions: 2,
    enableEmailNotifications: true,
    enableSMSNotifications: false,
    autoAssignOrders: false,
    maintenanceMode: false,
  });

  const [activeTab, setActiveTab] = useState<'general' | 'branding' | 'notifications' | 'advanced'>('general');
  const [saved, setSaved] = useState(false);

  useEffect(() => {
    if (isAdmin) {
      // In production: load from Firestore
      setSaved(false);
    }
  }, [isAdmin]);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    const loadingToast = showLoading('Saving settings...');

    try {
      // In production: save to Firestore
      await new Promise(r => setTimeout(r, 1000));
      setSaved(true);
      setTimeout(() => setSaved(false), 3000);
      dismissToast(loadingToast);
      showSuccess('Settings saved successfully!');
    } catch (error) {
      dismissToast(loadingToast);
      showError('Failed to save settings');
    } finally {
      setSaving(false);
    }
  };

  if (!isAdmin) return null;

  return (
    <div className="nb-flex nb-flex-col nb-min-h-[calc(100vh-200px)]">
      <PageHeader
        title="Settings"
        subtitle="Configure your platform, branding, and preferences"
        actions={
          <Button onClick={handleSave} variant="primary" disabled={saving} loading={saving} rightIcon={saving ? null : <Save size={18} />}>
            {saving ? 'Saving...' : 'Save Changes'}
          </Button>
        }
      />

      <main className="nb-flex-1 nb-container nb-py-4">
        {saved && (
          <Alert variant="success" title="Saved!" className="nb-mb-6">
            Your settings have been saved successfully.
          </Alert>
        )}

        {/* Tabs */}
        <div className="nb-flex nb-gap-1 nb-mb-6 nb-flex-wrap">
          <button className={`nb-btn ${activeTab === 'general' ? 'nb-btn--primary' : 'nb-btn--ghost'}`} onClick={() => setActiveTab('general')}>
            General
          </button>
          <button className={`nb-btn ${activeTab === 'branding' ? 'nb-btn--primary' : 'nb-btn--ghost'}`} onClick={() => setActiveTab('branding')}>
            Branding
          </button>
          <button className={`nb-btn ${activeTab === 'notifications' ? 'nb-btn--primary' : 'nb-btn--ghost'}`} onClick={() => setActiveTab('notifications')}>
            Notifications
          </button>
          <button className={`nb-btn ${activeTab === 'advanced' ? 'nb-btn--primary' : 'nb-btn--ghost'}`} onClick={() => setActiveTab('advanced')}>
            Advanced
          </button>
        </div>

        <div className="nb-grid nb-grid-1 nb-lg:grid-3 nb-gap-6">
          {/* Main Settings */}
          <div className="nb-lg:col-span-2 nb-flex nb-flex-col nb-gap-6">
            {activeTab === 'general' && <GeneralSettings settings={settings} onChange={setSettings} />}
            {activeTab === 'branding' && <BrandingSettings settings={settings} onChange={setSettings} />}
            {activeTab === 'notifications' && <NotificationSettings settings={settings} onChange={setSettings} />}
            {activeTab === 'advanced' && <AdvancedSettings settings={settings} onChange={setSettings} />}
          </div>

          {/* Sidebar */}
          <div className="nb-lg:col-span-1">
            <Card accent="yellow" className="nb-p-4 nb-sticky nb-top-24">
              <h3 className="nb-font-black nb-mb-4">Quick Actions</h3>
              <div className="nb-flex nb-flex-col nb-gap-2 nb-mb-6">
                <Button variant="secondary" fullWidth leftIcon={<RefreshCw size={18} />}>Clear Cache</Button>
                <Button variant="ghost" fullWidth leftIcon={<Database size={18} />}>Backup Database</Button>
                <Button variant="ghost" fullWidth leftIcon={<Shield size={18} />}>Security Audit</Button>
              </div>

              <div className="nb-border-t nb-pt-4" style={{ borderTopWidth: 'var(--nb-border-width)', borderTopColor: 'var(--nb-border)' }}>
                <h4 className="nb-font-bold nb-mb-3">System Status</h4>
                <div className="nb-flex nb-flex-col nb-gap-2 nb-text-sm">
                  <div className="nb-flex nb-items-center nb-justify-between">
                    <span className="nb-text-muted">Firebase</span>
                    <Badge variant="success" className="nb-text-xs">Connected</Badge>
                  </div>
                  <div className="nb-flex nb-items-center nb-justify-between">
                    <span className="nb-text-muted">Google Drive</span>
                    <Badge variant="success" className="nb-text-xs">Connected</Badge>
                  </div>
                  <div className="nb-flex nb-items-center nb-justify-between">
                    <span className="nb-text-muted">Authentication</span>
                    <Badge variant="success" className="nb-text-xs">Active</Badge>
                  </div>
                  <div className="nb-flex nb-items-center nb-justify-between">
                    <span className="nb-text-muted">Storage</span>
                    <Badge variant="warning" className="nb-text-xs">2.3 GB / 15 GB</Badge>
                  </div>
                </div>
              </div>

              <Card accent="blue" className="nb-p-4 nb-mt-4">
                <h4 className="nb-font-bold nb-mb-3 nb-flex nb-items-center nb-gap-2">
                  <Palette size={20} /> Theme Preview
                </h4>
                <div className="nb-flex nb-flex-wrap nb-gap-2">
                  <span className="nb-badge nb-badge--yellow">Yellow</span>
                  <span className="nb-badge nb-badge--pink">Pink</span>
                  <span className="nb-badge nb-badge--blue">Blue</span>
                  <span className="nb-badge nb-badge--green">Green</span>
                  <span className="nb-badge nb-badge--orange">Orange</span>
                  <span className="nb-badge nb-badge--purple">Purple</span>
                </div>
              </Card>
            </Card>
          </div>
        </div>
      </main>
    </div>
  );
}

function GeneralSettings({ settings, onChange }: { settings: any; onChange: (data: any) => void }) {
  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
    const { name, value, type, checked } = e.target;
    onChange(prev => ({ ...prev, [name]: type === 'checkbox' ? checked : value }));
  };

  return (
    <Card accent="yellow" className="nb-p-6">
      <h3 className="nb-font-black nb-mb-4 nb-flex nb-items-center nb-gap-2">
        <Globe size={24} /> General Settings
      </h3>
      <div className="nb-flex nb-flex-col nb-gap-4">
        <Input label="Business Name *" name="businessName" value={settings.businessName} onChange={handleChange} required />
        <Textarea label="Business Description" name="businessDescription" value={settings.businessDescription} onChange={handleChange} rows={3} />
        <Input label="Website URL" type="url" name="website" value={settings.website} onChange={handleChange} placeholder="https://yourwebsite.com" />
        <div className="nb-grid nb-grid-2 nb-gap-4">
          <Input label="Contact Email *" type="email" name="contactEmail" value={settings.contactEmail} onChange={handleChange} required />
          <Input label="Support Email" type="email" name="supportEmail" value={settings.supportEmail} onChange={handleChange} />
        </div>
        <div className="nb-grid nb-grid-2 nb-gap-4">
          <Select label="Timezone" name="timezone" value={settings.timezone} onChange={handleChange} options={[
            { value: 'Asia/Kolkata', label: 'Asia/Kolkata (UTC+5:30)' },
            { value: 'UTC', label: 'UTC' },
            { value: 'America/New_York', label: 'America/New_York (UTC-5)' },
            { value: 'America/Los_Angeles', label: 'America/Los_Angeles (UTC-8)' },
            { value: 'Europe/London', label: 'Europe/London (UTC+0)' },
          ]} />
          <Select label="Currency" name="currency" value={settings.currency} onChange={handleChange} options={[
            { value: 'INR', label: 'INR (₹)' },
            { value: 'USD', label: 'USD ($)' },
            { value: 'EUR', label: 'EUR (€)' },
            { value: 'GBP', label: 'GBP (£)' },
          ]} />
        </div>
        <div className="nb-grid nb-grid-2 nb-gap-4">
          <Input type="number" label="Default Delivery Days" name="defaultDeliveryDays" value={settings.defaultDeliveryDays} onChange={e => handleChange({ target: { name: 'defaultDeliveryDays', value: e.target.value, type: 'text' } })} min="1" />
          <Input type="number" label="Max Revisions" name="maxRevisions" value={settings.maxRevisions} onChange={e => handleChange({ target: { name: 'maxRevisions', value: e.target.value, type: 'text' } })} min="0" />
        </div>
        <div className="nb-flex nb-flex-wrap nb-gap-4 nb-mb-4">
          <label className="nb-flex nb-items-center nb-gap-2 nb-cursor-pointer">
            <input type="checkbox" name="autoAssignOrders" checked={settings.autoAssignOrders} onChange={e => handleChange({ target: { name: 'autoAssignOrders', checked: e.target.checked, type: 'checkbox', value: '', name: '' } })} className="nb-sr-only" />
            <span className="nb-checkbox__box" style={{ width: '20px', height: '20px' }} />
            <span className="nb-checkbox__label">Auto-assign orders to editor</span>
          </label>
          <label className="nb-flex nb-items-center nb-gap-2 nb-cursor-pointer">
            <input type="checkbox" name="maintenanceMode" checked={settings.maintenanceMode} onChange={e => handleChange({ target: { name: 'maintenanceMode', checked: e.target.checked, type: 'checkbox', value: '', name: '' } })} className="nb-sr-only" />
            <span className="nb-checkbox__box" style={{ width: '20px', height: '20px' }} />
            <span className="nb-checkbox__label">Maintenance Mode</span>
          </label>
        </div>
      </div>
    </Card>
  );
}

function BrandingSettings({ settings, onChange }: { settings: any; onChange: (data: any) => void }) {
  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
    const { name, value } = e.target;
    onChange(prev => ({ ...prev, [name]: value }));
  };

  return (
    <Card accent="purple" className="nb-p-6">
      <h3 className="nb-font-black nb-mb-4 nb-flex nb-items-center nb-gap-2">
        <Palette size={24} /> Branding & Social
      </h3>
      <div className="nb-flex nb-flex-col nb-gap-4">
        <div className="nb-grid nb-grid-2 nb-gap-4">
          <Input label="Instagram URL" type="url" name="instagramUrl" value={settings.instagramUrl} onChange={handleChange} placeholder="https://instagram.com/yourhandle" />
          <Input label="YouTube URL" type="url" name="youtubeUrl" value={settings.youtubeUrl} onChange={handleChange} placeholder="https://youtube.com/@yourhandle" />
        </div>
        <div className="nb-grid nb-grid-2 nb-gap-4">
          <Input label="Twitter/X URL" type="url" name="twitterUrl" value={settings.twitterUrl} onChange={handleChange} placeholder="https://twitter.com/yourhandle" />
          <Input label="LinkedIn URL" type="url" name="linkedinUrl" value={settings.linkedinUrl || ''} onChange={handleChange} placeholder="https://linkedin.com/in/yourhandle" />
        </div>
        <Textarea label="Footer Tagline" name="footerTagline" value={settings.footerTagline || settings.businessDescription} onChange={handleChange} rows={3} placeholder="Tagline shown in footer" />
      </div>
    </Card>
  );
}

function NotificationSettings({ settings, onChange }: { settings: any; onChange: (data: any) => void }) {
  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
    const { name, value, type, checked } = e.target;
    onChange(prev => ({ ...prev, [name]: type === 'checkbox' ? checked : value }));
  };

  return (
    <Card accent="pink" className="nb-p-6">
      <h3 className="nb-font-black nb-mb-4 nb-flex nb-items-center nb-gap-2">
        <Bell size={24} /> Notification Preferences
      </h3>
      <div className="nb-flex nb-flex-col nb-gap-4">
        <div className="nb-flex nb-flex-wrap nb-gap-4 nb-mb-4">
          <label className="nb-flex nb-items-center nb-gap-2 nb-cursor-pointer">
            <input type="checkbox" name="enableEmailNotifications" checked={settings.enableEmailNotifications} onChange={e => handleChange({ target: { name: 'enableEmailNotifications', checked: e.target.checked, type: 'checkbox' } })} className="nb-sr-only" />
            <span className="nb-checkbox__box" style={{ width: '20px', height: '20px' }} />
            <span className="nb-checkbox__label">Email Notifications</span>
          </label>
          <label className="nb-flex nb-items-center nb-gap-2 nb-cursor-pointer">
            <input type="checkbox" name="enableSMSNotifications" checked={settings.enableSMSNotifications} onChange={e => handleChange({ target: { name: 'enableSMSNotifications', checked: e.target.checked, type: 'checkbox' } })} className="nb-sr-only" />
            <span className="nb-checkbox__box" style={{ width: '20px', height: '20px' }} />
            <span className="nb-checkbox__label">SMS Notifications</span>
          </label>
        </div>
        <h4 className="nb-font-bold nb-mb-3">Notification Templates</h4>
        <div className="nb-flex nb-flex-col nb-gap-3">
          <NotificationTemplateRow label="New Order Received" description="Sent to admin when client places order" enabled />
          <NotificationTemplateRow label="Payment Confirmed" description="Sent to client after successful payment" enabled />
          <NotificationTemplateRow label="Order Status Update" description="Sent to client when status changes" enabled />
          <NotificationTemplateRow label="Delivery Ready" description="Sent to client when video is ready" enabled />
          <NotificationTemplateRow label="Revision Requested" description="Sent to admin when client requests revision" enabled />
          <NotificationTemplateRow label="Order Completed" description="Sent to both parties when order is done" enabled />
        </div>
      </div>
    </Card>
  );
}

function NotificationTemplateRow({ label, description, enabled }: { label: string; description: string; enabled: boolean }) {
  return (
    <div className="nb-flex nb-items-center nb-justify-between nb-p-3 nb-bg-alt nb-rounded nb-border" style={{ borderWidth: 'var(--nb-border-width)', borderColor: 'var(--nb-border)' }}>
      <div>
        <p className="nb-font-medium">{label}</p>
        <p className="nb-text-xs nb-text-muted">{description}</p>
      </div>
      <label className="nb-flex nb-items-center nb-gap-2 nb-cursor-pointer">
        <input type="checkbox" checked={enabled} defaultChecked className="nb-sr-only" />
        <span className="nb-checkbox__box" style={{ width: '20px', height: '20px' }} />
      </label>
    </div>
  );
}

function AdvancedSettings({ settings, onChange }: { settings: any; onChange: (data: any) => void }) {
  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
    const { name, value, type, checked } = e.target;
    onChange(prev => ({ ...prev, [name]: type === 'checkbox' ? checked : value }));
  };

  return (
    <Card accent="orange" className="nb-p-6">
      <h3 className="nb-font-black nb-mb-4 nb-flex nb-items-center nb-gap-2">
        <AlertCircle size={24} /> Advanced Settings
      </h3>
      <div className="nb-flex nb-flex-col nb-gap-4">
        <Alert variant="warning" title="Advanced Settings" className="nb-mb-4">
          These settings affect system behavior. Only modify if you understand the implications.
        </Alert>
        <div className="nb-grid nb-grid-2 nb-gap-4">
          <Input label="Session Timeout (minutes)" type="number" name="sessionTimeout" value={settings.sessionTimeout || 60} onChange={e => handleChange({ target: { name: 'sessionTimeout', value: e.target.value, type: 'text' } })} min="15" />
          <Input label="Max File Upload Size (MB)" type="number" name="maxFileSizeMB" value={settings.maxFileSizeMB || 500} onChange={e => handleChange({ target: { name: 'maxFileSizeMB', value: e.target.value, type: 'text' } })} min="50" />
        </div>
        <div className="nb-grid nb-grid-2 nb-gap-4">
          <Input label="Rate Limit (requests/min)" type="number" name="rateLimit" value={settings.rateLimit || 100} onChange={e => handleChange({ target: { name: 'rateLimit', value: e.target.value, type: 'text' } })} min="10" />
          <Input label="Log Retention (days)" type="number" name="logRetention" value={settings.logRetention || 30} onChange={e => handleChange({ target: { name: 'logRetention', value: e.target.value, type: 'text' } })} min="1" />
        </div>
        <div className="nb-flex nb-flex-wrap nb-gap-4 nb-mb-4">
          <label className="nb-flex nb-items-center nb-gap-2 nb-cursor-pointer">
            <input type="checkbox" name="enableDebugMode" checked={settings.enableDebugMode} onChange={e => handleChange({ target: { name: 'enableDebugMode', checked: e.target.checked, type: 'checkbox' } })} className="nb-sr-only" />
            <span className="nb-checkbox__box" style={{ width: '20px', height: '20px' }} />
            <span className="nb-checkbox__label">Debug Mode</span>
          </label>
          <label className="nb-flex nb-items-center nb-gap-2 nb-cursor-pointer">
            <input type="checkbox" name="enableAnalytics" checked={settings.enableAnalytics !== false} onChange={e => handleChange({ target: { name: 'enableAnalytics', checked: e.target.checked, type: 'checkbox' } })} className="nb-sr-only" />
            <span className="nb-checkbox__box" style={{ width: '20px', height: '20px' }} />
            <span className="nb-checkbox__label">Analytics Tracking</span>
          </label>
        </div>
        <div className="nb-border-t nb-pt-4" style={{ borderTopWidth: 'var(--nb-border-width)', borderTopColor: 'var(--nb-border)' }}>
          <h4 className="nb-font-bold nb-mb-3">Danger Zone</h4>
          <p className="nb-text-muted nb-mb-4">Irreversible actions. Use with extreme caution.</p>
          <div className="nb-flex nb-flex-wrap nb-gap-3">
            <Button variant="danger">Reset All Settings</Button>
            <Button variant="danger">Clear All Data</Button>
          </div>
        </div>
      </div>
    </Card>
  );
}

import React, { useState, useEffect } from 'react';
import { useAuth } from '../../context/AuthContext';
import { useOrders } from '../../context/OrderContext';
import { useNotifications } from '../../context/NotificationContext';
import { PageHeader } from '../../components/ui/PageHeader';
import { Button } from '../../components/ui/Button';
import { Card } from '../../components/ui/Card';
import { Input } from '../../components/ui/Input';
import { Textarea } from '../../components/ui/Textarea';
import { Select } from '../../components/ui/Select';
import { Checkbox } from '../../components/ui/Checkbox';
import { Alert } from '../../components/ui/Alert';
import { Badge } from '../../components/ui/Badge';
import { Save, Shield, Bell, Palette, Globe, CreditCard, Database, RefreshCw, AlertCircle, CheckCircle } from 'lucide-react';