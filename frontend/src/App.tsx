import React from 'react';
import { NotesProvider } from './context/NotesContext';
import { NotificationProvider } from './context/NotificationContext';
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