/**
 * Google Drive OAuth Callback
 * Handles the OAuth flow for Google Drive integration
 */

import React, { useEffect, useState } from 'react';
import { useSearchParams, useNavigate } from 'react-router-dom';
import { Loader2, CheckCircle, AlertCircle, ExternalLink } from 'lucide-react';
import { Button } from '../components/ui/Button';
import { Card } from '../components/ui/Card';
import { exchangeCodeForToken, getDriveAuthUrl } from '../lib/googleDrive';
import { useAuth } from '../context/AuthContext';
import { useNotifications } from '../context/NotificationContext';

export function DriveAuthCallback() {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const { user, firebaseUser } = useAuth();
  const { showSuccess, showError, showLoading, dismissToast } = useNotifications();

  const [status, setStatus] = useState<'loading' | 'success' | 'error'>('loading');
  const [errorMessage, setErrorMessage] = useState('');

  useEffect(() => {
    const handleAuthCallback = async () => {
      const code = searchParams.get('code');
      const error = searchParams.get('error');

      if (error) {
        setErrorMessage(`Google Drive authorization failed: ${error}`);
        setStatus('error');
        return;
      }

      if (!code) {
        setErrorMessage('No authorization code received');
        setStatus('error');
        return;
      }

      try {
        // Exchange code for tokens
        const tokens = await exchangeCodeForToken(code);

        // Store tokens in Firestore (user-specific)
        const { getFirestoreInstance } = await import('../lib/firebase');
        const { doc, setDoc } = await import('firebase/firestore');

        const db = getFirestoreInstance();
        const userDocRef = doc(db, 'users', user!.uid);

        await setDoc(userDocRef, {
          driveTokens: {
            accessToken: tokens.access_token,
            refreshToken: tokens.refresh_token,
            expiresAt: Date.now() + tokens.expires_in * 1000,
          },
          updatedAt: new Date(),
        }, { merge: true });

        // Initialize Google Drive library
        const { setDriveAccessToken } = await import('../lib/googleDrive');
        setDriveAccessToken(tokens.access_token);

        setStatus('success');
        showSuccess('Google Drive connected successfully!');

        // Redirect back after 2 seconds
        setTimeout(() => {
          navigate('/dashboard', { replace: true });
        }, 2000);

      } catch (err: any) {
        console.error('Drive auth error:', err);
        setErrorMessage(err.message || 'Failed to connect Google Drive');
        setStatus('error');
        showError('Failed to connect Google Drive');
      }
    };

    if (user) {
      handleAuthCallback();
    } else {
      setErrorMessage('User not authenticated');
      setStatus('error');
    }
  }, [searchParams, user, navigate, showSuccess, showError]);

  if (status === 'loading') {
    return (
      <div className="nb-flex nb-items-center nb-justify-center nb-min-h-[60vh]">
        <Card accent="blue" className="nb-p-8 nb-text-center nb-max-w-md">
          <Loader2 size={48} className="nb-mx-auto nb-mb-4 nb-animate-spin" style={{ color: 'var(--nb-blue)' }} />
          <h2 className="nb-font-black nb-mb-2">Connecting Google Drive...</h2>
          <p className="nb-text-muted">Please wait while we complete the authorization</p>
        </Card>
      </div>
    );
  }

  if (status === 'success') {
    return (
      <div className="nb-flex nb-items-center nb-justify-center nb-min-h-[60vh]">
        <Card accent="green" className="nb-p-8 nb-text-center nb-max-w-md">
          <div className="nb-flex nb-items-center nb-justify-center nb-mb-4">
            <div className="nb-flex nb-items-center nb-justify-center nb-rounded-full" style={{ width: '80px', height: '80px', backgroundColor: 'var(--nb-green)', color: '#fff' }}>
              <CheckCircle size={40} />
            </div>
          </div>
          <h2 className="nb-font-black nb-mb-2">Google Drive Connected!</h2>
          <p className="nb-text-muted nb-mb-6">You can now upload and manage files using Google Drive.</p>
          <div className="nb-flex nb-items-center nb-justify-center nb-gap-3">
            <Button variant="secondary" size="sm" onClick={() => navigate('/dashboard', { replace: true })}>
              Go to Dashboard
            </Button>
          </div>
        </Card>
      </div>
    );
  }

  return (
    <div className="nb-flex nb-items-center nb-justify-center nb-min-h-[60vh]">
      <Card accent="pink" className="nb-p-8 nb-text-center nb-max-w-md">
        <div className="nb-flex nb-items-center nb-justify-center nb-mb-4">
          <div className="nb-flex nb-items-center nb-justify-center nb-rounded-full" style={{ width: '80px', height: '80px', backgroundColor: 'var(--nb-error)', color: '#fff' }}>
            <AlertCircle size={40} />
          </div>
        </div>
        <h2 className="nb-font-black nb-mb-2">Connection Failed</h2>
        <p className="nb-text-muted nb-mb-6">{errorMessage}</p>
        <div className="nb-flex nb-items-center nb-justify-center nb-gap-3">
          <Button variant="primary" onClick={() => {
            window.location.href = getDriveAuthUrl().then(url => { window.location.href = url; });
          }}>
            Try Again
          </Button>
          <Button variant="ghost" onClick={() => navigate('/dashboard', { replace: true })}>
            Skip for Now
          </Button>
        </div>
      </Card>
    </div>
  );
}