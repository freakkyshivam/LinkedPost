import type { Request, Response } from "express";
import db from "../../../../db/db.js";
import {
  keys,
  linkedinTokens,
  posts_v2,
  user_persona,
  users,
  writing_style,
} from "../../../../db/index.js";
import { and, eq, isNull } from "drizzle-orm";
import { buildPrompt } from "../../../automation/constant/v2/content-prompt_v2.js";
import { userInsights } from "../../../../db/schema/user_insights.schema.js";
import {
  generateContent,
  generateContentV2,
} from "../../../automation/service/ai/content-generation.service.js";
import axios from "axios";
import { publishToLinkedIn } from "../../../automation/service/linkedin/publish.service.js";
import { success } from "zod";
import { decrypt } from "../../../../shared/utils/encrypt-decrypt-key.js";

// get all posts of users
export const getAllPosts = async (req: Request, res: Response) => {
  const user_id = req.user?.id;

  if (!user_id) {
    return res.status(401).json({
      success: false,
      msg: "Unauthorized",
    });
  }

  const posts = await db
    .select()
    .from(posts_v2)
    .where(and(eq(posts_v2.user_id, user_id), isNull(posts_v2.deleted_at)));

  if (posts.length === 0) {
    return res.status(404).json({
      success: false,
      msg: "No post found",
    });
  }

  return res.status(200).json({
    success: true,
    result: posts,
  });
};

// get single posts by id and user-id
export const getPostsByIdAndUserId = async (req: Request, res: Response) => {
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
      msg: "Post id is required",
    });
  }

  const [post] = await db
    .select()
    .from(posts_v2)
    .where(
      and(
        eq(posts_v2.user_id, user_id),
        eq(posts_v2.id, postId as string),
        isNull(posts_v2.deleted_at),
      ),
    );

  if (!post) {
    return res.status(404).json({
      success: false,
      msg: "Post not found, may be post are deleted",
    });
  }

  return res.status(200).json({
    success: true,
    result: post,
  });
};

// generate post and  save into draft
export const generatePost = async (req: Request, res: Response) => {
  const user_id = req.user?.id;

  if (!user_id) {
    return res.status(401).json({
      success: false,
      msg: "Unauthorized",
    });
  }

  const [[persona], [insights], [style], [key]] = await Promise.all([
    db.select().from(user_persona).where(eq(user_persona.user_id, user_id)),
    db.select().from(userInsights).where(eq(userInsights.user_id, user_id)),
    db.select().from(writing_style).where(eq(writing_style.user_id, user_id)),
    db.select().from(keys).where(eq(keys.user_id, user_id)),
  ]);

  if (!persona) {
    return res.status(400).json({
      success: false,
      msg: "User persona not found.",
    });
  }

  if (!style) {
    return res.status(400).json({
      success: false,
      msg: "Writing style not found.",
    });
  }

  if (!key) {
    return res.status(400).json({
      success: false,
      msg: "AI key not configured.",
    });
  }

  const prompt = buildPrompt(
    persona.role,
    persona.focus,
    persona.goal,
    insights
      ? {
          post_summary: insights.post_summary ?? "",
          preferred_tone: insights.preferred_tone ?? "",

          topics_covered: insights.topics_covered ?? [],

          writing_patterns: insights.writing_patterns ?? {
            average_sentence_length: 15,
            average_paragraphs: 4,
            starts_with_question: false,
            ends_with_cta: true,
            common_hooks: [],
            frequently_used_words: [],
          },

          engagement_pattern: insights.engagement_pattern ?? {
            best_post_length: "medium",
            best_post_structure: "educational",
            best_post_time: "",
            avg_engagement_rate: 0,
          },
        }
      : null,
    {
      tone: style.tone,
      language: style.post_language!,
      post_length: style?.post_length!,
      hashtag_enabled: style?.hashtag_enabled!,
      emoji_enabled: style?.emoji_enabled!,
    },
  );

  const generated_content = await generateContentV2(
    prompt,
    key.ai_key_provider,
    key.ai_api_key,
    user_id,
  );

  const [savedPost] = await db
    .insert(posts_v2)
    .values({
      user_id,
      generated_content,
    })
    .returning();

  return res.status(201).json({
    success: true,
    post_id: savedPost?.id,
    generated_content,
  });
};

// publish post to linkedin

export const publishPost = async (req: Request, res: Response) => {
  const user_id = req.user?.id;

  if (!user_id) {
    return res.status(401).json({
      success: false,

      msg: "Unauthorized",
    });
  }

  const { postId } = req.body;

  if (!postId) {
    return res.status(400).json({
      success: false,
      msg: "Unauthorized",
    });
  }

  console.log(typeof(postId));
  
  const [postData] = await db
    .select()
    .from(posts_v2)
    .where(and(
      eq(posts_v2.id, postId),
      eq(posts_v2.user_id, user_id)
    ))


    if(!postData){
      return res.status(400).json({
        success : false,
        msg : "Post data not found "
      })
    }

    if(postData.status === 'published'){
      return res.status(400).json({
        success : false,
        msg : "Post already published"
      })
    }

    const content = postData.edited_content ??  postData.generated_content;

    const data = await  publishToLinkedIn(user_id, content)

    await  db.update(posts_v2).set({
      published_content : content,
      published_at : new Date(),
      linkedin_post_urn : data.id,
      updated_at : new Date(),
    })

    const postUrl = `https://www.linkedin.com/feed/update/${data.id}`;

    return res.status(201).json({
      success : true,
      msg : "Post published on linkedin",
      postUrl
    })
};

// delete post from linkedin and soft delete from db

export const deletePost = async (req: Request, res: Response) => {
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

      msg: "Post id is required for delete the post",
    });
  }

  const [postData] = await db

    .select()

    .from(posts_v2)

    .where(
      and(
        eq(posts_v2.id, postId as string),

        isNull(posts_v2.deleted_at),
      ),
    );

  if (!postData) {
    return res.status(400).json({
      success: false,

      msg: "Post not found or post already deleted",
    });
  }

  //   get stored token  
    const [tokenRow] = await db
      .select()
      .from(linkedinTokens)
      .where(eq(linkedinTokens.user_id, user_id))
      .limit(1)

  
  
    if (!tokenRow) {
      throw new Error('No LinkedIn token found — user must connect LinkedIn')
    }
  
    if (tokenRow.expires_at < new Date()) {
      throw new Error('LinkedIn token expired — user must reconnect LinkedIn')
    }

    //   get linkedin_id from users table 
    const [user] = await db
      .select({ linkedin_id: users.linkedin_id })
      .from(users)
      .where(eq(users.id, user_id))
      .limit(1)
  
    if (!user?.linkedin_id) {
      throw new Error('No LinkedIn ID found for user')
    }

    //  decrypt token 
    const accessToken = decrypt(tokenRow.access_token, user_id)

  const encodedUrn = encodeURIComponent(postData.linkedin_post_urn!);

  await axios.delete(`https://api.linkedin.com/rest/posts/${encodedUrn}`,{
    headers: {
      Authorization: `Bearer ${accessToken}`,
      "LinkedIn-Version": "202506",
      "X-Restli-Protocol-Version": "2.0.0",
    },
  });

  await db.update(posts_v2).set({
    status: "deleted",

    deleted_at: new Date(),

    updated_at: new Date(),
  });

  return res.status(200).json({
    success: true,

    msg: "Post is deleted",
  });
};
