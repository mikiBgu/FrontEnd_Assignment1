import React, { useState } from 'react';
import { useNotes } from '../contexts/NotesContext';
import { useAuth } from '../contexts/AuthContext';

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
  const { user } = useAuth();
  const [title, setTitle] = useState(note?.title || '');
  const [authorName, setAuthorName] = useState(note?.author?.name || user?.name || '');
  const [authorEmail, setAuthorEmail] = useState(note?.author?.email || user?.email || '');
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
    <div className="note-form-overlay" data-testid="note-form-overlay">
      <div className="note-form">
        <h2>{note ? 'Edit Note' : 'Create New Note'}</h2>
        <form onSubmit={handleSubmit} data-testid={note ? `edit-form-${note.id}` : 'create-form'}>
          <div className="form-group">
            <label htmlFor="title">Title:</label>
            <input
              type="text"
              id="title"
              data-testid={note ? `text_input-${note.id}` : 'text_input_new_note'}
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
              data-testid={note ? `author_name-${note.id}` : 'author_name_new_note'}
              value={authorName}
              onChange={(e) => setAuthorName(e.target.value)}
              readOnly={!!note}
              className={note ? 'readonly' : ''}
            />
          </div>

          <div className="form-group">
            <label htmlFor="authorEmail">Author Email:</label>
            <input
              type="email"
              id="authorEmail"
              data-testid={note ? `author_email-${note.id}` : 'author_email_new_note'}
              value={authorEmail}
              onChange={(e) => setAuthorEmail(e.target.value)}
              readOnly={!!note}
              className={note ? 'readonly' : ''}
            />
          </div>

          <div className="form-group">
            <label htmlFor="content">Content:</label>
            <textarea
              id="content"
              data-testid={note ? `content-${note.id}` : 'content_new_note'}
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