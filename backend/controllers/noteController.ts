import { Request, Response } from 'express';
import { NoteService } from '../services/noteService';
import { AppError } from '../middlewares/errorHandler';

const noteService = new NoteService();

export const noteController = {
  // Get all notes with pagination
  async getAllNotes(req: Request, res: Response): Promise<void> {
    const page = parseInt(req.query._page as string) || 1;
    const limit = parseInt(req.query._limit as string) || 10;
    const perPage = parseInt(req.query._perPage as string) || 10;

    const { data: notes, total } = await noteService.getAllNotes({ page, limit, perPage });

    res.setHeader('x-total-count', total?.toString() || '0');
    res.setHeader('Access-Control-Expose-Headers', 'x-total-count');
    res.json(notes);
  },

  // Get a single note by ID
  async getNoteById(req: Request, res: Response): Promise<void> {
    const note = await noteService.getNoteById(req.params.id);
    if (!note) {
      throw new AppError('Note not found', 404);
    }
    res.json(note);
  },

  // Create a new note
  async createNote(req: Request, res: Response): Promise<void> {
    const savedNote = await noteService.createNote(req.body);
    res.status(201).json(savedNote);
  },

  // Update an existing note
  async updateNote(req: Request, res: Response): Promise<void> {
    const note = await noteService.updateNote(req.params.id, req.body);
    if (!note) {
      throw new AppError('Note not found', 404);
    }
    res.json(note);
  },

  // Delete a note
  async deleteNote(req: Request, res: Response): Promise<void> {
    const note = await noteService.deleteNote(req.params.id);
    if (!note) {
      throw new AppError('Note not found', 404);
    }
    res.status(204).send();
  },

  // Get note by index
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

  // Update note by index
  async updateNoteByIndex(req: Request, res: Response): Promise<void> {
    const index = parseInt(req.params.i);
    if (isNaN(index)) {
      throw new AppError('Invalid index format', 400);
    }
    const note = await noteService.updateNoteByIndex(index, req.body);
    if (!note) {
      throw new AppError('Note not found', 404);
    }
    res.json(note);
  },

  // Delete note by index
  async deleteNoteByIndex(req: Request, res: Response): Promise<void> {
    const index = parseInt(req.params.i);
    if (isNaN(index)) {
      throw new AppError('Invalid index format', 400);
    }
    const note = await noteService.deleteNoteByIndex(index);
    if (!note) {
      throw new AppError('Note not found', 404);
    }
    res.status(204).send();
  }
}; 