/**
 * File Upload Component
 * Neo Brutalism styled file upload with drag & drop
 */

import React, { useRef, useCallback, useState, DragEvent, ChangeEvent } from 'react';
import type { ReactNode } from 'react';
import { Upload, X, File as FileIcon, Video, Image, Music, FileText, CheckCircle, AlertCircle, Loader2 } from 'lucide-react';

export interface UploadedFile {
  id: string;
  file: File;
  preview?: string;
  progress: number;
  status: 'pending' | 'uploading' | 'complete' | 'error';
  error?: string;
}

export interface FileUploadProps {
  accept?: string[];
  maxFiles?: number;
  maxSizeMB?: number;
  multiple?: boolean;
  onFilesChange?: (files: UploadedFile[]) => void;
  onUpload?: (files: File[]) => Promise<string[]>;
  value?: UploadedFile[];
  disabled?: boolean;
  compact?: boolean;
  showPreview?: boolean;
}

const FILE_TYPE_ICONS = {
  image: Image,
  video: Video,
  audio: Music,
  document: FileText,
};

function getFileType(mimeType: string): keyof typeof FILE_TYPE_ICONS {
  if (mimeType.startsWith('image/')) return 'image';
  if (mimeType.startsWith('video/')) return 'video';
  if (mimeType.startsWith('audio/')) return 'audio';
  return 'document';
}

function formatFileSize(bytes: number): string {
  if (bytes === 0) return '0 Bytes';
  const k = 1024;
  const sizes = ['Bytes', 'KB', 'MB', 'GB'];
  const i = Math.floor(Math.log(bytes) / Math.log(k));
  return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
}

export function FileUpload({
  accept = ['image/*', 'video/*', 'audio/*', '.pdf'],
  maxFiles = 10,
  maxSizeMB = 500,
  multiple = true,
  onFilesChange,
  onUpload,
  value = [],
  disabled = false,
  compact = false,
  showPreview = true,
}: FileUploadProps) {
  const [files, setFiles] = useState<UploadedFile[]>(value);
  const [dragActive, setDragActive] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const acceptString = accept.join(',');

  const validateFile = (file: File): string | null => {
    if (file.size > maxSizeMB * 1024 * 1024) {
      return `File size exceeds ${maxSizeMB}MB limit`;
    }
    const isAccepted = accept.some(type => {
      if (type.endsWith('/*')) {
        return file.type.startsWith(type.slice(0, -1));
      }
      return file.name.toLowerCase().endsWith(type.toLowerCase());
    });
    if (!isAccepted) {
      return 'File type not allowed';
    }
    return null;
  };

  const addFiles = useCallback((newFiles: FileList | File[]) => {
    const fileArray = Array.from(newFiles);
    const validFiles: UploadedFile[] = [];

    for (const file of fileArray) {
      if (files.length + validFiles.length >= maxFiles) break;

      const error = validateFile(file);
      if (error) {
        validFiles.push({
          id: `${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
          file,
          progress: 0,
          status: 'error',
          error,
        });
        continue;
      }

      const id = `${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
      let preview: string | undefined;

      if (file.type.startsWith('image/')) {
        preview = URL.createObjectURL(file);
      } else if (file.type.startsWith('video/')) {
        preview = URL.createObjectURL(file);
      }

      validFiles.push({
        id,
        file,
        preview,
        progress: 0,
        status: 'pending',
      });
    }

    setFiles(prev => {
      const updated = [...prev, ...validFiles];
      onFilesChange?.(updated);
      return updated;
    });
  }, [files.length, maxFiles, onFilesChange]);

  const removeFile = useCallback((id: string) => {
    setFiles(prev => {
      const file = prev.find(f => f.id === id);
      if (file?.preview) URL.revokeObjectURL(file.preview);
      const updated = prev.filter(f => f.id !== id);
      onFilesChange?.(updated);
      return updated;
    });
  }, [onFilesChange]);

  const handleDrag = useCallback((e: DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === 'dragenter' || e.type === 'dragover') {
      setDragActive(true);
    } else if (e.type === 'dragleave') {
      setDragActive(false);
    }
  }, []);

  const handleDrop = useCallback((e: DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);

    if (e.dataTransfer.files && e.dataTransfer.files.length > 0) {
      addFiles(e.dataTransfer.files);
    }
  }, [addFiles]);

  const handleFileSelect = useCallback((e: ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files.length > 0) {
      addFiles(e.target.files);
    }
    e.target.value = '';
  }, [addFiles]);

  const handleUpload = useCallback(async () => {
    const pendingFiles = files.filter(f => f.status === 'pending' || f.status === 'error');
    if (pendingFiles.length === 0 || !onUpload) return;

    // Update status to uploading
    setFiles(prev => prev.map(f =>
      pendingFiles.some(pf => pf.id === f.id) ? { ...f, status: 'uploading', progress: 0 } : f
    ));

    try {
      const fileObjects = pendingFiles.map(f => f.file);
      const urls = await onUpload(fileObjects);

      setFiles(prev => prev.map((f, index) => {
        const pendingIndex = pendingFiles.findIndex(pf => pf.id === f.id);
        if (pendingIndex >= 0) {
          return { ...f, status: 'complete', progress: 100 };
        }
        return f;
      }));
    } catch (error) {
      setFiles(prev => prev.map(f =>
        pendingFiles.some(pf => pf.id === f.id)
          ? { ...f, status: 'error', error: error instanceof Error ? error.message : 'Upload failed' }
          : f
      ));
    }
  }, [files, onUpload]);

  const pendingCount = files.filter(f => f.status === 'pending' || f.status === 'error').length;
  const uploadingCount = files.filter(f => f.status === 'uploading').length;
  const completeCount = files.filter(f => f.status === 'complete').length;

  if (compact) {
    return (
      <div className="nb-flex nb-flex-col nb-gap-3">
        <div className="nb-flex nb-items-center nb-justify-between">
          <span className="nb-font-bold nb-uppercase nb-track-wide nb-text-sm">Files</span>
          <span className="nb-badge nb-badge--accent">{files.length}/{maxFiles}</span>
        </div>
        <button
          type="button"
          className="nb-btn nb-btn--ghost nb-btn--sm nb-w-full nb-flex nb-items-center nb-justify-center nb-gap-2"
          onClick={() => fileInputRef.current?.click()}
          disabled={disabled || files.length >= maxFiles}
        >
          <Upload size={18} aria-hidden="true" />
          {files.length >= maxFiles ? 'Max files reached' : 'Add Files'}
        </button>
        <input
          ref={fileInputRef}
          type="file"
          accept={acceptString}
          multiple={multiple}
          onChange={handleFileSelect}
          disabled={disabled || files.length >= maxFiles}
          className="nb-sr-only"
          aria-label="Select files"
        />
      </div>
    );
  }

  return (
    <div className="nb-flex nb-flex-col nb-gap-4">
      {/* Drop Zone */}
      <div
        className={`nb-file-upload ${dragActive ? 'nb-file-upload--active' : ''}`}
        onDragEnter={handleDrag}
        onDragOver={handleDrag}
        onDragLeave={handleDrag}
        onDrop={handleDrop}
        onClick={() => !disabled && fileInputRef.current?.click()}
        role="button"
        tabIndex={0}
        onKeyDown={(e) => { if (e.key === 'Enter' || e.key === ' ') fileInputRef.current?.click(); }}
        aria-label="Drop zone for file upload"
      >
        <input
          ref={fileInputRef}
          type="file"
          accept={acceptString}
          multiple={multiple}
          onChange={handleFileSelect}
          disabled={disabled || files.length >= maxFiles}
          className="nb-sr-only"
          aria-hidden="true"
        />

        <Upload className="nb-file-upload__icon" aria-hidden="true" />
        <p className="nb-file-upload__text">
          {dragActive ? 'Drop files here' : 'Drag & drop files here'}
        </p>
        <p className="nb-file-upload__hint">
          or click to browse • Max {maxSizeMB}MB per file • {maxFiles} files max
        </p>
        <p className="nb-file-upload__hint nb-mt-2">
          Accepted: {accept.join(', ')}
        </p>
      </div>

      {/* File List */}
      {files.length > 0 && (
        <div className="nb-file-list">
          {files.map((file) => {
            const Icon = FILE_TYPE_ICONS[getFileType(file.file.type)];
            const isUploading = file.status === 'uploading';
            const isComplete = file.status === 'complete';
            const isError = file.status === 'error';

            return (
              <div key={file.id} className="nb-file-item">
                <Icon className="nb-file-item__icon" aria-hidden="true" />
                <div className="nb-file-item__info">
                  <p className="nb-file-item__name">{file.file.name}</p>
                  <p className="nb-file-item__size">{formatFileSize(file.file.size)}</p>
                  {(isUploading || file.progress > 0) && (
                    <div className="nb-file-item__progress" role="progressbar" aria-valuenow={file.progress} aria-valuemin={0} aria-valuemax={100}>
                      <div className="nb-file-item__progress-bar" style={{ width: `${file.progress}%` }} />
                    </div>
                  )}
                  {isError && file.error && (
                    <p className="nb-text-xs nb-text-error nb-mt-1">{file.error}</p>
                  )}
                </div>
                <div className="nb-flex nb-items-center nb-gap-2">
                  {isUploading && <Loader2 size={18} className="nb-animate-spin" aria-hidden="true" />}
                  {isComplete && <CheckCircle size={18} className="nb-text-success" aria-hidden="true" />}
                  {isError && <AlertCircle size={18} className="nb-text-error" aria-hidden="true" />}
                  {!isUploading && !isComplete && (
                    <button
                      type="button"
                      className="nb-file-item__remove"
                      onClick={() => removeFile(file.id)}
                      aria-label={`Remove ${file.file.name}`}
                    >
                      <X size={16} aria-hidden="true" />
                    </button>
                  )}
                </div>
              </div>
            );
          })}

          {/* Previews */}
          {showPreview && (
            <div className="nb-flex nb-flex-wrap nb-gap-3 nb-mt-3">
              {files
                .filter(f => f.preview && (f.file.type.startsWith('image/') || f.file.type.startsWith('video/')))
                .map((file) => (
                  <div key={file.id} className="nb-relative nb-rounded nb-overflow-hidden" style={{ width: '120px', height: '80px' }}>
                    {file.file.type.startsWith('video/') ? (
                      <video src={file.preview!} muted loop playsInline className="nb-w-full nb-h-full nb-object-cover" />
                    ) : (
                      <img src={file.preview!} alt={file.file.name} className="nb-w-full nb-h-full nb-object-cover" />
                    )}
                    <button
                      type="button"
                      className="nb-absolute nb-top-1 nb-right-1 nb-p-1 nb-rounded-full"
                      style={{ backgroundColor: 'rgba(0,0,0,0.7)', color: '#fff' }}
                      onClick={(e) => { e.stopPropagation(); removeFile(file.id); }}
                      aria-label="Remove"
                    >
                      <X size={14} />
                    </button>
                  </div>
                ))}
            </div>
          )}

          {/* Upload Button */}
          {(pendingCount > 0 || files.some(f => f.status === 'error')) && onUpload && (
            <div className="nb-flex nb-justify-end nb-mt-3">
              <button
                type="button"
                className="nb-btn nb-btn--primary"
                onClick={handleUpload}
                disabled={uploadingCount > 0}
              >
                {uploadingCount > 0 ? (
                  <>
                    <Loader2 size={18} className="nb-animate-spin nb-mr-2" aria-hidden="true" />
                    Uploading...
                  </>
                ) : (
                  'Upload Files'
                )}
              </button>
            </div>
          )}

          {/* Status Summary */}
          <div className="nb-flex nb-items-center nb-gap-4 nb-text-sm nb-text-muted nb-mt-2">
            {completeCount > 0 && <span className="nb-flex nb-items-center nb-gap-1 nb-text-success"><CheckCircle size={14} /> {completeCount} ready</span>}
            {uploadingCount > 0 && <span className="nb-flex nb-items-center nb-gap-1"><Loader2 size={14} className="nb-animate-spin" /> {uploadingCount} uploading</span>}
            {files.filter(f => f.status === 'error').length > 0 && <span className="nb-flex nb-items-center nb-gap-1 nb-text-error"><AlertCircle size={14} /> {files.filter(f => f.status === 'error').length} failed</span>}
          </div>
        </div>
      )}
    </div>
  );
}