import { Request, Response, NextFunction } from 'express';
import jwt from 'jsonwebtoken';

export function verifyAdmin(req: Request, res: Response, next: NextFunction) {
  const token = req.headers.authorization?.split(' ')[1];
  
  if (!token) {
    return res.status(401).json({ error: 'Admin token missing' });
  }

  try {
    const decoded = jwt.verify(token, process.env.AUTH_SECRET || 'fallback_secret') as any;
    if (decoded.role === 'ADMIN') {
      next();
    } else {
      res.status(403).json({ error: 'Forbidden' });
    }
  } catch (error) {
    res.status(401).json({ error: 'Invalid admin token' });
  }
}
