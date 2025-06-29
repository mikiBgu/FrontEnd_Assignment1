import { Model } from 'mongoose';
import { INote } from '../models/note';

export interface PaginationParams {
  page: number;
  limit: number;
  perPage: number;
}

export interface NoteServiceResponse<T> {
  data: T;
  total?: number;
}

export class NoteService {
  private noteModel: Model<INote>;

  constructor(noteModel?: Model<INote>) {
    // If no model is provided, use the default model
    this.noteModel = noteModel || require('../models/note').default;
  }

  // Get all notes with pagination (public - no user filtering)
  async getAllNotes({ page, limit, perPage }: PaginationParams): Promise<NoteServiceResponse<INote[]>> {
    const skip = (page - 1) * limit;
    const total = await this.noteModel.countDocuments({});
    
    const notes = await this.noteModel.find({})
      .skip(skip)
      .limit(limit)
      .sort({ _id: -1 });

    return {
      data: notes,
      total
    };
  }

  // Get a single note by ID
  async getNoteById(id: string): Promise<INote | null> {
    return this.noteModel.findById(id);
  }

  // Create a new note
  async createNote(noteData: Partial<INote>, userId: string): Promise<INote> {
    const note = new this.noteModel({
      ...noteData,
      user: userId
    });
    return note.save();
  }

  // Update an existing note
  async updateNote(id: string, noteData: Partial<INote>, userId: string): Promise<INote | null> {
    const note = await this.noteModel.findById(id);
    if (!note || !note.isOwnedBy(userId)) {
      return null;
    }
    return this.noteModel.findByIdAndUpdate(id, noteData, { new: true });
  }

  // Delete a note
  async deleteNote(id: string, userId: string): Promise<INote | null> {
    const note = await this.noteModel.findById(id);
    if (!note || !note.isOwnedBy(userId)) {
      return null;
    }
    return this.noteModel.findByIdAndDelete(id);
  }

  // Get note by index
  async getNoteByIndex(index: number): Promise<INote | null> {
    const notes = await this.noteModel.find({}).sort({ _id: -1 });
    return notes[index] || null;
  }

  // Update note by index
  async updateNoteByIndex(index: number, noteData: Partial<INote>, userId: string): Promise<INote | null> {
    const notes = await this.noteModel.find({}).sort({ _id: -1 });
    const note = notes[index];
    if (!note || !note.isOwnedBy(userId)) return null;
    return this.updateNote(note.id, noteData, userId);
  }

  // Delete note by index
  async deleteNoteByIndex(index: number, userId: string): Promise<INote | null> {
    const notes = await this.noteModel.find({}).sort({ _id: -1 });
    const note = notes[index];
    if (!note || !note.isOwnedBy(userId)) return null;
    return this.deleteNote(note.id, userId);
  }
} 