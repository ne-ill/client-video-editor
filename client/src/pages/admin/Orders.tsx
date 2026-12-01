/**
 * Admin Orders Page
 * Video Editor Platform - All Orders Management
 */

import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Search, Filter, ChevronLeft, ChevronRight, Eye, Package, Clock, CheckCircle, AlertCircle, DollarSign, Calendar, Download, Upload } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useOrders } from '../../context/OrderContext';
import { PageHeader } from '../../components/ui/PageHeader';
import { Button } from '../../components/ui/Button';
import { Card } from '../../components/ui/Card';
import { Badge } from '../../components/ui/Badge';
import { Input } from '../../components/ui/Input';
import { Select } from '../../components/ui/Select';
import { Table } from '../../components/ui/Table';
import { Skeleton } from '../../components/ui/Skeleton';
import { formatPrice, formatDate, ORDER_STATUS_DISPLAY, ORDER_STATUS_COLORS } from '@shared/constants';
import type { Order, OrderStatus } from '@shared/types';

const ITEMS_PER_PAGE = 15;

export function AdminOrders() {
  const { isAdmin } = useAuth();
  const { orders, loading: ordersLoading, refreshOrders } = useOrders();
  const [selectedStatus, setSelectedStatus] = useState<OrderStatus | 'all'>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [currentPage, setCurrentPage] = useState(1);
  const [sortField, setSortField] = useState<'createdAt' | 'total' | 'status'>('createdAt');
  const [sortDirection, setSortDirection] = useState<'asc' | 'desc'>('desc');

  useEffect(() => {
    if (isAdmin) refreshOrders();
  }, [isAdmin, refreshOrders]);

  const filteredOrders = orders.filter(order => {
    if (selectedStatus !== 'all' && order.status !== selectedStatus) return false;
    if (searchQuery) {
      const q = searchQuery.toLowerCase();
      return (
        order.orderNumber.toLowerCase().includes(q) ||
        order.clientName.toLowerCase().includes(q) ||
        order.packageName.toLowerCase().includes(q) ||
        order.clientEmail.toLowerCase().includes(q)
      );
    }
    return true;
  });

  const sortedOrders = [...filteredOrders].sort((a, b) => {
    let aVal = a[sortField];
    let bVal = b[sortField];
    if (sortField === 'createdAt') {
      aVal = new Date(aVal).getTime();
      bVal = new Date(bVal).getTime();
    }
    if (aVal < bVal) return sortDirection === 'asc' ? -1 : 1;
    if (aVal > bVal) return sortDirection === 'asc' ? 1 : -1;
    return 0;
  });

  const paginatedOrders = sortedOrders.slice(
    (currentPage - 1) * ITEMS_PER_PAGE,
    currentPage * ITEMS_PER_PAGE
  );
  const totalPages = Math.ceil(sortedOrders.length / ITEMS_PER_PAGE);

  const handleSort = (field: 'createdAt' | 'total' | 'status') => {
    if (sortField === field) {
      setSortDirection(d => d === 'asc' ? 'desc' : 'asc');
    } else {
      setSortField(field);
      setSortDirection('desc');
    }
  };

  if (!isAdmin) return null;

  if (ordersLoading) {
    return (
      <div className="nb-container nb-py-8">
        <Skeleton variant="title" width="30%" className="nb-mb-8" />
        <SkeletonTable rows={10} columns={7} />
      </div>
    );
  }

  return (
    <div className="nb-flex nb-flex-col nb-min-h-[calc(100vh-200px)]">
      <PageHeader
        title="All Orders"
        subtitle={`Managing ${orders.length} total orders • ${filteredOrders.length} filtered`}
        actions={
          <Button variant="ghost" leftIcon={<Download size={18} />}>Export CSV</Button>
        }
      />

      <main className="nb-flex-1 nb-container nb-py-4">
        {/* Filters */}
        <Card accent="yellow" className="nb-p-4 nb-mb-6">
          <div className="nb-flex nb-flex-col nb-sm:flex-row nb-items-start nb-sm:items-center nb-justify-between nb-gap-4">
            <div className="nb-flex nb-flex-wrap nb-items-center nb-gap-3 nb-flex-1">
              <div className="nb-relative nb-max-w-sm nb-w-full">
                <Search className="nb-absolute nb-left-3 nb-top-1/2 -translate-y-1/2 nb-text-muted" size={18} aria-hidden="true" />
                <Input
                  type="search"
                  placeholder="Search order number, client, package..."
                  value={searchQuery}
                  onChange={e => setSearchQuery(e.target.value)}
                  className="nb-pl-10"
                  aria-label="Search orders"
                />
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
                className="nb-w-auto nb-min-w-[180px]"
                aria-label="Filter by status"
              />
            </div>
            <div className="nb-flex nb-items-center nb-gap-2 nb-text-sm nb-text-muted">
              <span>{filteredOrders.length} of {orders.length} orders</span>
            </div>
          </div>
        </Card>

        {/* Orders Table */}
        <Card accent="yellow">
          {paginatedOrders.length > 0 ? (
            <>
              <div className="nb-overflow-auto">
                <Table
                  columns={[
                    { key: 'orderNumber', header: 'Order', sortable: true },
                    { key: 'client', header: 'Client', sortable: false },
                    { key: 'package', header: 'Package', sortable: true },
                    { key: 'status', header: 'Status', sortable: true },
                    { key: 'total', header: 'Total', sortable: true },
                    { key: 'createdAt', header: 'Date', sortable: true },
                    { key: 'actions', header: 'Actions', sortable: false },
                  ]}
                  data={paginatedOrders}
                  keyExtractor={o => o.id}
                  onRowClick={(order) => {}}
                >
                  {(column, row) => {
                    switch (column.key) {
                      case 'orderNumber':
                        return (
                          <div>
                            <p className="nb-font-bold">{row.orderNumber}</p>
                            <p className="nb-text-xs nb-text-muted">{row.clientEmail}</p>
                          </div>
                        );
                      case 'client':
                        return (
                          <p className="nb-font-medium">{row.clientName}</p>
                        );
                      case 'package':
                        return (
                          <p className="nb-font-medium">{row.packageName}</p>
                        );
                      case 'status': {
                        const statusDisplay = ORDER_STATUS_DISPLAY[row.status as keyof typeof ORDER_STATUS_DISPLAY] || row.status;
                        const statusColor = ORDER_STATUS_COLORS[row.status as keyof typeof ORDER_STATUS_COLORS] || 'default';
                        const badgeVariant = statusColor === 'success' ? 'success' :
                                             statusColor === 'warning' ? 'warning' :
                                             statusColor === 'error' ? 'error' :
                                             statusColor === 'info' ? 'info' : 'default';
                        return <Badge variant={badgeVariant} className="nb-text-xs">{statusDisplay}</Badge>;
                      }
                      case 'total':
                        return <p className="nb-font-bold">{formatPrice(row.total)}</p>;
                      case 'createdAt':
                        return <p className="nb-text-muted nb-text-sm">{formatDate(row.createdAt)}</p>;
                      case 'actions':
                        return (
                          <Link to={`/admin/orders/${row.id}`}>
                            <Button variant="ghost" size="sm" leftIcon={<Eye size={16} />}>
                              View
                            </Button>
                          </Link>
                        );
                      default:
                        return null;
                    }
                  }}
                </Table>
              </div>

              {/* Pagination */}
              {totalPages > 1 && (
                <div className="nb-flex nb-items-center nb-justify-between nb-p-4 nb-border-t" style={{ borderTopWidth: 'var(--nb-border-width)', borderTopColor: 'var(--nb-border)' }}>
                  <div className="nb-flex nb-items-center nb-gap-2">
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => setCurrentPage(p => Math.max(1, p - 1))}
                      disabled={currentPage === 1}
                      leftIcon={<ChevronLeft size={16} />}
                    >
                      Previous
                    </Button>
                    <span className="nb-text-sm nb-text-muted nb-px-4">
                      Page {currentPage} of {totalPages}
                    </span>
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => setCurrentPage(p => Math.min(totalPages, p + 1))}
                      disabled={currentPage === totalPages}
                      rightIcon={<ChevronRight size={16} />}
                    >
                      Next
                    </Button>
                  </div>
                  <Select
                    value={ITEMS_PER_PAGE}
                    onChange={() => {}}
                    options={[
                      { value: 15, label: '15 per page' },
                      { value: 25, label: '25 per page' },
                      { value: 50, label: '50 per page' },
                    ]}
                    className="nb-w-auto"
                  />
                </div>
              )}
            </>
          ) : (
            <div className="nb-flex nb-flex-col nb-items-center nb-justify-center nb-p-12 nb-text-center">
              <Package size={48} className="nb-text-muted nb-mb-4" />
              <h3 className="nb-font-black nb-mb-2">No Orders Found</h3>
              <p className="nb-text-muted">No orders match the current filter.</p>
            </div>
          )}
        </Card>
      </main>
    </div>
  );
}

function SkeletonTable({ rows = 10, columns = 7 }: { rows?: number; columns?: number }) {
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

import React from 'react';
import { formatPrice, formatDate, ORDER_STATUS_DISPLAY, ORDER_STATUS_COLORS } from '@shared/constants';
import type { Order, OrderStatus } from '@shared/types';