import React from 'react';
import { useNotes } from '../contexts/NotesContext';

export const Pagination: React.FC = () => {
  const {
    currentPage,
    lastPage,
    pageNumberButtons,
    isLoading,
    handlePrevPage,
    handleNextPage,
    handleFirstPage,
    handleLastPage,
    handleClickPage
  } = useNotes();

  return (
    <div className="pagination-controls" data-testid="pagination-controls">
      <button
        data-testid="first-page"
        onClick={handleFirstPage}
        disabled={currentPage <= 1 || isLoading}
      >
        First Page
      </button>
      <button
        data-testid="prev-page"
        onClick={handlePrevPage}
        disabled={currentPage <= 1 || isLoading}
      >
        Previous Page
      </button>
      {pageNumberButtons.map(pageNum => (
        <button
          data-testid={`page-${pageNum}`}
          key={pageNum}
          onClick={() => handleClickPage(pageNum)}
          style={{
            fontWeight: pageNum === currentPage ? "bold" : "normal",
            backgroundColor: pageNum === currentPage ? "#ddd" : "",
            color: pageNum === currentPage ? "black" : "white"
          }}
          disabled={pageNum === currentPage || isLoading}
        >
          {pageNum}
        </button>
      ))}
      <button
        data-testid="next-page"
        onClick={handleNextPage}
        disabled={currentPage >= lastPage || isLoading}
      >
        Next Page
      </button>
      <button
        data-testid="last-page"
        onClick={handleLastPage}
        disabled={currentPage >= lastPage || isLoading}
      >
        Last Page
      </button>
    </div>
  );
}; 