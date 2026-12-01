/**
 * Order Success Page
 * Video Editor Platform - Order Confirmation
 */

import React, { useEffect, useState } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import {
  CheckCircle,
  Clock,
  FileText,
  MessageSquare,
  ArrowRight,
  Download,
  ExternalLink,
  Copy,
  Check,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useOrders } from '../context/OrderContext';
import { useNotifications } from '../context/NotificationContext';
import { PageHeader } from '../components/ui/PageHeader';
import { Card } from '../components/ui/Card';
import { Button } from '../components/ui/Button';
import { Badge } from '../components/ui/Badge';
import { Progress } from '../components/ui/Progress';
import { Alert } from '../components/ui/Alert';
import { Modal } from '../components/ui/Modal';
import { Skeleton } from '../components/ui/Skeleton';
import { formatPrice, formatDate, ORDER_STATUS_DISPLAY, ORDER_STATUS_COLORS } from '@shared/constants';
import type { Order } from '@shared/types';

export function OrderSuccess() {
  const { orderId } = useParams<{ orderId: string }>();
  const navigate = useNavigate();
  const { user } = useAuth();
  const { orders, fetchAllOrders, refreshOrders, setCurrentOrder } = useOrders();
  const { showSuccess, showError } = useNotifications();

  const [order, setOrder] = useState<Order | null>(null);
  const [loading, setLoading] = useState(true);
  const [copySuccess, setCopySuccess] = useState<string | null>(null);

  useEffect(() => {
    const loadOrder = async () => {
      if (!orderId) {
        navigate('/dashboard', { replace: true });
        return;
      }

      try {
        // In production, fetch from Firestore
        // For now, find in local state or simulate
        await refreshOrders();
        const foundOrder = orders.find(o => o.id === orderId || o.orderNumber === orderId);

        if (foundOrder) {
          setOrder(foundOrder);
          setCurrentOrder(foundOrder);
        } else {
          // Simulate order data for demo
          setOrder(getMockOrder(orderId));
        }
      } catch (error) {
        console.error('Failed to load order:', error);
        showError('Failed to load order details');
      } finally {
        setLoading(false);
      }
    };

    loadOrder();
  }, [orderId, orders, refreshOrders, navigate, showError, setCurrentOrder]);

  const copyOrderNumber = () => {
    if (order?.orderNumber) {
      navigator.clipboard.writeText(order.orderNumber);
      setCopySuccess('orderNumber');
      setTimeout(() => setCopySuccess(null), 2000);
    }
  };

  const copyOrderId = () => {
    if (order?.id) {
      navigator.clipboard.writeText(order.id);
      setCopySuccess('orderId');
      setTimeout(() => setCopySuccess(null), 2000);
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
      <div className="nb-container nb-py-16 nb-text-center">
        <Skeleton variant="circle" width={64} height={64} className="nb-mx-auto nb-mb-6" />
        <Skeleton variant="title" width="50%" className="nb-mx-auto nb-mb-4" />
        <Skeleton variant="text" width="60%" className="nb-mx-auto" />
      </div>
    );
  }

  if (!order) {
    return (
      <div className="nb-container nb-py-16 nb-text-center">
        <Alert variant="error" title="Order Not Found">
          The order you're looking for doesn't exist or you don't have permission to view it.
        </Alert>
        <Link to="/dashboard" className="nb-btn nb-btn--primary nb-mt-4">
          Go to Dashboard
        </Link>
      </div>
    );
  }

  const statusDisplay = ORDER_STATUS_DISPLAY[order.status as keyof typeof ORDER_STATUS_DISPLAY] || order.status;
  const statusColor = ORDER_STATUS_COLORS[order.status as keyof typeof ORDER_STATUS_COLORS] || 'default';

  // Progress steps based on order status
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
        title="Order Confirmed!"
        subtitle={order.orderNumber}
        breadcrumbs={[{ label: 'Home', href: '/' }, { label: 'Dashboard', href: '/dashboard' }, { label: 'Order Success' }]}
        actions={
          <div className="nb-flex nb-items-center nb-gap-2">
            <Button variant="ghost" size="sm" onClick={copyOrderNumber} leftIcon={copySuccess === 'orderNumber' ? <Check size={16} /> : <Copy size={16} />}>
              Copy Number
            </Button>
            <Button variant="ghost" size="sm" onClick={copyOrderId} leftIcon={copySuccess === 'orderId' ? <Check size={16} /> : <Copy size={16} />}>
              Copy ID
            </Button>
          </div>
        }
      />

      <main className="nb-flex-1 nb-container nb-py-4">
        <div className="nb-grid nb-grid-1 nb-lg:grid-3 nb-gap-8">
          {/* Main Content */}
          <div className="nb-lg:col-span-2 nb-flex nb-flex-col nb-gap-6">
            {/* Success Card */}
            <Card accent="green" className="nb-p-6 nb-text-center">
              <div className="nb-flex nb-items-center nb-justify-center nb-mb-4">
                <div className="nb-flex nb-items-center nb-justify-center nb-rounded-full" style={{
                  width: '80px',
                  height: '80px',
                  backgroundColor: 'var(--nb-green)',
                  color: '#fff',
                }}>
                  <CheckCircle size={40} />
                </div>
              </div>
              <h2 className="nb-font-black nb-mb-2" style={{ fontSize: 'clamp(1.5rem, 4vw, 2.5rem)' }}>
                Your Order is Confirmed
              </h2>
              <p className="nb-text-muted nb-mb-4 nb-max-w-lg nb-mx-auto">
                We've received your payment and your project is now in the queue. Our editing team will begin reviewing your requirements shortly.
              </p>
              <div className="nb-flex nb-flex-wrap nb-items-center nb-justify-center nb-gap-2">
                <Badge variant="success" className="nb-text-sm nb-gap-1">
                  <CheckCircle size={12} /> Payment Verified
                </Badge>
                <Badge variant="info" className="nb-text-sm nb-gap-1">
                  <Clock size={12} /> Queued for Editing
                </Badge>
              </div>
            </Card>

            {/* Progress Tracker */}
            <Card accent="blue" className="nb-p-6">
              <h3 className="nb-font-black nb-mb-4">Order Progress</h3>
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
                    {step.completed && (
                      <CheckCircle size={20} className="nb-text-success" />
                    )}
                  </div>
                ))}
              </div>
            </Card>

            {/* Order Details */}
            <Card accent="yellow" className="nb-p-6">
              <h3 className="nb-font-black nb-mb-4">Order Details</h3>
              <div className="nb-grid nb-grid-2 nb-gap-4 nb-mb-6">
                <DetailRow label="Order Number" value={order.orderNumber} copyable onCopy={copyOrderNumber} copySuccess={copySuccess === 'orderNumber'} />
                <DetailRow label="Package" value={order.packageName} />
                <DetailRow label="Status" value={
                  <Badge variant={statusColor as any} className="nb-text-sm">{statusDisplay}</Badge>
                } />
                <DetailRow label="Total Paid" value={formatPrice(order.total)} />
                <DetailRow label="Date" value={formatDate(order.createdAt)} />
                <DetailRow label="Estimated Delivery" value={
                  order.completedAt ? formatDate(order.completedAt) : `${order.deliveryTimeDays || 5} business days`
                } />
              </div>

              {order.addonNames.length > 0 && (
                <div className="nb-border-t nb-pt-4" style={{ borderTopWidth: 'var(--nb-border-width)', borderTopColor: 'var(--nb-border)' }}>
                  <h4 className="nb-font-bold nb-mb-3">Add-ons Included</h4>
                  <div className="nb-flex nb-flex-wrap nb-gap-2">
                    {order.addonNames.map((name, i) => (
                      <Badge key={i} variant="default" className="nb-text-xs">{name}</Badge>
                    ))}
                  </div>
                </div>
              )}

              <div className="nb-border-t nb-pt-4" style={{ borderTopWidth: 'var(--nb-border-width)', borderTopColor: 'var(--nb-border)' }}>
                <h4 className="nb-font-bold nb-mb-3">Your Requirements</h4>
                <p className="nb-text-muted nb-line-clamp-3">{order.requirements}</p>
              </div>
            </Card>

            {/* Uploaded Files */}
            {order.uploadedFiles.length > 0 && (
              <Card accent="purple" className="nb-p-6">
                <div className="nb-flex nb-items-center nb-justify-between nb-mb-4">
                  <h3 className="nb-font-black">Uploaded Files ({order.uploadedFiles.length})</h3>
                </div>
                <div className="nb-grid nb-grid-2 nb-md:grid-3 nb-lg:grid-4 nb-gap-3">
                  {order.uploadedFiles.map((file) => (
                    <FilePreviewCard key={file.id} file={file} />
                  ))}
                </div>
              </Card>
            )}

            {/* Delivery Section */}
            {(order.deliveryFiles.length > 0 || order.deliveryLinks.length > 0) && (
              <Card accent="green" className="nb-p-6">
                <h3 className="nb-font-black nb-mb-4">Delivery</h3>

                {order.deliveryFiles.length > 0 && (
                  <div className="nb-mb-6">
                    <h4 className="nb-font-bold nb-mb-3">Files</h4>
                    <div className="nb-flex nb-flex-col nb-gap-3">
                      {order.deliveryFiles.map((file) => (
                        <DeliveryFileCard key={file.id} file={file} />
                      ))}
                    </div>
                  </div>
                )}

                {order.deliveryLinks.length > 0 && (
                  <div>
                    <h4 className="nb-font-bold nb-mb-3">Links</h4>
                    <div className="nb-flex nb-flex-wrap nb-gap-3">
                      {order.deliveryLinks.map((link) => (
                        <a key={link.id} href={link.url} target="_blank" rel="noopener noreferrer" className="nb-btn nb-btn--secondary nb-flex nb-items-center nb-gap-2">
                          <ExternalLink size={18} /> {link.label}
                        </a>
                      ))}
                    </div>
                  </div>
                )}
              </Card>
            )}

            {/* Communication */}
            <Card accent="pink" className="nb-p-6">
              <h3 className="nb-font-black nb-mb-4">Communicate with Your Editor</h3>
              <p className="nb-text-muted nb-mb-4">Use the chat below to ask questions, provide feedback, or request revisions.</p>
              <MessageChat orderId={order.id} />
            </Card>
          </div>

          {/* Sidebar */}
          <div className="nb-lg:col-span-1">
            <OrderSummaryCard order={order} />

            <Card accent="blue" className="nb-p-4 nb-mt-4">
              <h4 className="nb-font-bold nb-mb-3 nb-flex nb-items-center nb-gap-2">
                <MessageSquare size={20} /> Need Help?
              </h4>
              <p className="nb-text-muted nb-text-sm nb-mb-4">Our support team is here to help.</p>
              <Button variant="ghost" fullWidth leftIcon={<MessageSquare size={18} />}>
                Contact Support
              </Button>
            </Card>

            <Card accent="orange" className="nb-p-4 nb-mt-4">
              <h4 className="nb-font-bold nb-mb-3 nb-flex nb-items-center nb-gap-2">
                <FileText size={20} /> What's Next?
              </h4>
              <ul className="nb-flex nb-flex-col nb-gap-2 nb-text-sm nb-text-muted" style={{ listStyle: 'none', padding: 0 }}>
                <li className="nb-flex nb-items-start nb-gap-2"><span className="nb-text-accent">1.</span> Editor reviews your requirements (within 24h)</li>
                <li className="nb-flex nb-items-start nb-gap-2"><span className="nb-text-accent">2.</span> Editing begins - you'll get updates</li>
                <li className="nb-flex nb-items-start nb-gap-2"><span className="nb-text-accent">3.</span> First draft delivered for your review</li>
                <li className="nb-flex nb-items-start nb-gap-2"><span className="nb-text-accent">4.</span> Request revisions if needed</li>
                <li className="nb-flex nb-items-start nb-gap-2"><span className="nb-text-accent">5.</span> Final delivery via secure link</li>
              </ul>
            </Card>
          </div>
        </div>
      </main>
    </div>
  );
}

function DetailRow({ label, value, copyable, onCopy, copySuccess }: {
  label: string;
  value: React.ReactNode;
  copyable?: boolean;
  onCopy?: () => void;
  copySuccess?: boolean;
}) {
  return (
    <div className="nb-flex nb-flex-col nb-gap-1 nb-p-3 nb-bg-alt nb-rounded" style={{ border: 'var(--nb-border-width) solid var(--nb-border)' }}>
      <span className="nb-text-xs nb-text-muted nb-uppercase nb-track-wide">{label}</span>
      <div className="nb-flex nb-items-center nb-gap-2">
        <span className="nb-font-medium">{value}</span>
        {copyable && (
          <button
            type="button"
            className="nb-btn nb-btn--ghost nb-btn--sm nb-p-1"
            onClick={onCopy}
            aria-label={`Copy ${label}`}
          >
            {copySuccess ? <Check size={14} className="nb-text-success" /> : <Copy size={14} />}
          </button>
        )}
      </div>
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

  // In production, this would be a real-time listener
  useEffect(() => {
    // Mock messages
    setMessages([
      { id: '1', senderName: 'System', senderRole: 'system', content: 'Order created. Awaiting payment.', createdAt: new Date(), type: 'system' },
      { id: '2', senderName: 'Editor', senderRole: 'admin', content: 'Payment confirmed! I\'ll review your requirements and start editing.', createdAt: new Date(Date.now() + 1000 * 60 * 10), type: 'text' },
    ]);
  }, [orderId]);

  const handleSend = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newMessage.trim() || sending) return;

    setSending(true);
    // In production: send to Firestore
    await new Promise(r => setTimeout(r, 500));
    setMessages(prev => [...prev, {
      id: Date.now().toString(),
      senderName: 'You',
      senderRole: 'client',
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
          <MessageBubble key={msg.id} message={msg} isOwn={msg.senderRole === 'client'} />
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

function OrderSummaryCard({ order }: { order: Order }) {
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
              <p className="nb-text-xs nb-text-muted">{order.deliveryTimeDays || 5} days delivery</p>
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

// Mock order for demo
function getMockOrder(orderId: string): Order {
  return {
    id: orderId,
    orderNumber: `VE-2024-${Math.floor(Math.random() * 1000000).toString().padStart(6, '0')}`,
    clientId: 'user-123',
    clientEmail: 'client@example.com',
    clientName: 'John Creator',
    packageId: 'pkg-1',
    packageName: 'Pro YouTube Video',
    packagePrice: 500000,
    addonIds: ['addon-1'],
    addonNames: ['Express Delivery (24h)'],
    addonPrices: [200000],
    subtotal: 700000,
    total: 700000,
    currency: 'INR',
    status: 'paid',
    requirements: 'I need a 5-minute tech review video for my new smartphone. Fast-paced editing with modern transitions, animated text overlays for specs, and upbeat background music. Color grade should be cool/techy. Please use the b-roll footage I provided for the camera comparison section.',
    referenceLinks: ['https://youtube.com/watch?v=example'],
    uploadedFiles: [
      { id: 'f1', fileName: 'clip1.mp4', originalName: 'main_footage.mp4', mimeType: 'video/mp4', size: 500000000, url: '', type: 'video', uploadedAt: new Date(), uploadedBy: 'client' },
      { id: 'f2', fileName: 'clip2.mp4', originalName: 'broll_camera.mp4', mimeType: 'video/mp4', size: 300000000, url: '', type: 'video', uploadedAt: new Date(), uploadedBy: 'client' },
      { id: 'f3', fileName: 'logo.png', originalName: 'logo.png', mimeType: 'image/png', size: 500000, url: '', type: 'image', uploadedAt: new Date(), uploadedBy: 'client' },
    ],
    deliveryFiles: [],
    deliveryLinks: [],
    messages: [],
    createdAt: new Date(),
    updatedAt: new Date(),
    paidAt: new Date(),
    revisionCount: 0,
    maxRevisions: 2,
  };
}