/**
 * Admin Portfolio Page
 * Video Editor Platform - Manage Portfolio Items
 */

import React, { useState, useEffect } from 'react';
import { Plus, Search, Filter, Edit, Trash2, Eye, Image, Video, ChevronLeft, ChevronRight } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useOrders } from '../../context/OrderContext';
import { PageHeader } from '../../components/ui/PageHeader';
import { Button } from '../../components/ui/Button';
import { Card } from '../../components/ui/Card';
import { Badge } from '../../components/ui/Badge';
import { Input } from '../../components/ui/Input';
import { Select } from '../../components/ui/Select';
import { Modal } from '../../components/ui/Modal';
import { Textarea } from '../../components/ui/Textarea';
import { FileUpload } from '../../components/ui/FileUpload';
import { Skeleton } from '../../components/ui/Skeleton';
import { CATEGORY_CONFIG, VIDEO_CATEGORIES, type VideoCategory } from '@shared/constants';
import type { PortfolioItem } from '@shared/types';

const ITEMS_PER_PAGE = 12;

export function AdminPortfolio() {
  const { isAdmin } = useAuth();
  const { orders } = useOrders(); // Using orders context for demo; in production would have portfolio context
  const [items, setItems] = useState<PortfolioItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<VideoCategory | 'all'>('all');
  const [currentPage, setCurrentPage] = useState(1);
  const [showModal, setShowModal] = useState(false);
  const [editingItem, setEditingItem] = useState<PortfolioItem | null>(null);
  const [formData, setFormData] = useState<Partial<PortfolioItem>>({
    title: '',
    description: '',
    category: 'reels',
    tags: '',
    videoUrl: '',
    thumbnailFile: null,
    isFeatured: false,
  });
  const [submitting, setSubmitting] = useState(false);

  // Mock data for demo
  useEffect(() => {
    const mockItems: PortfolioItem[] = [
      {
        id: '1',
        title: 'Tech Review YouTube Series',
        description: '12-episode tech review series with custom motion graphics, color grading, and animated intros/outros.',
        thumbnailUrl: 'https://picsum.photos/seed/portfolio1/640/360.jpg',
        videoUrl: 'https://youtube.com/watch?v=example1',
        category: 'youtube',
        tags: ['Tech', 'Reviews', 'Motion Graphics', 'Color Grading'],
        duration: '8:45',
        clientName: 'TechReview Channel',
        projectDate: new Date('2024-01-15'),
        isFeatured: true,
        order: 1,
        createdAt: new Date('2024-01-15'),
        updatedAt: new Date('2024-01-15'),
      },
      {
        id: '2',
        title: 'Wedding Highlight Film - Priya & Arjun',
        description: 'Cinematic 4-minute wedding highlight with drone footage, emotional storytelling, and licensed music.',
        thumbnailUrl: 'https://picsum.photos/seed/portfolio2/640/360.jpg',
        videoUrl: 'https://vimeo.com/example2',
        category: 'wedding',
        tags: ['Wedding', 'Cinematic', 'Drone', 'Storytelling'],
        duration: '4:20',
        clientName: 'Priya & Arjun',
        projectDate: new Date('2024-02-20'),
        isFeatured: true,
        order: 2,
        createdAt: new Date('2024-02-20'),
        updatedAt: new Date('2024-02-20'),
      },
      {
        id: '3',
        title: 'Startup Product Launch Reels',
        description: 'Series of 8 Instagram Reels for product launch campaign with consistent branding and trending transitions.',
        thumbnailUrl: 'https://picsum.photos/seed/portfolio3/640/360.jpg',
        videoUrl: 'https://instagram.com/reel/example3',
        category: 'reels',
        tags: ['Reels', 'Product Launch', 'Branding', 'Trending'],
        duration: '0:45',
        clientName: 'StartupXYZ',
        projectDate: new Date('2024-03-10'),
        isFeatured: false,
        order: 3,
        createdAt: new Date('2024-03-10'),
        updatedAt: new Date('2024-03-10'),
      },
      {
        id: '4',
        title: 'Corporate Training Video Series',
        description: 'Professional 5-video training series with lower thirds, screen recordings, and multi-language subtitles.',
        thumbnailUrl: 'https://picsum.photos/seed/portfolio4/640/360.jpg',
        videoUrl: 'https://drive.google.com/file/example4',
        category: 'corporate',
        tags: ['Corporate', 'Training', 'Subtitles', 'Screen Recording'],
        duration: '12:30',
        clientName: 'EnterpriseCorp',
        projectDate: new Date('2024-03-25'),
        isFeatured: false,
        order: 4,
        createdAt: new Date('2024-03-25'),
        updatedAt: new Date('2024-03-25'),
      },
    ];
    setItems(mockItems);
    setLoading(false);
  }, []);

  const filteredItems = items.filter(item => {
    if (selectedCategory !== 'all' && item.category !== selectedCategory) return false;
    if (searchQuery) {
      const q = searchQuery.toLowerCase();
      return (
        item.title.toLowerCase().includes(q) ||
        item.description.toLowerCase().includes(q) ||
        item.tags.some(tag => tag.toLowerCase().includes(q))
      );
    }
    return true;
  });

  const paginatedItems = filteredItems.slice(
    (currentPage - 1) * ITEMS_PER_PAGE,
    currentPage * ITEMS_PER_PAGE
  );
  const totalPages = Math.ceil(filteredItems.length / ITEMS_PER_PAGE);

  const handleOpenModal = (item?: PortfolioItem) => {
    if (item) {
      setEditingItem(item);
      setFormData({
        title: item.title,
        description: item.description,
        category: item.category,
        tags: item.tags.join(', '),
        videoUrl: item.videoUrl,
        thumbnailFile: null,
        isFeatured: item.isFeatured,
      });
    } else {
      setEditingItem(null);
      setFormData({
        title: '',
        description: '',
        category: 'reels',
        tags: '',
        videoUrl: '',
        thumbnailFile: null,
        isFeatured: false,
      });
    }
    setShowModal(true);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    await new Promise(r => setTimeout(r, 1000));
    setSubmitting(false);
    setShowModal(false);
    // In production: save to Firestore
  };

  const handleDelete = async (id: string) => {
    if (confirm('Delete this portfolio item?')) {
      setItems(prev => prev.filter(item => item.id !== id));
    }
  };

  if (!isAdmin) return null;

  if (loading) {
    return (
      <div className="nb-container nb-py-8">
        <Skeleton variant="title" width="30%" className="nb-mb-8" />
        <div className="nb-grid nb-grid-2 nb-md:grid-3 nb-lg:grid-4 nb-gap-6">
          {Array.from({ length: 4 }).map((_, i) => <SkeletonCard key={i} />)}
        </div>
      </div>
    );
  }

  return (
    <div className="nb-flex nb-flex-col nb-min-h-[calc(100vh-200px)]">
      <PageHeader
        title="Portfolio Management"
        subtitle="Manage your portfolio items and showcase your best work"
        actions={
          <Button onClick={() => handleOpenModal()} leftIcon={<Plus size={18} />}>Add Portfolio Item</Button>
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
                  placeholder="Search portfolio..."
                  value={searchQuery}
                  onChange={e => setSearchQuery(e.target.value)}
                  className="nb-pl-10"
                  aria-label="Search portfolio"
                />
              </div>
              <Select
                value={selectedCategory}
                onChange={setSelectedCategory}
                options={[
                  { value: 'all', label: 'All Categories' },
                  ...VIDEO_CATEGORIES.map(c => ({ value: c.value, label: c.label })),
                ]}
                className="nb-w-auto nb-min-w-[180px]"
                aria-label="Filter by category"
              />
            </div>
            <span className="nb-text-sm nb-text-muted">{filteredItems.length} items</span>
          </div>
        </Card>

        {/* Portfolio Grid */}
        {paginatedItems.length > 0 ? (
          <>
            <div className="nb-grid nb-grid-2 nb-md:grid-3 nb-lg:grid-4 nb-gap-6 nb-mb-6">
              {paginatedItems.map((item) => (
                <AdminPortfolioCard key={item.id} item={item} onEdit={handleOpenModal} onDelete={handleDelete} />
              ))}
            </div>

            {/* Pagination */}
            {totalPages > 1 && (
              <nav className="nb-flex nb-items-center nb-justify-center nb-gap-2" aria-label="Pagination">
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => setCurrentPage(p => Math.max(1, p - 1))}
                  disabled={currentPage === 1}
                  leftIcon={<ChevronLeft size={16} />}
                >
                  Previous
                </Button>
                <div className="nb-flex nb-items-center nb-gap-1">
                  {Array.from({ length: Math.min(5, totalPages) }, (_, i) => {
                    let pageNum;
                    if (totalPages <= 5) pageNum = i + 1;
                    else if (currentPage <= 3) pageNum = i + 1;
                    else if (currentPage >= totalPages - 2) pageNum = totalPages - 4 + i;
                    else pageNum = currentPage - 2 + i;
                    return (
                      <Button
                        key={pageNum}
                        variant={currentPage === pageNum ? 'primary' : 'ghost'}
                        size="sm"
                        onClick={() => setCurrentPage(pageNum)}
                        aria-label={`Page ${pageNum}`}
                        aria-current={currentPage === pageNum ? 'page' : undefined}
                      >
                        {pageNum}
                      </Button>
                    );
                  })}
                </div>
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => setCurrentPage(p => Math.min(totalPages, p + 1))}
                  disabled={currentPage === totalPages}
                  rightIcon={<ChevronRight size={16} />}
                >
                  Next
                </Button>
              </nav>
            )}
          </>
        ) : (
          <Card accent="orange" className="nb-p-8 nb-text-center">
            <Image size={48} className="nb-text-muted nb-mb-4" />
            <h3 className="nb-font-black nb-mb-2">No Portfolio Items</h3>
            <p className="nb-text-muted">No portfolio items match the current filter.</p>
            <Button onClick={() => handleOpenModal()} leftIcon={<Plus size={18} />} className="nb-mt-4">
              Add Your First Item
            </Button>
          </Card>
        )}
      </main>

      {/* Modal */}
      <Modal
        isOpen={showModal}
        onClose={() => { setShowModal(false); setEditingItem(null); }}
        title={editingItem ? 'Edit Portfolio Item' : 'Add Portfolio Item'}
        size="lg"
      >
        <form onSubmit={handleSubmit} className="nb-flex nb-flex-col nb-gap-4">
          <Input
            label="Title *"
            value={formData.title || ''}
            onChange={e => setFormData(prev => ({ ...prev, title: e.target.value }))}
            required
          />
          <Textarea
            label="Description *"
            value={formData.description || ''}
            onChange={e => setFormData(prev => ({ ...prev, description: e.target.value }))}
            rows={4}
            required
          />
          <div className="nb-grid nb-grid-2 nb-gap-4">
            <Select
              label="Category *"
              value={formData.category || 'reels'}
              onChange={e => setFormData(prev => ({ ...prev, category: e.target.value }))}
              options={VIDEO_CATEGORIES.map(c => ({ value: c.value, label: c.label }))}
              required
            />
            <Input
              label="Video URL *"
              type="url"
              value={formData.videoUrl || ''}
              onChange={e => setFormData(prev => ({ ...prev, videoUrl: e.target.value }))}
              placeholder="https://youtube.com/watch?v=..."
              required
            />
          </div>
          <Input
            label="Tags (comma separated)"
            value={formData.tags || ''}
            onChange={e => setFormData(prev => ({ ...prev, tags: e.target.value }))}
            placeholder="Tech, Reviews, Motion Graphics"
          />
          <div className="nb-flex nb-items-center nb-gap-3 nb-mb-4">
            <label className="nb-flex nb-items-center nb-gap-2 nb-cursor-pointer">
              <input
                type="checkbox"
                checked={formData.isFeatured || false}
                onChange={e => setFormData(prev => ({ ...prev, isFeatured: e.target.checked }))}
                className="nb-sr-only"
              />
              <span className="nb-checkbox__box" style={{ width: '20px', height: '20px' }} />
              <span className="nb-checkbox__label">Featured (show on homepage)</span>
            </label>
          </div>
          <div className="nb-flex nb-justify-end nb-gap-3 nb-pt-4 nb-border-t" style={{ borderTopWidth: 'var(--nb-border-width)', borderTopColor: 'var(--nb-border)' }}>
            <Button type="button" variant="ghost" onClick={() => { setShowModal(false); setEditingItem(null); }}>
              Cancel
            </Button>
            <Button type="submit" variant="primary" disabled={submitting} loading={submitting}>
              {editingItem ? 'Update' : 'Create'} Item
            </Button>
          </div>
        </form>
      </Modal>
    </div>
  );
}

function AdminPortfolioCard({ item, onEdit, onDelete }: { item: any; onEdit: (item: any) => void; onDelete: (id: string) => void }) {
  const config = CATEGORY_CONFIG[item.category];

  return (
    <Card accent="yellow" className="nb-h-full nb-flex nb-flex-col">
      <div className="nb-relative nb-aspect-video nb-overflow-hidden">
        <img src={item.thumbnailUrl} alt={item.title} className="nb-w-full nb-h-full nb-object-cover" />
        <div className="nb-absolute nb-top-3 nb-left-3 nb-flex nb-flex-col nb-gap-2">
          <Badge variant={item.category as any} className="nb-text-xs">{config.label}</Badge>
          {item.isFeatured && <Badge variant="accent" className="nb-text-xs">Featured</Badge>}
        </div>
        <div className="nb-absolute nb-top-3 nb-right-3 nb-flex nb-gap-1">
          <button onClick={() => onEdit(item)} className="nb-btn nb-btn--ghost nb-btn--sm nb-p-2" aria-label="Edit">
            <Eye size={16} />
          </button>
          <button onClick={() => onDelete(item.id)} className="nb-btn nb-btn--ghost nb-btn--sm nb-p-2 nb-text-error" aria-label="Delete">
            <Trash2 size={16} />
          </button>
        </div>
      </div>
      <div className="nb-card__content nb-flex nb-flex-col nb-flex-1 nb-p-4">
        <h3 className="nb-font-black nb-mb-2 nb-text-lg" style={{ lineHeight: 1.3 }}>{item.title}</h3>
        <p className="nb-text-muted nb-text-sm nb-mb-3 nb-line-clamp-2">{item.description}</p>
        <div className="nb-flex nb-flex-wrap nb-gap-1 nb-mb-3">
          {item.tags.slice(0, 4).map((tag, i) => (
            <Badge key={i} variant="default" className="nb-text-xs">{tag}</Badge>
          ))}
          {item.tags.length > 4 && <Badge variant="default" className="nb-text-xs">+{item.tags.length - 4}</Badge>}
        </div>
        <div className="nb-flex nb-items-center nb-justify-between nb-mt-auto nb-pt-3 nb-border-t" style={{ borderTopWidth: 'var(--nb-border-width)', borderTopColor: 'var(--nb-border)' }}>
          <span className="nb-text-xs nb-text-muted">{item.projectDate ? new Date(item.projectDate).toLocaleDateString('en-IN', { month: 'short', year: 'numeric' }) : ''}</span>
          {item.clientName && <span className="nb-text-xs nb-text-muted">Client: {item.clientName}</span>}
        </div>
      </div>
    </Card>
  );
}

function SkeletonCard() {
  return (
    <article className="nb-card nb-h-full" aria-hidden="true">
      <figure className="nb-card__figure">
        <Skeleton variant="rectangular" height="200px" />
      </figure>
      <div className="nb-card__content nb-flex nb-flex-col nb-flex-1 nb-p-4">
        <Skeleton variant="title" width="80%" />
        <Skeleton variant="text" width="100%" />
        <Skeleton variant="text" width="60%" />
        <div className="nb-flex nb-flex-wrap nb-gap-1 nb-mb-3">
          <Skeleton variant="button" width="60px" height="24px" />
          <Skeleton variant="button" width="80px" height="24px" />
          <Skeleton variant="button" width="70px" height="24px" />
        </div>
        <div className="nb-mt-auto nb-pt-3 nb-border-t" style={{ borderTopWidth: 'var(--nb-border-width)', borderTopColor: 'var(--nb-border)' }}>
          <Skeleton variant="text" width="40%" height="12px" />
        </div>
      </div>
    </article>
  );
}

import React, { Link } from 'react';
import { formatPrice, formatDate, ORDER_STATUS_DISPLAY, ORDER_STATUS_COLORS } from '@shared/constants';
import type { Order } from '@shared/types';