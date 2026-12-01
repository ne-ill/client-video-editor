/**
 * Notification Context
 * Manages toast notifications and in-app notifications
 */

import React, { createContext, useContext, useState, useCallback, useEffect, ReactNode } from 'react';
import toast, { Toaster, ToastOptions } from 'react-hot-toast';
import {
  collection,
  query,
  where,
  orderBy,
  onSnapshot,
  addDoc,
  updateDoc,
  doc,
  getDocs,
  limit,
  serverTimestamp,
  writeBatch,
} from 'firebase/firestore';
import { db } from '../lib/firebase';
import { useAuth } from './AuthContext';
import type { Notification, NotificationType } from '@shared/types';

interface NotificationContextType {
  notifications: Notification[];
  unreadCount: number;
  loading: boolean;
  showToast: (message: string, options?: ToastOptions) => string;
  showSuccess: (message: string) => string;
  showError: (message: string) => string;
  showLoading: (message: string) => string;
  dismissToast: (toastId: string) => void;
  fetchNotifications: () => Promise<void>;
  markAsRead: (notificationId: string) => Promise<void>;
  markAllAsRead: () => Promise<void>;
  deleteNotification: (notificationId: string) => Promise<void>;
  clearAllNotifications: () => Promise<void>;
}

const NOTIFICATIONS_COLLECTION = 'notifications';

export function NotificationProvider({ children }: { children: ReactNode }) {
  const { user } = useAuth();
  const [notifications, setNotifications] = useState<Notification[]>([]);
  const [unreadCount, setUnreadCount] = useState(0);
  const [loading, setLoading] = useState(false);

  // ---- Toast Helpers ----
  const showToast = useCallback((message: string, options?: ToastOptions) => {
    return toast(message, {
      duration: 4000,
      style: {
        background: 'var(--nb-bg-card)',
        color: 'var(--nb-text)',
        border: '3px solid var(--nb-border)',
        boxShadow: '8px 8px 0 rgba(0,0,0,1)',
        borderRadius: '0',
        padding: '1rem 1.5rem',
        fontFamily: 'var(--nb-font-sans)',
        fontWeight: '600',
        ...options?.style,
      },
      ...options,
    });
  }, []);

  const showSuccess = useCallback((message: string) => {
    return toast.success(message, {
      iconTheme: {
        primary: 'var(--nb-success)',
        secondary: '#fff',
      },
    });
  }, []);

  const showError = useCallback((message: string) => {
    return toast.error(message, {
      iconTheme: {
        primary: 'var(--nb-error)',
        secondary: '#fff',
      },
    });
  }, []);

  const showLoading = useCallback((message: string) => {
    return toast.loading(message);
  }, []);

  const dismissToast = useCallback((toastId: string) => {
    toast.dismiss(toastId);
  }, []);

  // ---- Firestore Notifications ----
  const fetchNotifications = useCallback(async () => {
    if (!user) return;

    try {
      setLoading(true);
      const q = query(
        collection(db, NOTIFICATIONS_COLLECTION),
        where('userId', '==', user.uid),
        orderBy('createdAt', 'desc'),
        limit(50)
      );

      const snapshot = await getDocs(q);
      const notifs = snapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data(),
        createdAt: doc.data().createdAt?.toDate?.() || new Date(),
        readAt: doc.data().readAt?.toDate?.(),
      })) as Notification[];

      setNotifications(notifs);
      setUnreadCount(notifs.filter(n => !n.isRead).length);
    } catch (err) {
      console.error('Fetch notifications error:', err);
    } finally {
      setLoading(false);
    }
  }, [user]);

  // Real-time listener
  useEffect(() => {
    if (!user) {
      setNotifications([]);
      setUnreadCount(0);
      return;
    }

    fetchNotifications();

    const q = query(
      collection(db, NOTIFICATIONS_COLLECTION),
      where('userId', '==', user.uid),
      orderBy('createdAt', 'desc'),
      limit(50)
    );

    const unsubscribe = onSnapshot(q, (snapshot) => {
      const notifs = snapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data(),
        createdAt: doc.data().createdAt?.toDate?.() || new Date(),
        readAt: doc.data().readAt?.toDate?.(),
      })) as Notification[];

      setNotifications(notifs);
      setUnreadCount(notifs.filter(n => !n.isRead).length);
    });

    return unsubscribe;
  }, [user, fetchNotifications]);

  const markAsRead = useCallback(async (notificationId: string) => {
    try {
      await updateDoc(doc(db, NOTIFICATIONS_COLLECTION, notificationId), {
        isRead: true,
        readAt: serverTimestamp(),
      });
    } catch (err) {
      console.error('Mark as read error:', err);
    }
  }, []);

  const markAllAsRead = useCallback(async () => {
    if (!user) return;

    try {
      const unreadNotifs = notifications.filter(n => !n.isRead);
      if (unreadNotifs.length === 0) return;

      const batch = writeBatch(db);
      unreadNotifs.forEach(n => {
        batch.update(doc(db, NOTIFICATIONS_COLLECTION, n.id), {
          isRead: true,
          readAt: serverTimestamp(),
        });
      });
      await batch.commit();
    } catch (err) {
      console.error('Mark all as read error:', err);
    }
  }, [user, notifications]);

  const deleteNotification = useCallback(async (notificationId: string) => {
    try {
      await updateDoc(doc(db, NOTIFICATIONS_COLLECTION, notificationId), {
        deleted: true,
      });
    } catch (err) {
      console.error('Delete notification error:', err);
    }
  }, []);

  const clearAllNotifications = useCallback(async () => {
    if (!user) return;

    try {
      const batch = writeBatch(db);
      notifications.forEach(n => {
        batch.update(doc(db, NOTIFICATIONS_COLLECTION, n.id), {
          deleted: true,
        });
      });
      await batch.commit();
    } catch (err) {
      console.error('Clear all notifications error:', err);
    }
  }, [user, notifications]);

  // Helper to create notification (used by server/admin)
  const createNotification = useCallback(async (
    userId: string,
    type: NotificationType,
    title: string,
    message: string,
    orderId?: string
  ) => {
    try {
      await addDoc(collection(db, NOTIFICATIONS_COLLECTION), {
        userId,
        type,
        title,
        message,
        orderId,
        isRead: false,
        createdAt: serverTimestamp(),
      });
    } catch (err) {
      console.error('Create notification error:', err);
    }
  }, []);

  const value: NotificationContextType = {
    notifications,
    unreadCount,
    loading,
    showToast,
    showSuccess,
    showError,
    showLoading,
    dismissToast,
    fetchNotifications,
    markAsRead,
    markAllAsRead,
    deleteNotification,
    clearAllNotifications,
  };

  return (
    <NotificationContext.Provider value={value}>
      {children}
    </NotificationContext.Provider>
  );
}

export function useNotifications(): NotificationContextType {
  const context = useContext(NotificationContext);
  if (!context) {
    throw new Error('useNotifications must be used within a NotificationProvider');
  }
  return context;
}

const NotificationContext = createContext<NotificationContextType | undefined>(undefined);