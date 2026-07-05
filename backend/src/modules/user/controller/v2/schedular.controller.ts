import type { Request, Response } from "express";
import db from "../../../../db/db.js";
import { user_schedule } from "../../../../db/index.js";
import { eq } from "drizzle-orm";

export const getUserSchedule = async (req: Request, res: Response) => {
  const user_id = req.user?.id;
  if (!user_id) {
    return res.status(401).json({
      success: false,
      msg: "Unauthorized",
    });
  }

  let [userSchedule] = await db
    .select()
    .from(user_schedule)
    .where(eq(user_schedule.user_id, user_id));

    if(!userSchedule){
       [userSchedule] =  await db.insert(user_schedule).values({
            user_id,
            updated_at : new Date()
        }).returning()
    }

    res.status(200).json({
        success : true,
        result : userSchedule
    })
};
