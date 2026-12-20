import type { Request, Response } from 'express';
import db from '../../../../db/db.js';
import { scheduler, topics, users, linkedinTokens, keys } from '../../../../db/index.js';
import { eq } from 'drizzle-orm';
import { toHumanReadable } from '../../../../shared/utils/cron-utils.js';
import logger from '../../../../shared/logger/logger.js';

export const getMe = async (req: Request, res: Response) => {
  try {
    if (!req.user?.id) {
      logger.warn({ module: 'user', controller: 'user_v1', subController: 'getMe' }, 'unauthorized getMe attempt');
      return res.status(401).json({ success: false, msg: 'Unauthorized' });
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
      logger.warn({ module: 'user', controller: 'user_v1', subController: 'getMe', userId: req.user.id }, 'user not found');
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

    logger.info({ module: 'user', controller: 'user_v1', subController: 'getMe', userId: req.user.id }, 'fetched v1 user profile');

    return res.json({
      success: true,
      data: {
        ...user,
        isLinkedInConnected: !!linkedinToken && linkedinToken.expires_at > new Date(),
        hasApiKeys: !!apiKey,
      }
    })
  } catch (error) {
    const err = error instanceof Error ? error : new Error(String(error));
    logger.error({ module: 'user', controller: 'user_v1', subController: 'getMe', userId: req.user?.id, err: err.message, stack: err.stack }, 'getMe error');
    return res.status(500).json({ success: false, msg: 'Internal server error' });
  }
};


export const getAllSchedule = async (req : Request, res : Response)=>{
  if(!req.user?.id){
    logger.warn({ module: 'user', controller: 'user_v1', subController: 'getAllSchedule' }, 'unauthorized getAllSchedule attempt');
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

   logger.info({ module: 'user', controller: 'user_v1', subController: 'getAllSchedule', userId: req.user.id, count: results.length }, 'fetched v1 user schedules');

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
      logger.warn({ module: 'user', controller: 'user_v1', subController: 'updateProfile' }, 'unauthorized updateProfile attempt');
      return res.status(401).json({ success: false, msg: 'Not authenticated' });
    }

    const { name, avatar } = req.body;

    if (!name && !avatar) {
      logger.warn({ module: 'user', controller: 'user_v1', subController: 'updateProfile', userId: req.user.id }, 'empty updateProfile payload');
      return res.status(400).json({ success: false, msg: 'Nothing to update' });
    }

    const updateData: Partial<{ name: string; avatar: string }> = {};
    if (name) updateData.name = name;
    if (avatar) updateData.avatar = avatar;

    await db.update(users)
      .set(updateData)
      .where(eq(users.id, req.user.id));

    logger.info({ module: 'user', controller: 'user_v1', subController: 'updateProfile', userId: req.user.id }, 'user profile updated');

    return res.json({ success: true, msg: 'User updated successfully' });
  } catch (error) {
    const err = error instanceof Error ? error : new Error(String(error));
    logger.error({ module: 'user', controller: 'user_v1', subController: 'updateProfile', userId: req.user?.id, err: err.message, stack: err.stack }, 'updateUser error');
    return res.status(500).json({ success: false, msg: 'Internal server error' });
  }
};