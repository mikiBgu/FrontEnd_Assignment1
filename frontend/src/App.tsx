import React from 'react';
import { AuthProvider } from './contexts/AuthContext';
import { NotesProvider } from './contexts/NotesContext';
import { NotificationProvider } from './contexts/NotificationContext';
import { Navigation } from './components/Navigation';
import { NotesList } from './components/NotesList';
import { Pagination } from './components/Pagination';
import { Notification } from './components/Notification';
import { Login } from './components/Login';
import { Register } from './components/Register';
import { ProtectedRoute } from './components/ProtectedRoute';
import { CacheStatus } from './components/CacheStatus';
import { BackgroundLoaderWrapper } from './components/BackgroundLoaderWrapper';
import './style.css';

function App() {
  // Simple routing based on window.location.pathname
  const path = window.location.pathname;

  const renderContent = () => {
    switch (path) {
      case '/login':
        return <Login />;
      case '/create-user':
        return <Register />;
      case '/':
      default:
        return (
          <div className="notes-container">
            <Notification />
            <NotesList />
            <Pagination />
          </div>
        );
    }
  };

  return (
    <AuthProvider>
      <NotificationProvider>
        <NotesProvider>
          <div className="app">
            <Navigation />
            <main className="main-content">
              {renderContent()}
            </main>
            <CacheStatus />
            <BackgroundLoaderWrapper />
          </div>
        </NotesProvider>
      </NotificationProvider>
    </AuthProvider>
  );
}

export default App;