import Note, { INote } from '../models/note';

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
  // Get all notes with pagination
  async getAllNotes({ page, limit, perPage }: PaginationParams): Promise<NoteServiceResponse<INote[]>> {
    const skip = (page - 1) * limit;
    const total = await Note.countDocuments({});
    
    const notes = await Note.find({})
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
    return Note.findById(id);
  }

  // Create a new note
  async createNote(noteData: Partial<INote>): Promise<INote> {
    const note = new Note(noteData);
    return note.save();
  }

  // Update an existing note
  async updateNote(id: string, noteData: Partial<INote>): Promise<INote | null> {
    return Note.findByIdAndUpdate(id, noteData, { new: true });
  }

  // Delete a note
  async deleteNote(id: string): Promise<INote | null> {
    return Note.findByIdAndDelete(id);
  }
} 