import cron from "node-cron";
import { db } from "../../../../db/db.js";
import { linkedinTokens } from "../../../../db/schema/linkedin_tokens.js";
import { users } from "../../../../db/schema/user_schema.js";
import { emailQueue } from "../../queue/v1/queue.js";
import { lte, gte, and, eq } from "drizzle-orm";
import { posts, topics } from "../../../../db/index.js";

cron.schedule("0 9 * * *", async () => {
  const today = new Date();
  // aaj ki date
  // 7 din baad ki date
  const after7Days = new Date();
  after7Days.setDate(after7Days.getDate() + 7);
  // query: jinke expires_at 7 din mein hai → token_expiring email
  const after7DaysExpiredTokens = await db
    .select()
    .from(linkedinTokens)
    .where(
      and(
        gte(linkedinTokens.expires_at, today),
        lte(linkedinTokens.expires_at, after7Days),
      ),
    );

  for (let token of after7DaysExpiredTokens) {
    const [user] = await db
      .select()
      .from(users)
      .where(eq(users.id, token.user_id));
      if(user){
    await emailQueue.add("token_expiring", {
      type: "token_expiring",
      name: user?.name,
      to: user?.email,
      daysLeft: 7,
      expiryDate: after7Days.toDateString(),
    });
  }
  }

  // query: jinke expires_at already past hai → token_expired email
  const ExpiredTokens = await db
    .select()
    .from(linkedinTokens)
    .where(lte(linkedinTokens.expires_at, today));

  for (let token of ExpiredTokens) {
    const [user] = await db
      .select()
      .from(users)
      .where(eq(users.id, token.user_id));
    const activeTopics = await db
      .select()
      .from(topics)
      .where(eq(topics.user_id, token.user_id));

    const pendingPosts = await db
      .select()
      .from(posts)
      .where(
        and(eq(posts.user_id, token.user_id), eq(posts.status, "pending")),
      );

      if(user && activeTopics && pendingPosts){
    await emailQueue.add("token_expired", {
      type: "token_expired",
      name: user?.name,
      to: user?.email,
      expiredDate: today.toDateString(),
      activeTopics: activeTopics.length,
      pendingPosts: pendingPosts.length,
    });
  }
  }
});
