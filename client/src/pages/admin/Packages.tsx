/**
 * Admin Packages Page
 * Video Editor Platform - Manage Service Packages & Add-ons
 */

import React, { useState, useEffect } from 'react';
import { Plus, Edit, Trash2, Eye, Zap, Shield, Clock, Music, Layers, FileText, Check, X, GripVertical, Save } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useOrders } from '../../context/OrderContext';
import { PageHeader } from '../../components/ui/PageHeader';
import { Button } from '../../components/ui/Button';
import { Card } from '../../components/ui/Card';
import { Badge } from '../../components/ui/Badge';
import { Input } from '../../components/ui/Input';
import { Textarea } from '../../components/ui/Textarea';
import { Select } from '../../components/ui/Select';
import { Checkbox } from '../../components/ui/Checkbox';
import { Modal } from '../../components/ui/Modal';
import { Skeleton } from '../../components/ui/Skeleton';
import { DEFAULT_PACKAGES, DEFAULT_ADDONS, formatPrice } from '@shared/constants';
import type { ServicePackage, AddonService } from '@shared/types';

export function AdminPackages() {
  const { isAdmin } = useAuth();
  const { packages, addons, fetchPackages, fetchAddons, createPackage, updatePackage, deletePackage } = useOrders();
  const [activeTab, setActiveTab] = useState<'packages' | 'addons'>('packages');
  const [showModal, setShowModal] = useState(false);
  const [editingItem, setEditingItem] = useState<ServicePackage | AddonService | null>(null);
  const [formData, setFormData] = useState<any>({});
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (isAdmin) {
      fetchPackages();
      fetchAddons();
    }
  }, [isAdmin, fetchPackages, fetchAddons]);

  const handleOpenModal = (item?: ServicePackage | AddonService) => {
    if (item) {
      setEditingItem(item);
      setFormData({ ...item });
    } else {
      setEditingItem(null);
      setFormData(activeTab === 'packages' ? getDefaultPackageForm() : getDefaultAddonForm());
    }
    setShowModal(true);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    await new Promise(r => setTimeout(r, 1000));
    setSubmitting(false);
    setShowModal(false);
    setEditingItem(null);
    // In production: save to Firestore
  };

  const handleDelete = async (id: string) => {
    if (confirm('Delete this item?')) {
      if (activeTab === 'packages') {
        await deletePackage(id);
      }
    }
  };

  if (!isAdmin) return null;

  return (
    <div className="nb-flex nb-flex-col nb-min-h-[calc(100vh-200px)]">
      <PageHeader
        title="Packages & Add-ons"
        subtitle="Manage your service packages and additional services"
        actions={
          <Button onClick={() => handleOpenModal()} leftIcon={<Plus size={18} />}>
            Add {activeTab === 'packages' ? 'Package' : 'Add-on'}
          </Button>
        }
      />

      <main className="nb-flex-1 nb-container nb-py-4">
        {/* Tabs */}
        <div className="nb-flex nb-gap-1 nb-mb-6">
          <button
            className={`nb-btn ${activeTab === 'packages' ? 'nb-btn--primary' : 'nb-btn--ghost'}`}
            onClick={() => setActiveTab('packages')}
          >
            Packages
          </button>
          <button
            className={`nb-btn ${activeTab === 'addons' ? 'nb-btn--primary' : 'nb-btn--ghost'}`}
            onClick={() => setActiveTab('addons')}
          >
            Add-ons
          </button>
        </div>

        {activeTab === 'packages' ? (
          <PackagesList packages={packages} onEdit={handleOpenModal} onDelete={handleDelete} />
        ) : (
          <AddonsList addons={addons} onEdit={handleOpenModal} onDelete={handleDelete} />
        )}
      </main>

      {/* Modal */}
      <Modal
        isOpen={showModal}
        onClose={() => { setShowModal(false); setEditingItem(null); }}
        title={editingItem ? `Edit ${activeTab === 'packages' ? 'Package' : 'Add-on'}` : `Add ${activeTab === 'packages' ? 'Package' : 'Add-on'}`}
        size="lg"
      >
        <form onSubmit={handleSubmit} className="nb-flex nb-flex-col nb-gap-4 nb-max-h-[80vh] nb-overflow-y-auto">
          {activeTab === 'packages' ? (
            <PackageForm formData={formData} onChange={setFormData} />
          ) : (
            <AddonForm formData={formData} onChange={setFormData} />
          )}
          <div className="nb-flex nb-justify-end nb-gap-3 nb-pt-4 nb-border-t" style={{ borderTopWidth: 'var(--nb-border-width)', borderTopColor: 'var(--nb-border)' }}>
            <Button type="button" variant="ghost" onClick={() => { setShowModal(false); setEditingItem(null); }}>
              Cancel
            </Button>
            <Button type="submit" variant="primary" disabled={submitting} loading={submitting}>
              {editingItem ? 'Update' : 'Create'}
            </Button>
          </div>
        </form>
      </Modal>
    </div>
  );
}

function PackagesList({ packages, onEdit, onDelete }: { packages: ServicePackage[]; onEdit: (pkg: ServicePackage) => void; onDelete: (id: string) => void }) {
  return (
    <div className="nb-flex nb-flex-col nb-gap-4">
      {packages.length > 0 ? (
        packages.map(pkg => (
          <PackageCard key={pkg.id} pkg={pkg} onEdit={onEdit} onDelete={onDelete} />
        ))
      ) : (
        <Card accent="orange" className="nb-p-8 nb-text-center">
          <h3 className="nb-font-black nb-mb-2">No Packages Yet</h3>
          <p className="nb-text-muted">Create your first editing package to start accepting orders.</p>
        </Card>
      )}
    </div>
  );
}

function AddonsList({ addons, onEdit, onDelete }: { addons: AddonService[]; onEdit: (addon: AddonService) => void; onDelete: (id: string) => void }) {
  return (
    <div className="nb-flex nb-flex-col nb-gap-4">
      {addons.length > 0 ? (
        addons.map(addon => (
          <AddonCard key={addon.id} addon={addon} onEdit={onEdit} onDelete={onDelete} />
        ))
      ) : (
        <Card accent="orange" className="nb-p-8 nb-text-center">
          <h3 className="nb-font-black nb-mb-2">No Add-ons Yet</h3>
          <p className="nb-text-muted">Create additional services to upsell with your packages.</p>
        </Card>
      )}
    </div>
  );
}

function PackageCard({ pkg, onEdit, onDelete }: { pkg: ServicePackage; onEdit: (pkg: ServicePackage) => void; onDelete: (id: string) => void }) {
  return (
    <Card accent="yellow" className="nb-p-4 nb-flex nb-flex-col nb-sm:flex-row nb-sm:items-center nb-sm:justify-between nb-gap-4">
      <div className="nb-flex nb-items-center nb-gap-3 nb-flex-1 nb-min-w-0">
        <div className="nb-flex nb-items-center nb-justify-center nb-rounded nb-flex-shrink-0" style={{ width: '48px', height: '48px', backgroundColor: 'var(--nb-accent)', color: 'var(--nb-accent-text)' }}>
          <span className="nb-font-black">{pkg.name.charAt(0)}</span>
        </div>
        <div className="nb-flex-1 nb-min-w-0">
          <div className="nb-flex nb-items-center nb-gap-2 nb-mb-1">
            <h3 className="nb-font-bold nb-text-lg nb-truncate">{pkg.name}</h3>
            {pkg.isPopular && <Badge variant="accent" className="nb-text-xs">Popular</Badge>}
            <Badge variant={pkg.isActive ? 'success' : 'default'} className="nb-text-xs">{pkg.isActive ? 'Active' : 'Inactive'}</Badge>
          </div>
          <p className="nb-text-muted nb-text-sm nb-truncate">{pkg.shortDescription}</p>
        </div>
      </div>

      <div className="nb-flex nb-items-center nb-gap-4 nb-justify-between nb-sm:justify-end nb-w-full nb-sm:w-auto">
        <div className="nb-text-right">
          <p className="nb-font-black" style={{ fontSize: '1.25rem' }}>{formatPrice(pkg.price)}</p>
          <p className="nb-text-xs nb-text-muted">
            {pkg.deliveryTimeDays} days • {pkg.revisionsIncluded} revisions
          </p>
        </div>
        <div className="nb-flex nb-items-center nb-gap-2">
          <Button variant="ghost" size="sm" onClick={() => onEdit(pkg)} leftIcon={<Eye size={16} />}>Edit</Button>
          <Button variant="ghost" size="sm" variant="danger" onClick={() => onDelete(pkg.id)} leftIcon={<Trash2 size={16} />}>Delete</Button>
        </div>
      </div>
    </Card>
  );
}

function AddonCard({ addon, onEdit, onDelete }: { addon: AddonService; onEdit: (addon: AddonService) => void; onDelete: (id: string) => void }) {
  const deliveryText = addon.deliveryTimeDaysAdditional < 0
    ? `Reduces delivery by ${Math.abs(addon.deliveryTimeDaysAdditional)} day(s)`
    : addon.deliveryTimeDaysAdditional > 0
    ? `Adds ${addon.deliveryTimeDaysAdditional} day(s)`
    : 'No change to delivery';

  return (
    <Card accent="blue" className="nb-p-4 nb-flex nb-flex-col nb-sm:flex-row nb-sm:items-center nb-sm:justify-between nb-gap-4">
      <div className="nb-flex nb-items-center nb-gap-3 nb-flex-1 nb-min-w-0">
        <div className="nb-flex nb-items-center nb-justify-center nb-rounded nb-flex-shrink-0" style={{ width: '48px', height: '48px', backgroundColor: 'var(--nb-blue)', color: '#fff' }}>
          <Plus size={24} />
        </div>
        <div className="nb-flex-1 nb-min-w-0">
          <div className="nb-flex nb-items-center nb-gap-2 nb-mb-1">
            <h3 className="nb-font-bold nb-text-lg nb-truncate">{addon.name}</h3>
            <Badge variant={addon.isActive ? 'success' : 'default'} className="nb-text-xs">{addon.isActive ? 'Active' : 'Inactive'}</Badge>
          </div>
          <p className="nb-text-muted nb-text-sm nb-truncate">{addon.description}</p>
        </div>
      </div>

      <div className="nb-flex nb-items-center nb-gap-4 nb-justify-between nb-sm:justify-end nb-w-full nb-sm:w-auto">
        <div className="nb-text-right nb-flex-1">
          <p className="nb-font-black" style={{ fontSize: '1.25rem' }}>{formatPrice(addon.price)}</p>
          <p className="nb-text-xs nb-text-muted">{deliveryText}</p>
        </div>
        <div className="nb-flex nb-items-center nb-gap-2">
          <Button variant="ghost" size="sm" onClick={() => onEdit(addon)} leftIcon={<Eye size={16} />}>Edit</Button>
          <Button variant="ghost" size="sm" variant="danger" onClick={() => onDelete(addon.id)} leftIcon={<Trash2 size={16} />}>Delete</Button>
        </div>
      </div>
    </Card>
  );
}

function PackageForm({ formData, onChange }: { formData: any; onChange: (data: any) => void }) {
  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
    const { name, value, type, checked } = e.target;
    onChange(prev => ({ ...prev, [name]: type === 'checkbox' ? checked : value }));
  };

  const handleNumberChange = (name: string, value: string) => {
    onChange(prev => ({ ...prev, [name]: parseInt(value) || 0 }));
  };

  return (
    <>
      <Input label="Name *" name="name" value={formData.name || ''} onChange={handleChange} required placeholder="e.g., Pro YouTube Video" />
      <Input label="Short Description *" name="shortDescription" value={formData.shortDescription || ''} onChange={handleChange} required placeholder="e.g., Full YouTube video editing package" />
      <Textarea label="Full Description *" name="description" value={formData.description || ''} onChange={handleChange} rows={4} required />
      <div className="nb-grid nb-grid-2 nb-gap-4">
        <Input
          type="number"
          label="Price (INR) *"
          name="price"
          value={formData.price || ''}
          onChange={e => handleNumberChange('price', e.target.value)}
          required
          min="0"
        />
        <Input
          type="number"
          label="Delivery Time (days) *"
          name="deliveryTimeDays"
          value={formData.deliveryTimeDays || ''}
          onChange={e => handleNumberChange('deliveryTimeDays', e.target.value)}
          required
          min="1"
        />
      </div>
      <div className="nb-grid nb-grid-2 nb-gap-4">
        <Input
          type="number"
          label="Revisions Included *"
          name="revisionsIncluded"
          value={formData.revisionsIncluded || ''}
          onChange={e => handleNumberChange('revisionsIncluded', e.target.value)}
          required
          min="0"
        />
        <Input
          type="number"
          label="Max Video Length (seconds) *"
          name="videoLengthLimitSeconds"
          value={formData.videoLengthLimitSeconds || ''}
          onChange={e => handleNumberChange('videoLengthLimitSeconds', e.target.value)}
          required
          min="1"
        />
      </div>
      <div className="nb-grid nb-grid-2 nb-gap-4">
        <Input
          type="number"
          label="Max Source Files *"
          name="maxSourceFiles"
          value={formData.maxSourceFiles || ''}
          onChange={e => handleNumberChange('maxSourceFiles', e.target.value)}
          required
          min="1"
        />
        <Input
          type="number"
          label="Max File Size (MB) *"
          name="maxSourceFileSizeMB"
          value={formData.maxSourceFileSizeMB || ''}
          onChange={e => handleNumberChange('maxSourceFileSizeMB', e.target.value)}
          required
          min="1"
        />
      </div>
      <div className="nb-flex nb-flex-wrap nb-gap-4 nb-mb-4">
        <label className="nb-checkbox nb-flex nb-items-center nb-gap-2 nb-cursor-pointer">
          <input type="checkbox" name="includesColorGrading" checked={formData.includesColorGrading} onChange={handleChange} className="nb-sr-only" />
          <span className="nb-checkbox__box" style={{ width: '20px', height: '20px' }} />
          <span className="nb-checkbox__label">Includes Color Grading</span>
        </label>
        <label className="nb-checkbox nb-flex nb-items-center nb-gap-2 nb-cursor-pointer">
          <input type="checkbox" name="includesSoundDesign" checked={formData.includesSoundDesign} onChange={handleChange} className="nb-sr-only" />
          <span className="nb-checkbox__box" style={{ width: '20px', height: '20px' }} />
          <span className="nb-checkbox__label">Includes Sound Design</span>
        </label>
        <label className="nb-checkbox nb-flex nb-items-center nb-gap-2 nb-cursor-pointer">
          <input type="checkbox" name="includesMotionGraphics" checked={formData.includesMotionGraphics} onChange={handleChange} className="nb-sr-only" />
          <span className="nb-checkbox__box" style={{ width: '20px', height: '20px' }} />
          <span className="nb-checkbox__label">Includes Motion Graphics</span>
        </label>
        <label className="nb-checkbox nb-flex nb-items-center nb-gap-2 nb-cursor-pointer">
          <input type="checkbox" name="includesSubtitles" checked={formData.includesSubtitles} onChange={handleChange} className="nb-sr-only" />
          <span className="nb-checkbox__box" style={{ width: '20px', height: '20px' }} />
          <span className="nb-checkbox__label">Includes Subtitles</span>
        </label>
      </div>
      <div className="nb-flex nb-flex-wrap nb-gap-4 nb-mb-4">
        <label className="nb-checkbox nb-flex nb-items-center nb-gap-2 nb-cursor-pointer">
          <input type="checkbox" name="isActive" checked={formData.isActive !== false} onChange={handleChange} className="nb-sr-only" />
          <span className="nb-checkbox__box" style={{ width: '20px', height: '20px' }} />
          <span className="nb-checkbox__label">Active (visible to clients)</span>
        </label>
        <label className="nb-checkbox nb-flex nb-items-center nb-gap-2 nb-cursor-pointer">
          <input type="checkbox" name="isPopular" checked={formData.isPopular} onChange={handleChange} className="nb-sr-only" />
          <span className="nb-checkbox__box" style={{ width: '20px', height: '20px' }} />
          <span className="nb-checkbox__label">Popular (highlighted)</span>
        </label>
      </div>
      <Input
        type="number"
        label="Display Order"
        name="order"
        value={formData.order || 0}
        onChange={e => handleNumberChange('order', e.target.value)}
        min="0"
      />
    </>
  );
}

function AddonForm({ formData, onChange }: { formData: any; onChange: (data: any) => void }) {
  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
    const { name, value, type, checked } = e.target;
    onChange(prev => ({ ...prev, [name]: type === 'checkbox' ? checked : value }));
  };

  const handleNumberChange = (name: string, value: string) => {
    onChange(prev => ({ ...prev, [name]: parseInt(value) || 0 }));
  };

  return (
    <>
      <Input label="Name *" name="name" value={formData.name || ''} onChange={handleChange} required placeholder="e.g., Express Delivery (24h)" />
      <Textarea label="Description *" name="description" value={formData.description || ''} onChange={handleChange} rows={3} required />
      <div className="nb-grid nb-grid-2 nb-gap-4">
        <Input
          type="number"
          label="Price (INR) *"
          name="price"
          value={formData.price || ''}
          onChange={e => handleNumberChange('price', e.target.value)}
          required
          min="0"
        />
        <Input
          type="number"
          label="Delivery Time Change (days) *"
          name="deliveryTimeDaysAdditional"
          value={formData.deliveryTimeDaysAdditional || ''}
          onChange={e => handleNumberChange('deliveryTimeDaysAdditional', e.target.value)}
          required
          placeholder="e.g., -2 (reduces) or 1 (adds)"
        />
      </div>
      <div className="nb-flex nb-flex-wrap nb-gap-4 nb-mb-4">
        <label className="nb-checkbox nb-flex nb-items-center nb-gap-2 nb-cursor-pointer">
          <input type="checkbox" name="isActive" checked={formData.isActive !== false} onChange={handleChange} className="nb-sr-only" />
          <span className="nb-checkbox__box" style={{ width: '20px', height: '20px' }} />
          <span className="nb-checkbox__label">Active (visible to clients)</span>
        </label>
      </div>
    </>
  );
}

function getDefaultPackageForm(): Partial<ServicePackage> {
  return {
    name: '',
    description: '',
    shortDescription: '',
    price: 0,
    features: [],
    deliveryTimeDays: 3,
    revisionsIncluded: 1,
    videoLengthLimitSeconds: 60,
    maxSourceFiles: 10,
    maxSourceFileSizeMB: 500,
    includesColorGrading: false,
    includesSoundDesign: false,
    includesMotionGraphics: false,
    includesSubtitles: false,
    isActive: true,
    isPopular: false,
    order: 0,
  };
}

function getDefaultAddonForm(): Partial<AddonService> {
  return {
    name: '',
    description: '',
    price: 0,
    deliveryTimeDaysAdditional: 0,
    isActive: true,
  };
}

import React from 'react';
import { formatPrice } from '@shared/constants';
import type { ServicePackage, AddonService } from '@shared/types';