import React, { createContext, useContext, useState, useEffect } from 'react';
import axios from 'axios';
import { useNotification } from './NotificationContext';
import { useAuth } from './AuthContext';
import { initializeApiConfig, getApiEndpoint } from '../config';

interface Author {
  name: string;
  email: string;
}

interface Note {
  id: string;
  title: string;
  author: Author | null;
  content: string;
  user?: string; // Add user field for ownership
}

interface NotesContextType {
  notes: Note[];
  size: number;
  currentPage: number;
  lastPage: number;
  pageNumberButtons: number[];
  isLoading: boolean;
  setCurrentPage: (page: number) => void;
  handlePrevPage: () => void;
  handleNextPage: () => void;
  handleFirstPage: () => void;
  handleLastPage: () => void;
  handleClickPage: (page: number) => void;
  createNote: (note: Omit<Note, 'id'>) => Promise<void>;
  updateNote: (id: string, note: Partial<Note>) => Promise<void>;
  deleteNote: (id: string) => Promise<void>;
}

const NotesContext = createContext<NotesContextType | undefined>(undefined);

export const NotesProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { showNotification } = useNotification();
  const { token } = useAuth();
  const [notes, setNotes] = useState<Note[]>([]);
  const [size, setSize] = useState(0);
  const [currentPage, setCurrentPage] = useState(1);
  const [lastPage, setLastPage] = useState(0);
  const [pageNumberButtons, setPageNumberButtons] = useState<number[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  const limit = 10;
  const perPage = 10;

  // Create axios instance with auth headers
  const createAuthHeaders = () => {
    const headers: Record<string, string> = {
      'Content-Type': 'application/json',
    };
    
    if (token) {
      headers['Authorization'] = `Bearer ${token}`;
    }
    
    return headers;
  };

  const generatePageNumbers = (currentPage: number, totalPages: number) => {
    if (totalPages <= 5) {
      setPageNumberButtons(Array.from({ length: totalPages }, (_, i) => i + 1));
    } else if (currentPage < 4) {
      setPageNumberButtons([1, 2, 3, 4, 5]);
    } else if (currentPage > totalPages - 3) {
      setPageNumberButtons([
        totalPages - 4,
        totalPages - 3,
        totalPages - 2,
        totalPages - 1,
        totalPages
      ]);
    } else {
      setPageNumberButtons([
        currentPage - 2,
        currentPage - 1,
        currentPage,
        currentPage + 1,
        currentPage + 2
      ]);
    }
  };

  const fetchNotes = async (page: number, limit: number, perPage: number) => {
    try {
      setIsLoading(true);
      const response = await axios.get<Note[]>(getApiEndpoint('notes'), {
        params: {
          _page: page,
          _limit: limit,
          _perPage: perPage
        },
        headers: createAuthHeaders()
      });
      
      setNotes(response.data);
      const totalNotes = parseInt(response.headers['x-total-count'] || '0', 10);
      setSize(totalNotes);
      const totalcountRemainder = totalNotes % limit;
      const pageCount = totalcountRemainder === 0 ? totalNotes / limit : Math.ceil(totalNotes / limit);
      setLastPage(pageCount);
      generatePageNumbers(page, pageCount);
    } catch (error) {
      console.error('Error fetching notes:', error);
      showNotification('Failed to fetch notes', 'error');
    } finally {
      setIsLoading(false);
    }
  };

  const createNote = async (note: Omit<Note, 'id'>) => {
    try {
      setIsLoading(true);
      await axios.post<Note>(getApiEndpoint('notes'), note, {
        headers: createAuthHeaders()
      });
      showNotification('Note created successfully', 'success');
      await fetchNotes(currentPage, limit, perPage);
    } catch (error) {
      console.error('Error creating note:', error);
      showNotification('Failed to create note', 'error');
      throw error;
    } finally {
      setIsLoading(false);
    }
  };

  const updateNote = async (id: string, note: Partial<Note>) => {
    try {
      setIsLoading(true);
      await axios.put<Note>(getApiEndpoint(`notes/${id}`), note, {
        headers: createAuthHeaders()
      });
      showNotification('Note updated successfully', 'success');
      await fetchNotes(currentPage, limit, perPage);
    } catch (error) {
      console.error('Error updating note:', error);
      showNotification('Failed to update note', 'error');
      throw error;
    } finally {
      setIsLoading(false);
    }
  };

  const deleteNote = async (id: string) => {
    try {
      setIsLoading(true);
      await axios.delete(getApiEndpoint(`notes/${id}`), {
        headers: createAuthHeaders()
      });
      showNotification('Note deleted successfully', 'success');
      // Fetch notes for the current page
      const response = await axios.get<Note[]>(getApiEndpoint('notes'), {
        params: {
          _page: currentPage,
          _limit: limit,
          _perPage: perPage
        },
        headers: createAuthHeaders()
      });
      const updatedNotes = response.data;
      const totalNotes = parseInt(response.headers['x-total-count'] || '0', 10);
      const pageCount = totalNotes % limit === 0 ? totalNotes / limit : Math.ceil(totalNotes / limit);
      setSize(totalNotes);
      setLastPage(pageCount);
      generatePageNumbers(currentPage, pageCount);
      // If the current page is now empty and not the first page, go to the previous page
      if (updatedNotes.length === 0 && currentPage > 1) {
        setCurrentPage(currentPage - 1);
      } else {
        setNotes(updatedNotes);
      }
    } catch (error) {
      console.error('Error deleting note:', error);
      showNotification('Failed to delete note', 'error');
      throw error;
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    initializeApiConfig().then(() => {
      fetchNotes(currentPage, limit, perPage);
    });
  }, [currentPage, token]); // Re-fetch when token changes

  const getPrevPage = (currentPage: number) =>
    currentPage > 1 ? currentPage - 1 : currentPage;

  const getNextPage = (currentPage: number, lastPage: number) =>
    currentPage < lastPage ? currentPage + 1 : currentPage;

  const getFirstPage = (currentPage: number) =>
    currentPage > 1 ? 1 : currentPage;

  const getLastPage = (currentPage: number, lastPage: number) =>
    currentPage < lastPage ? lastPage : currentPage;

  const handlePrevPage = () => {
    setCurrentPage(getPrevPage(currentPage));
  };

  const handleNextPage = () => {
    setCurrentPage(getNextPage(currentPage, lastPage));
  };

  const handleFirstPage = () => {
    setCurrentPage(getFirstPage(currentPage));
  };

  const handleLastPage = () => {
    setCurrentPage(getLastPage(currentPage, lastPage));
  };

  const handleClickPage = (toPage: number) => {
    setCurrentPage(toPage);
  };

  const value = {
    notes,
    size,
    currentPage,
    lastPage,
    pageNumberButtons,
    isLoading,
    setCurrentPage,
    handlePrevPage,
    handleNextPage,
    handleFirstPage,
    handleLastPage,
    handleClickPage,
    createNote,
    updateNote,
    deleteNote
  };

  return <NotesContext.Provider value={value}>{children}</NotesContext.Provider>;
};

export const useNotes = () => {
  const context = useContext(NotesContext);
  if (context === undefined) {
    throw new Error('useNotes must be used within a NotesProvider');
  }
  return context;
}; 