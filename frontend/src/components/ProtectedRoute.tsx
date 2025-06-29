import React from 'react';
import { useAuth } from '../contexts/AuthContext';

interface ProtectedRouteProps {
  children: React.ReactNode;
  fallback?: React.ReactNode;
}

export const ProtectedRoute: React.FC<ProtectedRouteProps> = ({ 
  children, 
  fallback 
}) => {
  const { user, isLoading } = useAuth();

  if (isLoading) {
    return (
      <div className="loading-container">
        <div className="loading-spinner">Loading...</div>
      </div>
    );
  }

  if (!user) {
    return fallback || (
      <div className="auth-required">
        <h2>Authentication Required</h2>
        <p>Please log in to access this page.</p>
        <div className="auth-actions">
          <button 
            onClick={() => window.location.href = '/login'}
            className="auth-button"
          >
            Login
          </button>
          <button 
            onClick={() => window.location.href = '/register'}
            className="auth-button secondary"
          >
            Register
          </button>
        </div>
      </div>
    );
  }

  return <>{children}</>;
}; 