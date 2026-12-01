/**
 * Order Context
 * Manages order state, creation, and real-time updates
 */

import React, { createContext, useContext, useState, useCallback, useEffect, ReactNode } from 'react';
import {
  collection,
  query,
  where,
  orderBy,
  onSnapshot,
  addDoc,
  updateDoc,
  deleteDoc,
  doc,
  getDoc,
  getDocs,
  limit,
  startAfter,
  type DocumentSnapshot,
  type QueryConstraint,
  writeBatch,
  serverTimestamp,
  Timestamp,
} from 'firebase/firestore';
import { db } from '../lib/firebase';
import { useAuth } from './AuthContext';
import type { Order, OrderStatus, UploadedFile, OrderMessage, ServicePackage, AddonService } from '@shared/types';
import { generateOrderNumber } from '@shared/constants';

interface OrderContextType {
  // State
  orders: Order[];
  currentOrder: Order | null;
  packages: ServicePackage[];
  addons: AddonService[];
  loading: boolean;
  error: string | null;
  hasMore: boolean;
  lastDoc: DocumentSnapshot | null;

  // Order actions
  createOrder: (data: CreateOrderData) => Promise<Order>;
  updateOrderStatus: (orderId: string, status: OrderStatus) => Promise<void>;
  addOrderMessage: (orderId: string, content: string, type?: 'text' | 'file', fileUrl?: string, fileName?: string) => Promise<void>;
  uploadOrderFiles: (orderId: string, files: File[], onProgress?: (progress: number) => void) => Promise<UploadedFile[]>;
  addDeliveryFiles: (orderId: string, files: DeliveryFileData[]) => Promise<void>;
  addDeliveryLinks: (orderId: string, links: DeliveryLinkData[]) => Promise<void>;

  // Package actions
  fetchPackages: () => Promise<void>;
  fetchAddons: () => Promise<void>;
  createPackage: (pkg: Omit<ServicePackage, 'id' | 'createdAt' | 'updatedAt'>) => Promise<void>;
  updatePackage: (id: string, pkg: Partial<ServicePackage>) => Promise<void>;
  deletePackage: (id: string) => Promise<void>;

  // Admin actions
  fetchAllOrders: (status?: OrderStatus) => Promise<void>;
  loadMoreOrders: () => Promise<void>;
  refreshOrders: () => Promise<void>;
  setCurrentOrder: (order: Order | null) => void;
}

interface CreateOrderData {
  packageId: string;
  addonIds: string[];
  requirements: string;
  referenceLinks: string[];
  files: File[];
}

interface DeliveryFileData {
  fileName: string;
  mimeType: string;
  size: number;
  url: string;
  thumbnailUrl?: string;
  version: number;
}

interface DeliveryLinkData {
  label: string;
  url: string;
  expiresAt?: Date;
}

const ORDERS_COLLECTION = 'orders';
const PACKAGES_COLLECTION = 'packages';
const ADDONS_COLLECTION = 'addons';

const DEFAULT_PACKAGES_IMPORT = await import('@shared/constants').then(m => m.DEFAULT_PACKAGES);
const DEFAULT_ADDONS_IMPORT = await import('@shared/constants').then(m => m.DEFAULT_ADDONS);

export function OrderProvider({ children }: { children: ReactNode }) {
  const { user, firebaseUser } = useAuth();

  const [orders, setOrders] = useState<Order[]>([]);
  const [currentOrder, setCurrentOrder] = useState<Order | null>(null);
  const [packages, setPackages] = useState<ServicePackage[]>([]);
  const [addons, setAddons] = useState<AddonService[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [hasMore, setHasMore] = useState(true);
  const [lastDoc, setLastDoc] = useState<DocumentSnapshot | null>(null);

  // ---- Package & Addon Management ----
  const fetchPackages = useCallback(async () => {
    try {
      const q = query(
        collection(db, PACKAGES_COLLECTION),
        where('isActive', '==', true),
        orderBy('order', 'asc')
      );
      const snapshot = await getDocs(q);
      const pkgs = snapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data(),
        createdAt: doc.data().createdAt?.toDate?.() || new Date(),
        updatedAt: doc.data().updatedAt?.toDate?.() || new Date(),
      })) as ServicePackage[];

      if (pkgs.length === 0) {
        // Initialize with defaults
        await initializeDefaultPackages();
        const freshSnapshot = await getDocs(q);
        const freshPkgs = freshSnapshot.docs.map(doc => ({
          id: doc.id,
          ...doc.data(),
          createdAt: doc.data().createdAt?.toDate?.() || new Date(),
          updatedAt: doc.data().updatedAt?.toDate?.() || new Date(),
        })) as ServicePackage[];
        setPackages(freshPkgs);
      } else {
        setPackages(pkgs);
      }
    } catch (err) {
      console.error('Fetch packages error:', err);
      setError('Failed to load packages');
    }
  }, []);

  const fetchAddons = useCallback(async () => {
    try {
      const q = query(
        collection(db, ADDONS_COLLECTION),
        where('isActive', '==', true),
        orderBy('createdAt', 'asc')
      );
      const snapshot = await getDocs(q);
      const addonList = snapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data(),
        createdAt: doc.data().createdAt?.toDate?.() || new Date(),
        updatedAt: doc.data().updatedAt?.toDate?.() || new Date(),
      })) as AddonService[];

      if (addonList.length === 0) {
        await initializeDefaultAddons();
        const freshSnapshot = await getDocs(q);
        const freshAddons = freshSnapshot.docs.map(doc => ({
          id: doc.id,
          ...doc.data(),
          createdAt: doc.data().createdAt?.toDate?.() || new Date(),
          updatedAt: doc.data().updatedAt?.toDate?.() || new Date(),
        })) as AddonService[];
        setAddons(freshAddons);
      } else {
        setAddons(addonList);
      }
    } catch (err) {
      console.error('Fetch addons error:', err);
      setError('Failed to load addons');
    }
  }, []);

  const initializeDefaultPackages = async () => {
    const batch = writeBatch(db);
    DEFAULT_PACKAGES_IMPORT.forEach((pkg, index) => {
      const ref = doc(collection(db, PACKAGES_COLLECTION));
      batch.set(ref, {
        ...pkg,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
    });
    await batch.commit();
  };

  const initializeDefaultAddons = async () => {
    const batch = writeBatch(db);
    DEFAULT_ADDONS_IMPORT.forEach((addon, index) => {
      const ref = doc(collection(db, ADDONS_COLLECTION));
      batch.set(ref, {
        ...addon,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
    });
    await batch.commit();
  };

  // Load packages and addons on mount
  useEffect(() => {
    fetchPackages();
    fetchAddons();
  }, [fetchPackages, fetchAddons]);

  // ---- Order Creation ----
  const createOrder = useCallback(async (data: CreateOrderData): Promise<Order> => {
    if (!user || !firebaseUser) throw new Error('User not authenticated');

    setLoading(true);
    setError(null);

    try {
      // Get package details
      const selectedPackage = packages.find(p => p.id === data.packageId);
      const selectedAddons = addons.filter(a => data.addonIds.includes(a.id));

      if (!selectedPackage) throw new Error('Invalid package selected');

      // Calculate totals
      const packagePrice = selectedPackage.price;
      const addonPrices = selectedAddons.map(a => a.price);
      const subtotal = packagePrice + addonPrices.reduce((sum, p) => sum + p, 0);

      // Create order document
      const orderData: Omit<Order, 'id'> = {
        orderNumber: generateOrderNumber(),
        clientId: user.uid,
        clientEmail: user.email,
        clientName: user.displayName || 'Client',
        packageId: selectedPackage.id,
        packageName: selectedPackage.name,
        packagePrice,
        addonIds: data.addonIds,
        addonNames: selectedAddons.map(a => a.name),
        addonPrices,
        subtotal,
        total: subtotal,
        currency: 'INR',
        status: 'pending',
        requirements: data.requirements,
        referenceLinks: data.referenceLinks.filter(isValidVideoUrl),
        uploadedFiles: [],
        deliveryFiles: [],
        deliveryLinks: [],
        messages: [],
        createdAt: new Date(),
        updatedAt: new Date(),
        revisionCount: 0,
        maxRevisions: selectedPackage.revisionsIncluded,
      };

      const docRef = await addDoc(collection(db, ORDERS_COLLECTION), {
        ...orderData,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });

      const newOrder: Order = {
        ...orderData,
        id: docRef.id,
      };

      // Add system message
      await addOrderMessage(docRef.id, 'Order created. Awaiting payment.', 'system');

      // Add user's files if any
      if (data.files.length > 0) {
        await uploadOrderFiles(docRef.id, data.files);
      }

      // Refresh orders list
      await refreshOrders();

      return newOrder;
    } catch (err: any) {
      console.error('Create order error:', err);
      setError(err.message || 'Failed to create order');
      throw err;
    } finally {
      setLoading(false);
    }
  }, [user, firebaseUser, packages, addons]);

  // ---- Order Updates ----
  const updateOrderStatus = useCallback(async (orderId: string, status: OrderStatus) => {
    try {
      const updateData: any = {
        status,
        updatedAt: serverTimestamp(),
      };

      // Add timestamps for specific statuses
      if (status === 'paid') updateData.paidAt = serverTimestamp();
      else if (status === 'in_progress') updateData.startedAt = serverTimestamp();
      else if (status === 'review_ready') updateData.firstDraftAt = serverTimestamp();
      else if (status === 'completed') updateData.completedAt = serverTimestamp();
      else if (status === 'delivered') updateData.deliveredAt = serverTimestamp();

      await updateDoc(doc(db, ORDERS_COLLECTION, orderId), updateData);

      // Add system message
      await addOrderMessage(orderId, `Order status updated to: ${status}`, 'system');
    } catch (err) {
      console.error('Update order status error:', err);
      setError('Failed to update order status');
      throw err;
    }
  }, []);

  const addOrderMessage = useCallback(async (
    orderId: string,
    content: string,
    type: 'text' | 'file' | 'system' = 'text',
    fileUrl?: string,
    fileName?: string
  ) => {
    if (!user) throw new Error('User not authenticated');

    const message: Omit<OrderMessage, 'id'> = {
      orderId,
      senderId: user.uid,
      senderName: user.displayName || user.email,
      senderRole: user.role,
      content,
      type,
      fileUrl,
      fileName,
      isRead: false,
      createdAt: new Date(),
    };

    const messagesRef = collection(db, ORDERS_COLLECTION, orderId, 'messages');
    await addDoc(messagesRef, {
      ...message,
      createdAt: serverTimestamp(),
    });
  }, [user]);

  // ---- File Upload (Google Drive) ----
  const uploadOrderFiles = useCallback(async (
    orderId: string,
    files: File[],
    onProgress?: (progress: number) => void
  ): Promise<UploadedFile[]> => {
    const { getOrderFolder, uploadFile, createPublicLink, getFileType, formatFileSize } = await import('../lib/googleDrive');

    const orderFolder = await getOrderFolder(orderId);
    const uploadedFiles: UploadedFile[] = [];

    for (let i = 0; i < files.length; i++) {
      const file = files[i];
      try {
        const driveFile = await uploadFile(file, orderFolder.id, (progress) => {
          onProgress?.(progress);
        });

        // Create a public link for client access
        const publicLink = await createPublicLink(driveFile.id);

        const uploadedFile: UploadedFile = {
          id: driveFile.id,
          fileName: driveFile.name,
          originalName: file.name,
          mimeType: file.type,
          size: file.size,
          url: driveFile.webContentLink || publicLink,
          thumbnailUrl: driveFile.thumbnailLink || undefined,
          type: getFileType(file.type),
          uploadedAt: new Date(),
          uploadedBy: 'client',
        };

        uploadedFiles.push(uploadedFile);
      } catch (error) {
        console.error(`Failed to upload ${file.name}:`, error);
        throw new Error(`Failed to upload ${file.name}: ${error instanceof Error ? error.message : 'Unknown error'}`);
      }
    }

    // Update order with uploaded files
    const orderRef = doc(db, ORDERS_COLLECTION, orderId);
    const orderSnap = await getDoc(orderRef);
    const existingFiles = orderSnap.data()?.uploadedFiles || [];

    await updateDoc(orderRef, {
      uploadedFiles: [...existingFiles, ...uploadedFiles],
      updatedAt: serverTimestamp(),
    });

    return uploadedFiles;
  }, [user]);

  const addDeliveryFiles = useCallback(async (orderId: string, files: DeliveryFileData[]) => {
    const deliveryFiles = files.map(f => ({
      ...f,
      id: `delivery-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
      uploadedAt: new Date(),
      uploadedBy: user?.uid || 'admin',
    }));

    await updateDoc(doc(db, ORDERS_COLLECTION, orderId), {
      deliveryFiles: [...(await getOrderDeliveryFiles(orderId)), ...deliveryFiles],
      status: 'review_ready',
      updatedAt: serverTimestamp(),
    });

    await addOrderMessage(orderId, 'New delivery files uploaded for review', 'system');
  }, [user]);

  const addDeliveryLinks = useCallback(async (orderId: string, links: DeliveryLinkData[]) => {
    const deliveryLinks = links.map(l => ({
      ...l,
      id: `link-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
      addedAt: new Date(),
      addedBy: user?.uid || 'admin',
    }));

    await updateDoc(doc(db, ORDERS_COLLECTION, orderId), {
      deliveryLinks: [...(await getOrderDeliveryLinks(orderId)), ...deliveryLinks],
      updatedAt: serverTimestamp(),
    });
  }, [user]);

  // ---- Order Fetching ----
  const fetchUserOrders = useCallback(async () => {
    if (!user) return;

    try {
      setLoading(true);
      const q = query(
        collection(db, ORDERS_COLLECTION),
        where('clientId', '==', user.uid),
        orderBy('createdAt', 'desc'),
        limit(20)
      );

      const snapshot = await getDocs(q);
      const orderList = snapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data(),
        createdAt: doc.data().createdAt?.toDate?.() || new Date(),
        updatedAt: doc.data().updatedAt?.toDate?.() || new Date(),
        paidAt: doc.data().paidAt?.toDate?.(),
        startedAt: doc.data().startedAt?.toDate?.(),
        firstDraftAt: doc.data().firstDraftAt?.toDate?.(),
        completedAt: doc.data().completedAt?.toDate?.(),
        deliveredAt: doc.data().deliveredAt?.toDate?.(),
      })) as Order[];

      setOrders(orderList);
      setLastDoc(snapshot.docs[snapshot.docs.length - 1] || null);
      setHasMore(snapshot.docs.length === 20);
    } catch (err) {
      console.error('Fetch user orders error:', err);
      setError('Failed to load orders');
    } finally {
      setLoading(false);
    }
  }, [user]);

  const fetchAllOrders = useCallback(async (status?: OrderStatus) => {
    try {
      setLoading(true);
      const constraints: QueryConstraint[] = [
        orderBy('createdAt', 'desc'),
        limit(20),
      ];

      if (status) {
        constraints.unshift(where('status', '==', status));
      }

      const q = query(collection(db, ORDERS_COLLECTION), ...constraints);
      const snapshot = await getDocs(q);

      const orderList = snapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data(),
        createdAt: doc.data().createdAt?.toDate?.() || new Date(),
        updatedAt: doc.data().updatedAt?.toDate?.() || new Date(),
        paidAt: doc.data().paidAt?.toDate?.(),
        startedAt: doc.data().startedAt?.toDate?.(),
        firstDraftAt: doc.data().firstDraftAt?.toDate?.(),
        completedAt: doc.data().completedAt?.toDate?.(),
        deliveredAt: doc.data().deliveredAt?.toDate?.(),
      })) as Order[];

      setOrders(orderList);
      setLastDoc(snapshot.docs[snapshot.docs.length - 1] || null);
      setHasMore(snapshot.docs.length === 20);
    } catch (err) {
      console.error('Fetch all orders error:', err);
      setError('Failed to load orders');
    } finally {
      setLoading(false);
    }
  }, []);

  const loadMoreOrders = useCallback(async () => {
    if (!lastDoc || !hasMore || loading) return;

    try {
      setLoading(true);
      const constraints: QueryConstraint[] = [
        orderBy('createdAt', 'desc'),
        startAfter(lastDoc),
        limit(20),
      ];

      const q = query(collection(db, ORDERS_COLLECTION), ...constraints);
      const snapshot = await getDocs(q);

      const moreOrders = snapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data(),
        createdAt: doc.data().createdAt?.toDate?.() || new Date(),
        updatedAt: doc.data().updatedAt?.toDate?.() || new Date(),
      })) as Order[];

      setOrders(prev => [...prev, ...moreOrders]);
      setLastDoc(snapshot.docs[snapshot.docs.length - 1] || null);
      setHasMore(snapshot.docs.length === 20);
    } catch (err) {
      console.error('Load more orders error:', err);
      setError('Failed to load more orders');
    } finally {
      setLoading(false);
    }
  }, [lastDoc, hasMore, loading]);

  const refreshOrders = useCallback(async () => {
    if (user?.role === 'admin') {
      await fetchAllOrders();
    } else {
      await fetchUserOrders();
    }
  }, [user?.role, fetchAllOrders, fetchUserOrders]);

  // Real-time listener for current order
  useEffect(() => {
    if (!currentOrder) return;

    const messagesRef = collection(db, ORDERS_COLLECTION, currentOrder.id, 'messages');
    const q = query(messagesRef, orderBy('createdAt', 'asc'));

    const unsubscribe = onSnapshot(q, (snapshot) => {
      const messages = snapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data(),
        createdAt: doc.data().createdAt?.toDate?.() || new Date(),
      })) as OrderMessage[];

      setCurrentOrder(prev => prev ? { ...prev, messages } : null);
    });

    return unsubscribe;
  }, [currentOrder?.id]);

  // Listen for order updates
  useEffect(() => {
    if (!currentOrder) return;

    const orderRef = doc(db, ORDERS_COLLECTION, currentOrder.id);
    const unsubscribe = onSnapshot(orderRef, (doc) => {
      if (doc.exists()) {
        const data = doc.data();
        setCurrentOrder(prev => prev ? {
          ...prev,
          ...data,
          createdAt: data.createdAt?.toDate?.() || prev.createdAt,
          updatedAt: data.updatedAt?.toDate?.() || prev.updatedAt,
          paidAt: data.paidAt?.toDate?.(),
          startedAt: data.startedAt?.toDate?.(),
          firstDraftAt: data.firstDraftAt?.toDate?.(),
          completedAt: data.completedAt?.toDate?.(),
          deliveredAt: data.deliveredAt?.toDate?.(),
        } : null);
      }
    });

    return unsubscribe;
  }, [currentOrder?.id]);

  // Auto-fetch user orders on auth change
  useEffect(() => {
    if (user && user.role !== 'admin') {
      fetchUserOrders();
    }
  }, [user, fetchUserOrders]);

  // Admin package management
  const createPackage = useCallback(async (pkg: Omit<ServicePackage, 'id' | 'createdAt' | 'updatedAt'>) => {
    await addDoc(collection(db, PACKAGES_COLLECTION), {
      ...pkg,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
    await fetchPackages();
  }, [fetchPackages]);

  const updatePackage = useCallback(async (id: string, pkg: Partial<ServicePackage>) => {
    await updateDoc(doc(db, PACKAGES_COLLECTION, id), {
      ...pkg,
      updatedAt: serverTimestamp(),
    });
    await fetchPackages();
  }, [fetchPackages]);

  const deletePackage = useCallback(async (id: string) => {
    await deleteDoc(doc(db, PACKAGES_COLLECTION, id));
    await fetchPackages();
  }, [fetchPackages]);

  const value: OrderContextType = {
    orders,
    currentOrder,
    packages,
    addons,
    loading,
    error,
    hasMore,
    lastDoc,
    createOrder,
    updateOrderStatus,
    addOrderMessage,
    uploadOrderFiles,
    addDeliveryFiles,
    addDeliveryLinks,
    fetchPackages,
    fetchAddons,
    createPackage,
    updatePackage,
    deletePackage,
    fetchAllOrders,
    loadMoreOrders,
    refreshOrders,
    setCurrentOrder,
  };

  return (
    <OrderContext.Provider value={value}>
      {children}
    </OrderContext.Provider>
  );
}

export function useOrders(): OrderContextType {
  const context = useContext(OrderContext);
  if (!context) {
    throw new Error('useOrders must be used within an OrderProvider');
  }
  return context;
}

// Helper functions
async function getOrderDeliveryFiles(orderId: string): Promise<any[]> {
  const orderRef = doc(db, ORDERS_COLLECTION, orderId);
  const orderSnap = await getDoc(orderRef);
  return orderSnap.data()?.deliveryFiles || [];
}

async function getOrderDeliveryLinks(orderId: string): Promise<any[]> {
  const orderRef = doc(db, ORDERS_COLLECTION, orderId);
  const orderSnap = await getDoc(orderRef);
  return orderSnap.data()?.deliveryLinks || [];
}

function isValidVideoUrl(url: string): boolean {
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

const OrderContext = createContext<OrderContextType | undefined>(undefined);