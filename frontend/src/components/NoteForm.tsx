import React, { useState } from 'react';
import { useNotes } from '../contexts/NotesContext';
import { useAuth } from '../contexts/AuthContext';
import { sanitizeHtml, hasDangerousContent } from './sanitizeHtml';

interface NoteFormProps {
  note?: {
    id: string;
    title: string;
    author: { name: string; email: string } | null;
    content: string;
  };
  onClose: () => void;
}

export const NoteForm: React.FC<NoteFormProps> = ({ note, onClose }) => {
  const { createNote, updateNote } = useNotes();
  const { user } = useAuth();
  const [title, setTitle] = useState(note?.title || '');
  const [authorName, setAuthorName] = useState(note?.author?.name || user?.name || '');
  const [authorEmail, setAuthorEmail] = useState(note?.author?.email || user?.email || '');
  const [content, setContent] = useState(note?.content || '');
  const [sanitizerEnabled, setSanitizerEnabled] = useState(true);
  const [showHtmlPreview, setShowHtmlPreview] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      // Apply sanitization if enabled
      const finalContent = sanitizerEnabled ? sanitizeHtml(content) : content;
      
      const noteData = {
        title,
        content: finalContent,
        author: authorName && authorEmail ? { name: authorName, email: authorEmail } : null
      };

      if (note) {
        await updateNote(note.id, noteData);
      } else {
        await createNote(noteData);
      }
      onClose();
    } catch (error) {
      console.error('Error saving note:', error);
    }
  };

  // Handle sanitizer toggle - reload page when enabling to kill keyloggers
  const handleSanitizerToggle = (enabled: boolean) => {
    setSanitizerEnabled(enabled);
    
    // If enabling sanitizer, reload page to kill any running keyloggers
    if (enabled) {
      window.location.reload();
    }
  };

  const hasDangerousContentInNote = hasDangerousContent(content);

  return (
    <div className="note-form-overlay" data-testid="note-form-overlay">
      <div className="note-form">
        <h2>{note ? 'Edit Note' : 'Create New Note'}</h2>
        <form onSubmit={handleSubmit} data-testid={note ? `edit-form-${note.id}` : 'create-form'}>
          <div className="form-group">
            <label htmlFor="title">Title:</label>
            <input
              type="text"
              id="title"
              data-testid={note ? `text_input-${note.id}` : 'text_input_new_note'}
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              required
            />
          </div>

          <div className="form-group">
            <label htmlFor="authorName">Author Name:</label>
            <input
              type="text"
              id="authorName"
              data-testid={note ? `author_name-${note.id}` : 'author_name_new_note'}
              value={authorName}
              onChange={(e) => setAuthorName(e.target.value)}
              readOnly={!!note}
              className={note ? 'readonly' : ''}
            />
          </div>

          <div className="form-group">
            <label htmlFor="authorEmail">Author Email:</label>
            <input
              type="email"
              id="authorEmail"
              data-testid={note ? `author_email-${note.id}` : 'author_email_new_note'}
              value={authorEmail}
              onChange={(e) => setAuthorEmail(e.target.value)}
              readOnly={!!note}
              className={note ? 'readonly' : ''}
            />
          </div>

          <div className="form-group">
            <label htmlFor="content">Content (HTML supported):</label>
            <div className="html-input-controls">
              <label className="checkbox-label">
                <input
                  type="checkbox"
                  checked={sanitizerEnabled}
                  onChange={(e) => handleSanitizerToggle(e.target.checked)}
                  data-testid="sanitizer-toggle"
                />
                Enable HTML Sanitizer (Recommended)
              </label>
              <button
                type="button"
                onClick={() => setShowHtmlPreview(!showHtmlPreview)}
                className="preview-button"
                data-testid="html-preview-toggle"
              >
                {showHtmlPreview ? 'Hide' : 'Show'} HTML Preview
              </button>
            </div>
            
            {hasDangerousContentInNote && !sanitizerEnabled && (
              <div className="warning-message" data-testid="dangerous-content-warning">
                Warning: This content contains potentially dangerous HTML that will be rendered as-is!
              </div>
            )}
            
            <textarea
              id="content"
              data-testid={note ? `content-${note.id}` : 'content_new_note'}
              value={content}
              onChange={(e) => setContent(e.target.value)}
              required
              placeholder="Enter your note content. HTML tags like &lt;b&gt;bold&lt;/b&gt;, &lt;i&gt;italic&lt;/i&gt; are supported."
              rows={8}
            />
            
            {showHtmlPreview && (
              <div className="html-preview" data-testid="html-preview">
                <h4>HTML Preview:</h4>
                <div 
                  className="preview-content"
                  dangerouslySetInnerHTML={{ 
                    __html: sanitizerEnabled ? sanitizeHtml(content) : content 
                  }}
                />
              </div>
            )}
          </div>

          <div className="form-actions">
            <button 
              type="submit"
              data-testid={note ? `text_input_save-${note.id}` : 'text_input_save_new_note'}
            >
              {note ? 'Update' : 'Create'}
            </button>
            <button 
              type="button" 
              onClick={onClose}
              data-testid={note ? `text_input_cancel-${note.id}` : 'text_input_cancel_new_note'}
            >
              Cancel
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}; 