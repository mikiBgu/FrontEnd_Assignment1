import { Request, Response, NextFunction } from 'express';

export const validateRegistration = (req: Request, res: Response, next: NextFunction) => {
  const { name, email, username, password } = req.body;

  const errors: string[] = [];

  // Validate name
  if (!name || typeof name !== 'string' || name.trim().length < 2) {
    errors.push('Name must be at least 2 characters long');
  }

  // Validate email
  const emailRegex = /^\w+([.-]?\w+)*@\w+([.-]?\w+)*(\.\w{2,3})+$/;
  if (!email || typeof email !== 'string' || !emailRegex.test(email)) {
    errors.push('Please provide a valid email address');
  }

  // Validate username
  const usernameRegex = /^[a-zA-Z0-9_]+$/;
  if (!username || typeof username !== 'string' || username.length < 3 || !usernameRegex.test(username)) {
    errors.push('Username must be at least 3 characters long and contain only letters, numbers, and underscores');
  }

  // Validate password
  if (!password || typeof password !== 'string' || password.length < 6) {
    errors.push('Password must be at least 6 characters long');
  }

  if (errors.length > 0) {
    res.status(400).json({ error: errors.join(', ') });
    return;
  }

  next();
};

export const validateLogin = (req: Request, res: Response, next: NextFunction) => {
  const { username, password } = req.body;

  const errors: string[] = [];

  // Validate username/email
  if (!username || typeof username !== 'string' || username.trim().length === 0) {
    errors.push('Username or email is required');
  }

  // Validate password
  if (!password || typeof password !== 'string' || password.length === 0) {
    errors.push('Password is required');
  }

  if (errors.length > 0) {
    res.status(400).json({ error: errors.join(', ') });
    return;
  }

  next();
}; 