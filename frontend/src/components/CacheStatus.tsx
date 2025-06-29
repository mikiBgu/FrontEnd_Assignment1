import React from 'react';
import { useNotes } from '../contexts/NotesContext';

export const CacheStatus: React.FC = () => {
  const { currentPage, lastPage, isBackgroundLoading } = useNotes();
  
  // Get visible pages in pagination bar
  const getVisiblePages = (currentPage: number, totalPages: number): number[] => {
    if (totalPages <= 5) {
      return Array.from({ length: totalPages }, (_, i) => i + 1);
    } else if (currentPage < 4) {
      return [1, 2, 3, 4, 5];
    } else if (currentPage > totalPages - 3) {
      return [
        totalPages - 4,
        totalPages - 3,
        totalPages - 2,
        totalPages - 1,
        totalPages
      ];
    } else {
      return [
        currentPage - 2,
        currentPage - 1,
        currentPage,
        currentPage + 1,
        currentPage + 2
      ];
    }
  };

  const visiblePages = getVisiblePages(currentPage, lastPage);
  const cachedPagesText = visiblePages.join(', ');
  const statusText = isBackgroundLoading ? 'Fetching...' : 'Cached';

  return (
    <div className="cache-status" title={`Currently cached pages: ${cachedPagesText}`}>
      {statusText}: {cachedPagesText}
    </div>
  );
}; 