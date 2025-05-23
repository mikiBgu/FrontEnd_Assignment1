import React from 'react';
import { NotesProvider } from './context/NotesContext';
import { NotesList } from './components/NotesList';
import { Pagination } from './components/Pagination';
import './style.css';

function App() {
  return (
    <NotesProvider>
      <div>
        <h2>All Notes</h2>
        <NotesList />
        <Pagination />
      </div>
    </NotesProvider>
  );
}

export default App;