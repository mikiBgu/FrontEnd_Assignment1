import React, { useState } from 'react';
import { useNotes } from '../contexts/NotesContext';
import { useAuth } from '../contexts/AuthContext';
import { NoteForm } from './NoteForm';
import { ConfirmationDialog } from './ConfirmationDialog';
import { sanitizeHtml, hasDangerousContent } from './sanitizeHtml';

export const NotesList: React.FC = () => {
  const { notes, size, isLoading, deleteNote } = useNotes();
  const { user } = useAuth();
  const [editingNote, setEditingNote] = useState<typeof notes[0] | null>(null);
  const [isCreating, setIsCreating] = useState(false);
  const [noteToDelete, setNoteToDelete] = useState<typeof notes[0] | null>(null);
  const [sanitizerEnabled, setSanitizerEnabled] = useState(true);

  if (isLoading) {
    return <div data-testid="loading">Loading...</div>;
  }

  const handleDelete = async (id: string) => {
    try {
      await deleteNote(id);
      setNoteToDelete(null);
    } catch (error) {
      console.error('Error deleting note:', error);
    }
  };

  // Check if current user owns the note based on author name/email
  const isNoteOwner = (note: typeof notes[0]) => {
    if (!user || !note.author) return false;
    return note.author.name === user.name || note.author.email === user.email;
  };

  // Handle sanitizer toggle - reload page when enabling to kill keyloggers
  const handleSanitizerToggle = (enabled: boolean) => {
    setSanitizerEnabled(enabled);
    
    // If enabling sanitizer, reload page to kill any running keyloggers
    if (enabled) {
      window.location.reload();
    }
  };

  // Render note content with or without sanitization
  const renderNoteContent = (content: string) => {
    if (sanitizerEnabled) {
      return <div dangerouslySetInnerHTML={{ __html: sanitizeHtml(content) }} />;
    } else {
      return <div dangerouslySetInnerHTML={{ __html: content }} />;
    }
  };

  return (
    <>
      <div className="notes-header">
        <h1>All Notes</h1>
        <div className="notes-actions">
          {user && (
            <>
              <div className="sanitizer-controls-inline">
                <label className="checkbox-label">
                  <input
                    type="checkbox"
                    checked={sanitizerEnabled}
                    onChange={(e) => handleSanitizerToggle(e.target.checked)}
                    data-testid={sanitizerEnabled ? "disable_sanitizer" : "enable_sanitizer"}
                  />
                  Enable HTML Sanitizer
                </label>
              </div>
              <button 
                data-testid="add_new_note" 
                onClick={() => setIsCreating(true)}
              >
                Create New Note
              </button>
            </>
          )}
        </div>
      </div>

      {!sanitizerEnabled && (
        <div className="warning-message global-warning" data-testid="global-sanitizer-warning">
          Warning: HTML sanitizer is disabled. Notes may contain dangerous content!
        </div>
      )}

      {notes.map(note => {
        const hasDangerousContentInNote = hasDangerousContent(note.content);
        
        return (
          <div className="note" key={note.id} data-testid={`note-${note.id}`}>
            <div className="note-header">
              <h3>{note.title}</h3>
              {user && isNoteOwner(note) && (
                <div className="note-actions">
                  <button 
                    data-testid={`edit-${note.id}`} 
                    onClick={() => setEditingNote(note)}
                  >
                    Edit
                  </button>
                  <button 
                    data-testid={`delete-${note.id}`} 
                    onClick={() => setNoteToDelete(note)}
                  >
                    Delete
                  </button>
                </div>
              )}
            </div>
            {note.author && (
              <small>
                By {note.author.name} ({note.author.email})
              </small>
            )}
            <br />
            {hasDangerousContentInNote && !sanitizerEnabled && (
              <div className="dangerous-content-indicator" data-testid={`dangerous-content-${note.id}`}>
                This note contains potentially dangerous HTML content
              </div>
            )}
            <div className="note-content">
              {renderNoteContent(note.content)}
            </div>
          </div>
        );
      })}

      <div className="notes-count">
        <span data-testid="total-notes">Total notes: {size}</span>
      </div>

      {editingNote && (
        <NoteForm
          note={editingNote}
          onClose={() => setEditingNote(null)}
        />
      )}

      {isCreating && (
        <NoteForm
          onClose={() => setIsCreating(false)}
        />
      )}

      <ConfirmationDialog
        isOpen={!!noteToDelete}
        title="Delete Note"
        message={`Are you sure you want to delete the note "${noteToDelete?.title}"?`}
        onConfirm={() => noteToDelete && handleDelete(noteToDelete.id)}
        onCancel={() => setNoteToDelete(null)}
      />
    </>
  );
}; 