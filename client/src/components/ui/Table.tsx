/**
 * Table Component
 * Neo Brutalism styled table
 */

import React from 'react';
import type { HTMLAttributes, ReactNode } from 'react';

export interface Column<T> {
  key: string;
  header: string;
  render?: (row: T, index: number) => ReactNode;
  width?: string;
  align?: 'left' | 'center' | 'right';
  sortable?: boolean;
}

export interface TableProps<T> {
  columns: Column<T>[];
  data: T[];
  keyExtractor: (row: T) => string;
  onRowClick?: (row: T) => void;
  loading?: boolean;
  emptyMessage?: string;
  className?: string;
  striped?: boolean;
  hoverable?: boolean;
}

export function Table<T>({
  columns,
  data,
  keyExtractor,
  onRowClick,
  loading = false,
  emptyMessage = 'No data available',
  className = '',
  striped = true,
  hoverable = true,
}: TableProps<T>) {
  if (loading) {
    return (
      <div className="nb-table-wrapper">
        <table className="nb-table" role="grid">
          <thead>
            <tr>
              {columns.map((col) => (
                <th key={col.key} style={{ width: col.width, textAlign: col.align }} scope="col">
                  <div className="nb-flex nb-items-center nb-gap-2">
                    <span>{col.header}</span>
                    <div className="nb-skeleton nb-h-4 nb-w-8" />
                  </div>
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {Array.from({ length: 5 }).map((_, i) => (
              <tr key={i}>
                {columns.map((col) => (
                  <td key={col.key} style={{ textAlign: col.align }}>
                    <div className="nb-skeleton nb-h-4 nb-w-full" />
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    );
  }

  if (data.length === 0) {
    return (
      <div className="nb-flex nb-flex-col nb-items-center nb-justify-center nb-p-8 nb-text-center">
        <div className="nb-skeleton nb-h-12 nb-w-12 nb-rounded-full nb-mb-4" />
        <p className="nb-text-muted">{emptyMessage}</p>
      </div>
    );
  }

  return (
    <div className={`nb-table-wrapper ${className}`}>
      <table className="nb-table" role="grid">
        <thead>
          <tr>
            {columns.map((col) => (
              <th
                key={col.key}
                scope="col"
                style={{ width: col.width, textAlign: col.align }}
                className={col.sortable ? 'nb-cursor-pointer nb-select-none' : ''}
              >
                {col.header}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {data.map((row, rowIndex) => (
            <tr
              key={keyExtractor(row)}
              onClick={() => onRowClick?.(row)}
              className={onRowClick ? 'nb-cursor-pointer' : ''}
              style={{
                backgroundColor: striped && rowIndex % 2 === 1 ? 'var(--nb-bg-alt)' : 'transparent',
              }}
            >
              {columns.map((col) => (
                <td key={col.key} style={{ textAlign: col.align }}>
                  {col.render ? col.render(row, rowIndex) : String((row as any)[col.key] ?? '')}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

export interface PaginationProps {
  currentPage: number;
  totalPages: number;
  onPageChange: (page: number) => void;
  showPageNumbers?: boolean;
  maxPageNumbers?: number;
}

export function Pagination({
  currentPage,
  totalPages,
  onPageChange,
  showPageNumbers = true,
  maxPageNumbers = 5,
}: PaginationProps) {
  if (totalPages <= 1) return null;

  const pages = [];
  const half = Math.floor(maxPageNumbers / 2);

  let start = Math.max(1, currentPage - half);
  let end = Math.min(totalPages, start + maxPageNumbers - 1);

  if (end - start + 1 < maxPageNumbers) {
    start = Math.max(1, end - maxPageNumbers + 1);
  }

  for (let i = start; i <= end; i++) {
    pages.push(i);
  }

  return (
    <nav className="nb-flex nb-items-center nb-justify-center nb-gap-2 nb-mt-4" aria-label="Pagination">
      <button
        className="nb-btn nb-btn--ghost nb-btn--sm"
        onClick={() => onPageChange(currentPage - 1)}
        disabled={currentPage === 1}
        aria-label="Previous page"
      >
        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
          <polyline points="15 18 9 12 15 6" />
        </svg>
      </button>

      {showPageNumbers && (
        <div className="nb-flex nb-items-center nb-gap-1">
          {start > 1 && (
            <>
              <button
                className="nb-btn nb-btn--ghost nb-btn--sm"
                onClick={() => onPageChange(1)}
                aria-label="Page 1"
              >
                1
              </button>
              {start > 2 && (
                <span className="nb-flex nb-items-center nb-px-2 nb-text-muted">...</span>
              )}
            </>
          )}

          {pages.map((page) => (
            <button
              key={page}
              className={`nb-btn nb-btn--sm ${currentPage === page ? 'nb-btn--primary' : 'nb-btn--ghost'}`}
              onClick={() => onPageChange(page)}
              aria-label={`Page ${page}`}
              aria-current={currentPage === page ? 'page' : undefined}
            >
              {page}
            </button>
          ))}

          {end < totalPages && (
            <>
              {end < totalPages - 1 && (
                <span className="nb-flex nb-items-center nb-px-2 nb-text-muted">...</span>
              )}
              <button
                className="nb-btn nb-btn--ghost nb-btn--sm"
                onClick={() => onPageChange(totalPages)}
                aria-label={`Page ${totalPages}`}
              >
                {totalPages}
              </button>
            </>
          )}
        </div>
      )}

      <button
        className="nb-btn nb-btn--ghost nb-btn--sm"
        onClick={() => onPageChange(currentPage + 1)}
        disabled={currentPage === totalPages}
        aria-label="Next page"
      >
        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
          <polyline points="9 18 15 12 9 6" />
        </svg>
      </button>
    </nav>
  );
}