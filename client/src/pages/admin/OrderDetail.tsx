/**
 * Admin Order Detail Page
 * Video Editor Platform - Manage individual order
 */

import React, { useEffect, useState } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { ArrowLeft, MessageSquare, Download, Upload, ExternalLink, CheckCircle, AlertCircle, Clock, Calendar, Video, Image, Music, FileText, Shield, Loader2, X, Plus, Save, Trash2 } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useOrders } from '../../context/OrderContext';
import { useNotifications } from '../../context/NotificationContext';
import { PageHeader } from '../../components/ui/PageHeader';
import { Button } from '../../components/ui/Button';
import { Card } from '../../components/ui/Card';
import { Badge } from '../../components/ui/Badge';
import { Progress } from '../../components/ui/Progress';
import { Alert } from '../../components/ui/Alert';
import { Modal } from '../../components/ui/Modal';
import { Input } from '../../components/ui/Input';
import { Textarea } from '../../components/ui/Textarea';
import { Select } from '../../components/ui/Select';
import { FileUpload } from '../../components/ui/FileUpload';
import { formatPrice, formatDate, ORDER_STATUS_DISPLAY, ORDER_STATUS_COLORS } from '@shared/constants';
import type { Order, OrderStatus, DeliveryFile, DeliveryLink, UploadedFile } from '@shared/types';

const STATUS_OPTIONS: { value: OrderStatus; label: string }[] = [
  { value: 'pending', label: 'Pending Payment' },
  { value: 'payment_pending', label: 'Payment Processing' },
  { value: 'paid', label: 'Confirmed & Queued' },
  { value: 'in_review', label: 'Under Review' },
  { value: 'in_progress', label: 'Editing in Progress' },
  { value: 'review_ready', label: 'Ready for Review' },
  { value: 'revision_requested', label: 'Revision Requested' },
  { value: 'revision_in_progress', label: 'Revision in Progress' },
  { value: 'completed', label: 'Completed' },
  { value: 'delivered', label: 'Delivered' },
  { value: 'cancelled', label: 'Cancelled' },
  { value: 'refunded', label: 'Refunded' },
];

export function AdminOrderDetail() {
  const { orderId } = useParams<{ orderId: string }>();
  const navigate = useNavigate();
  const { isAdmin } = useAuth();
  const { orders, refreshOrders, updateOrderStatus, addOrderMessage, addDeliveryFiles, addDeliveryLinks } = useOrders();
  const { showSuccess, showError, showLoading, dismissToast } = useNotifications();

  const [order, setOrder] = useState<Order | null>(null);
  const [loading, setLoading] = useState(true);
  const [messages, setMessages] = useState<any[]>([]);
  const [newMessage, setNewMessage] = useState('');
  const [selectedStatus, setSelectedStatus] = useState<OrderStatus>('pending');
  const [showDeliveryModal, setShowDeliveryModal] = useState(false);
  const [showLinkModal, setShowLinkModal] = useState(false);
  const [deliveryFiles, setDeliveryFiles] = useState<File[]>([]);
  const [deliveryLinks, setDeliveryLinks] = useState<string[]>(['']);
  const [linkLabels, setLinkLabels] = useState<string[]>(['']);
  const [uploading, setUploading] = useState(false);

  useEffect(() => {
    const loadOrder = async () => {
      if (!orderId) {
        navigate('/admin/orders', { replace: true });
        return;
      }

      try {
        await refreshOrders();
        const foundOrder = orders.find(o => o.id === orderId || o.orderNumber === orderId);

        if (foundOrder) {
          setOrder(foundOrder);
          setSelectedStatus(foundOrder.status);
        } else {
          showError('Order not found');
          navigate('/admin/orders', { replace: true });
        }
      } catch (error) {
        console.error('Failed to load order:', error);
        showError('Failed to load order details');
      } finally {
        setLoading(false);
      }
    };

    loadOrder();
  }, [orderId, orders, refreshOrders, navigate, showError]);

  const handleStatusChange = async (newStatus: OrderStatus) => {
    if (!order) return;

    const loadingToast = showLoading(`Updating status to ${newStatus}...`);

    try {
      await updateOrderStatus(order.id, newStatus);
      setSelectedStatus(newStatus);
      setOrder(prev => prev ? { ...prev, status: newStatus } : null);
      dismissToast(loadingToast);
      showSuccess(`Status updated to ${newStatus}`);
    } catch (error: any) {
      dismissToast(loadingToast);
      showError(error.message || 'Failed to update status');
      setSelectedStatus(order.status);
    }
  };

  const handleSendMessage = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newMessage.trim() || !order) return;

    try {
      await addOrderMessage(order.id, newMessage.trim());
      setMessages(prev => [...prev, {
        id: Date.now().toString(),
        senderName: 'Admin',
        senderRole: 'admin',
        content: newMessage.trim(),
        createdAt: new Date(),
        type: 'text',
      }]);
      setNewMessage('');
    } catch (error) {
      showError('Failed to send message');
    }
  };

  const handleDeliveryFilesChange = (files: File[]) => {
    setDeliveryFiles(files);
  };

  const handleAddDeliveryFiles = async () => {
    if (!order || deliveryFiles.length === 0) return;

    setUploading(true);
    const loadingToast = showLoading('Uploading delivery files...');

    try {
      // In production, upload to Google Drive
      // For now, simulate
      await new Promise(r => setTimeout(r, 2000));

      const newFiles: DeliveryFile[] = deliveryFiles.map((file, index) => ({
        id: `delivery-${Date.now()}-${index}`,
        fileName: file.name,
        mimeType: file.type,
        size: file.size,
        url: '', // Would be Google Drive URL
        version: (order.deliveryFiles.length || 0) + index + 1,
        uploadedAt: new Date(),
        uploadedBy: 'admin',
      }));

      await addDeliveryFiles(order.id, newFiles);
      dismissToast(loadingToast);
      showSuccess(`${deliveryFiles.length} file(s) uploaded for delivery`);
      setShowDeliveryModal(false);
      setDeliveryFiles([]);
      setOrder(prev => prev ? { ...prev, deliveryFiles: [...prev.deliveryFiles, ...newFiles] } : null);
    } catch (error) {
      dismissToast(loadingToast);
      showError('Failed to upload delivery files');
    } finally {
      setUploading(false);
    }
  };

  const handleAddDeliveryLinks = async () => {
    if (!order) return;

    const validLinks = deliveryLinks.map((url, index) => ({
      url,
      label: linkLabels[index] || `Delivery Link ${index + 1}`,
    })).filter(l => l.url.trim());

    if (validLinks.length === 0) return;

    try {
      const newLinks: DeliveryLink[] = validLinks.map(link => ({
        id: `link-${Date.now()}`,
        label: link.label,
        url: link.url,
        addedAt: new Date(),
        addedBy: 'admin',
      }));

      await addDeliveryLinks(order.id, newLinks);
      showSuccess(`${validLinks.length} link(s) added for delivery`);
      setShowLinkModal(false);
      setDeliveryLinks(['']);
      setLinkLabels(['']);
      setOrder(prev => prev ? { ...prev, deliveryLinks: [...prev.deliveryLinks, ...newLinks] } : null);
    } catch (error) {
      showError('Failed to add delivery links');
    }
  };

  const getStatusColor = (status: string) => {
    const colors: Record<string, string> = {
      success: 'var(--nb-success)',
      warning: 'var(--nb-warning)',
      info: 'var(--nb-info)',
      error: 'var(--nb-error)',
      default: 'var(--nb-text)',
    };
    return colors[ORDER_STATUS_COLORS[status as any]] || colors.default;
  };

  if (loading) {
    return (
      <div className="nb-container nb-py-8">
        <div className="nb-flex nb-items-center nb-justify-center nb-gap-3">
          <div className="nb-w-10 nb-h-10 nb-border-3 nb-rounded-full" style={{
            borderColor: 'var(--nb-border)',
            borderRightColor: 'transparent',
            borderTopColor: 'transparent',
            animation: 'nb-spin 1s linear infinite',
          }} />
          <span className="nb-font-medium">Loading order...</span>
        </div>
        <style jsx>{`
          @keyframes nb-spin {
            to { transform: rotate(360deg); }
          }
        `}</style>
      </div>
    );
  }

  if (!order) return null;

  const statusDisplay = ORDER_STATUS_DISPLAY[order.status as keyof typeof ORDER_STATUS_DISPLAY] || order.status;
  const statusColor = ORDER_STATUS_COLORS[order.status as keyof typeof ORDER_STATUS_COLORS] || 'default';

  // Progress steps
  const progressSteps = [
    { id: 'created', label: 'Order Placed', completed: true },
    { id: 'paid', label: 'Payment Confirmed', completed: ['paid', 'in_review', 'in_progress', 'review_ready', 'revision_requested', 'revision_in_progress', 'completed', 'delivered'].includes(order.status) },
    { id: 'review', label: 'Under Review', completed: ['in_review', 'in_progress', 'review_ready', 'revision_requested', 'revision_in_progress', 'completed', 'delivered'].includes(order.status) },
    { id: 'editing', label: 'Editing in Progress', completed: ['in_progress', 'review_ready', 'revision_requested', 'revision_in_progress', 'completed', 'delivered'].includes(order.status) },
    { id: 'review_ready', label: 'Ready for Review', completed: ['review_ready', 'revision_requested', 'revision_in_progress', 'completed', 'delivered'].includes(order.status) },
    { id: 'completed', label: 'Completed', completed: ['completed', 'delivered'].includes(order.status) },
  ];

  const completedSteps = progressSteps.filter(s => s.completed).length;
  const progressPercent = (completedSteps / progressSteps.length) * 100;

  return (
    <div className="nb-flex nb-flex-col nb-min-h-[calc(100vh-200px)]">
      <PageHeader
        title="Order Details"
        subtitle={order.orderNumber}
        breadcrumbs={[{ label: 'Admin', href: '/admin/dashboard' }, { label: 'Orders', href: '/admin/orders' }, { label: 'Order Details' }]}
        actions={
          <Link to="/admin/orders">
            <Button variant="ghost" leftIcon={<ArrowLeft size={18} />}>Back to Orders</Button>
          </Link>
        }
      />

      <main className="nb-flex-1 nb-container nb-py-4">
        <div className="nb-grid nb-grid-1 nb-lg:grid-3 nb-gap-8">
          {/* Main Content */}
          <div className="nb-lg:col-span-2 nb-flex nb-flex-col nb-gap-6">
            {/* Status & Progress */}
            <Card accent="blue" className="nb-p-6">
              <div className="nb-flex nb-items-center nb-justify-between nb-mb-4">
                <h3 className="nb-font-black">Order Progress</h3>
                <Badge variant={statusColor as any} className="nb-text-sm">{statusDisplay}</Badge>
              </div>
              <Progress value={progressPercent} max={100} showLabel label={`Step ${completedSteps} of ${progressSteps.length}`} size="lg" variant="success" className="nb-mb-6" />
              <div className="nb-flex nb-flex-col nb-gap-3">
                {progressSteps.map((step, index) => (
                  <div key={step.id} className="nb-flex nb-items-center nb-gap-4">
                    <div className={`nb-flex nb-items-center nb-justify-center nb-rounded-full nb-flex-shrink-0 ${step.completed ? '' : 'nb-border'}`} style={{
                      width: '32px',
                      height: '32px',
                      borderWidth: 'var(--nb-border-width)',
                      borderColor: step.completed ? 'var(--nb-success)' : 'var(--nb-border)',
                      backgroundColor: step.completed ? 'var(--nb-success)' : 'var(--nb-bg-card)',
                      color: step.completed ? '#fff' : 'var(--nb-text-muted)',
                      boxShadow: step.completed ? '2px 2px 0 var(--nb-shadow)' : 'none',
                    }}>
                      {step.completed && <CheckCircle size={16} />}
                      {!step.completed && <span className="nb-font-black nb-text-sm">{index + 1}</span>}
                    </div>
                    <div className="nb-flex-1">
                      <p className={`nb-font-medium ${step.completed ? 'nb-text-success' : 'nb-text-muted'}`}>{step.label}</p>
                    </div>
                    {step.completed && <CheckCircle size={20} className="nb-text-success" />}
                  </div>
                ))}
              </div>
            </Card>

            {/* Status Management */}
            <Card accent="yellow" className="nb-p-6">
              <h3 className="nb-font-black nb-mb-4">Update Status</h3>
              <div className="nb-flex nb-items-center nb-gap-3 nb-mb-4">
                <Select
                  value={selectedStatus}
                  onChange={setSelectedStatus}
                  options={STATUS_OPTIONS}
                  className="nb-flex-1 nb-max-w-md"
                />
                <Button
                  variant="primary"
                  onClick={() => handleStatusChange(selectedStatus)}
                  disabled={selectedStatus === order.status}
                >
                  Update Status
                </Button>
              </div>
              <p className="nb-text-muted nb-text-sm">Current: <strong>{ORDER_STATUS_DISPLAY[order.status as keyof typeof ORDER_STATUS_DISPLAY] || order.status}</strong></p>
            </Card>

            {/* Order Details */}
            <Card accent="yellow" className="nb-p-6">
              <h3 className="nb-font-black nb-mb-4">Order Details</h3>
              <div className="nb-grid nb-grid-2 nb-gap-4 nb-mb-6">
                <DetailRow label="Order Number" value={order.orderNumber} />
                <DetailRow label="Package" value={order.packageName} />
                <DetailRow label="Status" value={<Badge variant={statusColor as any} className="nb-text-sm">{statusDisplay}</Badge>} />
                <DetailRow label="Total Paid" value={formatPrice(order.total)} />
                <DetailRow label="Client" value={order.clientName} />
                <DetailRow label="Email" value={order.clientEmail} />
                <DetailRow label="Date" value={formatDate(order.createdAt)} />
                <DetailRow label="Est. Delivery" value={order.completedAt ? formatDate(order.completedAt) : `${order.deliveryTimeDays || 5} business days`} />
              </div>

              {order.addonNames.length > 0 && (
                <div className="nb-border-t nb-pt-4" style={{ borderTopWidth: 'var(--nb-border-width)', borderTopColor: 'var(--nb-border)' }}>
                  <h4 className="nb-font-bold nb-mb-3">Add-ons Included</h4>
                  <div className="nb-flex nb-flex-wrap nb-gap-2">
                    {order.addonNames.map((name, i) => (
                      <Badge key={i} variant="default" className="nb-text-xs">{name} <span className="nb-text-muted">({formatPrice(order.addonPrices[i])})</span></Badge>
                    ))}
                  </div>
                </div>
              )}

              <div className="nb-border-t nb-pt-4" style={{ borderTopWidth: 'var(--nb-border-width)', borderTopColor: 'var(--nb-border)' }}>
                <h4 className="nb-font-bold nb-mb-3">Client Requirements</h4>
                <p className="nb-text-muted nb-line-clamp-3">{order.requirements}</p>
              </div>
            </Card>

            {/* Uploaded Files */}
            {order.uploadedFiles.length > 0 && (
              <Card accent="purple" className="nb-p-6">
                <h3 className="nb-font-black nb-mb-4">Client Files ({order.uploadedFiles.length})</h3>
                <div className="nb-grid nb-grid-2 nb-md:grid-3 nb-lg:grid-4 nb-gap-3">
                  {order.uploadedFiles.map((file) => (
                    <FilePreviewCard key={file.id} file={file} />
                  ))}
                </div>
              </Card>
            )}

            {/* Delivery Management */}
            <Card accent="green" className="nb-p-6">
              <h3 className="nb-font-black nb-mb-4">Delivery Management</h3>

              <div className="nb-flex nb-flex-wrap nb-gap-3 nb-mb-6">
                <Button variant="secondary" leftIcon={<Upload size={18} />} onClick={() => setShowDeliveryModal(true)}>
                  Upload Files
                </Button>
                <Button variant="ghost" leftIcon={<Plus size={18} />} onClick={() => setShowLinkModal(true)}>
                  Add Link
                </Button>
              </div>

              {order.deliveryFiles.length > 0 && (
                <div className="nb-mb-6">
                  <h4 className="nb-font-bold nb-mb-3">Uploaded Files ({order.deliveryFiles.length})</h4>
                  <div className="nb-flex nb-flex-col nb-gap-3">
                    {order.deliveryFiles.map((file) => (
                      <DeliveryFileCard key={file.id} file={file} />
                    ))}
                  </div>
                </div>
              )}

              {order.deliveryLinks.length > 0 && (
                <div>
                  <h4 className="nb-font-bold nb-mb-3">Delivery Links ({order.deliveryLinks.length})</h4>
                  <div className="nb-flex nb-flex-wrap nb-gap-3">
                    {order.deliveryLinks.map((link) => (
                      <a key={link.id} href={link.url} target="_blank" rel="noopener noreferrer" className="nb-btn nb-btn--secondary nb-flex nb-items-center nb-gap-2">
                        <ExternalLink size={18} /> {link.label}
                      </a>
                    ))}
                  </div>
                </div>
              )}

              {order.deliveryFiles.length === 0 && order.deliveryLinks.length === 0 && (
                <p className="nb-text-muted nb-text-center nb-py-8">No delivery files or links added yet.</p>
              )}
            </Card>

            {/* Communication */}
            <Card accent="pink" className="nb-p-6">
              <h3 className="nb-font-black nb-mb-4">Communication</h3>
              <p className="nb-text-muted nb-mb-4">Communicate with the client about this order.</p>
              <MessageChat orderId={order.id} />
            </Card>
          </div>

          {/* Sidebar */}
          <div className="nb-lg:col-span-1">
            <AdminOrderSummaryCard order={order} />

            <Card accent="blue" className="nb-p-4 nb-mt-4">
              <h4 className="nb-font-bold nb-mb-3 nb-flex nb-items-center nb-gap-2">
                <MessageSquare size={20} /> Quick Actions
              </h4>
              <div className="nb-flex nb-flex-col nb-gap-2">
                <Button variant="secondary" fullWidth leftIcon={<Upload size={18} />} onClick={() => setShowDeliveryModal(true)}>
                  Upload Delivery Files
                </Button>
                <Button variant="ghost" fullWidth leftIcon={<Plus size={18} />} onClick={() => setShowLinkModal(true)}>
                  Add Delivery Link
                </Button>
                <Button variant="ghost" fullWidth leftIcon={<MessageSquare size={18} />}>
                  Message Client
                </Button>
              </div>
            </Card>
          </div>
        </div>
      </main>

      {/* Modals */}
      <Modal
        isOpen={showDeliveryModal}
        onClose={() => setShowDeliveryModal(false)}
        title="Upload Delivery Files"
        size="lg"
      >
        <div className="nb-flex nb-flex-col nb-gap-4">
          <p className="nb-text-muted">Upload final delivery files for the client. Files will be shared via Google Drive.</p>
          <FileUpload
            accept={['video/*', 'image/*', 'audio/*', '.pdf']}
            maxFiles={10}
            maxSizeMB={2000}
            multiple
            onFilesChange={handleDeliveryFilesChange}
            value={deliveryFiles}
            showPreview
          />
          <div className="nb-flex nb-justify-end nb-gap-3 nb-pt-4 nb-border-t" style={{ borderTopWidth: 'var(--nb-border-width)', borderTopColor: 'var(--nb-border)' }}>
            <Button variant="ghost" onClick={() => setShowDeliveryModal(false)}>Cancel</Button>
            <Button variant="primary" onClick={handleAddDeliveryFiles} disabled={deliveryFiles.length === 0 || uploading} loading={uploading}>
              {uploading ? 'Uploading...' : `Upload ${deliveryFiles.length} File(s)`}
            </Button>
          </div>
        </div>
      </Modal>

      <Modal
        isOpen={showLinkModal}
        onClose={() => setShowLinkModal(false)}
        title="Add Delivery Links"
        size="md"
      >
        <div className="nb-flex nb-flex-col nb-gap-4">
          <p className="nb-text-muted">Add Google Drive, WeTransfer, Vimeo, or other delivery links.</p>
          <div className="nb-flex nb-flex-col nb-gap-3">
            {deliveryLinks.map((link, index) => (
              <div key={index} className="nb-flex nb-gap-2">
                <Input
                  type="url"
                  placeholder={`https://drive.google.com/...`}
                  value={link}
                  onChange={e => {
                    const newLinks = [...deliveryLinks];
                    newLinks[index] = e.target.value;
                    setDeliveryLinks(newLinks);
                  }}
                  fullWidth
                  label="Link URL"
                />
                <Input
                  placeholder="Google Drive / WeTransfer / Vimeo"
                  value={linkLabels[index]}
                  onChange={e => {
                    const newLabels = [...linkLabels];
                    newLabels[index] = e.target.value;
                    setLinkLabels(newLabels);
                  }}
                  fullWidth
                  label="Label"
                />
                {deliveryLinks.length > 1 && (
                  <Button type="button" variant="ghost" size="sm" onClick={() => {
                    setDeliveryLinks(deliveryLinks.filter((_, i) => i !== index));
                    setLinkLabels(linkLabels.filter((_, i) => i !== index));
                  }}>
                    <X size={18} />
                  </Button>
                )}
              </div>
            ))}
            {deliveryLinks.length < 5 && (
              <Button type="button" variant="ghost" onClick={() => {
                setDeliveryLinks([...deliveryLinks, '']);
                setLinkLabels([...linkLabels, '']);
              }} leftIcon={<Plus size={18} />}>
                Add Another Link
              </Button>
            )}
          </div>
          <div className="nb-flex nb-justify-end nb-gap-3 nb-pt-4 nb-border-t" style={{ borderTopWidth: 'var(--nb-border-width)', borderTopColor: 'var(--nb-border)' }}>
            <Button variant="ghost" onClick={() => setShowLinkModal(false)}>Cancel</Button>
            <Button variant="primary" onClick={handleAddDeliveryLinks} disabled={deliveryLinks.every(l => !l.trim())}>
              Add Link(s)
            </Button>
          </div>
        </div>
      </Modal>
    </div>
  );
}

function DetailRow({ label, value }: { label: string; value: React.ReactNode }) {
  return (
    <div className="nb-flex nb-flex-col nb-gap-1 nb-p-3 nb-bg-alt nb-rounded" style={{ border: 'var(--nb-border-width) solid var(--nb-border)' }}>
      <span className="nb-text-xs nb-text-muted nb-uppercase nb-track-wide">{label}</span>
      <span className="nb-font-medium">{value}</span>
    </div>
  );
}

function FilePreviewCard({ file }: { file: any }) {
  const isVideo = file.type === 'video';
  const isImage = file.type === 'image';

  return (
    <div className="nb-relative nb-aspect-video nb-rounded nb-overflow-hidden nb-bg-card nb-border" style={{ borderWidth: 'var(--nb-border-width)', borderColor: 'var(--nb-border)' }}>
      {file.thumbnailUrl ? (
        <img src={file.thumbnailUrl} alt={file.originalName} className="nb-w-full nb-h-full nb-object-cover" />
      ) : (
        <div className="nb-flex nb-items-center nb-justify-center nb-h-full nb-text-muted">
          {isVideo ? <span>🎬</span> : isImage ? <span>🖼️</span> : <span>📄</span>}
        </div>
      )}
      <div className="nb-absolute nb-bottom-0 nb-left-0 nb-right-0 nb-p-2 nb-bg-black/70 nb-text-white nb-text-xs nb-truncate">
        {file.originalName}
      </div>
    </div>
  );
}

function DeliveryFileCard({ file }: { file: any }) {
  return (
    <div className="nb-flex nb-items-center nb-justify-between nb-p-4 nb-bg-alt nb-rounded nb-border" style={{ borderWidth: 'var(--nb-border-width)', borderColor: 'var(--nb-border)' }}>
      <div className="nb-flex nb-items-center nb-gap-3">
        <div className="nb-flex nb-items-center nb-justify-center nb-rounded" style={{ width: '48px', height: '48px', backgroundColor: 'var(--nb-green)', color: '#fff' }}>
          <CheckCircle size={24} />
        </div>
        <div>
          <p className="nb-font-medium">{file.fileName}</p>
          <p className="nb-text-xs nb-text-muted">Version {file.version} • {(file.size / 1024 / 1024).toFixed(1)} MB</p>
        </div>
      </div>
      <a href={file.url} target="_blank" rel="noopener noreferrer" className="nb-btn nb-btn--primary nb-btn--sm">
        <Download size={16} /> Download
      </a>
    </div>
  );
}

function MessageChat({ orderId }: { orderId: string }) {
  const [messages, setMessages] = useState<any[]>([]);
  const [newMessage, setNewMessage] = useState('');
  const [sending, setSending] = useState(false);

  useEffect(() => {
    setMessages([
      { id: '1', senderName: 'System', senderRole: 'system', content: 'Order created. Awaiting payment.', createdAt: new Date(), type: 'system' },
      { id: '2', senderName: 'Admin', senderRole: 'admin', content: 'Payment confirmed! I\'ll review your requirements and start editing.', createdAt: new Date(Date.now() + 1000 * 60 * 10), type: 'text' },
    ]);
  }, [orderId]);

  const handleSend = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newMessage.trim() || sending) return;

    setSending(true);
    await new Promise(r => setTimeout(r, 500));
    setMessages(prev => [...prev, {
      id: Date.now().toString(),
      senderName: 'Admin',
      senderRole: 'admin',
      content: newMessage.trim(),
      createdAt: new Date(),
      type: 'text',
    }]);
    setNewMessage('');
    setSending(false);
  };

  return (
    <div className="nb-flex nb-flex-col nb-h-[400px]">
      <div className="nb-flex-1 nb-overflow-y-auto nb-flex nb-flex-col nb-gap-3 nb-pr-2 nb-mb-4">
        {messages.map((msg) => (
          <MessageBubble key={msg.id} message={msg} isOwn={msg.senderRole === 'admin'} />
        ))}
      </div>
      <form onSubmit={handleSend} className="nb-flex nb-gap-2">
        <input
          type="text"
          value={newMessage}
          onChange={e => setNewMessage(e.target.value)}
          placeholder="Type a message..."
          className="nb-input nb-flex-1"
          disabled={sending}
        />
        <Button type="submit" disabled={!newMessage.trim() || sending} loading={sending}>
          Send
        </Button>
      </form>
    </div>
  );
}

function MessageBubble({ message, isOwn }: { message: any; isOwn: boolean }) {
  return (
    <div className={`nb-flex ${isOwn ? 'nb-justify-end' : 'nb-justify-start'}`}>
      <div className={`nb-max-w-[80%] nb-p-3 nb-rounded ${isOwn ? 'nb-bg-accent nb-text-accent-text' : 'nb-bg-alt'}`} style={{ border: 'var(--nb-border-width) solid var(--nb-border)' }}>
        {!isOwn && (
          <p className="nb-text-xs nb-font-bold nb-uppercase nb-track-wide nb-mb-1" style={{ color: isOwn ? 'var(--nb-accent-text)' : 'var(--nb-text-muted)' }}>
            {message.senderName}
          </p>
        )}
        <p className="nb-text-sm">{message.content}</p>
        <p className="nb-text-xs nb-mt-1" style={{ opacity: 0.6 }}>
          {new Date(message.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
        </p>
      </div>
    </div>
  );
}

function AdminOrderSummaryCard({ order }: { order: Order }) {
  return (
    <Card accent="yellow" className="nb-p-4 nb-sticky nb-top-24">
      <h3 className="nb-font-black nb-mb-4">Order Summary</h3>

      <div className="nb-space-y-3 nb-mb-4">
        <div className="nb-flex nb-items-center nb-justify-between">
          <div className="nb-flex nb-items-center nb-gap-3">
            <div className="nb-flex nb-items-center nb-justify-center nb-rounded" style={{ width: '40px', height: '40px', backgroundColor: 'var(--nb-accent)', color: 'var(--nb-accent-text)' }}>
              <span className="nb-font-black">{order.packageName.charAt(0)}</span>
            </div>
            <div>
              <p className="nb-font-medium">{order.packageName}</p>
              <p className="nb-text-xs nb-text-muted">{order.deliveryTimeDays || 5} days • {order.maxRevisions || 2} revisions</p>
            </div>
          </div>
          <span className="nb-font-bold">{formatPrice(order.packagePrice)}</span>
        </div>

        {order.addonNames.length > 0 && (
          <div className="nb-border-t nb-pt-3" style={{ borderTopWidth: 'var(--nb-border-width)', borderTopColor: 'var(--nb-border)' }}>
            <p className="nb-font-bold nb-text-sm nb-uppercase nb-track-wide nb-text-muted nb-mb-2">Add-ons</p>
            <div className="nb-flex nb-flex-col nb-gap-1">
              {order.addonNames.map((name, i) => (
                <div key={i} className="nb-flex nb-items-center nb-justify-between nb-text-sm">
                  <span>{name}</span>
                  <span className="nb-font-medium">{formatPrice(order.addonPrices[i])}</span>
                </div>
              ))}
            </div>
          </div>
        )}

        <div className="nb-border-t nb-pt-3 nb-flex nb-items-center nb-justify-between nb-text-lg" style={{ borderTopWidth: 'calc(var(--nb-border-width) * 2)', borderTopColor: 'var(--nb-border)' }}>
          <span className="nb-font-black">Total</span>
          <span className="nb-font-black" style={{ color: 'var(--nb-accent)' }}>{formatPrice(order.total)}</span>
        </div>
      </div>

      <div className="nb-flex nb-flex-col nb-gap-2 nb-text-xs nb-text-muted">
        <div className="nb-flex nb-items-center nb-gap-2">
          <Clock size={14} /> Order placed {formatDate(order.createdAt)}
        </div>
        {order.paidAt && (
          <div className="nb-flex nb-items-center nb-gap-2">
            <CheckCircle size={14} className="nb-text-success" /> Paid {formatDate(order.paidAt)}
          </div>
        )}
      </div>
    </Card>
  );
}

import React, { useState, useEffect, useNavigate } from 'react';
import { useParams, Link } from 'react-router-dom';
import { ArrowLeft, MessageSquare, Download, Upload, ExternalLink, CheckCircle, AlertCircle, Clock, Calendar, Video, Image, Music, FileText, Shield, Loader2, X, Plus, Save, Trash2, Search, ChevronLeft, ChevronRight, Eye, Package, DollarSign, Users, TrendingUp, Filter, Camera } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useOrders } from '../../context/OrderContext';
import { useNotifications } from '../../context/NotificationContext';
import { PageHeader } from '../../components/ui/PageHeader';
import { Button } from '../../components/ui/Button';
import { Card } from '../../components/ui/Card';
import { Badge } from '../../components/ui/Badge';
import { Progress } from '../../components/ui/Progress';
import { Alert } from '../../components/ui/Alert';
import { Modal } from '../../components/ui/Modal';
import { Input } from '../../components/ui/Input';
import { Textarea } from '../../components/ui/Textarea';
import { Select } from '../../components/ui/Select';
import { FileUpload } from '../../components/ui/FileUpload';
import { formatPrice, formatDate, ORDER_STATUS_DISPLAY, ORDER_STATUS_COLORS } from '@shared/constants';
import type { Order, OrderStatus, DeliveryFile, DeliveryLink, UploadedFile } from '@shared/types';