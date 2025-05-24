import { Request, Response } from 'express';

export const healthController = {
  checkHealth(_req: Request, res: Response): void {
    res.send('OK');
  }
}; 