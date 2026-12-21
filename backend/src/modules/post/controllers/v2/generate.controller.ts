import { ModelError } from "../../../../integrations/ai/models.js";
import type { Request, Response } from "express";

import { generatePostContent } from "../../services/post.service.js";
import logger from "../../../../shared/logger/logger.js";

// Generate post
export const generatePost = async (req: Request, res: Response) => {
  const user_id = req.user?.id;

  if (!user_id) {
    logger.error(
      {
        module: "post",
        controller: "post_generate",
        subController: "generatePost",
      },
      "User ID is missing or unauthorized"
    );

    return res.status(401).json({
      success: false,
      msg: "Unauthorized",
    });
  }

  logger.info(
    {
      module: "post",
      controller: "post_generate",
      subController: "generatePost",
      userId: user_id,
    },
    "Post generation started"
  );

  try {
    const data = await generatePostContent(user_id);

    logger.info(
      {
        module: "post",
        controller: "post_generate",
        subController: "generatePost",
        userId: user_id,
      },
      "Post generation completed"
    );

    return res.status(200).json({
      success: true,
      content: data.content,
    });
  } catch (error: unknown) {
    if (error instanceof ModelError) return res.status(error.status).json({ success: false, msg: error.message });
    const err = error instanceof Error ? error : new Error(String(error));

    logger.error(
      {
        module: "post",
        controller: "post_generate",
        subController: "generatePost",
        userId: user_id,
        err: err.message,
        stack: err.stack,
      },
      "Post generation error"
    );

    return res.status(500).json({
      success: false,
      msg: "Failed to generate post",
    });
  }
};