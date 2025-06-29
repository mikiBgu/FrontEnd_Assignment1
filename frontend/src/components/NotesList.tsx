import React, { useState } from 'react';
import { useNotes } from '../contexts/NotesContext';
import { useAuth } from '../contexts/AuthContext';
import { NoteForm } from './NoteForm';
import { ConfirmationDialog } from './ConfirmationDialog';

export const NotesList: React.FC = () => {
  const { notes, size, isLoading, deleteNote } = useNotes();
  const { user } = useAuth();
  const [editingNote, setEditingNote] = useState<typeof notes[0] | null>(null);
  const [isCreating, setIsCreating] = useState(false);
  const [noteToDelete, setNoteToDelete] = useState<typeof notes[0] | null>(null);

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

  return (
    <>
      <div className="notes-header">
        <h1>All Notes</h1>
        <div className="notes-actions">
          {user && (
            <button 
              data-testid="add_new_note" 
              onClick={() => setIsCreating(true)}
            >
              Create New Note
            </button>
          )}
        </div>
      </div>

      {notes.map(note => (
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
          <p>{note.content}</p>
        </div>
      ))}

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