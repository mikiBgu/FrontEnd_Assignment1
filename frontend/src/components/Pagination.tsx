import React from 'react';
import { useNotes } from '../context/NotesContext';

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
    <div className="pagination-controls">
      <button
        name="first"
        onClick={handleFirstPage}
        disabled={currentPage === 1 || isLoading}
      >
        First Page
      </button>
      <button
        name="previous"
        onClick={handlePrevPage}
        disabled={currentPage === 1 || isLoading}
      >
        Previous Page
      </button>
      {pageNumberButtons.map(pageNum => (
        <button
          name={"page-" + pageNum}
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
        name="next"
        onClick={handleNextPage}
        disabled={currentPage === lastPage || isLoading}
      >
        Next Page
      </button>
      <button
        name="last"
        onClick={handleLastPage}
        disabled={currentPage === lastPage || isLoading}
      >
        Last Page
      </button>
    </div>
    
  );
}; 