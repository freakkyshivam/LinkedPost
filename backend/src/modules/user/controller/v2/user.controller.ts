import type { Request, Response } from 'express';
import db from '../../../../db/db.js';
import { scheduler, topics, users, linkedinTokens, keys } from '../../../../db/index.js';
import { eq } from 'drizzle-orm';
import { toHumanReadable } from '../../../../shared/utils/cron_utils.js';

export const getMe = async (req: Request, res: Response) => {
  try {
    if (!req.user?.id) {
      return res.status(401).json({ success: false, msg: 'Unauthorized' });
    }

    const [user] = await db
      .select({
        id: users.id,
        name: users.name,
        email: users.email,
        avatar: users.avatar,
        createdAt: users.created_at,
        twoFactorEnabled : users.twoFactorEnabled,
        hashPassword : users.hashPassword
      })
      .from(users)
      .where(eq(users.id, req.user.id))
      .limit(1);

    if (!user) {
      return res.status(401).json({ success: false, msg: 'Unauthorized' });
    }

    const [linkedinToken] = await db
      .select({ id: linkedinTokens.id, expires_at: linkedinTokens.expires_at })
      .from(linkedinTokens)
      .where(eq(linkedinTokens.user_id, req.user.id))
      .limit(1);

    const [apiKey] = await db
      .select({ id: keys.id })
      .from(keys)
      .where(eq(keys.user_id, req.user.id))
      .limit(1);

    return res.json({
      success: true,
      data: {
        ...user,
        isLinkedInConnected: !!linkedinToken && linkedinToken.expires_at > new Date(),
        hasApiKeys: !!apiKey,
        hasPassword : user.hashPassword !== null
      }
    })
  } catch (error) {
    console.error('getMe error:', error);
    return res.status(500).json({ success: false, msg: 'Internal server error' });
  }
};
 