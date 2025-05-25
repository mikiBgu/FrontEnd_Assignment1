import React from 'react';
import { useNotification } from '../contexts/NotificationContext';

export const Notification: React.FC = () => {
  const { notification, hideNotification } = useNotification();

  if (!notification) return null;

  return (
    <div 
      className={`notification ${notification.type}`}
      onClick={hideNotification}
    >
      {notification.message}
    </div>
  );
}; 