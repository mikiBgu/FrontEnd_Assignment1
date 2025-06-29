import React from 'react';
import { useNotes } from '../contexts/NotesContext';
import { BackgroundLoader } from './BackgroundLoader';

export const BackgroundLoaderWrapper: React.FC = () => {
  const { isBackgroundLoading } = useNotes();
  return <BackgroundLoader isBackgroundLoading={isBackgroundLoading} />;
}; 