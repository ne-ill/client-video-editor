/**
 * Client Dashboard
 * Video Editor Platform - Order Tracking
 */

import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { Eye, Package, Clock, CheckCircle, AlertCircle, MessageSquare, Calendar, CreditCard, ArrowRight, Filter, Search, Plus, HardDrive, Link2, Check, X } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useOrders } from '../context/OrderContext';
import { PageHeader } from '../components/ui/PageHeader';
import { Button } from '../components/ui/Button';
import { Card } from '../components/ui/Card';
import { Badge } from '../components/ui/Badge';
import { Input } from '../components/ui/Input';
import { Select } from '../components/ui/Select';
import { Skeleton } from '../components/ui/Skeleton';
import { EmptyState, OrderEmptyState } from '../components/ui/EmptyState';
import { formatPrice, formatDate, ORDER_STATUS_DISPLAY, ORDER_STATUS_COLORS } from '@shared/constants';
import type { Order, OrderStatus } from '@shared/types';
import { getDriveAuthUrl } from '../lib/googleDrive';

const STATUS_FILTER_OPTIONS = [
  { value: 'all', label: 'All Orders' },
  { value: 'pending', label: 'Pending Payment' },
  { value: 'paid', label: 'Confirmed' },
  { value: 'in_progress', label: 'In Progress' },
  { value: 'review_ready', label: 'Ready for Review' },
  { value: 'completed', label: 'Completed' },
  { value: 'delivered', label: 'Delivered' },
];

export function Dashboard() {
  const { user } = useAuth();
  const { orders, loading, refreshOrders, setCurrentOrder } = useOrders();

  const [statusFilter, setStatusFilter] = useState<OrderStatus | 'all'>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 10;

  useEffect(() => {
    refreshOrders();
  }, [refreshOrders]);

  const connectGoogleDrive = async () => {
    const authUrl = await getDriveAuthUrl();
    window.location.href = authUrl;
  };

  const filteredOrders = orders.filter(order => {
    if (statusFilter !== 'all' && order.status !== statusFilter) return false;
    if (searchQuery) {
      const q = searchQuery.toLowerCase();
      return (
        order.orderNumber.toLowerCase().includes(q) ||
        order.packageName.toLowerCase().includes(q) ||
        order.requirements.toLowerCase().includes(q)
      );
    }
    return true;
  });

  const paginatedOrders = filteredOrders.slice(
    (currentPage - 1) * itemsPerPage,
    currentPage * itemsPerPage
  );
  const totalPages = Math.ceil(filteredOrders.length / itemsPerPage);

  const totalSpent = orders.reduce((sum, o) => sum + o.total, 0);
  const activeOrders = orders.filter(o =>
    ['paid', 'in_review', 'in_progress', 'review_ready', 'revision_requested', 'revision_in_progress'].includes(o.status)
  ).length;
  const completedOrders = orders.filter(o => ['completed', 'delivered'].includes(o.status)).length;

  // Check Google Drive connection status
  const [driveConnected, setDriveConnected] = useState(false);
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

  const getStatusBadgeVariant = (status: OrderStatus) => {
    const color = ORDER_STATUS_COLORS[status];
    switch (color) {
      case 'success': return 'success';
      case 'warning': return 'warning';
      case 'error': return 'error';
      case 'info': return 'info';
      default: return 'default';
    }
  };

  if (loading) {
    return (
      <div className="nb-container nb-py-8">
        <div className="nb-grid nb-grid-1 nb-md:grid-3 nb-gap-6 nb-mb-8">
          {[1, 2, 3].map(i => <Skeleton key={i} variant="card" height="120px" />)}
        </div>
        <SkeletonTable rows={5} columns={6} />
      </div>
    );
  }

  return (
    <div className="nb-flex nb-flex-col">
      <PageHeader
        title="My Orders"
        subtitle={`Welcome back, ${user?.displayName || 'Creator'}! Here's an overview of your projects.`}
        breadcrumbs={[{ label: 'Home', href: '/' }, { label: 'Dashboard' }]}
        actions={
          <Link to="/services">
            <Button size="sm" leftIcon={<Plus size={18} />}>New Order</Button>
          </Link>
        }
      />

      <div className="nb-container nb-py-4">
        {/* Stats */}
        <div className="nb-grid nb-grid-1 nb-md:grid-4 nb-gap-6 nb-mb-8">
          <Card accent="yellow" className="nb-p-6">
            <div className="nb-flex nb-items-center nb-justify-between">
              <div>
                <p className="nb-text-muted nb-text-sm nb-uppercase nb-track-wide nb-mb-1">Total Orders</p>
                <p className="nb-font-black" style={{ fontSize: '2.5rem' }}>{orders.length}</p>
              </div>
              <div className="nb-flex nb-items-center nb-justify-center nb-rounded" style={{ width: '64px', height: '64px', backgroundColor: 'var(--nb-accent)', color: 'var(--nb-accent-text)' }}>
                <Package size={32} />
              </div>
            </div>
          </Card>
          <Card accent="blue" className="nb-p-6">
            <div className="nb-flex nb-items-center nb-justify-between">
              <div>
                <p className="nb-text-muted nb-text-sm nb-uppercase nb-track-wide nb-mb-1">Active Projects</p>
                <p className="nb-font-black" style={{ fontSize: '2.5rem' }}>{activeOrders}</p>
              </div>
              <div className="nb-flex nb-items-center nb-justify-center nb-rounded" style={{ width: '64px', height: '64px', backgroundColor: 'var(--nb-blue)', color: '#fff' }}>
                <Clock size={32} />
              </div>
            </div>
          </Card>
          <Card accent="green" className="nb-p-6">
            <div className="nb-flex nb-items-center nb-justify-between">
              <div>
                <p className="nb-text-muted nb-text-sm nb-uppercase nb-track-wide nb-mb-1">Total Spent</p>
                <p className="nb-font-black" style={{ fontSize: '2.5rem' }}>{formatPrice(totalSpent)}</p>
              </div>
              <div className="nb-flex nb-items-center nb-justify-center nb-rounded" style={{ width: '64px', height: '64px', backgroundColor: 'var(--nb-green)', color: '#fff' }}>
                <CreditCard size={32} />
              </div>
            </div>
          </Card>
          <Card accent={driveConnected ? 'green' : 'orange'} className="nb-p-6">
            <div className="nb-flex nb-items-center nb-justify-between">
              <div>
                <p className="nb-text-muted nb-text-sm nb-uppercase nb-track-wide nb-mb-1">Google Drive</p>
                <p className="nb-font-black nb-flex nb-items-center nb-gap-2">
                  {driveConnected ? 'Connected' : 'Not Connected'}
                  {driveConnected && <Check size={16} className="nb-text-success" />}
                  {!driveConnected && <X size={16} className="nb-text-error" />}
                </p>
              </div>
              <div className="nb-flex nb-items-center nb-justify-center nb-rounded" style={{ width: '64px', height: '64px', backgroundColor: driveConnected ? 'var(--nb-green)' : 'var(--nb-orange)', color: '#fff' }}>
                <HardDrive size={32} />
              </div>
            </div>
          </Card>
        </div>

        {!driveConnected && (
          <Card accent="orange" className="nb-p-4 nb-mb-6 nb-flex nb-flex-col nb-sm:flex-row nb-sm:items-center nb-sm:justify-between nb-gap-4">
            <div className="nb-flex nb-items-center nb-gap-3 nb-flex-1">
              <Link2 size={28} className="nb-text-warning" />
              <div>
                <p className="nb-font-bold">Google Drive Not Connected</p>
                <p className="nb-text-muted nb-text-sm">Connect Google Drive to upload and download project files.</p>
              </div>
            </div>
            <Button variant="primary" size="sm" leftIcon={<Link2 size={16} />} onClick={connectGoogleDrive}>
              Connect Google Drive
            </Button>
          </Card>
        )}

        {/* Filters */}
        <div className="nb-flex nb-flex-col nb-sm:flex-row nb-items-start nb-sm:items-center nb-justify-between nb-gap-4 nb-mb-6">
          <div className="nb-flex nb-flex-wrap nb-items-center nb-gap-3 nb-flex-1">
            <div className="nb-relative nb-max-w-sm nb-w-full">
              <Search className="nb-absolute nb-left-3 nb-top-1/2 -translate-y-1/2 nb-text-muted" size={18} aria-hidden="true" />
              <Input
                type="search"
                placeholder="Search orders..."
                value={searchQuery}
                onChange={e => setSearchQuery(e.target.value)}
                className="nb-pl-10"
                aria-label="Search orders"
              />
            </div>
            <Select
              value={statusFilter}
              onChange={setStatusFilter}
              options={STATUS_FILTER_OPTIONS}
              className="nb-w-auto nb-min-w-[180px]"
              aria-label="Filter by status"
            />
          </div>
          {(statusFilter !== 'all' || searchQuery) && (
            <Button variant="ghost" size="sm" onClick={() => { setStatusFilter('all'); setSearchQuery(''); setCurrentPage(1); }}>
              Clear Filters
            </Button>
          )}
        </div>

        {/* Orders List */}
        {filteredOrders.length > 0 ? (
          <>
            <div className="nb-flex nb-flex-col nb-gap-4 nb-mb-6">
              {paginatedOrders.map((order) => (
                <OrderCard key={order.id} order={order} />
              ))}
            </div>

            {totalPages > 1 && (
              <div className="nb-flex nb-items-center nb-justify-center nb-gap-2 nb-mt-6">
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => setCurrentPage(p => Math.max(1, p - 1))}
                  disabled={currentPage === 1}
                >
                  Previous
                </Button>
                <span className="nb-text-sm nb-text-muted">
                  Page {currentPage} of {totalPages}
                </span>
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => setCurrentPage(p => Math.min(totalPages, p + 1))}
                  disabled={currentPage === totalPages}
                >
                  Next
                </Button>
              </div>
            )}
          </>
        ) : (
          <OrderEmptyState
            filter={statusFilter === 'all' ? 'all' : statusFilter === 'pending' ? 'pending' : statusFilter === 'in_progress' || statusFilter === 'paid' || statusFilter === 'review_ready' ? 'active' : 'completed'}
            onCreateOrder={() => navigate('/services')}
            onClearFilter={() => { setStatusFilter('all'); setSearchQuery(''); }}
          />
        )}
      </div>
    </div>
  );
}

function OrderCard({ order }: { order: Order }) {
  const statusDisplay = ORDER_STATUS_DISPLAY[order.status as keyof typeof ORDER_STATUS_DISPLAY] || order.status;
  const statusColor = ORDER_STATUS_COLORS[order.status as keyof typeof ORDER_STATUS_COLORS] || 'default';

  const badgeVariant = statusColor === 'success' ? 'success' :
                       statusColor === 'warning' ? 'warning' :
                       statusColor === 'error' ? 'error' :
                       statusColor === 'info' ? 'info' : 'default';

  return (
    <Card accent="yellow" className="nb-p-4 nb-flex nb-flex-col nb-md:flex-row nb-md:items-center nb-gap-4">
      <div className="nb-flex nb-items-center nb-gap-3 nb-flex-1 nb-min-w-0">
        <div className="nb-flex nb-items-center nb-justify-center nb-rounded nb-flex-shrink-0" style={{ width: '48px', height: '48px', backgroundColor: 'var(--nb-accent)', color: 'var(--nb-accent-text)' }}>
          <Package size={24} />
        </div>
        <div className="nb-flex-1 nb-min-w-0">
          <div className="nb-flex nb-items-center nb-gap-2 nb-mb-1">
            <h3 className="nb-font-bold nb-text-lg nb-truncate">{order.orderNumber}</h3>
            <Badge variant={badgeVariant} className="nb-text-xs">{statusDisplay}</Badge>
          </div>
          <p className="nb-text-muted nb-text-sm nb-truncate">{order.packageName}</p>
          <p className="nb-text-xs nb-text-muted">{formatDate(order.createdAt)}</p>
        </div>
      </div>

      <div className="nb-flex nb-items-center nb-gap-4 nb-justify-between nb-md:justify-end nb-w-full nb-md:w-auto">
        <div className="nb-text-right">
          <p className="nb-font-black" style={{ fontSize: '1.25rem' }}>{formatPrice(order.total)}</p>
          <p className="nb-text-xs nb-text-muted">
            {order.deliveryTimeDays || 5} days delivery
          </p>
        </div>
        <Link to={`/orders/${order.id}`}>
          <Button variant="ghost" size="sm" leftIcon={<Eye size={16} />}>
            View
          </Button>
        </Link>
      </div>
    </Card>
  );
}

function SkeletonTable({ rows, columns }: { rows: number; columns: number }) {
  return (
    <div className="nb-table-wrapper">
      <table className="nb-table" role="grid">
        <thead>
          <tr>
            {Array.from({ length: columns }).map((_, i) => (
              <th key={i} scope="col">
                <Skeleton variant="text" width="80%" height="1rem" />
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {Array.from({ length: rows }).map((_, rowIndex) => (
            <tr key={rowIndex}>
              {Array.from({ length: columns }).map((_, colIndex) => (
                <td key={colIndex}>
                  <Skeleton variant="text" width="100%" height="1.5rem" />
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}