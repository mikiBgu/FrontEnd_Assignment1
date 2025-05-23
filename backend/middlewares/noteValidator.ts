import { Request, Response, NextFunction } from 'express';

interface NoteBody {
  title?: string;
  content?: string;
  [key: string]: any; // Allow other properties
}

export const validateNote = (req: Request<{}, {}, NoteBody>, res: Response, next: NextFunction): void => {
  // Skip validation for GET and DELETE requests
  if (req.method === 'GET' || req.method === 'DELETE') {
    next();
    return;
  }

  // For POST and PUT requests
  if (req.method === 'POST' || req.method === 'PUT') {
    const { title, content } = req.body;

    // Validate title
    if (!title || typeof title !== 'string' || title.trim().length === 0) {
      res.status(400).json({ 
        error: 'Title is required and must be a non-empty string',
        received: { title }
      });
      return;
    }

    // Validate content
    if (!content || typeof content !== 'string' || content.trim().length === 0) {
      res.status(400).json({ 
        error: 'Content is required and must be a non-empty string',
        received: { content }
      });
      return;
    }

    // Sanitize the input
    req.body.title = title.trim();
    req.body.content = content.trim();
  }

  next();
}; 