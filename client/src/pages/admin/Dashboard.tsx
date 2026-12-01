/**
 * Admin Dashboard
 * Video Editor Platform - Admin Overview
 */

import React, { useEffect, useState } from 'react';
import { Package, ShoppingCart, DollarSign, Users, TrendingUp, Clock, CheckCircle, AlertCircle, Eye, Plus, Filter, Calendar } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useOrders } from '../../context/OrderContext';
import { PageHeader } from '../../components/ui/PageHeader';
import { Button } from '../../components/ui/Button';
import { Card } from '../../components/ui/Card';
import { Badge } from '../../components/ui/Badge';
import { Select } from '../../components/ui/Select';
import { Skeleton } from '../../components/ui/Skeleton';
import { formatPrice, formatDate, ORDER_STATUS_DISPLAY, ORDER_STATUS_COLORS } from '@shared/constants';
import type { Order, OrderStatus } from '@shared/types';

export function AdminDashboard() {
  const { isAdmin } = useAuth();
  const { orders, loading: ordersLoading, refreshOrders } = useOrders();
  const [selectedStatus, setSelectedStatus] = useState<OrderStatus | 'all'>('all');
  const [recentOrders, setRecentOrders] = useState<Order[]>([]);

  useEffect(() => {
    if (!isAdmin) return;
    refreshOrders();
  }, [isAdmin, refreshOrders]);

  useEffect(() => {
    if (!isAdmin) return;
    const filtered = selectedStatus === 'all' ? orders : orders.filter(o => o.status === selectedStatus);
    setRecentOrders(filtered.slice(0, 5));
  }, [orders, selectedStatus]);

  if (!isAdmin) return null;

  const totalOrders = orders.length;
  const activeOrders = orders.filter(o =>
    ['paid', 'in_review', 'in_progress', 'review_ready', 'revision_requested', 'revision_in_progress'].includes(o.status)
  ).length;
  const completedOrders = orders.filter(o => ['completed', 'delivered'].includes(o.status)).length;
  const totalRevenue = orders.reduce((sum, o) => sum + o.total, 0);
  const pendingOrders = orders.filter(o => o.status === 'paid' || o.status === 'in_review').length;

  const STATS = [
    { label: 'Total Orders', value: totalOrders, icon: Package, color: 'var(--nb-blue)', bg: 'var(--nb-info-bg)' },
    { label: 'Active Projects', value: activeOrders, icon: Clock, color: 'var(--nb-orange)', bg: 'var(--nb-warning-bg)' },
    { label: 'Completed', value: completedOrders, icon: CheckCircle, color: 'var(--nb-success)', bg: 'var(--nb-success-bg)' },
    { label: 'Total Revenue', value: formatPrice(totalRevenue), icon: DollarSign, color: 'var(--nb-green)', bg: 'var(--nb-green)/10' },
  ];

  if (ordersLoading) {
    return (
      <div className="nb-container nb-py-8">
        <Skeleton variant="title" width="30%" className="nb-mb-8" />
        <div className="nb-grid nb-grid-1 nb-md:grid-2 nb-lg:grid-4 nb-gap-6 nb-mb-8">
          {[1, 2, 3, 4].map(i => <Skeleton key={i} variant="card" height="120px" />)}
        </div>
        <Skeleton variant="title" width="20%" className="nb-mb-4" />
        <SkeletonTable rows={5} columns={6} />
      </div>
    );
  }

  return (
    <div className="nb-flex nb-flex-col nb-min-h-[calc(100vh-200px)]">
      <PageHeader
        title="Admin Dashboard"
        subtitle="Overview of all orders, revenue, and platform activity"
        actions={
          <Link to="/admin/orders">
            <Button leftIcon={<Plus size={18} />}>View All Orders</Button>
          </Link>
        }
      />

      <main className="nb-flex-1 nb-container nb-py-4">
        {/* Stats */}
        <div className="nb-grid nb-grid-1 nb-md:grid-2 nb-lg:grid-4 nb-gap-6 nb-mb-8">
          {STATS.map((stat, i) => (
            <Card key={i} accent={stat.color as any} className="nb-p-6">
              <div className="nb-flex nb-items-center nb-justify-between">
                <div>
                  <p className="nb-text-muted nb-text-sm nb-uppercase nb-track-wide nb-mb-1">{stat.label}</p>
                  <p className="nb-font-black" style={{ fontSize: '2.5rem' }}>{stat.value}</p>
                </div>
                <div className="nb-flex nb-items-center nb-justify-center nb-rounded" style={{ width: '64px', height: '64px', backgroundColor: stat.color, color: stat.color === 'var(--nb-yellow)' ? 'var(--nb-accent-text)' : '#fff' }}>
                  <stat.icon size={32} />
                </div>
              </div>
            </Card>
          ))}
        </div>

        {/* Recent Orders */}
        <div className="nb-flex nb-flex-col nb-sm:flex-row nb-sm:items-end nb-sm:justify-between nb-gap-4 nb-mb-6">
          <div>
            <h2 className="nb-font-black">Recent Orders</h2>
            <p className="nb-text-muted">Latest orders across all statuses</p>
          </div>
          <Select
            value={selectedStatus}
            onChange={setSelectedStatus}
            options={[
              { value: 'all', label: 'All Statuses' },
              { value: 'pending', label: 'Pending Payment' },
              { value: 'paid', label: 'Confirmed' },
              { value: 'in_review', label: 'Under Review' },
              { value: 'in_progress', label: 'In Progress' },
              { value: 'review_ready', label: 'Ready for Review' },
              { value: 'revision_requested', label: 'Revision Requested' },
              { value: 'revision_in_progress', label: 'Revision in Progress' },
              { value: 'completed', label: 'Completed' },
              { value: 'delivered', label: 'Delivered' },
              { value: 'cancelled', label: 'Cancelled' },
            ]}
            className="nb-w-auto nb-min-w-[200px]"
          />
        </div>

        {recentOrders.length > 0 ? (
          <div className="nb-flex nb-flex-col nb-gap-4">
            {recentOrders.map((order) => (
              <AdminOrderRow key={order.id} order={order} />
            ))}
          </div>
        ) : (
          <Card accent="orange" className="nb-p-8 nb-text-center">
            <h3 className="nb-font-black nb-mb-2">No Orders Found</h3>
            <p className="nb-text-muted">No orders match the current filter.</p>
          </Card>
        )}

        <div className="nb-flex nb-justify-end nb-mt-4">
          <Link to="/admin/orders">
            <Button variant="ghost" leftIcon={<Eye size={18} />}>View All Orders</Button>
          </Link>
        </div>
      </main>
    </div>
  );
}

function AdminOrderRow({ order }: { order: Order }) {
  const statusDisplay = ORDER_STATUS_DISPLAY[order.status as keyof typeof ORDER_STATUS_DISPLAY] || order.status;
  const statusColor = ORDER_STATUS_COLORS[order.status as keyof typeof ORDER_STATUS_COLORS] || 'default';

  const badgeVariant = statusColor === 'success' ? 'success' :
                       statusColor === 'warning' ? 'warning' :
                       statusColor === 'error' ? 'error' :
                       statusColor === 'info' ? 'info' : 'default';

  return (
    <Card accent="yellow" className="nb-p-4 nb-flex nb-flex-col nb-sm:flex-row nb-sm:items-center nb-sm:justify-between nb-gap-4">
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
          <p className="nb-text-xs nb-text-muted">{order.clientName} • {formatDate(order.createdAt)}</p>
        </div>
      </div>

      <div className="nb-flex nb-items-center nb-gap-4 nb-justify-between nb-sm:justify-end nb-w-full nb-sm:w-auto">
        <div className="nb-text-right">
          <p className="nb-font-black" style={{ fontSize: '1.25rem' }}>{formatPrice(order.total)}</p>
          <p className="nb-text-xs nb-text-muted">
            {order.deliveryTimeDays || 5} days delivery
          </p>
        </div>
        <Link to={`/admin/orders/${order.id}`}>
          <Button variant="ghost" size="sm" leftIcon={<Eye size={16} />}>
            View
          </Button>
        </Link>
      </div>
    </Card>
  );
}

function SkeletonTable({ rows = 5, columns = 4 }: { rows?: number; columns?: number }) {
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

import React, { Link } from 'react';
import { formatPrice, formatDate, ORDER_STATUS_DISPLAY, ORDER_STATUS_COLORS } from '@shared/constants';
import type { Order } from '@shared/types';