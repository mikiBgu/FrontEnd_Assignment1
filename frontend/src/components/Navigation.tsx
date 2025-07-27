import React, { useState } from 'react';
import { useAuth } from '../contexts/AuthContext';

export const Navigation: React.FC = () => {
  const { user, logout } = useAuth();
  const [showAuthOptions, setShowAuthOptions] = useState(false);

  const handleLogout = () => {
    logout();
    setShowAuthOptions(false);
  };

  const navigateTo = (path: string) => {
    window.history.pushState({}, '', path);
    window.dispatchEvent(new PopStateEvent('popstate'));
  };

  return (
    <nav className="navigation">
      <div className="nav-container">
        <div className="nav-brand">
          <h1>Notes App</h1>
        </div>
        
        <div className="nav-actions">
          {user ? (
            <div className="user-section">
              <div className="user-info">
                <span className="user-name">Welcome, {user.name}</span>
              </div>
              <button 
                onClick={handleLogout}
                className="nav-button logout-button"
                data-testid="logout"
              >
                Logout
              </button>
            </div>
          ) : (
            <div className="auth-buttons">
              <button 
                onClick={() => navigateTo('/login')}
                className="nav-button login-button"
                data-testid="go_to_login_button"
              >
                Go to Login
              </button>
              <button 
                onClick={() => navigateTo('/create-user')}
                className="nav-button register-button"
                data-testid="go_to_create_user_button"
              >
                Create New User
              </button>
            </div>
          )}
        </div>
      </div>
    </nav>
  );
}; 