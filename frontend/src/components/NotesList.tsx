import React, { useState } from 'react';
import { useNotes } from '../context/NotesContext';
import { NoteForm } from './NoteForm';

export const NotesList: React.FC = () => {
  const { notes, size, isLoading, deleteNote } = useNotes();
  const [editingNote, setEditingNote] = useState<typeof notes[0] | null>(null);
  const [isCreating, setIsCreating] = useState(false);

  if (isLoading) {
    return <div>Loading...</div>;
  }

  const handleDelete = async (id: string) => {
    if (window.confirm('Are you sure you want to delete this note?')) {
      try {
        await deleteNote(id);
      } catch (error) {
        console.error('Error deleting note:', error);
      }
    }
  };

  return (
    <>
      <div className="notes-header">
        <h1>All Notes</h1>
        <div className="notes-actions">
          <button onClick={() => setIsCreating(true)}>Create New Note</button>
        </div>
      </div>

      {notes.map(note => (
        <div className="note" key={note.id}>
          <div className="note-header">
            <h3>{note.title}</h3>
            <div className="note-actions">
              <button onClick={() => setEditingNote(note)}>Edit</button>
              <button onClick={() => handleDelete(note.id)}>Delete</button>
            </div>
          </div>
          {note.author && <small>By {note.author.name}</small>}<br />
          <p>{note.content}</p>
        </div>
      ))}

      <div className="notes-count">
        <span>Total notes: {size}</span>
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
    </>
  );
}; 