import React from 'react';

interface ConfirmationDialogProps {
  isOpen: boolean;
  title: string;
  message: string;
  onConfirm: () => void;
  onCancel: () => void;
}

export const ConfirmationDialog: React.FC<ConfirmationDialogProps> = ({
  isOpen,
  title,
  message,
  onConfirm,
  onCancel
}) => {
  if (!isOpen) return null;

  return (
    <div className="confirmation-dialog-overlay" data-testid="confirmation-dialog-overlay">
      <div className="confirmation-dialog" data-testid="confirmation-dialog">
        <h3>{title}</h3>
        <p>{message}</p>
        <div className="confirmation-dialog-actions">
          <button 
            className="cancel-button" 
            onClick={onCancel}
            data-testid="cancel-delete"
          >
            Cancel
          </button>
          <button 
            className="confirm-button" 
            onClick={onConfirm}
            data-testid="confirm-delete"
          >
            Confirm
          </button>
        </div>
      </div>
    </div>
  );
}; 