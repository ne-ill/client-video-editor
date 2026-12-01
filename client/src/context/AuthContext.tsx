/**
 * Authentication Context
 * Manages user authentication state using Firebase Auth
 */

import React, { createContext, useContext, useEffect, useState, useCallback, ReactNode } from 'react';
import {
  User as FirebaseUser,
  onAuthStateChanged,
  signInWithPopup,
  GoogleAuthProvider,
  signOut,
  updateProfile,
  type UserCredential,
} from 'firebase/auth';
import { doc, getDoc, setDoc, serverTimestamp, type DocumentSnapshot } from 'firebase/firestore';
import { auth, db } from '../lib/firebase';
import type { User, UserRole } from '@shared/types';

interface AuthContextType {
  user: User | null;
  firebaseUser: FirebaseUser | null;
  loading: boolean;
  error: string | null;
  signInWithGoogle: () => Promise<UserCredential | null>;
  signOut: () => Promise<void>;
  updateUserProfile: (data: Partial<User>) => Promise<void>;
  refreshUser: () => Promise<void>;
  isAdmin: boolean;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

const GOOGLE_PROVIDER = new GoogleAuthProvider();
GOOGLE_PROVIDER.setCustomParameters({ prompt: 'select_account' });

// Firestore user collection
const USERS_COLLECTION = 'users';

async function createOrUpdateUserDoc(firebaseUser: FirebaseUser, additionalData: Partial<User> = {}): Promise<User> {
  const userRef = doc(db, USERS_COLLECTION, firebaseUser.uid);
  const userSnap = await getDoc(userRef);

  const userData: User = {
    uid: firebaseUser.uid,
    email: firebaseUser.email!,
    displayName: firebaseUser.displayName,
    photoURL: firebaseUser.photoURL,
    role: 'client', // Default role
    createdAt: userSnap.exists() ? (userSnap.data().createdAt as any)?.toDate?.() || new Date() : new Date(),
    updatedAt: new Date(),
    ...additionalData,
  };

  if (!userSnap.exists()) {
    // Check if this is the admin email
    const adminEmail = import.meta.env.VITE_ADMIN_EMAIL;
    if (adminEmail && firebaseUser.email === adminEmail) {
      userData.role = 'admin';
    }
    await setDoc(userRef, {
      ...userData,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
  } else {
    // Update last login
    await setDoc(userRef, {
      ...userData,
      updatedAt: serverTimestamp(),
    }, { merge: true });
  }

  return userData;
}

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [firebaseUser, setFirebaseUser] = useState<FirebaseUser | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const refreshUser = useCallback(async () => {
    if (firebaseUser) {
      try {
        const userData = await createOrUpdateUserDoc(firebaseUser);
        setUser(userData);
      } catch (err) {
        console.error('Failed to refresh user:', err);
      }
    }
  }, [firebaseUser]);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (fbUser) => {
      try {
        if (fbUser) {
          setFirebaseUser(fbUser);
          const userData = await createOrUpdateUserDoc(fbUser);
          setUser(userData);
        } else {
          setFirebaseUser(null);
          setUser(null);
        }
      } catch (err) {
        console.error('Auth state change error:', err);
        setError('Failed to load user data');
      } finally {
        setLoading(false);
      }
    });

    return () => unsubscribe();
  }, []);

  const handleSignInWithGoogle = useCallback(async () => {
    try {
      setError(null);
      const result = await signInWithPopup(auth, GOOGLE_PROVIDER);
      return result;
    } catch (err: any) {
      const message = err.code === 'auth/popup-closed-by-user'
        ? 'Sign in was cancelled'
        : err.code === 'auth/cancelled-popup-request'
        ? 'Please try again'
        : 'Failed to sign in with Google';
      setError(message);
      throw err;
    }
  }, []);

  const handleSignOut = useCallback(async () => {
    try {
      setError(null);
      await signOut(auth);
    } catch (err) {
      console.error('Sign out error:', err);
      setError('Failed to sign out');
      throw err;
    }
  }, []);

  const handleUpdateProfile = useCallback(async (data: Partial<User>) => {
    if (!firebaseUser) throw new Error('No user signed in');

    try {
      setError(null);
      // Update Firebase Auth profile
      if (data.displayName || data.photoURL) {
        await updateProfile(firebaseUser, {
          displayName: data.displayName ?? firebaseUser.displayName,
          photoURL: data.photoURL ?? firebaseUser.photoURL,
        });
      }
      // Update Firestore
      await refreshUser();
    } catch (err) {
      console.error('Update profile error:', err);
      setError('Failed to update profile');
      throw err;
    }
  }, [firebaseUser, refreshUser]);

  const value: AuthContextType = {
    user,
    firebaseUser,
    loading,
    error,
    signInWithGoogle: handleSignInWithGoogle,
    signOut: handleSignOut,
    updateUserProfile: handleUpdateProfile,
    refreshUser,
    isAdmin: user?.role === 'admin',
  };

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth(): AuthContextType {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
}

// Helper hook for requiring auth
export function useRequireAuth(redirectTo: string = '/login') {
  const { user, loading } = useAuth();
  const [shouldRedirect, setShouldRedirect] = useState(false);

  useEffect(() => {
    if (!loading && !user) {
      setShouldRedirect(true);
    }
  }, [user, loading]);

  return { user, loading, shouldRedirect };
}

// Helper hook for requiring admin
export function useRequireAdmin() {
  const { user, loading, isAdmin } = useAuth();
  const [shouldRedirect, setShouldRedirect] = useState(false);

  useEffect(() => {
    if (!loading && (!user || !isAdmin)) {
      setShouldRedirect(true);
    }
  }, [user, loading, isAdmin]);

  return { user, loading, isAdmin, shouldRedirect };
}