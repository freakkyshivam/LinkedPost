import db from "../../../db/db.js";
import { users } from "../../../db/index.js";
import { eq } from "drizzle-orm";
 

export const saveUser = async (
  name: string,
  email: string,
  avatar?: string,
  google_id?: string,
  linkedin_id?: string,
) => {

  const existingUser = await db
    .select()
    .from(users)
    .where(eq(users.email, email))
    .limit(1);

const isNewUser = existingUser.length === 0;

  await db
    .insert(users)
    .values({
      name,
      email,
      google_id,
      linkedin_id,
      avatar,
      updated_at : new Date()
    })
    .onConflictDoUpdate({
      target: users.email,   
      set: {
        ...(google_id   && { google_id }),
        ...(linkedin_id && { linkedin_id }),
        ...(avatar      && { avatar }),
      }
    })
 
  const [user] = await db
    .select()
    .from(users)
    .where(eq(users.email, email))
    .limit(1);
  return {user, isNewUser};
};