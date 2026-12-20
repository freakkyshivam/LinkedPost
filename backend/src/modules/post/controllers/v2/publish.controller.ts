import type { Request, Response } from "express";
import db from "../../../../db/db.js";
import { posts_v2, users } from "../../../../db/index.js";
import { and, eq, isNull } from "drizzle-orm";

import { publishToLinkedIn } from "../../../automation/services/linkedin-publish.service.js";
import { getLinkedInPostUrl } from "../../../../integrations/social/linkedin/linkedin.publisher.js";
import { emailQueueV2 } from "../../../../jobs/queues/v2/email.queue.js";
import { saveUserInsights } from "../../../automation/services/insights.service.js";
import { insightsQueue } from "../../../../jobs/queues/v2/user-insights.queue.js";
import logger from "../../../../shared/logger/logger.js";

export const publishPost = async (req: Request, res: Response) => {
  const user_id = req.user?.id;

  if (!user_id) {
    logger.warn({ module: "post", controller: "post_publish", subController: "publishPost" }, "user id is missing or unauthorized");
    return res.status(401).json({
      success: false,
      msg: "Unauthorized",
    });
  }

  const { postId } = req.params;

  if (!postId) {
    logger.warn({ module: "post", controller: "post_publish", subController: "publishPost", userId: user_id }, "post id is missing");
    return res.status(400).json({
      success: false,
      msg: "Unauthorized",
    });
  }

  const [postData] = await db
    .select()
    .from(posts_v2)
    .where(
      and(eq(posts_v2.id, postId as string), eq(posts_v2.user_id, user_id)),
    );

  if (!postData) {
    logger.warn({ module: "post", controller: "post_publish", subController: "publishPost", userId: user_id, postId }, "post data not found");
    return res.status(400).json({
      success: false,
      msg: "Post data not found ",
    });
  }

  if (postData.status === "published") {
    logger.warn({ module: "post", controller: "post_publish", subController: "publishPost", userId: user_id, postId }, "post already published");
    return res.status(400).json({
      success: false,
      msg: "Post already published",
    });
  }

  const content = postData.edited_content ?? postData.generated_content;
  const [user] = await db.select().from(users).where(eq(users.id, user_id));
  logger.info({ module: "post", controller: "post_publish", subController: "publishPost", userId: user_id, postId }, "publishing post to linkedin");

  try {
    const data = await publishToLinkedIn(user_id, content);

    await db
      .update(posts_v2)
      .set({
        published_content: content,
        published_at: new Date(),
        linkedin_post_urn: data.id,
        status: "published",
        updated_at: new Date(),
      })
      .where(eq(posts_v2.id, postId as string));

    logger.info(
      { module: "post", controller: "post_publish", subController: "publishPost", userId: user_id, postId, linkedinPostUrn: data.id },
      "post published on linkedin and saved to database"
    );

    insightsQueue.add("user_insights", {
      user_id,
      generated_content: postData.generated_content,
      edited_content: postData?.edited_content!,
      published_content: content,
    }).catch((err: unknown) => {
      const error = err instanceof Error ? err : new Error(String(err));
      logger.error(
        { module: "post", controller: "post_publish", subController: "publishPost", userId: user_id, postId, err: error.message, stack: error.stack },
        "failed to queue user insights job"
      );
    });

    emailQueueV2.add("post_success_v2", {
      type: "post_success_v2",
      to: user?.email!,
      name: user?.name!,
      contentPreview: content,
      publishedAt: new Date().toLocaleString(),
      postUrl: getLinkedInPostUrl(data.id, { trailingSlash: true }),
    }).catch((err: unknown) => {
      const error = err instanceof Error ? err : new Error(String(err));
      logger.error(
        { module: "post", controller: "post_publish", subController: "publishPost", userId: user_id, postId, err: error.message, stack: error.stack },
        "failed to queue post success email"
      );
    });
  } catch (err: unknown) {
    const error = err instanceof Error ? err : new Error(String(err));
    logger.error(
      { module: "post", controller: "post_publish", subController: "publishPost", userId: user_id, postId, err: error.message, stack: error.stack },
      "failed to publish post on linkedin"
    );

    await db
      .update(posts_v2)
      .set({
        status: "failed",
        updated_at: new Date(),
      })
      .where(and(eq(posts_v2.user_id, user_id), eq(posts_v2.id, postData.id)));

    if (user) {
      emailQueueV2.add("post_failed_v2", {
        type: "post_failed_v2",
        name: user.name,
        to: user.email,
        contentPreview: content,
        attemptedAt: new Date().toLocaleString(),
      }).catch((emailErr: unknown) => {
        const e = emailErr instanceof Error ? emailErr : new Error(String(emailErr));
        logger.error(
          { module: "post", controller: "post_publish", subController: "publishPost", userId: user_id, postId, err: e.message, stack: e.stack },
          "failed to queue post failure email"
        );
      });
    }
    return res.status(500).json({
      success: false,
      msg: "Failed to publish post",
    });
  }

  return res.status(201).json({
    success: true,
    msg: "Post published on linkedin",
  });
};
