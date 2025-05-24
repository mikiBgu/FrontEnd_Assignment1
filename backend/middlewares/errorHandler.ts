import { Request, Response, NextFunction, ErrorRequestHandler } from 'express';
import logger from '../utils/logger';

// Custom error class for application errors
export class AppError extends Error {
  statusCode: number;
  status: string;
  isOperational: boolean;

  constructor(message: string, statusCode: number) {
    super(message);
    this.statusCode = statusCode;
    this.status = `${statusCode}`.startsWith('4') ? 'fail' : 'error';
    this.isOperational = true;

    Error.captureStackTrace(this, this.constructor);
  }
}

// Error handler middleware
export const errorHandler: ErrorRequestHandler = (
  err: Error | AppError,
  req: Request,
  res: Response,
  next: NextFunction
): void => {
  // Default error values
  let error = { ...err };
  error.message = err.message;

  // Log the error
  logger.error(`Error: ${error.message}`);

  // Handle specific error types
  if (err instanceof AppError) {
    res.status(err.statusCode).json({
      status: err.status,
      message: err.message
    });
    return;
  }

  // Handle MongoDB errors
  if (err.name === 'CastError') {
    res.status(400).json({
      status: 'fail',
      message: 'Invalid ID format'
    });
    return;
  }

  if (err.name === 'ValidationError') {
    const message = Object.values((err as any).errors).map((val: any) => val.message);
    res.status(400).json({
      status: 'fail',
      message
    });
    return;
  }

  // Handle duplicate key errors
  if ((err as any).code === 11000) {
    res.status(400).json({
      status: 'fail',
      message: 'Duplicate field value entered'
    });
    return;
  }

  // Default error response
  res.status(500).json({
    status: 'error',
    message: 'Something went wrong'
  });
}; 