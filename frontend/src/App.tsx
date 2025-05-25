import React from 'react';
import { NotesProvider } from './contexts/NotesContext';
import { NotificationProvider } from './contexts/NotificationContext';
import { NotesList } from './components/NotesList';
import { Pagination } from './components/Pagination';
import { Notification } from './components/Notification';
import './style.css';

function App() {
  return (
    <NotificationProvider>
      <NotesProvider>
        <div className="notes-container">
          <Notification />
          <NotesList />
          <Pagination />
        </div>
      </NotesProvider>
    </NotificationProvider>
  );
}

export default App;