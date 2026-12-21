import db from "../../../db/db.js";
import { users, google_oauth_token, linkedin_oauth_token } from "../../../db/index.js";
import { eq } from "drizzle-orm";
import logger from "../../../shared/logger/logger.js";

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

  const insertUser = db
    .insert(users)
    .values({
      name,
      email,
      avatar,
      updated_at : new Date()
    });
  if (avatar) {
    await insertUser.onConflictDoUpdate({ target: users.email, set: { avatar } });
  } else {
    // Providers may omit the optional picture. Preserve any existing avatar.
    await insertUser.onConflictDoNothing({ target: users.email });
  }

  const [user] = await db
    .select()
    .from(users)
    .where(eq(users.email, email))
    .limit(1);

  // Upsert google_id into google_oauth_token
  if (google_id && user) {
    await db.insert(google_oauth_token)
      .values({ user_id: user.id, google_id })
      .onConflictDoUpdate({ target: google_oauth_token.user_id, set: { google_id, updated_at: new Date() } });
  }

  logger.info(
    { module: "auth", util: "save_user_in_db", userId: user?.id, isNewUser, hasGoogleId: Boolean(google_id), hasLinkedinId: Boolean(linkedin_id) },
    isNewUser ? "created new user in db" : "updated existing user in db"
  );

  return {user, isNewUser};
};
