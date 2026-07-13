import type { Request, Response } from "express";
import db from "../../../../db/db.js";
import { posts_v2, users } from "../../../../db/index.js";
import { and, eq, isNull } from "drizzle-orm";

import { publishToLinkedIn } from "../../../automation/service/linkedin/publish.service.js";
import { emailQueueV2 } from "../../../notifications/queue/v2/queue.js";
import { saveUserInsights } from "../../../automation/service/insights/insights.service.js";
import { insightsQueue } from "../../../automation/queue/v2/user-insights/user_insights.queue.js";

export const publishPost = async (req: Request, res: Response) => {
  const user_id = req.user?.id;

  if (!user_id) {
    return res.status(401).json({
      success: false,
      msg: "Unauthorized",
    });
  }

  const { postId } = req.params;

  if (!postId) {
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
    return res.status(400).json({
      success: false,
      msg: "Post data not found ",
    });
  }

  if (postData.status === "published") {
    return res.status(400).json({
      success: false,
      msg: "Post already published",
    });
  }

  const content = postData.edited_content ?? postData.generated_content;
  const [user] = await db.select().from(users).where(eq(users.id, user_id));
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
 

insightsQueue.add("user_insights",{
  user_id,
  generated_content : postData.generated_content,
  edited_content  : postData?.edited_content!,
  published_content : content
})

    emailQueueV2.add("post_success_v2", {
      type: "post_success_v2",
      to: user?.email!,
      name: user?.name!,
      contentPreview: content,
      publishedAt: new Date().toLocaleString(),
      postUrl: `https://www.linkedin.com/feed/update/${data.id}/`,
    });
  } catch {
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
