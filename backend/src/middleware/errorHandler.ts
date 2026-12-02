import { Request, Response, NextFunction } from 'express';
import mongoose from 'mongoose';

export function errorHandler(
  err: Error,
  _req: Request,
  res: Response,
  _next: NextFunction
): void {
  if (err instanceof mongoose.Error.CastError) {
    res.status(400).json({ error: 'Invalid resource identifier.' });
    return;
  }

  if (err instanceof mongoose.Error.ValidationError) {
    res.status(400).json({ error: err.message });
    return;
  }

  if ((err as { code?: number }).code === 11000) {
    res.status(409).json({ error: 'Duplicate record already exists.' });
    return;
  }

  console.error('[API Error]', err);
  res.status(500).json({ error: 'An internal server error occurred.' });
}
