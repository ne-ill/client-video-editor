/**
 * Portfolio Page
 * Video Editor Platform - Public Portfolio Gallery
 */

import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { Filter, Search, X, ChevronLeft, ChevronRight, Play, ExternalLink } from 'lucide-react';
import { useOrders } from '../context/OrderContext';
import { PageHeader } from '../components/ui/PageHeader';
import { Card } from '../components/ui/Card';
import { Button } from '../components/ui/Button';
import { Select } from '../components/ui/Select';
import { Input } from '../components/ui/Input';
import { Badge } from '../components/ui/Badge';
import { Skeleton } from '../components/ui/Skeleton';
import { EmptyState } from '../components/ui/EmptyState';
import { CATEGORY_CONFIG, VIDEO_CATEGORIES } from '@shared/constants';
import type { PortfolioItem, VideoCategory } from '@shared/types';

const ITEMS_PER_PAGE = 12;

export function Portfolio() {
  const [items, setItems] = useState<PortfolioItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedCategory, setSelectedCategory] = useState<VideoCategory | 'all'>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [currentPage, setCurrentPage] = useState(1);
  const [totalItems, setTotalItems] = useState(0);

  // Fetch portfolio items
  useEffect(() => {
    fetchPortfolioItems();
  }, [selectedCategory, searchQuery, currentPage]);

  const fetchPortfolioItems = async () => {
    setLoading(true);
    try {
      // In a real app, this would be a Firestore query
      // For now, using mock data
      const mockItems = getMockPortfolioItems();
      let filtered = mockItems;

      if (selectedCategory !== 'all') {
        filtered = filtered.filter(item => item.category === selectedCategory);
      }

      if (searchQuery) {
        const query = searchQuery.toLowerCase();
        filtered = filtered.filter(item =>
          item.title.toLowerCase().includes(query) ||
          item.description.toLowerCase().includes(query) ||
          item.tags.some(tag => tag.toLowerCase().includes(query))
        );
      }

      setTotalItems(filtered.length);
      const start = (currentPage - 1) * ITEMS_PER_PAGE;
      setItems(filtered.slice(start, start + ITEMS_PER_PAGE));
    } catch (error) {
      console.error('Failed to fetch portfolio:', error);
    } finally {
      setLoading(false);
    }
  };

  const totalPages = Math.ceil(totalItems / ITEMS_PER_PAGE);

  const handleCategoryChange = (category: VideoCategory | 'all') => {
    setSelectedCategory(category);
    setCurrentPage(1);
  };

  const handleSearch = (e: React.ChangeEvent<HTMLInputElement>) => {
    setSearchQuery(e.target.value);
    setCurrentPage(1);
  };

  const clearFilters = () => {
    setSelectedCategory('all');
    setSearchQuery('');
    setCurrentPage(1);
  };

  const hasActiveFilters = selectedCategory !== 'all' || searchQuery;

  return (
    <div className="nb-flex nb-flex-col">
      <PageHeader
        title="Portfolio"
        subtitle="Selected works across categories — Reels, YouTube, Weddings, Corporate & more"
        breadcrumbs={[{ label: 'Home', href: '/' }, { label: 'Portfolio' }]}
      />

      {/* Filters */}
      <section className="nb-mb-8" aria-label="Portfolio filters">
        <div className="nb-container">
          <div className="nb-flex nb-flex-col nb-lg:flex-row nb-items-start nb-lg:items-center nb-justify-between nb-gap-4">
            <div className="nb-flex nb-flex-wrap nb-items-center nb-gap-3">
              <label htmlFor="category-filter" className="nb-font-bold nb-uppercase nb-track-wide nb-text-sm nb-white-space-nowrap">
                Category:
              </label>
              <Select
                id="category-filter"
                value={selectedCategory}
                onChange={handleCategoryChange}
                options={[
                  { value: 'all', label: 'All Categories' },
                  ...VIDEO_CATEGORIES.map(c => ({ value: c.value, label: c.label })),
                ]}
                className="nb-w-auto nb-min-w-[200px]"
              />
              <div className="nb-relative nb-flex-1 nb-max-w-md">
                <Search className="nb-absolute nb-left-3 nb-top-1/2 -translate-y-1/2 nb-text-muted" size={18} aria-hidden="true" />
                <Input
                  id="portfolio-search"
                  type="search"
                  placeholder="Search portfolio..."
                  value={searchQuery}
                  onChange={handleSearch}
                  className="nb-pl-10"
                  aria-label="Search portfolio items"
                />
              </div>
            </div>

            {hasActiveFilters && (
              <Button variant="ghost" onClick={clearFilters} leftIcon={<X size={16} />}>
                Clear Filters
              </Button>
            )}
          </div>
        </div>
      </section>

      {/* Portfolio Grid */}
      <section aria-label="Portfolio items">
        <div className="nb-container">
          {loading ? (
            <div className="nb-grid nb-grid-2 nb-md:grid-3 nb-lg:grid-4 nb-gap-6" role="list">
              {Array.from({ length: ITEMS_PER_PAGE }).map((_, i) => (
                <SkeletonCard key={i} />
              ))}
            </div>
          ) : items.length > 0 ? (
            <>
              <div className="nb-grid nb-grid-2 nb-md:grid-3 nb-lg:grid-4 nb-gap-6" role="list">
                {items.map((item) => (
                  <PortfolioCard key={item.id} item={item} />
                ))}
              </div>

              {/* Pagination */}
              {totalPages > 1 && (
                <nav className="nb-flex nb-items-center nb-justify-center nb-gap-2 nb-mt-10" aria-label="Pagination">
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => setCurrentPage(p => Math.max(1, p - 1))}
                    disabled={currentPage === 1}
                    aria-label="Previous page"
                  >
                    <ChevronLeft size={18} />
                  </Button>
                  <div className="nb-flex nb-items-center nb-gap-1">
                    {Array.from({ length: Math.min(5, totalPages) }, (_, i) => {
                      let pageNum;
                      if (totalPages <= 5) {
                        pageNum = i + 1;
                      } else if (currentPage <= 3) {
                        pageNum = i + 1;
                      } else if (currentPage >= totalPages - 2) {
                        pageNum = totalPages - 4 + i;
                      } else {
                        pageNum = currentPage - 2 + i;
                      }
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
                    aria-label="Next page"
                  >
                    <ChevronRight size={18} />
                  </Button>
                </nav>
              )}
            </>
          ) : (
            <EmptyState
              variant="portfolio"
              title="No Projects Found"
              description={hasActiveFilters
                ? 'Try adjusting your filters or search terms to find what you\'re looking for.'
                : 'No portfolio items have been added yet. Check back soon!'}
              action={hasActiveFilters ? { label: 'Clear Filters', onClick: clearFilters, variant: 'primary' } : undefined}
            />
          )}
        </div>
      </section>

      {/* CTA */}
      <section className="nb-py-16" style={{ backgroundColor: 'var(--nb-bg-alt)' }}>
        <div className="nb-container nb-text-center nb-max-w-2xl nb-mx-auto">
          <h2 className="nb-font-black nb-mb-4" style={{ fontSize: 'clamp(1.5rem, 4vw, 2.5rem)' }}>
            Want to See Your Project Here?
          </h2>
          <p className="nb-text-muted nb-mb-6 nb-text-lg">
            Let\'s create something amazing together. Choose a package and start your project today.
          </p>
          <Link to="/services">
            <Button size="lg" rightIcon={<Play size={20} />}>
              Start Your Project
            </Button>
          </Link>
        </div>
      </section>
    </div>
  );
}

function PortfolioCard({ item }: { item: PortfolioItem }) {
  const config = CATEGORY_CONFIG[item.category];

  return (
    <article className="nb-card nb-card--yellow nb-h-full nb-flex nb-flex-col" role="listitem">
      <figure className="nb-card__figure nb-relative nb-overflow-hidden">
        <img
          src={item.thumbnailUrl}
          alt={item.title}
          className="nb-card__image nb-w-full nb-h-full nb-object-cover nb-transition-transform nb-duration-300 nb-hover:scale-105"
          loading="lazy"
        />
        <div className="nb-absolute nb-inset-0 nb-flex nb-items-center nb-justify-center nb-bg-black/50 nb-opacity-0 nb-hover:nb-opacity-100 nb-transition-opacity">
          <Button variant="secondary" size="sm" leftIcon={<Play size={18} />}>
            Watch
          </Button>
        </div>
        <div className="nb-absolute nb-top-3 nb-left-3 nb-flex nb-flex-col nb-gap-2">
          <Badge variant={item.category as any} className="nb-text-xs">
            {config.label}
          </Badge>
          {item.isFeatured && (
            <Badge variant="accent" className="nb-text-xs">Featured</Badge>
          )}
        </div>
        <div className="nb-absolute nb-bottom-3 nb-right-3">
          <a
            href={item.videoUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="nb-btn nb-btn--ghost nb-btn--sm nb-rounded-full nb-p-2"
            aria-label={`Watch ${item.title} on external site`}
          >
            <ExternalLink size={16} />
          </a>
        </div>
      </figure>
      <div className="nb-card__content nb-flex nb-flex-col nb-flex-1 nb-p-4">
        <h3 className="nb-font-black nb-mb-2 nb-text-lg" style={{ lineHeight: 1.3 }}>{item.title}</h3>
        <p className="nb-text-muted nb-text-sm nb-mb-3 nb-line-clamp-2">{item.description}</p>
        <div className="nb-flex nb-flex-wrap nb-gap-1 nb-mb-3">
          {item.tags.slice(0, 4).map((tag, i) => (
            <Badge key={i} variant="default" className="nb-text-xs">{tag}</Badge>
          ))}
          {item.tags.length > 4 && (
            <Badge variant="default" className="nb-text-xs">+{item.tags.length - 4} more</Badge>
          )}
        </div>
        <div className="nb-flex nb-items-center nb-justify-between nb-mt-auto nb-pt-3 nb-border-t" style={{ borderTopWidth: 'var(--nb-border-width)', borderTopColor: 'var(--nb-border)' }}>
          <span className="nb-text-xs nb-text-muted">{item.projectDate ? new Date(item.projectDate).toLocaleDateString('en-IN', { month: 'short', year: 'numeric' }) : ''}</span>
          {item.clientName && (
            <span className="nb-text-xs nb-text-muted">Client: {item.clientName}</span>
          )}
        </div>
      </div>
    </article>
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

// Mock data - replace with Firestore query in production
function getMockPortfolioItems(): PortfolioItem[] {
  return [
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
    {
      id: '5',
      title: 'Music Video - "Midnight Dreams"',
      description: 'Artistic music video with visual effects, color grading, and perfect beat synchronization.',
      thumbnailUrl: 'https://picsum.photos/seed/portfolio5/640/360.jpg',
      videoUrl: 'https://youtube.com/watch?v=example5',
      category: 'music-video',
      tags: ['Music Video', 'VFX', 'Beat Sync', 'Color Grading'],
      duration: '3:15',
      clientName: 'Artist Name',
      projectDate: new Date('2024-04-05'),
      isFeatured: true,
      order: 5,
      createdAt: new Date('2024-04-05'),
      updatedAt: new Date('2024-04-05'),
    },
    {
      id: '6',
      title: 'Documentary Short - "Local Heroes"',
      description: '10-minute documentary with interview footage, b-roll, archival images, and narrative structure.',
      thumbnailUrl: 'https://picsum.photos/seed/portfolio6/640/360.jpg',
      videoUrl: 'https://vimeo.com/example6',
      category: 'documentary',
      tags: ['Documentary', 'Interviews', 'Storytelling', 'Archival'],
      duration: '10:00',
      clientName: 'Local NGO',
      projectDate: new Date('2024-04-20'),
      isFeatured: false,
      order: 6,
      createdAt: new Date('2024-04-20'),
      updatedAt: new Date('2024-04-20'),
    },
    {
      id: '7',
      title: 'Fashion Brand Social Media Pack',
      description: '15 vertical videos for Instagram/TikTok with fast cuts, trending audio, and brand-consistent styling.',
      thumbnailUrl: 'https://picsum.photos/seed/portfolio7/640/360.jpg',
      videoUrl: 'https://instagram.com/reel/example7',
      category: 'social-media',
      tags: ['Social Media', 'Fashion', 'Vertical Video', 'Trending Audio'],
      duration: '0:30',
      clientName: 'FashionBrand Co.',
      projectDate: new Date('2024-05-01'),
      isFeatured: false,
      order: 7,
      createdAt: new Date('2024-05-01'),
      updatedAt: new Date('2024-05-01'),
    },
    {
      id: '8',
      title: 'Commercial Ad - Fitness App',
      description: '30-second high-energy commercial with motion graphics, 3D elements, and professional sound design.',
      thumbnailUrl: 'https://picsum.photos/seed/portfolio8/640/360.jpg',
      videoUrl: 'https://youtube.com/watch?v=example8',
      category: 'commercial',
      tags: ['Commercial', 'Motion Graphics', '3D', 'Sound Design'],
      duration: '0:30',
      clientName: 'FitApp Inc.',
      projectDate: new Date('2024-05-15'),
      isFeatured: true,
      order: 8,
      createdAt: new Date('2024-05-15'),
      updatedAt: new Date('2024-05-15'),
    },
  ];
}