/**
 * Google Drive Integration
 * Handles file uploads, downloads, and sharing via Google Drive API
 * No Firebase Storage billing required
 */

import { useAuth } from '../context/AuthContext';

// ---- Google Drive API Configuration ----
const DRIVE_API_BASE = 'https://www.googleapis.com/drive/v3';
const DRIVE_UPLOAD_BASE = 'https://www.googleapis.com/upload/drive/v3';
const DRIVE_SCOPE = 'https://www.googleapis.com/auth/drive.file';

// ---- Types ----
export interface DriveFile {
  id: string;
  name: string;
  mimeType: string;
  size: string;
  webViewLink: string;
  webContentLink: string;
  thumbnailLink?: string;
  parents?: string[];
  createdTime: string;
  modifiedTime: string;
}

export interface DriveFolder {
  id: string;
  name: string;
  webViewLink: string;
}

export interface UploadProgress {
  fileName: string;
  progress: number;
  status: 'pending' | 'uploading' | 'complete' | 'error';
  error?: string;
  driveFileId?: string;
  driveUrl?: string;
}

// ---- Authentication ----
let accessToken: string | null = null;

export function setDriveAccessToken(token: string) {
  accessToken = token;
}

export function getDriveAccessToken(): string | null {
  return accessToken;
}

export async function getDriveAuthUrl(): Promise<string> {
  const clientId = import.meta.env.VITE_GOOGLE_DRIVE_CLIENT_ID;
  const redirectUri = import.meta.env.VITE_GOOGLE_DRIVE_REDIRECT_URI || window.location.origin + '/auth/drive/callback';

  const params = new URLSearchParams({
    client_id: clientId,
    redirect_uri: redirectUri,
    response_type: 'code',
    scope: DRIVE_SCOPE,
    access_type: 'offline',
    prompt: 'consent',
  });

  return `https://accounts.google.com/o/oauth2/v2/auth?${params.toString()}`;
}

export async function exchangeCodeForToken(code: string): Promise<{ access_token: string; refresh_token: string; expires_in: number }> {
  const clientId = import.meta.env.VITE_GOOGLE_DRIVE_CLIENT_ID;
  const clientSecret = import.meta.env.VITE_GOOGLE_DRIVE_CLIENT_SECRET;
  const redirectUri = import.meta.env.VITE_GOOGLE_DRIVE_REDIRECT_URI || window.location.origin + '/auth/drive/callback';

  const response = await fetch('https://oauth2.googleapis.com/token', {
    method: 'POST',
    headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
    body: new URLSearchParams({
      code,
      client_id: clientId,
      client_secret: clientSecret,
      redirect_uri: redirectUri,
      grant_type: 'authorization_code',
    }),
  });

  if (!response.ok) {
    throw new Error('Failed to exchange code for token');
  }

  return response.json();
}

// ---- Folder Management ----
export async function createFolder(name: string, parentId?: string): Promise<DriveFolder> {
  const token = accessToken;
  if (!token) throw new Error('Not authenticated with Google Drive');

  const metadata: any = {
    name,
    mimeType: 'application/vnd.google-apps.folder',
  };

  if (parentId) {
    metadata.parents = [parentId];
  }

  const response = await fetch(`${DRIVE_API_BASE}/files`, {
    method: 'POST',
    headers: {
      'Authorization': `Bearer ${token}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(metadata),
  });

  if (!response.ok) {
    throw new Error('Failed to create folder');
  }

  const data = await response.json();
  return {
    id: data.id,
    name: data.name,
    webViewLink: data.webViewLink || `https://drive.google.com/drive/folders/${data.id}`,
  };
}

export async function getOrCreateFolder(name: string, parentId?: string): Promise<DriveFolder> {
  const token = accessToken;
  if (!token) throw new Error('Not authenticated with Google Drive');

  // Search for existing folder
  const query = `name='${name}' and mimeType='application/vnd.google-apps.folder' and trashed=false${parentId ? ` and '${parentId}' in parents` : ''}`;
  const searchResponse = await fetch(`${DRIVE_API_BASE}/files?q=${encodeURIComponent(query)}&fields=files(id,name,webViewLink)`, {
    headers: { 'Authorization': `Bearer ${token}` },
  });

  if (searchResponse.ok) {
    const searchData = await searchResponse.json();
    if (searchData.files && searchData.files.length > 0) {
      return {
        id: searchData.files[0].id,
        name: searchData.files[0].name,
        webViewLink: searchData.files[0].webViewLink || `https://drive.google.com/drive/folders/${searchData.files[0].id}`,
      };
    }
  }

  // Create new folder if not found
  return createFolder(name, parentId);
}

// ---- File Upload ----
export async function uploadFile(
  file: File,
  folderId?: string,
  onProgress?: (progress: number) => void
): Promise<DriveFile> {
  const token = accessToken;
  if (!token) throw new Error('Not authenticated with Google Drive');

  // Use resumable upload for large files
  const metadata: any = {
    name: file.name,
    mimeType: file.type,
  };

  if (folderId) {
    metadata.parents = [folderId];
  }

  // Start resumable upload session
  const sessionResponse = await fetch(`${DRIVE_UPLOAD_BASE}/files?uploadType=resumable`, {
    method: 'POST',
    headers: {
      'Authorization': `Bearer ${token}`,
      'Content-Type': 'application/json; charset=UTF-8',
      'X-Upload-Content-Type': file.type,
      'X-Upload-Content-Length': file.size.toString(),
    },
    body: JSON.stringify(metadata),
  });

  if (!sessionResponse.ok) {
    throw new Error('Failed to start upload session');
  }

  const sessionUrl = sessionResponse.headers.get('Location');
  if (!sessionUrl) throw new Error('No upload session URL');

  // Upload file data
  return new Promise((resolve, reject) => {
    const xhr = new XMLHttpRequest();
    xhr.open('PUT', sessionUrl, true);
    xhr.setRequestHeader('Content-Type', file.type);

    xhr.upload.onprogress = (event) => {
      if (event.lengthComputable && onProgress) {
        const progress = (event.loaded / event.total) * 100;
        onProgress(progress);
      }
    };

    xhr.onload = async () => {
      if (xhr.status >= 200 && xhr.status < 300) {
        try {
          const data = JSON.parse(xhr.responseText);
          // Get file details with links
          const fileDetails = await getFileDetails(data.id);
          resolve(fileDetails);
        } catch (e) {
          reject(new Error('Failed to parse upload response'));
        }
      } else {
        reject(new Error(`Upload failed: ${xhr.statusText}`));
      }
    };

    xhr.onerror = () => reject(new Error('Upload network error'));
    xhr.send(file);
  });
}

export async function uploadMultipleFiles(
  files: File[],
  folderId?: string,
  onProgress?: (fileIndex: number, progress: number) => void
): Promise<DriveFile[]> {
  const results: DriveFile[] = [];

  for (let i = 0; i < files.length; i++) {
    try {
      const file = await uploadFile(files[i], folderId, (progress) => {
        onProgress?.(i, progress);
      });
      results.push(file);
    } catch (error) {
      console.error(`Failed to upload ${files[i].name}:`, error);
      throw error;
    }
  }

  return results;
}

// ---- File Management ----
export async function getFileDetails(fileId: string): Promise<DriveFile> {
  const token = accessToken;
  if (!token) throw new Error('Not authenticated with Google Drive');

  const response = await fetch(`${DRIVE_API_BASE}/files/${fileId}?fields=id,name,mimeType,size,webViewLink,webContentLink,thumbnailLink,parents,createdTime,modifiedTime`, {
    headers: { 'Authorization': `Bearer ${token}` },
  });

  if (!response.ok) {
    throw new Error('Failed to get file details');
  }

  const data = await response.json();
  return {
    id: data.id,
    name: data.name,
    mimeType: data.mimeType,
    size: data.size || '0',
    webViewLink: data.webViewLink || `https://drive.google.com/file/d/${data.id}/view`,
    webContentLink: data.webContentLink || `https://drive.google.com/uc?id=${data.id}&export=download`,
    thumbnailLink: data.thumbnailLink,
    parents: data.parents,
    createdTime: data.createdTime,
    modifiedTime: data.modifiedTime,
  };
}

export async function listFiles(folderId: string): Promise<DriveFile[]> {
  const token = accessToken;
  if (!token) throw new Error('Not authenticated with Google Drive');

  const query = `'${folderId}' in parents and trashed=false`;
  const response = await fetch(`${DRIVE_API_BASE}/files?q=${encodeURIComponent(query)}&fields=files(id,name,mimeType,size,webViewLink,webContentLink,thumbnailLink,parents,createdTime,modifiedTime)`, {
    headers: { 'Authorization': `Bearer ${token}` },
  });

  if (!response.ok) {
    throw new Error('Failed to list files');
  }

  const data = await response.json();
  return (data.files || []).map((file: any) => ({
    id: file.id,
    name: file.name,
    mimeType: file.mimeType,
    size: file.size || '0',
    webViewLink: file.webViewLink || `https://drive.google.com/file/d/${file.id}/view`,
    webContentLink: file.webContentLink || `https://drive.google.com/uc?id=${file.id}&export=download`,
    thumbnailLink: file.thumbnailLink,
    parents: file.parents,
    createdTime: file.createdTime,
    modifiedTime: file.modifiedTime,
  }));
}

export async function deleteFile(fileId: string): Promise<void> {
  const token = accessToken;
  if (!token) throw new Error('Not authenticated with Google Drive');

  const response = await fetch(`${DRIVE_API_BASE}/files/${fileId}`, {
    method: 'DELETE',
    headers: { 'Authorization': `Bearer ${token}` },
  });

  if (!response.ok && response.status !== 204) {
    throw new Error('Failed to delete file');
  }
}

export async function shareFile(fileId: string, email: string, role: 'reader' | 'writer' = 'reader'): Promise<void> {
  const token = accessToken;
  if (!token) throw new Error('Not authenticated with Google Drive');

  const response = await fetch(`${DRIVE_API_BASE}/files/${fileId}/permissions`, {
    method: 'POST',
    headers: {
      'Authorization': `Bearer ${token}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      type: 'user',
      role,
      emailAddress: email,
    }),
  });

  if (!response.ok) {
    throw new Error('Failed to share file');
  }
}

export async function createPublicLink(fileId: string): Promise<string> {
  const token = accessToken;
  if (!token) throw new Error('Not authenticated with Google Drive');

  // Make file publicly accessible (anyone with link)
  await fetch(`${DRIVE_API_BASE}/files/${fileId}/permissions`, {
    method: 'POST',
    headers: {
      'Authorization': `Bearer ${token}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      type: 'anyone',
      role: 'reader',
    }),
  });

  return `https://drive.google.com/file/d/${fileId}/view?usp=sharing`;
}

// ---- Utility Functions ----
export function getFileType(mimeType: string): 'image' | 'video' | 'audio' | 'document' {
  if (mimeType.startsWith('image/')) return 'image';
  if (mimeType.startsWith('video/')) return 'video';
  if (mimeType.startsWith('audio/')) return 'audio';
  return 'document';
}

export function formatFileSize(bytes: number | string): string {
  const size = typeof bytes === 'string' ? parseInt(bytes, 10) : bytes;
  if (size === 0) return '0 Bytes';
  const k = 1024;
  const sizes = ['Bytes', 'KB', 'MB', 'GB', 'TB'];
  const i = Math.floor(Math.log(size) / Math.log(k));
  return parseFloat((size / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
}

export function getDriveThumbnailUrl(fileId: string, size: number = 400): string {
  return `https://drive.google.com/thumbnail?id=${fileId}&sz=w${size}`;
}

// ---- Platform Root Folder ----
const PLATFORM_ROOT_FOLDER_NAME = 'VideoEdit Pro - Client Files';

export async function getPlatformRootFolder(): Promise<DriveFolder> {
  return getOrCreateFolder(PLATFORM_ROOT_FOLDER_NAME);
}

export async function getOrderFolder(orderId: string): Promise<DriveFolder> {
  const rootFolder = await getPlatformRootFolder();
  return getOrCreateFolder(`Order-${orderId}`, rootFolder.id);
}

export async function getDeliveryFolder(orderId: string): Promise<DriveFolder> {
  const orderFolder = await getOrderFolder(orderId);
  return getOrCreateFolder('Delivery', orderFolder.id);
}