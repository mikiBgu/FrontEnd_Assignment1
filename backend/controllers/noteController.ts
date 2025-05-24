import { Request, Response } from 'express';
import { NoteService } from '../services/noteService';

const noteService = new NoteService();

export const noteController = {
  // Get all notes with pagination
  async getAllNotes(req: Request, res: Response): Promise<void> {
    try {
      const page = parseInt(req.query._page as string) || 1;
      const limit = parseInt(req.query._limit as string) || 10;
      const perPage = parseInt(req.query._perPage as string) || 10;

      const { data: notes, total } = await noteService.getAllNotes({ page, limit, perPage });

      res.setHeader('x-total-count', total?.toString() || '0');
      res.setHeader('Access-Control-Expose-Headers', 'x-total-count');
      res.json(notes);
    } catch (error) {
      console.error('Error in getAllNotes:', error);
      res.status(500).json({ error: 'Error fetching notes' });
    }
  },

  // Get a single note by ID
  async getNoteById(req: Request, res: Response): Promise<void> {
    try {
      const note = await noteService.getNoteById(req.params.id);
      if (!note) {
        res.status(404).json({ error: 'Note not found' });
        return;
      }
      res.json(note);
    } catch (error) {
      res.status(500).json({ error: 'Error fetching note' });
    }
  },

  // Create a new note
  async createNote(req: Request, res: Response): Promise<void> {
    try {
      const savedNote = await noteService.createNote(req.body);
      res.status(201).json(savedNote);
    } catch (error) {
      res.status(400).json({ error: 'Error creating note' });
    }
  },

  // Update an existing note
  async updateNote(req: Request, res: Response): Promise<void> {
    try {
      const note = await noteService.updateNote(req.params.id, req.body);
      if (!note) {
        res.status(404).json({ error: 'Note not found' });
        return;
      }
      res.json(note);
    } catch (error) {
      res.status(400).json({ error: 'Error updating note' });
    }
  },

  // Delete a note
  async deleteNote(req: Request, res: Response): Promise<void> {
    try {
      const note = await noteService.deleteNote(req.params.id);
      if (!note) {
        res.status(404).json({ error: 'Note not found' });
        return;
      }
      res.status(204).send();
    } catch (error) {
      res.status(500).json({ error: 'Error deleting note' });
    }
  },

  // Get note by index
  async getNoteByIndex(req: Request, res: Response): Promise<void> {
    try {
      const index = parseInt(req.params.i);
      const note = await noteService.getNoteByIndex(index);
      if (!note) {
        res.status(404).json({ error: 'Note not found' });
        return;
      }
      res.json(note);
    } catch (error) {
      res.status(500).json({ error: 'Error fetching note by index' });
    }
  },

  // Update note by index
  async updateNoteByIndex(req: Request, res: Response): Promise<void> {
    try {
      const index = parseInt(req.params.i);
      const note = await noteService.updateNoteByIndex(index, req.body);
      if (!note) {
        res.status(404).json({ error: 'Note not found' });
        return;
      }
      res.json(note);
    } catch (error) {
      res.status(400).json({ error: 'Error updating note by index' });
    }
  },

  // Delete note by index
  async deleteNoteByIndex(req: Request, res: Response): Promise<void> {
    try {
      const index = parseInt(req.params.i);
      const note = await noteService.deleteNoteByIndex(index);
      if (!note) {
        res.status(404).json({ error: 'Note not found' });
        return;
      }
      res.status(204).send();
    } catch (error) {
      res.status(500).json({ error: 'Error deleting note by index' });
    }
  }
}; 