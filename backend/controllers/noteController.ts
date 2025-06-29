import { Request, Response } from 'express';
import { NoteService } from '../services/noteService';
import { AppError } from '../middlewares/errorHandler';

interface AuthRequest extends Request {
  user?: {
    userId: string;
    username: string;
    email: string;
  };
}

const noteService = new NoteService();

export const noteController = {
  // Get all notes with pagination (public - no authentication required)
  async getAllNotes(req: Request, res: Response): Promise<void> {
    const page = parseInt(req.query._page as string) || 1;
    const limit = parseInt(req.query._limit as string) || 10;
    const perPage = parseInt(req.query._perPage as string) || 10;

    const { data: notes, total } = await noteService.getAllNotes({ page, limit, perPage });

    res.setHeader('x-total-count', total?.toString() || '0');
    res.setHeader('Access-Control-Expose-Headers', 'x-total-count');
    res.json(notes);
  },

  // Get a single note by ID (public - no authentication required)
  async getNoteById(req: Request, res: Response): Promise<void> {
    const note = await noteService.getNoteById(req.params.id);
    if (!note) {
      throw new AppError('Note not found', 404);
    }
    res.json(note);
  },

  // Create a new note (protected - requires authentication)
  async createNote(req: AuthRequest, res: Response): Promise<void> {
    const userId = req.user?.userId;
    if (!userId) {
      throw new AppError('Authentication required', 401);
    }

    const savedNote = await noteService.createNote(req.body, userId);
    res.status(201).json(savedNote);
  },

  // Update an existing note (protected - requires authentication and ownership)
  async updateNote(req: AuthRequest, res: Response): Promise<void> {
    const userId = req.user?.userId;
    if (!userId) {
      throw new AppError('Authentication required', 401);
    }

    const note = await noteService.updateNote(req.params.id, req.body, userId);
    if (!note) {
      throw new AppError('Note not found or access denied', 404);
    }
    res.json(note);
  },

  // Delete a note (protected - requires authentication and ownership)
  async deleteNote(req: AuthRequest, res: Response): Promise<void> {
    const userId = req.user?.userId;
    if (!userId) {
      throw new AppError('Authentication required', 401);
    }

    const note = await noteService.deleteNote(req.params.id, userId);
    if (!note) {
      throw new AppError('Note not found or access denied', 404);
    }
    res.status(204).send();
  },

  // Get note by index (public - no authentication required)
  async getNoteByIndex(req: Request, res: Response): Promise<void> {
    const index = parseInt(req.params.i);
    if (isNaN(index)) {
      throw new AppError('Invalid index format', 400);
    }
    const note = await noteService.getNoteByIndex(index);
    if (!note) {
      throw new AppError('Note not found', 404);
    }
    res.json(note);
  },

  // Update note by index (protected - requires authentication and ownership)
  async updateNoteByIndex(req: AuthRequest, res: Response): Promise<void> {
    const index = parseInt(req.params.i);
    if (isNaN(index)) {
      throw new AppError('Invalid index format', 400);
    }
    const userId = req.user?.userId;
    if (!userId) {
      throw new AppError('Authentication required', 401);
    }

    const note = await noteService.updateNoteByIndex(index, req.body, userId);
    if (!note) {
      throw new AppError('Note not found or access denied', 404);
    }
    res.json(note);
  },

  // Delete note by index (protected - requires authentication and ownership)
  async deleteNoteByIndex(req: AuthRequest, res: Response): Promise<void> {
    const index = parseInt(req.params.i);
    if (isNaN(index)) {
      throw new AppError('Invalid index format', 400);
    }
    const userId = req.user?.userId;
    if (!userId) {
      throw new AppError('Authentication required', 401);
    }

    const note = await noteService.deleteNoteByIndex(index, userId);
    if (!note) {
      throw new AppError('Note not found or access denied', 404);
    }
    res.status(204).send();
  }
}; 