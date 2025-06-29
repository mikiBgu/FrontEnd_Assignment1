import React, { useState } from 'react';
import { useAuth } from '../contexts/AuthContext';

export const Navigation: React.FC = () => {
  const { user, logout } = useAuth();
  const [showAuthOptions, setShowAuthOptions] = useState(false);

  const handleLogout = () => {
    logout();
    setShowAuthOptions(false);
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
              <div 
                className="user-info"
                onClick={() => setShowAuthOptions(!showAuthOptions)}
              >
                <span className="user-name">Welcome, {user.name}</span>
                <span className="dropdown-arrow">▼</span>
              </div>
              
              {showAuthOptions && (
                <div className="auth-dropdown">
                  <div className="dropdown-item">
                    <strong>Username:</strong> {user.username}
                  </div>
                  <div className="dropdown-item">
                    <strong>Email:</strong> {user.email}
                  </div>
                  <div className="dropdown-divider"></div>
                  <button 
                    onClick={handleLogout}
                    className="dropdown-button logout-button"
                    data-testid="logout"
                  >
                    Logout
                  </button>
                </div>
              )}
            </div>
          ) : (
            <div className="auth-buttons">
              <button 
                onClick={() => window.location.href = '/login'}
                className="nav-button login-button"
                data-testid="go_to_login_button"
              >
                Go to Login
              </button>
              <button 
                onClick={() => window.location.href = '/create-user'}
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