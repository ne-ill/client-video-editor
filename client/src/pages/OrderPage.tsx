/**
 * Order Page
 * Video Editor Platform - Multi-step Order Flow
 */

import React, { useState, useEffect, useCallback } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import {
  ArrowLeft,
  ArrowRight,
  CheckCircle,
  AlertCircle,
  Upload,
  X,
  Link as LinkIcon,
  FileText,
  Video,
  Image,
  Music,
  HelpCircle,
  CreditCard,
  Shield,
  Clock,
  HardDrive,
  Link2,
  Check,
  AlertTriangle,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useOrders } from '../context/OrderContext';
import { useNotifications } from '../context/NotificationContext';
import { Stepper } from '../components/ui/Stepper';
import { Button } from '../components/ui/Button';
import { Input } from '../components/ui/Input';
import { Textarea } from '../components/ui/Textarea';
import { Select } from '../components/ui/Select';
import { Checkbox } from '../components/ui/Checkbox';
import { Radio, RadioGroup } from '../components/ui/Radio';
import { Card } from '../components/ui/Card';
import { Badge } from '../components/ui/Badge';
import { Alert } from '../components/ui/Alert';
import { FileUpload } from '../components/ui/FileUpload';
import { Modal, ConfirmModal } from '../components/ui/Modal';
import { Skeleton } from '../components/ui/Skeleton';
import { formatPrice } from '@shared/constants';
import type { ServicePackage, AddonService, UploadedFile } from '@shared/types';
import { getDriveAuthUrl } from '../lib/googleDrive';
import { HardDrive, Link2, Check, AlertTriangle } from 'lucide-react';

const ORDER_STEPS = [
  { id: 'package', label: 'Package', description: 'Choose your editing package' },
  { id: 'details', label: 'Details', description: 'Describe your requirements' },
  { id: 'files', label: 'Upload', description: 'Upload your footage & assets' },
  { id: 'references', label: 'References', description: 'Add reference links (optional)' },
  { id: 'review', label: 'Review', description: 'Review and confirm order' },
  { id: 'payment', label: 'Payment', description: 'Complete secure payment' },
];

const REFERENCE_PLATFORMS = [
  { value: 'youtube', label: 'YouTube' },
  { value: 'vimeo', label: 'Vimeo' },
  { value: 'drive', label: 'Google Drive' },
  { value: 'dropbox', label: 'Dropbox' },
  { value: 'wetransfer', label: 'WeTransfer' },
  { value: 'other', label: 'Other' },
];

export function OrderPage() {
  const { packageId: urlPackageId } = useParams<{ packageId?: string }>();
  const navigate = useNavigate();
  const { user, loading: authLoading } = useAuth();
  const { packages, addons, createOrder, uploadOrderFiles } = useOrders();
  const { showSuccess, showError, showLoading, dismissToast } = useNotifications();

  const [currentStep, setCurrentStep] = useState(0);
  const [selectedPackage, setSelectedPackage] = useState<ServicePackage | null>(null);
  const [selectedAddons, setSelectedAddons] = useState<string[]>([]);
  const [requirements, setRequirements] = useState('');
  const [referenceLinks, setReferenceLinks] = useState<string[]>(['']);
  const [files, setFiles] = useState<UploadedFile[]>([]);
  const [agreedToTerms, setAgreedToTerms] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [showPaymentModal, setShowPaymentModal] = useState(false);
  const [paymentProcessing, setPaymentProcessing] = useState(false);
  const [driveConnected, setDriveConnected] = useState(false);

  // Check Google Drive connection status
  useEffect(() => {
    const checkDriveConnection = async () => {
      try {
        const { getFirestoreInstance } = await import('../lib/firebase');
        const { doc, getDoc } = await import('firebase/firestore');
        const db = getFirestoreInstance();
        const userDoc = await getDoc(doc(db, 'users', user!.uid));
        if (userDoc.exists()) {
          setDriveConnected(!!userDoc.data().driveTokens);
        }
      } catch (err) {
        console.error('Drive connection check failed:', err);
      }
    };
    if (user) checkDriveConnection();
  }, [user]);

  // Initialize package from URL or first available
  useEffect(() => {
    if (urlPackageId) {
      const pkg = packages.find(p => p.id === urlPackageId);
      if (pkg) setSelectedPackage(pkg);
    } else if (packages.length > 0 && !selectedPackage) {
      setSelectedPackage(packages[0]);
    }
  }, [urlPackageId, packages, selectedPackage]);

  // Redirect to login if not authenticated
  useEffect(() => {
    if (!authLoading && !user) {
      navigate('/login', { state: { from: '/order' + (urlPackageId ? `/${urlPackageId}` : '') }, replace: true });
    }
  }, [user, authLoading, navigate, urlPackageId]);

  const connectGoogleDrive = async () => {
    const authUrl = await getDriveAuthUrl();
    window.location.href = authUrl;
  };

  const packageIndex = selectedPackage ? ORDER_STEPS.findIndex(s => s.id === 'package') : -1;
  const maxStep = selectedPackage ? ORDER_STEPS.length - 1 : 0;

  const canProceed = () => {
    switch (currentStep) {
      case 0: return !!selectedPackage;
      case 1: return requirements.trim().length >= 50;
      case 2: return files.length > 0;
      case 3: return true; // Optional
      case 4: return agreedToTerms;
      case 5: return true;
      default: return false;
    }
  };

  const handleNext = () => {
    if (currentStep < maxStep && canProceed()) {
      setCurrentStep(prev => prev + 1);
    }
  };

  const handleBack = () => {
    setCurrentStep(prev => Math.max(0, prev - 1));
  };

  const handleSubmitOrder = async () => {
    if (!selectedPackage || !user) return;

    setSubmitting(true);
    const loadingToast = showLoading('Creating your order...');

    try {
      const order = await createOrder({
        packageId: selectedPackage.id,
        addonIds: selectedAddons,
        requirements: requirements.trim(),
        referenceLinks: referenceLinks.filter(l => l.trim()).filter(isValidUrl),
        files: files.map(f => f.file),
      });

      dismissToast(loadingToast);
      showSuccess('Order created successfully!');

      // Navigate to payment step
      setCurrentStep(5);
    } catch (error: any) {
      dismissToast(loadingToast);
      showError(error.message || 'Failed to create order');
    } finally {
      setSubmitting(false);
    }
  };

  const handlePaymentComplete = async () => {
    // In production, this would integrate with Razorpay
    // For now, simulate payment success
    setPaymentProcessing(true);
    const loadingToast = showLoading('Processing payment...');

    try {
      // Simulate payment processing
      await new Promise(resolve => setTimeout(resolve, 2000));

      dismissToast(loadingToast);
      showSuccess('Payment successful! Your order is confirmed.');

      // Navigate to success page
      navigate(`/order/success/${selectedPackage?.id}`, { replace: true });
    } catch (error) {
      dismissToast(loadingToast);
      showError('Payment failed. Please try again.');
    } finally {
      setPaymentProcessing(false);
    }
  };

  const subtotal = selectedPackage?.price || 0;
  const addonTotal = addons.filter(a => selectedAddons.includes(a.id)).reduce((sum, a) => sum + a.price, 0);
  const total = subtotal + addonTotal;

  if (authLoading) {
    return <div className="nb-flex nb-items-center nb-justify-center nb-min-h-[60vh]"><Skeleton variant="circle" width={48} height={48} /></div>;
  }

  if (!user) return null;

  return (
    <div className="nb-flex nb-flex-col nb-min-h-[calc(100vh-200px)]">
      {/* Progress Stepper */}
      <div className="nb-container nb-py-6">
        <Stepper
          steps={ORDER_STEPS.map((s, i) => ({
            ...s,
            status: i < currentStep ? 'completed' : i === currentStep ? 'active' : 'pending',
          }))}
          activeStep={ORDER_STEPS[currentStep].id}
          orientation="horizontal"
        />
      </div>

      {/* Order Form */}
      <main className="nb-flex-1 nb-container nb-py-4 nb-px-4">
        <div className="nb-grid nb-grid-1 nb-lg:grid-4 nb-gap-8">
          {/* Main Form */}
          <div className="nb-lg:col-span-3 nb-flex nb-flex-col">
            <form onSubmit={e => { e.preventDefault(); handleNext(); }}>
              {/* Step 1: Package Selection */}
              {currentStep === 0 && (
                <PackageSelectionStep
                  packages={packages}
                  selectedPackage={selectedPackage}
                  onSelect={setSelectedPackage}
                />
              )}

              {/* Step 2: Requirements */}
              {currentStep === 1 && (
                <RequirementsStep
                  requirements={requirements}
                  onChange={setRequirements}
                  selectedPackage={selectedPackage}
                />
              )}

              {/* Step 3: File Upload */}
              {currentStep === 2 && (
                <>
                  {!driveConnected && (
                    <Card accent="orange" className="nb-p-4 nb-mb-6 nb-flex nb-flex-col nb-sm:flex-row nb-sm:items-center nb-sm:justify-between nb-gap-4">
                      <div className="nb-flex nb-items-center nb-gap-3 nb-flex-1">
                        <AlertTriangle size={28} className="nb-text-warning" />
                        <div>
                          <p className="nb-font-bold">Google Drive Not Connected</p>
                          <p className="nb-text-muted nb-text-sm">You need to connect Google Drive to upload files. Files will be stored in your Google Drive.</p>
                        </div>
                      </div>
                      <Button variant="primary" size="sm" leftIcon={<HardDrive size={16} />} onClick={connectGoogleDrive}>
                        Connect Google Drive
                      </Button>
                    </Card>
                  )}
                  {driveConnected && (
                    <FileUploadStep
                      files={files}
                      onFilesChange={setFiles}
                      selectedPackage={selectedPackage}
                    />
                  )}
                </>
              )}

              {/* Step 4: References */}
              {currentStep === 3 && (
                <ReferencesStep
                  referenceLinks={referenceLinks}
                  onChange={setReferenceLinks}
                />
              )}

              {/* Step 5: Review */}
              {currentStep === 4 && (
                <ReviewStep
                  selectedPackage={selectedPackage}
                  selectedAddons={selectedAddons}
                  addons={addons}
                  requirements={requirements}
                  referenceLinks={referenceLinks}
                  files={files}
                  agreedToTerms={agreedToTerms}
                  onAgreedChange={setAgreedToTerms}
                  onAddonToggle={toggleAddon}
                />
              )}

              {/* Step 6: Payment */}
              {currentStep === 5 && (
                <PaymentStep
                  selectedPackage={selectedPackage}
                  selectedAddons={selectedAddons}
                  addons={addons}
                  total={total}
                  onComplete={handlePaymentComplete}
                  processing={paymentProcessing}
                />
              )}

              {/* Navigation Buttons */}
              <div className="nb-flex nb-items-center nb-justify-between nb-mt-8 nb-pt-6 nb-border-t" style={{ borderTopWidth: 'var(--nb-border-width)', borderTopColor: 'var(--nb-border)' }}>
                <Button
                  type="button"
                  variant="ghost"
                  onClick={handleBack}
                  disabled={currentStep === 0}
                  leftIcon={<ArrowLeft size={18} />}
                >
                  Back
                </Button>
                <div className="nb-flex nb-items-center nb-gap-3">
                  {currentStep < maxStep ? (
                    <Button
                      type="submit"
                      variant="primary"
                      rightIcon={<ArrowRight size={18} />}
                      disabled={!canProceed() || submitting}
                      loading={submitting}
                    >
                      {currentStep === maxStep - 1 ? 'Create Order' : 'Continue'}
                    </Button>
                  ) : currentStep === maxStep && (
                    <Button
                      type="button"
                      variant="primary"
                      rightIcon={<CreditCard size={18} />}
                      onClick={handlePaymentComplete}
                      disabled={paymentProcessing}
                      loading={paymentProcessing}
                    >
                      Pay Now
                    </Button>
                  )}
                </div>
              </div>
            </form>
          </div>

          {/* Order Summary Sidebar */}
          <div className="nb-lg:col-span-1">
            <OrderSummary
              selectedPackage={selectedPackage}
              selectedAddons={selectedAddons}
              addons={addons}
              subtotal={subtotal}
              addonTotal={addonTotal}
              total={total}
              onAddonToggle={toggleAddon}
            />
          </div>
        </div>
      </main>
    </div>
  );
}

function PackageSelectionStep({ packages, selectedPackage, onSelect }: {
  packages: ServicePackage[];
  selectedPackage: ServicePackage | null;
  onSelect: (pkg: ServicePackage) => void;
}) {
  return (
    <div className="nb-flex-1">
      <h2 className="nb-font-black nb-mb-2" style={{ fontSize: 'clamp(1.5rem, 4vw, 2rem)' }}>Choose Your Editing Package</h2>
      <p className="nb-text-muted nb-mb-6">Select the package that best fits your project needs. You can customize with add-ons later.</p>

      <div className="nb-grid nb-grid-1 nb-md:grid-2 nb-lg:grid-3 nb-gap-4 nb-mb-6">
        {packages.filter(p => p.isActive).map((pkg) => (
          <PackageOptionCard
            key={pkg.id}
            pkg={pkg}
            selected={selectedPackage?.id === pkg.id}
            onClick={() => onSelect(pkg)}
          />
        ))}
      </div>
    </div>
  );
}

function PackageOptionCard({ pkg, selected, onClick }: {
  pkg: ServicePackage;
  selected: boolean;
  onClick: () => void;
}) {
  return (
    <button
      type="button"
      className={`nb-card nb-h-full nb-flex nb-flex-col ${selected ? 'nb-ring-2 nb-ring-accent' : ''}`}
      onClick={onClick}
      style={{
        borderWidth: selected ? '4px' : 'var(--nb-border-width)',
        borderColor: selected ? 'var(--nb-accent)' : 'var(--nb-border)',
      }}
    >
      {pkg.isPopular && (
        <div className="nb-badge nb-badge--accent nb-self-start nb-mb-3">Most Popular</div>
      )}
      <h3 className="nb-font-black nb-mb-1">{pkg.name}</h3>
      <p className="nb-text-muted nb-text-sm nb-mb-3">{pkg.shortDescription}</p>
      <div className="nb-flex nb-items-baseline nb-gap-2 nb-mb-4">
        <span className="nb-font-black" style={{ fontSize: '2rem' }}>{formatPrice(pkg.price)}</span>
        <span className="nb-text-muted">one-time</span>
      </div>
      <ul className="nb-flex nb-flex-col nb-gap-2 nb-flex-1 nb-mb-4" style={{ listStyle: 'none', padding: 0 }}>
        {pkg.features.slice(0, 5).map((feature, i) => (
          <li key={i} className="nb-flex nb-items-center nb-gap-2 nb-text-sm">
            <CheckCircle size={16} className="nb-text-success nb-shrink-0" />
            {feature}
          </li>
        ))}
        {pkg.features.length > 5 && (
          <li className="nb-flex nb-items-center nb-gap-2 nb-text-sm nb-text-muted">
            <span>+{pkg.features.length - 5} more features</span>
          </li>
        )}
      </ul>
      <div className="nb-flex nb-items-center nb-justify-between nb-pt-3 nb-border-t" style={{ borderTopWidth: 'var(--nb-border-width)', borderTopColor: 'var(--nb-border)' }}>
        <span className="nb-text-xs nb-text-muted">{pkg.deliveryTimeDays} days delivery</span>
        {selected && <CheckCircle size={20} className="nb-text-accent" />}
      </div>
    </button>
  );
}

function RequirementsStep({ requirements, onChange, selectedPackage }: {
  requirements: string;
  onChange: (value: string) => void;
  selectedPackage: ServicePackage | null;
}) {
  return (
    <div className="nb-flex-1 nb-max-w-3xl">
      <h2 className="nb-font-black nb-mb-2" style={{ fontSize: 'clamp(1.5rem, 4vw, 2rem)' }}>Describe Your Vision</h2>
      <p className="nb-text-muted nb-mb-6">Tell us exactly what you want. The more detail you provide, the better we can match your vision.</p>

      <div className="nb-flex nb-flex-col nb-gap-6">
        <Textarea
          label="Project Requirements *"
          value={requirements}
          onChange={e => onChange(e.target.value)}
          placeholder="Describe your project in detail:
- What type of video is this? (Reel, YouTube, Wedding, etc.)
- What's the story or message?
- Preferred style/mood? (Cinematic, energetic, minimal, etc.)
- Specific editing techniques? (Fast cuts, slow motion, transitions, etc.)
- Color preferences? (Warm, cool, vibrant, muted, etc.)
- Any specific shots or moments to highlight?
- Text overlays, captions, or graphics needed?
- Music preferences? (Genre, mood, specific tracks if you have them)"
          rows={12}
          showCharCount
          maxLength={5000}
          required
        />

        {selectedPackage && (
          <Card accent="blue" className="nb-p-4">
            <h4 className="nb-font-bold nb-mb-3 nb-flex nb-items-center nb-gap-2">
              <HelpCircle size={20} /> Tips for Better Results
            </h4>
            <ul className="nb-flex nb-flex-col nb-gap-2 nb-text-sm nb-text-muted" style={{ listStyle: 'none', padding: 0 }}>
              <li className="nb-flex nb-items-start nb-gap-2"><span className="nb-text-accent">•</span> Share reference videos that match your desired style</li>
              <li className="nb-flex nb-items-start nb-gap-2"><span className="nb-text-accent">•</span> Mention specific timestamps in your footage for key moments</li>
              <li className="nb-flex nb-items-start nb-gap-2"><span className="nb-text-accent">•</span> Specify aspect ratio: 9:16 (Reels), 16:9 (YouTube), or both</li>
              <li className="nb-flex nb-items-start nb-gap-2"><span className="nb-text-accent">•</span> List any branding elements (logos, colors, fonts)</li>
              <li className="nb-flex nb-items-start nb-gap-2"><span className="nb-text-accent">•</span> Minimum 50 characters required</li>
            </ul>
          </Card>
        )}
      </div>
    </div>
  );
}

function FileUploadStep({ files, onFilesChange, selectedPackage }: {
  files: UploadedFile[];
  onFilesChange: (files: UploadedFile[]) => void;
  selectedPackage: ServicePackage | null;
}) {
  const maxFiles = selectedPackage?.maxSourceFiles || 10;
  const maxSizeMB = selectedPackage?.maxSourceFileSizeMB || 500;

  return (
    <div className="nb-flex-1 nb-max-w-3xl">
      <h2 className="nb-font-black nb-mb-2" style={{ fontSize: 'clamp(1.5rem, 4vw, 2rem)' }}>Upload Your Footage</h2>
      <p className="nb-text-muted nb-mb-6">
        Drag & drop or click to upload your raw footage, images, audio, and reference files.
        Max {maxFiles} files • {maxSizeMB}MB per file
      </p>

      <FileUpload
        accept={['video/*', 'image/*', 'audio/*', '.pdf']}
        maxFiles={maxFiles}
        maxSizeMB={maxSizeMB}
        multiple
        onFilesChange={onFilesChange}
        value={files}
        showPreview
      />

      {files.length > 0 && (
        <div className="nb-mt-6 nb-p-4 nb-bg-alt nb-rounded" style={{ border: 'var(--nb-border-width) solid var(--nb-border)' }}>
          <h4 className="nb-font-bold nb-mb-3 nb-flex nb-items-center nb-gap-2">
            <FileText size={20} /> Uploaded Files ({files.length}/{maxFiles})
          </h4>
          <div className="nb-grid nb-grid-2 nb-md:grid-3 nb-lg:grid-4 nb-gap-3">
            {files.map((file) => (
              <div key={file.id} className="nb-flex nb-flex-col nb-gap-1 nb-p-3 nb-bg-card nb-rounded nb-border" style={{ borderWidth: 'var(--nb-border-width)', borderColor: 'var(--nb-border)' }}>
                <div className="nb-flex nb-items-center nb-gap-2">
                  {file.type === 'video' && <Video size={18} className="nb-text-accent" />}
                  {file.type === 'image' && <Image size={18} className="nb-text-accent" />}
                  {file.type === 'audio' && <Music size={18} className="nb-text-accent" />}
                  {file.type === 'document' && <FileText size={18} className="nb-text-accent" />}
                  <span className="nb-text-xs nb-truncate nb-font-medium">{file.originalName}</span>
                </div>
                <span className="nb-text-xs nb-text-muted">{(file.file.size / 1024 / 1024).toFixed(1)} MB</span>
              </div>
            ))}
          </div>
        </div>
      )}

      <Alert variant="info" title="File Guidelines" className="nb-mt-6">
        <ul className="nb-flex nb-flex-col nb-gap-1 nb-text-sm nb-text-muted" style={{ listStyle: 'none', padding: 0 }}>
          <li className="nb-flex nb-items-start nb-gap-2"><span className="nb-text-accent">•</span> Videos: MP4, MOV, AVI, MKV, WebM (up to {maxSizeMB}MB)</li>
          <li className="nb-flex nb-items-start nb-gap-2"><span className="nb-text-accent">•</span> Images: JPG, PNG, WebP, HEIC (up to 50MB)</li>
          <li className="nb-flex nb-items-start nb-gap-2"><span className="nb-text-accent">•</span> Audio: MP3, WAV, AAC, M4A (up to 100MB)</li>
          <li className="nb-flex nb-items-start nb-gap-2"><span className="nb-text-accent">•</span> Documents: PDF for scripts/briefs</li>
          <li className="nb-flex nb-items-start nb-gap-2"><span className="nb-text-accent">•</span> Organize files in folders before uploading for easier management</li>
        </ul>
      </Alert>
    </div>
  );
}

function ReferencesStep({ referenceLinks, onChange }: {
  referenceLinks: string[];
  onChange: (links: string[]) => void;
}) {
  const handleLinkChange = (index: number, value: string) => {
    const newLinks = [...referenceLinks];
    newLinks[index] = value;
    onChange(newLinks);
  };

  const addLink = () => onChange([...referenceLinks, '']);
  const removeLink = (index: number) => onChange(referenceLinks.filter((_, i) => i !== index));

  return (
    <div className="nb-flex-1 nb-max-w-3xl">
      <h2 className="nb-font-black nb-mb-2" style={{ fontSize: 'clamp(1.5rem, 4vw, 2rem)' }}>Reference Videos (Optional)</h2>
      <p className="nb-text-muted nb-mb-6">
        Share links to videos that inspire your vision. This helps us understand your preferred style, pacing, and aesthetic.
      </p>

      <div className="nb-flex nb-flex-col nb-gap-4 nb-mb-6">
        {referenceLinks.map((link, index) => (
          <div key={index} className="nb-flex nb-gap-3">
            <Select
              value={getPlatform(link)}
              onChange={value => handleLinkChange(index, value ? `${value}://` : '')}
              options={[{ value: '', label: 'Platform' }, ...REFERENCE_PLATFORMS]}
              className="nb-w-40 nb-shrink-0"
            />
            <Input
              type="url"
              placeholder={`https://${getPlatform(link) || 'youtube.com'}/...`}
              value={link}
              onChange={e => handleLinkChange(index, e.target.value)}
              fullWidth
            />
            {referenceLinks.length > 1 && (
              <Button type="button" variant="ghost" size="sm" onClick={() => removeLink(index)} className="nb-shrink-0">
                <X size={18} />
              </Button>
            )}
          </div>
        ))}
        {referenceLinks.length < 5 && (
          <Button type="button" variant="ghost" onClick={addLink} leftIcon={<LinkIcon size={18} />}>
            Add Another Reference
          </Button>
        )}
      </div>

      <Card accent="green" className="nb-p-4">
        <h4 className="nb-font-bold nb-mb-2 nb-flex nb-items-center nb-gap-2">
          <LinkIcon size={20} /> Supported Platforms
        </h4>
        <div className="nb-flex nb-flex-wrap nb-gap-2">
          {REFERENCE_PLATFORMS.map(p => (
            <Badge key={p.value} variant="default" className="nb-text-xs">{p.label}</Badge>
          ))}
        </div>
      </Card>
    </div>
  );
}

function getPlatform(url: string): string {
  try {
    const u = new URL(url);
    if (u.hostname.includes('youtube') || u.hostname.includes('youtu.be')) return 'youtube';
    if (u.hostname.includes('vimeo')) return 'vimeo';
    if (u.hostname.includes('drive.google')) return 'drive';
    if (u.hostname.includes('dropbox')) return 'dropbox';
    if (u.hostname.includes('wetransfer')) return 'wetransfer';
  } catch {}
  return '';
}

function isValidUrl(url: string): boolean {
  try {
    new URL(url);
    return true;
  } catch {
    return false;
  }
}

function ReviewStep({
  selectedPackage,
  selectedAddons,
  addons,
  requirements,
  referenceLinks,
  files,
  agreedToTerms,
  onAgreedChange,
  onAddonToggle,
}: {
  selectedPackage: ServicePackage | null;
  selectedAddons: string[];
  addons: AddonService[];
  requirements: string;
  referenceLinks: string[];
  files: UploadedFile[];
  agreedToTerms: boolean;
  onAgreedChange: (value: boolean) => void;
  onAddonToggle: (id: string) => void;
}) {
  if (!selectedPackage) return null;

  const activeAddons = addons.filter(a => selectedAddons.includes(a.id));
  const validRefs = referenceLinks.filter(l => l.trim() && isValidUrl(l));
  const subtotal = selectedPackage.price + activeAddons.reduce((sum, a) => sum + a.price, 0);

  return (
    <div className="nb-flex-1 nb-max-w-3xl">
      <h2 className="nb-font-black nb-mb-2" style={{ fontSize: 'clamp(1.5rem, 4vw, 2rem)' }}>Review Your Order</h2>
      <p className="nb-text-muted nb-mb-6">Please review all details before confirming your order.</p>

      <div className="nb-flex nb-flex-col nb-gap-6">
        {/* Package Summary */}
        <Card accent="yellow" className="nb-p-4">
          <div className="nb-flex nb-items-start nb-justify-between nb-gap-4 nb-mb-3">
            <div>
              <h3 className="nb-font-black">{selectedPackage.name}</h3>
              <p className="nb-text-muted nb-text-sm">{selectedPackage.shortDescription}</p>
            </div>
            <span className="nb-font-black" style={{ fontSize: '1.5rem' }}>{formatPrice(selectedPackage.price)}</span>
          </div>
          <div className="nb-flex nb-flex-wrap nb-gap-1 nb-text-sm nb-text-muted">
            <Badge variant="default">{selectedPackage.deliveryTimeDays} days delivery</Badge>
            <Badge variant="default">{selectedPackage.revisionsIncluded} revisions</Badge>
            <Badge variant="default">{formatDuration(selectedPackage.videoLengthLimitSeconds)} max length</Badge>
          </div>
        </Card>

        {/* Add-ons */}
        {activeAddons.length > 0 && (
          <Card accent="blue" className="nb-p-4">
            <h4 className="nb-font-bold nb-mb-3">Add-on Services</h4>
            <div className="nb-flex nb-flex-col nb-gap-2">
              {activeAddons.map(addon => (
                <div key={addon.id} className="nb-flex nb-items-center nb-justify-between nb-p-2 nb-bg-alt nb-rounded" style={{ border: 'var(--nb-border-width) solid var(--nb-border)' }}>
                  <span>{addon.name}</span>
                  <span className="nb-font-bold">{formatPrice(addon.price)}</span>
                </div>
              ))}
            </div>
          </Card>
        )}

        {/* Requirements Preview */}
        <Card accent="green" className="nb-p-4">
          <h4 className="nb-font-bold nb-mb-2">Requirements</h4>
          <p className="nb-text-muted nb-line-clamp-3">{requirements}</p>
        </Card>

        {/* References */}
        {validRefs.length > 0 && (
          <Card accent="orange" className="nb-p-4">
            <h4 className="nb-font-bold nb-mb-2">Reference Links ({validRefs.length})</h4>
            <ul className="nb-flex nb-flex-col nb-gap-1" style={{ listStyle: 'none', padding: 0 }}>
              {validRefs.map((link, i) => (
                <li key={i} className="nb-flex nb-items-center nb-gap-2 nb-text-sm">
                  <LinkIcon size={16} className="nb-text-muted" />
                  <a href={link} target="_blank" rel="noopener noreferrer" className="nb-text-accent nb-truncate nb-flex-1">{link}</a>
                </li>
              ))}
            </ul>
          </Card>
        )}

        {/* Files */}
        {files.length > 0 && (
          <Card accent="purple" className="nb-p-4">
            <h4 className="nb-font-bold nb-mb-2">Uploaded Files ({files.length})</h4>
            <div className="nb-flex nb-flex-wrap nb-gap-2">
              {files.slice(0, 6).map(file => (
                <Badge key={file.id} variant="default" className="nb-text-xs">
                  {file.originalName} ({(file.file.size / 1024 / 1024).toFixed(1)} MB)
                </Badge>
              ))}
              {files.length > 6 && <Badge variant="default" className="nb-text-xs">+{files.length - 6} more</Badge>}
            </div>
          </Card>
        )}

        {/* Terms */}
        <Checkbox
          label="I agree to the Terms of Service and Privacy Policy"
          description="By placing this order, you confirm you have the rights to all uploaded content and agree to our revision policy."
          checked={agreedToTerms}
          onChange={onAgreedChange}
          required
        />

        {/* Total */}
        <div className="nb-card nb-card--pink nb-p-6 nb-text-center">
          <p className="nb-text-muted nb-mb-1">Order Total</p>
          <p className="nb-font-black" style={{ fontSize: '3rem' }}>{formatPrice(subtotal)}</p>
          <p className="nb-text-muted nb-text-sm nb-mt-2">Includes all packages, add-ons, and taxes</p>
        </div>
      </div>
    </div>
  );
}

function PaymentStep({
  selectedPackage,
  selectedAddons,
  addons,
  total,
  onComplete,
  processing,
}: {
  selectedPackage: ServicePackage | null;
  selectedAddons: string[];
  addons: AddonService[];
  total: number;
  onComplete: () => void;
  processing: boolean;
}) {
  if (!selectedPackage) return null;

  const activeAddons = addons.filter(a => selectedAddons.includes(a.id));

  return (
    <div className="nb-flex-1 nb-max-w-2xl nb-mx-auto nb-text-center">
      <div className="nb-card nb-card--green nb-p-8 nb-mb-6">
        <Shield size={64} className="nb-mx-auto nb-mb-4" style={{ color: 'var(--nb-green)' }} />
        <h2 className="nb-font-black nb-mb-2" style={{ fontSize: 'clamp(1.5rem, 4vw, 2.5rem)' }}>Secure Payment</h2>
        <p className="nb-text-muted nb-mb-4">Complete your payment securely via Razorpay. We accept UPI, cards, net banking, and wallets.</p>

        <div className="nb-flex nb-flex-wrap nb-items-center nb-justify-center nb-gap-3 nb-mb-6">
          <Badge variant="success"><Shield size={14} /> SSL Secured</Badge>
          <Badge variant="success"><CreditCard size={14} /> All Major Cards</Badge>
          <Badge variant="success"><Zap size={14} /> UPI & Net Banking</Badge>
          <Badge variant="success"><Clock size={14} /> Instant Confirmation</Badge>
        </div>

        <div className="nb-flex nb-flex-col nb-items-center nb-gap-2 nb-p-4 nb-bg-alt nb-rounded" style={{ border: 'var(--nb-border-width) solid var(--nb-border)' }}>
          <p className="nb-text-muted">Order Total</p>
          <p className="nb-font-black" style={{ fontSize: '2.5rem' }}>{formatPrice(total)}</p>
        </div>
      </div>

      <Button
        size="xl"
        variant="primary"
        fullWidth
        onClick={onComplete}
        disabled={processing}
        loading={processing}
        leftIcon={<CreditCard size={24} />}
      >
        {processing ? 'Processing Payment...' : `Pay ${formatPrice(total)} Securely`}
      </Button>

      <p className="nb-text-xs nb-text-muted nb-mt-4 nb-max-w-sm nb-mx-auto">
        By clicking pay, you agree to our Terms of Service. Your payment is processed securely by Razorpay. We never store your card details.
      </p>
    </div>
  );
}

function OrderSummary({
  selectedPackage,
  selectedAddons,
  addons,
  subtotal,
  addonTotal,
  total,
  onAddonToggle,
}: {
  selectedPackage: ServicePackage | null;
  selectedAddons: string[];
  addons: AddonService[];
  subtotal: number;
  addonTotal: number;
  total: number;
  onAddonToggle: (id: string) => void;
}) {
  if (!selectedPackage) {
    return (
      <Card accent="yellow" className="nb-sticky nb-top-24">
        <h3 className="nb-font-black nb-mb-4">Order Summary</h3>
        <p className="nb-text-muted">Select a package to see pricing</p>
      </Card>
    );
  }

  const activeAddons = addons.filter(a => selectedAddons.includes(a.id));

  return (
    <Card accent="yellow" className="nb-sticky nb-top-24">
      <h3 className="nb-font-black nb-mb-4">Order Summary</h3>

      <div className="nb-space-y-4 nb-mb-4">
        <div className="nb-flex nb-items-center nb-justify-between">
          <div className="nb-flex nb-items-center nb-gap-3">
            <div className="nb-flex nb-items-center nb-justify-center nb-rounded" style={{ width: '40px', height: '40px', backgroundColor: 'var(--nb-accent)', color: 'var(--nb-accent-text)' }}>
              <span className="nb-font-black">{selectedPackage.name.charAt(0)}</span>
            </div>
            <div>
              <p className="nb-font-medium">{selectedPackage.name}</p>
              <p className="nb-text-xs nb-text-muted">{selectedPackage.deliveryTimeDays} days • {selectedPackage.revisionsIncluded} revisions</p>
            </div>
          </div>
          <span className="nb-font-bold">{formatPrice(selectedPackage.price)}</span>
        </div>

        {activeAddons.length > 0 && (
          <div className="nb-border-t nb-pt-4" style={{ borderTopWidth: 'var(--nb-border-width)', borderTopColor: 'var(--nb-border)' }}>
            <p className="nb-font-bold nb-text-sm nb-uppercase nb-track-wide nb-text-muted nb-mb-3">Add-ons</p>
            <div className="nb-flex nb-flex-col nb-gap-2">
              {activeAddons.map(addon => (
                <div key={addon.id} className="nb-flex nb-items-center nb-justify-between nb-text-sm">
                  <label className="nb-flex nb-items-center nb-gap-2 nb-cursor-pointer nb-flex-1">
                    <input
                      type="checkbox"
                      checked={true}
                      onChange={() => onAddonToggle(addon.id)}
                      className="nb-sr-only"
                    />
                    <span className="nb-checkbox__box" style={{ width: '16px', height: '16px' }} />
                    <span>{addon.name}</span>
                  </label>
                  <span className="nb-font-medium">{formatPrice(addon.price)}</span>
                </div>
              ))}
            </div>
          </div>
        )}

        <div className="nb-border-t nb-pt-4 nb-flex nb-items-center nb-justify-between" style={{ borderTopWidth: 'var(--nb-border-width)', borderTopColor: 'var(--nb-border)' }}>
          <span className="nb-font-bold">Subtotal</span>
          <span className="nb-font-bold">{formatPrice(subtotal + addonTotal)}</span>
        </div>
      </div>

      <div className="nb-border-t nb-pt-4 nb-flex nb-items-center nb-justify-between nb-text-lg" style={{ borderTopWidth: 'calc(var(--nb-border-width) * 2)', borderTopColor: 'var(--nb-border)' }}>
        <span className="nb-font-black">Total</span>
        <span className="nb-font-black" style={{ fontSize: '1.5rem', color: 'var(--nb-accent)' }}>{formatPrice(total)}</span>
      </div>

      <p className="nb-text-xs nb-text-muted nb-mt-4 nb-text-center">Includes all taxes. No hidden fees.</p>
    </Card>
  );
}

function toggleAddon(id: string, selectedAddons: string[], setSelectedAddons: React.Dispatch<React.SetStateAction<string[]>>) {
  setSelectedAddons(prev => prev.includes(id) ? prev.filter(a => a !== id) : [...prev, id]);
}

function formatDuration(seconds: number): string {
  if (seconds < 60) return `${seconds}s`;
  const mins = Math.floor(seconds / 60);
  if (mins < 60) return `${mins}m`;
  const hours = Math.floor(mins / 60);
  return `${hours}h ${mins % 60}m`;
}

function formatPrice(paise: number): string {
  const rupees = paise / 100;
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  }).format(rupees);
}