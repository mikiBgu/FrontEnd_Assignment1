import React, { useState } from 'react';
import { useNotes } from '../context/NotesContext';

interface NoteFormProps {
  note?: {
    id: string;
    title: string;
    author: { name: string; email: string } | null;
    content: string;
  };
  onClose: () => void;
}

export const NoteForm: React.FC<NoteFormProps> = ({ note, onClose }) => {
  const { createNote, updateNote } = useNotes();
  const [title, setTitle] = useState(note?.title || '');
  const [authorName, setAuthorName] = useState(note?.author?.name || '');
  const [authorEmail, setAuthorEmail] = useState(note?.author?.email || '');
  const [content, setContent] = useState(note?.content || '');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const noteData = {
        title,
        content,
        author: authorName && authorEmail ? { name: authorName, email: authorEmail } : null
      };

      if (note) {
        await updateNote(note.id, noteData);
      } else {
        await createNote(noteData);
      }
      onClose();
    } catch (error) {
      console.error('Error saving note:', error);
    }
  };

  return (
    <div className="note-form-overlay">
      <div className="note-form">
        <h2>{note ? 'Edit Note' : 'Create New Note'}</h2>
        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <label htmlFor="title">Title:</label>
            <input
              type="text"
              id="title"
              name={note ? `text_input-${note.id}` : 'text_input_new_note'}
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              required
            />
          </div>

          <div className="form-group">
            <label htmlFor="authorName">Author Name:</label>
            <input
              type="text"
              id="authorName"
              value={authorName}
              onChange={(e) => setAuthorName(e.target.value)}
            />
          </div>

          <div className="form-group">
            <label htmlFor="authorEmail">Author Email:</label>
            <input
              type="email"
              id="authorEmail"
              value={authorEmail}
              onChange={(e) => setAuthorEmail(e.target.value)}
            />
          </div>

          <div className="form-group">
            <label htmlFor="content">Content:</label>
            <textarea
              id="content"
              value={content}
              onChange={(e) => setContent(e.target.value)}
              required
            />
          </div>

          <div className="form-actions">
            <button 
              type="submit"
              data-testid={note ? `text_input_save-${note.id}` : 'text_input_save_new_note'}
            >
              {note ? 'Update' : 'Create'}
            </button>
            <button 
              type="button" 
              onClick={onClose}
              data-testid={note ? `text_input_cancel-${note.id}` : 'text_input_cancel_new_note'}
            >
              Cancel
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}; 