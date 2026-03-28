import type { Request, Response } from 'express';
import db from '../../../db/db.js';
import { users } from '../../../db/index.js';
import { eq } from 'drizzle-orm';

export const getMe = async (req: Request, res: Response) => {
  try {
    if (!req.user?.id) {
      return res.status(401).json({ success: false, msg: 'Not authenticated' });
    }

    const [user] = await db
      .select({
        id: users.id,
        name: users.name,
        email: users.email,
        avatar: users.avatar,
        createdAt: users.created_at,
      })
      .from(users)
      .where(eq(users.id, req.user.id))
      .limit(1);

    if (!user) {
      return res.status(404).json({ success: false, msg: 'User not found' });
    }

    return res.json({ user });
  } catch (error) {
    console.error('getMe error:', error);
    return res.status(500).json({ success: false, msg: 'Internal server error' });
  }
};
