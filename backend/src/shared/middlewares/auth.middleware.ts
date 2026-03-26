import type { Request, Response, NextFunction } from "express";
import { scalekit } from '../../config/scalekit.js';

 
export function requireSession(req: Request, res: Response, next: NextFunction) {
  if (!(req.session as any)?.user) {
    return res.redirect('/auth/login');  
  }
  return next();  
}

 
export async function requireToken(req: Request, res: Response, next: NextFunction) {
  const token = req.headers['authorization']?.split('Bearer ')[1]?.trim() 
    ?? req.cookies?.access_token;

  if (!token) {
    return res.status(401).json({ error: 'No token provided' }); 
  }

  try {
    const payload = await scalekit.validateToken(token);
    (req as any).user = payload;
     
    
    return next();  
  } catch (error) {
    
    return res.status(401).json({ error: 'Invalid or expired token' }); 
  }
}