/**
 * Shared TypeScript types for Video Editor Platform
 * Used by both client and server
 */

// ============================================
// User & Authentication Types
// ============================================

export type UserRole = 'client' | 'admin';

export interface User {
  uid: string;
  email: string;
  displayName: string | null;
  photoURL: string | null;
  role: UserRole;
  createdAt: Date;
  updatedAt: Date;
  // Client-specific
  phoneNumber?: string;
  instagramHandle?: string;
  // Admin-specific
  businessName?: string;
  businessDescription?: string;
  website?: string;
}

export interface AuthTokens {
  accessToken: string;
  refreshToken: string;
  expiresIn: number;
}

// ============================================
// Portfolio Types
// ============================================

export interface PortfolioItem {
  id: string;
  title: string;
  description: string;
  thumbnailUrl: string;
  videoUrl: string;
  category: VideoCategory;
  tags: string[];
  duration: string; // e.g., "0:45"
  clientName?: string;
  projectDate: Date;
  isFeatured: boolean;
  order: number;
  createdAt: Date;
  updatedAt: Date;
}

export type VideoCategory =
  | 'reels'
  | 'youtube'
  | 'wedding'
  | 'corporate'
  | 'music-video'
  | 'documentary'
  | 'social-media'
  | 'commercial'
  | 'other';

export const VIDEO_CATEGORIES: { value: VideoCategory; label: string }[] = [
  { value: 'reels', label: 'Instagram Reels / TikTok' },
  { value: 'youtube', label: 'YouTube Videos' },
  { value: 'wedding', label: 'Wedding / Events' },
  { value: 'corporate', label: 'Corporate / Business' },
  { value: 'music-video', label: 'Music Videos' },
  { value: 'documentary', label: 'Documentary' },
  { value: 'social-media', label: 'Social Media Content' },
  { value: 'commercial', label: 'Commercial / Ads' },
  { value: 'other', label: 'Other' },
];

// ============================================
// Service & Pricing Types
// ============================================

export interface ServicePackage {
  id: string;
  name: string;
  description: string;
  shortDescription: string;
  price: number; // in INR (paise for Razorpay)
  currency: 'INR';
  features: string[];
  deliveryTimeDays: number;
  revisionsIncluded: number;
  videoLengthLimitSeconds: number; // max duration of final video
  maxSourceFiles: number;
  maxSourceFileSizeMB: number;
  includesColorGrading: boolean;
  includesSoundDesign: boolean;
  includesMotionGraphics: boolean;
  includesSubtitles: boolean;
  isActive: boolean;
  isPopular: boolean;
  order: number;
  createdAt: Date;
  updatedAt: Date;
}

export interface AddonService {
  id: string;
  name: string;
  description: string;
  price: number;
  currency: 'INR';
  deliveryTimeDaysAdditional: number;
  isActive: boolean;
  createdAt: Date;
  updatedAt: Date;
}

export const DEFAULT_ADDONS: Omit<AddonService, 'id' | 'createdAt' | 'updatedAt'>[] = [
  {
    name: 'Express Delivery (24h)',
    description: 'Get your video within 24 hours',
    price: 2000,
    currency: 'INR',
    deliveryTimeDaysAdditional: -2, // reduces base time
    isActive: true,
  },
  {
    name: 'Extra Revision',
    description: 'One additional revision round',
    price: 500,
    currency: 'INR',
    deliveryTimeDaysAdditional: 1,
    isActive: true,
  },
  {
    name: 'Source Files Delivery',
    description: 'Receive project files (Premiere/After Effects)',
    price: 1500,
    currency: 'INR',
    deliveryTimeDaysAdditional: 0,
    isActive: true,
  },
  {
    name: 'Vertical + Horizontal Versions',
    description: 'Both 9:16 and 16:9 aspect ratios',
    price: 1000,
    currency: 'INR',
    deliveryTimeDaysAdditional: 1,
    isActive: true,
  },
  {
    name: 'Custom Motion Graphics',
    description: 'Animated logos, lower thirds, transitions',
    price: 3000,
    currency: 'INR',
    deliveryTimeDaysAdditional: 2,
    isActive: true,
  },
];

// ============================================
// Order Types
// ============================================

export type OrderStatus =
  | 'pending'           // Order created, awaiting payment
  | 'payment_pending'   // Payment initiated
  | 'paid'              // Payment confirmed
  | 'in_review'         // Editor reviewing requirements
  | 'in_progress'       // Editor working on it
  | 'review_ready'      // First draft ready for client review
  | 'revision_requested' // Client requested changes
  | 'revision_in_progress' // Editor making revisions
  | 'completed'         // Final delivery done
  | 'delivered'         // Client confirmed receipt
  | 'cancelled'         // Order cancelled
  | 'refunded';         // Payment refunded

export type OrderStatusDisplay =
  | 'Pending Payment'
  | 'Payment Processing'
  | 'Confirmed & Queued'
  | 'Under Review'
  | 'Editing in Progress'
  | 'Ready for Review'
  | 'Revision Requested'
  | 'Revision in Progress'
  | 'Completed'
  | 'Delivered'
  | 'Cancelled'
  | 'Refunded';

export const ORDER_STATUS_DISPLAY: Record<OrderStatus, OrderStatusDisplay> = {
  pending: 'Pending Payment',
  payment_pending: 'Payment Processing',
  paid: 'Confirmed & Queued',
  in_review: 'Under Review',
  in_progress: 'Editing in Progress',
  review_ready: 'Ready for Review',
  revision_requested: 'Revision Requested',
  revision_in_progress: 'Revision in Progress',
  completed: 'Completed',
  delivered: 'Delivered',
  cancelled: 'Cancelled',
  refunded: 'Refunded',
};

export const ORDER_STATUS_COLORS: Record<OrderStatus, 'default' | 'warning' | 'success' | 'error' | 'info'> = {
  pending: 'warning',
  payment_pending: 'info',
  paid: 'success',
  in_review: 'info',
  in_progress: 'info',
  review_ready: 'warning',
  revision_requested: 'warning',
  revision_in_progress: 'info',
  completed: 'success',
  delivered: 'success',
  cancelled: 'error',
  refunded: 'error',
};

export interface Order {
  id: string;
  orderNumber: string; // Human-readable: VE-2024-001234
  clientId: string;
  clientEmail: string;
  clientName: string;
  packageId: string;
  packageName: string;
  packagePrice: number;
  addonIds: string[];
  addonNames: string[];
  addonPrices: number[];
  subtotal: number;
  total: number;
  currency: 'INR';
  status: OrderStatus;
  // Requirements
  requirements: string;
  referenceLinks: string[]; // YouTube, Vimeo, Drive links
  // Files
  uploadedFiles: UploadedFile[];
  // Delivery
  deliveryFiles: DeliveryFile[];
  deliveryLinks: DeliveryLink[];
  // Communication
  messages: OrderMessage[];
  // Timestamps
  createdAt: Date;
  updatedAt: Date;
  paidAt?: Date;
  startedAt?: Date;
  firstDraftAt?: Date;
  completedAt?: Date;
  deliveredAt?: Date;
  // Admin notes
  adminNotes?: string;
  // Revision tracking
  revisionCount: number;
  maxRevisions: number;
}

export interface UploadedFile {
  id: string;
  fileName: string;
  originalName: string;
  mimeType: string;
  size: number; // bytes
  url: string; // Firebase Storage or Google Drive URL
  thumbnailUrl?: string;
  type: 'image' | 'video' | 'audio' | 'document';
  uploadedAt: Date;
  uploadedBy: 'client' | 'admin';
}

export interface DeliveryFile {
  id: string;
  fileName: string;
  mimeType: string;
  size: number;
  url: string;
  thumbnailUrl?: string;
  version: number; // 1 = first draft, 2 = revision 1, etc.
  uploadedAt: Date;
  uploadedBy: string; // admin UID
}

export interface DeliveryLink {
  id: string;
  label: string; // "Google Drive", "WeTransfer", "Vimeo", "Custom"
  url: string;
  expiresAt?: Date;
  addedAt: Date;
  addedBy: string;
}

export interface OrderMessage {
  id: string;
  orderId: string;
  senderId: string;
  senderName: string;
  senderRole: UserRole;
  content: string;
  type: 'text' | 'file' | 'system';
  fileUrl?: string;
  fileName?: string;
  isRead: boolean;
  createdAt: Date;
}

// ============================================
// Payment Types (Razorpay)
// ============================================

export interface PaymentOrder {
  id: string; // Razorpay order_id
  amount: number; // in paise
  currency: 'INR';
  receipt: string; // Our order ID
  status: 'created' | 'attempted' | 'paid';
  attempts: number;
  createdAt: number; // Unix timestamp
}

export interface PaymentVerification {
  razorpayOrderId: string;
  razorpayPaymentId: string;
  razorpaySignature: string;
}

export interface PaymentDetails {
  id: string;
  orderId: string;
  razorpayOrderId: string;
  razorpayPaymentId?: string;
  razorpaySignature?: string;
  amount: number;
  currency: 'INR';
  method?: string; // 'upi', 'card', 'netbanking', 'wallet'
  status: 'created' | 'pending' | 'success' | 'failed' | 'refunded';
  paidAt?: Date;
  refundedAt?: Date;
  refundId?: string;
  createdAt: Date;
  updatedAt: Date;
}

// ============================================
// Notification Types
// ============================================

export type NotificationType =
  | 'order_created'
  | 'payment_success'
  | 'payment_failed'
  | 'order_status_changed'
  | 'new_message'
  | 'delivery_ready'
  | 'revision_requested'
  | 'admin_note';

export interface Notification {
  id: string;
  userId: string;
  type: NotificationType;
  title: string;
  message: string;
  orderId?: string;
  isRead: boolean;
  createdAt: Date;
  readAt?: Date;
}

// ============================================
// Google Drive Integration
// ============================================

export interface DriveFolder {
  id: string;
  name: string;
  webViewLink: string;
  createdAt: Date;
}

export interface DriveFile {
  id: string;
  name: string;
  mimeType: string;
  size: string; // bytes as string from Drive API
  webViewLink: string;
  webContentLink: string; // Direct download link
  thumbnailLink?: string;
  parents?: string[];
  createdTime: string;
  modifiedTime: string;
}

// ============================================
// API Response Types
// ============================================

export interface ApiResponse<T = unknown> {
  success: boolean;
  data?: T;
  error?: {
    code: string;
    message: string;
    details?: unknown;
  };
  meta?: {
    page?: number;
    limit?: number;
    total?: number;
    totalPages?: number;
  };
}

export interface PaginatedResponse<T> extends ApiResponse<T[]> {
  meta: {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
  };
}

// ============================================
// Form Validation Schemas (Zod-ready types)
// ============================================

export interface CreateOrderFormData {
  packageId: string;
  addonIds: string[];
  requirements: string;
  referenceLinks: string[];
  files: File[]; // Handled separately in form
}

export interface PortfolioFormData {
  title: string;
  description: string;
  category: VideoCategory;
  tags: string[];
  videoUrl: string;
  thumbnailFile: File | null;
  isFeatured: boolean;
}

export interface PackageFormData {
  name: string;
  description: string;
  shortDescription: string;
  price: number;
  features: string[];
  deliveryTimeDays: number;
  revisionsIncluded: number;
  videoLengthLimitSeconds: number;
  maxSourceFiles: number;
  maxSourceFileSizeMB: number;
  includesColorGrading: boolean;
  includesSoundDesign: boolean;
  includesMotionGraphics: boolean;
  includesSubtitles: boolean;
  isActive: boolean;
  isPopular: boolean;
}

export interface AddonFormData {
  name: string;
  description: string;
  price: number;
  deliveryTimeDaysAdditional: number;
  isActive: boolean;
}

// ============================================
// Dashboard Stats
// ============================================

export interface DashboardStats {
  totalOrders: number;
  pendingOrders: number;
  inProgressOrders: number;
  completedOrders: number;
  totalRevenue: number; // in paise
  monthlyRevenue: number;
  averageOrderValue: number;
  conversionRate: number; // percentage
  recentOrders: Order[];
  topPackages: { packageId: string; name: string; count: number }[];
}

// ============================================
// File Upload Constraints
// ============================================

export const FILE_UPLOAD_CONSTRAINTS = {
  MAX_FILE_SIZE_MB: 500, // 500MB per file
  MAX_TOTAL_SIZE_MB: 2000, // 2GB total per order
  ALLOWED_IMAGE_TYPES: ['image/jpeg', 'image/png', 'image/webp', 'image/heic', 'image/heif'],
  ALLOWED_VIDEO_TYPES: [
    'video/mp4',
    'video/quicktime',
    'video/x-msvideo',
    'video/x-matroska',
    'video/webm',
    'video/mpeg'
  ],
  ALLOWED_AUDIO_TYPES: ['audio/mpeg', 'audio/wav', 'audio/aac', 'audio/mp4', 'audio/ogg'],
  ALLOWED_DOCUMENT_TYPES: ['application/pdf'],
  MAX_FILES_PER_ORDER: 50,
} as const;

// ============================================
// Utility Types
// ============================================

export type DeepPartial<T> = {
  [P in keyof T]?: T[P] extends object ? DeepPartial<T[P]> : T[P];
};

export type WithTimestamps<T> = T & {
  createdAt: Date;
  updatedAt: Date;
};

export type FirestoreTimestamp = {
  toDate(): Date;
  seconds: number;
  nanoseconds: number;
};

export function convertFirestoreTimestamp(ts: FirestoreTimestamp | Date | undefined): Date | undefined {
  if (!ts) return undefined;
  if (ts instanceof Date) return ts;
  if (typeof ts === 'object' && 'toDate' in ts) return ts.toDate();
  return new Date(ts as unknown as string | number);
}