/**
 * Shared constants for Video Editor Platform
 */

import type { ServicePackage, AddonService, VideoCategory } from '../types';

// ============================================
// Default Service Packages
// ============================================

export const DEFAULT_PACKAGES: Omit<ServicePackage, 'id' | 'createdAt' | 'updatedAt'>[] = [
  {
    name: 'Starter Reel',
    shortDescription: 'Perfect for single Instagram Reel/TikTok',
    description: 'Ideal for creators who need one high-quality short-form video. Includes basic cuts, music sync, text overlays, and color correction.',
    price: 150000, // ₹1,500 in paise
    currency: 'INR',
    features: [
      'Up to 60 seconds final video',
      'Basic cuts & transitions',
      'Music synchronization',
      'Text overlays & captions',
      'Basic color correction',
      '1 revision included',
      'Delivery in 3 business days',
    ],
    deliveryTimeDays: 3,
    revisionsIncluded: 1,
    videoLengthLimitSeconds: 60,
    maxSourceFiles: 10,
    maxSourceFileSizeMB: 500,
    includesColorGrading: false,
    includesSoundDesign: false,
    includesMotionGraphics: false,
    includesSubtitles: true,
    isActive: true,
    isPopular: false,
    order: 1,
  },
  {
    name: 'Pro YouTube Video',
    shortDescription: 'Full YouTube video editing package',
    description: 'Complete editing for YouTube content. Includes intro/outro, b-roll integration, sound design, color grading, and thumbnail design.',
    price: 500000, // ₹5,000 in paise
    currency: 'INR',
    features: [
      'Up to 10 minutes final video',
      'Professional cuts & pacing',
      'Custom intro/outro animation',
      'B-roll integration',
      'Advanced color grading',
      'Sound design & mixing',
      'Background music licensing',
      'Custom thumbnail design',
      'Subtitles/captions (SRT)',
      '2 revisions included',
      'Delivery in 5 business days',
    ],
    deliveryTimeDays: 5,
    revisionsIncluded: 2,
    videoLengthLimitSeconds: 600,
    maxSourceFiles: 30,
    maxSourceFileSizeMB: 1000,
    includesColorGrading: true,
    includesSoundDesign: true,
    includesMotionGraphics: true,
    includesSubtitles: true,
    isActive: true,
    isPopular: true,
    order: 2,
  },
  {
    name: 'Wedding Highlight Film',
    shortDescription: 'Cinematic wedding highlight video',
    description: 'Emotional cinematic wedding film with storytelling, color grading, licensed music, and multiple format delivery.',
    price: 1500000, // ₹15,000 in paise
    currency: 'INR',
    features: [
      '3-5 minute highlight film',
      'Cinematic storytelling edit',
      'Professional color grading',
      'Licensed music selection',
      'Audio cleanup & vows enhancement',
      'Drone footage integration (if provided)',
      'Teaser trailer (30-60s)',
      'Full ceremony edit (optional addon)',
      'Both 16:9 & 9:16 versions',
      '2 revisions included',
      'Delivery in 10 business days',
    ],
    deliveryTimeDays: 10,
    revisionsIncluded: 2,
    videoLengthLimitSeconds: 300,
    maxSourceFiles: 100,
    maxSourceFileSizeMB: 2000,
    includesColorGrading: true,
    includesSoundDesign: true,
    includesMotionGraphics: false,
    includesSubtitles: false,
    isActive: true,
    isPopular: false,
    order: 3,
  },
  {
    name: 'Corporate & Business',
    shortDescription: 'Professional corporate video editing',
    description: 'Polished corporate videos for brand promotion, training, testimonials, and internal communications.',
    price: 800000, // ₹8,000 in paise
    currency: 'INR',
    features: [
      'Up to 5 minutes final video',
      'Professional pacing & structure',
      'Lower thirds & name titles',
      'Logo animation & branding',
      'Color correction & grading',
      'Voiceover sync & cleanup',
      'Stock footage integration (if needed)',
      'Subtitles in multiple languages',
      '2 revisions included',
      'Delivery in 5 business days',
    ],
    deliveryTimeDays: 5,
    revisionsIncluded: 2,
    videoLengthLimitSeconds: 300,
    maxSourceFiles: 40,
    maxSourceFileSizeMB: 1000,
    includesColorGrading: true,
    includesSoundDesign: true,
    includesMotionGraphics: true,
    includesSubtitles: true,
    isActive: true,
    isPopular: false,
    order: 4,
  },
  {
    name: 'Social Media Pack',
    shortDescription: '4 short-form videos for the price of 3',
    description: 'Bulk package for consistent social media content. Perfect for weekly Reels/TikToks/Shorts.',
    price: 400000, // ₹4,000 in paise
    currency: 'INR',
    features: [
      '4 videos up to 60 seconds each',
      'Consistent branding across all',
      'Music sync & transitions',
      'Text overlays & captions',
      'Basic color correction',
      '1 revision per video',
      'Delivery in 5 business days (all 4)',
      'Priority scheduling',
    ],
    deliveryTimeDays: 5,
    revisionsIncluded: 1,
    videoLengthLimitSeconds: 60,
    maxSourceFiles: 40,
    maxSourceFileSizeMB: 500,
    includesColorGrading: false,
    includesSoundDesign: false,
    includesMotionGraphics: false,
    includesSubtitles: true,
    isActive: true,
    isPopular: false,
    order: 5,
  },
];

// ============================================
// Category Configuration
// ============================================

export const CATEGORY_CONFIG: Record<VideoCategory, { label: string; icon: string; color: string; description: string }> = {
  reels: {
    label: 'Reels / TikTok',
    icon: '📱',
    color: '#ff006e',
    description: 'Vertical short-form content for Instagram, TikTok, YouTube Shorts',
  },
  youtube: {
    label: 'YouTube Videos',
    icon: '▶️',
    color: '#ff0000',
    description: 'Horizontal long-form content for YouTube',
  },
  wedding: {
    label: 'Wedding / Events',
    icon: '💍',
    color: '#8338ec',
    description: 'Cinematic wedding films and event highlights',
  },
  corporate: {
    label: 'Corporate / Business',
    icon: '🏢',
    color: '#00a6fb',
    description: 'Professional business videos, testimonials, promos',
  },
  'music-video': {
    label: 'Music Videos',
    icon: '🎵',
    color: '#ff9f1c',
    description: 'Artistic music videos with sync and effects',
  },
  documentary: {
    label: 'Documentary',
    icon: '📽️',
    color: '#06d6a0',
    description: 'Story-driven documentary editing',
  },
  'social-media': {
    label: 'Social Media Content',
    icon: '📲',
    color: '#ffeb00',
    description: 'Multi-platform social media content',
  },
  commercial: {
    label: 'Commercial / Ads',
    icon: '📺',
    color: '#fb5607',
    description: 'High-production commercial advertisements',
  },
  other: {
    label: 'Other',
    icon: '🎬',
    color: '#6c757d',
    description: 'Any other type of video editing',
  },
};

// ============================================
// Order Status Flow
// ============================================

export const ORDER_STATUS_FLOW: readonly string[] = [
  'pending',
  'payment_pending',
  'paid',
  'in_review',
  'in_progress',
  'review_ready',
  'revision_requested',
  'revision_in_progress',
  'completed',
  'delivered',
] as const;

export const ADMIN_ACTIONABLE_STATUSES: readonly string[] = [
  'paid',
  'in_review',
  'in_progress',
  'review_ready',
  'revision_requested',
  'revision_in_progress',
  'completed',
] as const;

export const CLIENT_VISIBLE_STATUSES: readonly string[] = [
  'pending',
  'payment_pending',
  'paid',
  'in_review',
  'in_progress',
  'review_ready',
  'revision_requested',
  'revision_in_progress',
  'completed',
  'delivered',
  'cancelled',
] as const;

// ============================================
// Notification Templates
// ============================================

export const NOTIFICATION_TEMPLATES = {
  order_created: {
    title: 'Order Received!',
    message: 'Your order {orderNumber} has been created. Complete payment to confirm.',
  },
  payment_success: {
    title: 'Payment Confirmed ✅',
    message: 'Payment for order {orderNumber} received. Your project is now queued.',
  },
  payment_failed: {
    title: 'Payment Failed',
    message: 'Payment for order {orderNumber} could not be processed. Please try again.',
  },
  order_status_changed: {
    title: 'Order Update: {orderNumber}',
    message: 'Your order status changed to: {status}',
  },
  new_message: {
    title: 'New Message from {senderName}',
    message: '{preview}',
  },
  delivery_ready: {
    title: 'Your Video is Ready! 🎬',
    message: 'Order {orderNumber} has been completed. Click to view/download.',
  },
  revision_requested: {
    title: 'Revision Requested',
    message: 'Client requested changes for order {orderNumber}. Please review.',
  },
  admin_note: {
    title: 'Note from Editor',
    message: '{preview}',
  },
} as const;

// ============================================
// Email Templates
// ============================================

export const EMAIL_TEMPLATES = {
  order_confirmation: {
    subject: 'Order Confirmed: {orderNumber} - Video Editing Service',
    templateId: 'order_confirmation',
  },
  payment_receipt: {
    subject: 'Payment Receipt: {orderNumber} - {amount}',
    templateId: 'payment_receipt',
  },
  order_status_update: {
    subject: 'Update on Your Order: {orderNumber}',
    templateId: 'order_status_update',
  },
  delivery_ready: {
    subject: 'Your Video is Ready: {orderNumber}',
    templateId: 'delivery_ready',
  },
  revision_request: {
    subject: 'Revision Requested: {orderNumber}',
    templateId: 'revision_request',
  },
  welcome: {
    subject: 'Welcome to {businessName}!',
    templateId: 'welcome',
  },
} as const;

// ============================================
// Pagination Defaults
// ============================================

export const PAGINATION_DEFAULTS = {
  PORTFOLIO: 12,
  ORDERS_ADMIN: 20,
  ORDERS_CLIENT: 10,
  MESSAGES: 50,
} as const;

// ============================================
// File Size Formatters
// ============================================

export function formatFileSize(bytes: number): string {
  if (bytes === 0) return '0 Bytes';
  const k = 1024;
  const sizes = ['Bytes', 'KB', 'MB', 'GB', 'TB'];
  const i = Math.floor(Math.log(bytes) / Math.log(k));
  return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
}

export function formatPrice(paise: number, currency: 'INR' = 'INR'): string {
  const rupees = paise / 100;
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency,
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  }).format(rupees);
}

export function formatDate(date: Date | string | number, options?: Intl.DateTimeFormatOptions): string {
  const d = new Date(date);
  return d.toLocaleDateString('en-IN', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
    ...options,
  });
}

export function formatDateTime(date: Date | string | number): string {
  return formatDate(date, {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
}

export function generateOrderNumber(): string {
  const date = new Date();
  const year = date.getFullYear();
  const random = Math.floor(Math.random() * 1000000).toString().padStart(6, '0');
  return `VE-${year}-${random}`;
}

// ============================================
// Validation Helpers
// ============================================

export function isValidVideoUrl(url: string): boolean {
  try {
    const u = new URL(url);
    return (
      u.hostname.includes('youtube.com') ||
      u.hostname.includes('youtu.be') ||
      u.hostname.includes('vimeo.com') ||
      u.hostname.includes('drive.google.com') ||
      u.hostname.includes('dropbox.com') ||
      u.hostname.includes('wetransfer.com')
    );
  } catch {
    return false;
  }
}

export function getVideoPlatform(url: string): string {
  try {
    const u = new URL(url);
    if (u.hostname.includes('youtube.com') || u.hostname.includes('youtu.be')) return 'YouTube';
    if (u.hostname.includes('vimeo.com')) return 'Vimeo';
    if (u.hostname.includes('drive.google.com')) return 'Google Drive';
    if (u.hostname.includes('dropbox.com')) return 'Dropbox';
    if (u.hostname.includes('wetransfer.com')) return 'WeTransfer';
    return u.hostname;
  } catch {
    return 'Unknown';
  }
}

// ============================================
// Environment Validation
// ============================================

export const REQUIRED_ENV_VARS = [
  'FIREBASE_PROJECT_ID',
  'FIREBASE_CLIENT_EMAIL',
  'FIREBASE_PRIVATE_KEY',
  'FIREBASE_API_KEY',
  'FIREBASE_AUTH_DOMAIN',
  'FIREBASE_STORAGE_BUCKET',
  'FIREBASE_MESSAGING_SENDER_ID',
  'FIREBASE_APP_ID',
  'GOOGLE_DRIVE_CLIENT_ID',
  'GOOGLE_DRIVE_CLIENT_SECRET',
  'GOOGLE_DRIVE_REDIRECT_URI',
  'GOOGLE_DRIVE_REFRESH_TOKEN',
  'ADMIN_EMAIL',
  'ADMIN_PASSWORD_HASH', // or use Firebase Admin SDK for admin creation
  'SMTP_HOST',
  'SMTP_PORT',
  'SMTP_USER',
  'SMTP_PASS',
  'FROM_EMAIL',
  'CLIENT_URL',
] as const;

export function validateEnv(): { valid: boolean; missing: string[] } {
  const missing = REQUIRED_ENV_VARS.filter((key) => !process.env[key]);
  return {
    valid: missing.length === 0,
    missing,
  };
}