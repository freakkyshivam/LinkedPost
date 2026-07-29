import cron from "node-cron";
import { db } from "../../../../db/db.js";
import { linkedinTokens, users, posts, topics } from "../../../../db/index.js";
import { emailQueue } from "../../queue/v1/queue.js";
import { lte, gte, and, eq } from "drizzle-orm";
import logger from "../../../../shared/pino/logger.js";

export const startTokenExpiryCheckCron = async () => {
cron.schedule("0 9 * * *", async () => {
  logger.info({ module: "notification", cron: "token-expiry-check-v1" }, "token expiry check started");

  try {
    // --- token expiring in exactly 7 days (fires once, narrow window) ---
    const sevenDaysStart = new Date();
    sevenDaysStart.setDate(sevenDaysStart.getDate() + 7);
    sevenDaysStart.setHours(0, 0, 0, 0);

    const sevenDaysEnd = new Date(sevenDaysStart);
    sevenDaysEnd.setHours(23, 59, 59, 999);

    const tokensExpiringIn7Days = await db
      .select()
      .from(linkedinTokens)
      .where(and(gte(linkedinTokens.expires_at, sevenDaysStart), lte(linkedinTokens.expires_at, sevenDaysEnd)));

    logger.info({ module: "notification", cron: "token-expiry-check-v1", count: tokensExpiringIn7Days.length }, "tokens expiring in 7 days found");

    for (const token of tokensExpiringIn7Days) {
      try {
        const [user] = await db.select().from(users).where(eq(users.id, token.user_id));

        if (!user) {
          logger.warn({ module: "notification", cron: "token-expiry-check-v1", userId: token.user_id }, "user not found for expiring token");
          continue;
        }

        await emailQueue.add("token_expiring", {
          type: "token_expiring",
          name: user.name,
          to: user.email,
          daysLeft: 7,
          expiryDate: sevenDaysStart.toDateString(),
        });

        logger.info({ module: "notification", cron: "token-expiry-check-v1", userId: user.id }, "token expiring email queued");

      } catch (err: any) {
        logger.error(
          { module: "notification", cron: "token-expiry-check-v1", userId: token.user_id, err: err.message, stack: err.stack },
          "failed to process expiring token"
        );
      }
    }

    // --- token expired within the last 24 hours (fires once per token, narrow window) ---
    const today = new Date();
    const oneDayAgo = new Date();
    oneDayAgo.setDate(oneDayAgo.getDate() - 1);

    const recentlyExpiredTokens = await db
      .select()
      .from(linkedinTokens)
      .where(and(gte(linkedinTokens.expires_at, oneDayAgo), lte(linkedinTokens.expires_at, today)));

    logger.info({ module: "notification", cron: "token-expiry-check-v1", count: recentlyExpiredTokens.length }, "recently expired tokens found");

    for (const token of recentlyExpiredTokens) {
      try {
        const [user] = await db.select().from(users).where(eq(users.id, token.user_id));

        if (!user) {
          logger.warn({ module: "notification", cron: "token-expiry-check-v1", userId: token.user_id }, "user not found for expired token");
          continue;
        }

        const activeTopics = await db.select().from(topics).where(eq(topics.user_id, token.user_id));

        const pendingPosts = await db
          .select()
          .from(posts)
          .where(and(eq(posts.user_id, token.user_id), eq(posts.status, "pending")));

        await emailQueue.add("token_expired", {
          type: "token_expired",
          name: user.name,
          to: user.email,
          expiredDate: today.toDateString(),
          activeTopics: activeTopics.length,
          pendingPosts: pendingPosts.length,
        });

        logger.info(
          { module: "notification", cron: "token-expiry-check-v1", userId: user.id, activeTopics: activeTopics.length, pendingPosts: pendingPosts.length },
          "token expired email queued"
        );

      } catch (err: any) {
        logger.error(
          { module: "notification", cron: "token-expiry-check-v1", userId: token.user_id, err: err.message, stack: err.stack },
          "failed to process expired token"
        );
      }
    }

  } catch (error: any) {
    logger.error({ module: "notification", cron: "token-expiry-check-v1", err: error.message, stack: error.stack }, "token expiry check cron error");
  }

  logger.info({ module: "notification", cron: "token-expiry-check-v1" }, "token expiry check completed");
});
}