import React from 'react';

interface BackgroundLoaderProps {
  isBackgroundLoading: boolean;
}

export const BackgroundLoader: React.FC<BackgroundLoaderProps> = ({ isBackgroundLoading }) => {
  if (!isBackgroundLoading) return null;

  return (
    <div className="background-loading">
      <div className="spinner"></div>
      <span>Pre-fetching pages...</span>
    </div>
  );
}; 