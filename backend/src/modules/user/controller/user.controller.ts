import type { Request, Response } from 'express';
import db from '../../../db/db.js';
import { scheduler, topics, users, linkedinTokens, keys } from '../../../db/index.js';
import { eq } from 'drizzle-orm';
import { toHumanReadable } from '../../../shared/utils/cron_utils.js';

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
        twoFactorEnabled : users.twoFactorEnabled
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
      }
    })
  } catch (error) {
    console.error('getMe error:', error);
    return res.status(500).json({ success: false, msg: 'Internal server error' });
  }
};


export const getAllSchedule = async (req : Request, res : Response)=>{
  if(!req.user?.id){
    return res.status(401).json({
      success : false,
      msg : "Unauthorized"
    });
  }

   const results = await db.
   select({
    id : scheduler.id,
    topicId :topics.id,
    topicName : topics.topic_name,
    schedule_option : scheduler.schedule_option,
    time : scheduler.next_run_time,
    hour : scheduler.hour,
    minute : scheduler.minute,
    isActive : scheduler.is_active
   }).
   from(scheduler)
   .leftJoin(topics,eq(topics.id, scheduler.topic_id))
   .where(eq(scheduler.user_id, req.user.id));

   if(results.length === 0){
    return res.status(200).json({
      success : true,
      results: [],
      msg : "No schedular found"
    });
   }

   return res.status(200).json({
    success : true,
    results
   })
}

export const updateProfile = async (req: Request, res: Response) => {
  try {
    if (!req.user?.id) {
      return res.status(401).json({ success: false, msg: 'Not authenticated' });
    }

    const { name, avatar } = req.body;

    if (!name && !avatar) {
      return res.status(400).json({ success: false, msg: 'Nothing to update' });
    }

    const updateData: Partial<{ name: string; avatar: string }> = {};
    if (name) updateData.name = name;
    if (avatar) updateData.avatar = avatar;

    await db.update(users)
      .set(updateData)
      .where(eq(users.id, req.user.id));

    return res.json({ success: true, msg: 'User updated successfully' });
  } catch (error) {
    console.error('updateUser error:', error);
    return res.status(500).json({ success: false, msg: 'Internal server error' });
  }
};