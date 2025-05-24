import { Request, Response, NextFunction } from 'express';
import logger from '../utils/logger';

export const requestLogger = (req: Request, res: Response, next: NextFunction) => {
  const start = Date.now();
  const timestamp = new Date().toISOString();
  
  // Safely stringify request body if it exists
  let bodyLog = '';
  if (req.body && Object.keys(req.body).length > 0) {
    try {
      bodyLog = ` - Body: ${JSON.stringify(req.body)}`;
    } catch (error) {
      bodyLog = ' - Body: [Unable to stringify]';
    }
  }

  // Log the request
  logger.info(`${timestamp} - ${req.method} ${req.url}${bodyLog}`);

  // Log response when it's finished
  res.on('finish', () => {
    const duration = Date.now() - start;
    logger.info(`${timestamp} - ${req.method} ${req.url} - ${res.statusCode} - ${duration}ms`);
  });

  next();
}; 