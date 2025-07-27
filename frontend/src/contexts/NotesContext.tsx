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

interface CachedPage {
  notes: Note[];
  total: number;
  timestamp: number;
}

interface NotesContextType {
  notes: Note[];
  size: number;
  currentPage: number;
  lastPage: number;
  pageNumberButtons: number[];
  isLoading: boolean;
  isBackgroundLoading: boolean;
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
  
  // Cache for storing pre-fetched pages
  const [pageCache, setPageCache] = useState<Map<number, CachedPage>>(new Map());
  const [isBackgroundLoading, setIsBackgroundLoading] = useState(false);

  const limit = 10;
  const perPage = 10;
  const cacheSize = 5; // Number of pages to cache
  const cacheExpiry = 5 * 60 * 1000; // 5 minutes in milliseconds

  // Create axios instance with auth headers (only for write operations)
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

  // Check if a page is cached and not expired
  const isPageCached = (page: number): boolean => {
    const cached = pageCache.get(page);
    if (!cached) return false;
    
    const now = Date.now();
    const isValid = (now - cached.timestamp) < cacheExpiry;
    
    if (isValid) {
      console.log(`Page ${page} is cached (age: ${Math.round((now - cached.timestamp) / 1000)}s)`);
    } else {
      console.log(`Page ${page} cache expired (age: ${Math.round((now - cached.timestamp) / 1000)}s)`);
    }
    
    return isValid;
  };

  // Get cached page data
  const getCachedPage = (page: number): CachedPage | null => {
    if (!isPageCached(page)) return null;
    return pageCache.get(page) || null;
  };

  // Fetch a single page
  const fetchPage = async (page: number): Promise<CachedPage> => {
    console.log(`Fetching page ${page} from API`);
      const response = await axios.get<Note[]>(getApiEndpoint('notes'), {
        params: {
          _page: page,
          _limit: limit,
          _perPage: perPage
        }
      });
      
    const notes = response.data;
      const totalNotes = parseInt(response.headers['x-total-count'] || '0', 10);
    
    console.log(`Page ${page} fetched successfully (${notes.length} notes, total: ${totalNotes})`);
    
    return {
      notes,
      total: totalNotes,
      timestamp: Date.now()
    };
  };

  // Cache a page
  const cachePage = (page: number, data: CachedPage) => {
    console.log(`Caching page ${page}`);
    setPageCache(prev => {
      const newCache = new Map(prev);
      newCache.set(page, data);
      
      // Remove oldest entries if cache is too large
      if (newCache.size > cacheSize) {
        const entries = Array.from(newCache.entries());
        entries.sort((a, b) => a[1].timestamp - b[1].timestamp);
        const oldestPage = entries[0][0];
        console.log(`Removing oldest cached page: ${oldestPage}`);
        newCache.delete(oldestPage);
      }
      
      return newCache;
    });
  };

  // Pre-fetch pages that are visible in pagination
  const preFetchVisiblePages = async (visiblePages: number[]) => {
    if (visiblePages.length === 0) return;
    
    console.log(`Pre-fetching visible pages: ${visiblePages.join(', ')}`);
    setIsBackgroundLoading(true);
    
    try {
      // Double-check that pages are not already cached (in case they were cached while we were waiting)
      const pagesToFetch = visiblePages.filter(page => !isPageCached(page));
      
      if (pagesToFetch.length === 0) {
        console.log('All visible pages are already cached');
        setIsBackgroundLoading(false);
        return;
      }
      
      console.log(`Pages to pre-fetch: ${pagesToFetch.join(', ')}`);
      
      // Fetch missing pages in parallel
      const fetchPromises = pagesToFetch.map(async (page) => {
        try {
          // Final check before fetching to prevent race conditions
          if (!isPageCached(page)) {
            const data = await fetchPage(page);
            cachePage(page, data);
          } else {
            console.log(`Page ${page} was cached while waiting, skipping fetch`);
          }
        } catch (error) {
          console.error(`Error pre-fetching page ${page}:`, error);
        }
      });
      
      await Promise.all(fetchPromises);
      console.log('Pre-fetching completed');
    } catch (error) {
      console.error('Error pre-fetching pages:', error);
    } finally {
      setIsBackgroundLoading(false);
    }
  };

  // Load page from cache or fetch if not cached
  const loadPage = async (page: number) => {
    setIsLoading(true);
    
    try {
      // First, determine which pages we need to fetch
      const visiblePages = getVisiblePages(page, lastPage);
      const pagesToFetch = visiblePages.filter(pageNum => !isPageCached(pageNum));
      
      // If the current page is not cached, fetch it first
      if (!isPageCached(page)) {
        const data = await fetchPage(page);
        cachePage(page, data);
        
        // Update state with the fetched data
        setNotes(data.notes);
        setSize(data.total);
        const totalPages = data.total % limit === 0 ? data.total / limit : Math.ceil(data.total / limit);
        setLastPage(totalPages);
        generatePageNumbers(page, totalPages);
        
        // Recalculate visible pages with the updated lastPage
        const updatedVisiblePages = getVisiblePages(page, totalPages);
        const remainingPagesToFetch = updatedVisiblePages.filter(pageNum => !isPageCached(pageNum) && pageNum !== page);
        
        // Pre-fetch remaining visible pages in background
        if (remainingPagesToFetch.length > 0) {
          preFetchVisiblePages(remainingPagesToFetch);
        }
      } else {
        // Current page is cached, load from cache
        const cached = getCachedPage(page)!;
        setNotes(cached.notes);
        setSize(cached.total);
        const totalPages = cached.total % limit === 0 ? cached.total / limit : Math.ceil(cached.total / limit);
        setLastPage(totalPages);
        generatePageNumbers(page, totalPages);
        
        // Pre-fetch missing visible pages in background
        const updatedVisiblePages = getVisiblePages(page, totalPages);
        const missingPages = updatedVisiblePages.filter(pageNum => !isPageCached(pageNum));
        if (missingPages.length > 0) {
          preFetchVisiblePages(missingPages);
        }
      }
      
    } catch (error) {
      console.error('Error loading page:', error);
      showNotification('Failed to load notes', 'error');
    } finally {
      setIsLoading(false);
    }
  };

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

  // Clear cache when notes are modified
  const clearCache = () => {
    setPageCache(new Map());
  };

  const createNote = async (note: Omit<Note, 'id'>) => {
    try {
      setIsLoading(true);
      const response = await axios.post<Note>(getApiEndpoint('notes'), note, {
        headers: createAuthHeaders()
      });
      showNotification('Note created successfully', 'success');
      
      // Clear cache completely
      clearCache();
      
      // Always go to first page and force a fresh load from server
      setCurrentPage(1);
      // Force a fresh fetch from server by bypassing cache
      const freshData = await fetchPage(1);
      cachePage(1, freshData);
      setNotes(freshData.notes);
      setSize(freshData.total);
      const totalPages = freshData.total % limit === 0 ? freshData.total / limit : Math.ceil(freshData.total / limit);
      setLastPage(totalPages);
      generatePageNumbers(1, totalPages);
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
      const response = await axios.put<Note>(getApiEndpoint(`notes/${id}`), note, {
        headers: createAuthHeaders()
      });
      showNotification('Note updated successfully', 'success');
      
      // Clear cache and force fresh fetch from server
      clearCache();
      const freshData = await fetchPage(currentPage);
      cachePage(currentPage, freshData);
      setNotes(freshData.notes);
      setSize(freshData.total);
      const totalPages = freshData.total % limit === 0 ? freshData.total / limit : Math.ceil(freshData.total / limit);
      setLastPage(totalPages);
      generatePageNumbers(currentPage, totalPages);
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
      
      // Clear cache and force fresh fetch from server
      clearCache();
      const freshData = await fetchPage(currentPage);
      cachePage(currentPage, freshData);
      setNotes(freshData.notes);
      setSize(freshData.total);
      const totalPages = freshData.total % limit === 0 ? freshData.total / limit : Math.ceil(freshData.total / limit);
      setLastPage(totalPages);
      generatePageNumbers(currentPage, totalPages);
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
      loadPage(currentPage);
    });
  }, [currentPage]);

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
    isBackgroundLoading,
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