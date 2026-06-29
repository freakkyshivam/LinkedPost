
import db from "../../../db/db.js";
import { user_persona } from "../../../db/index.js";
import { userInsights } from "../../../db/index.js";
import { keys } from "../../../db/index.js";
import { writing_style } from "../../../db/index.js";

import { eq } from "drizzle-orm";
import { contentGenerationService } from "../../automation/service/ai/service/v2/content_gene_v2.service.js";
import { buildPrompt } from "./prompt.service.js";

export const getUserPostContext = async (user_id: string) => {
    const [[persona], [insights], [style], [key]] = await Promise.all([
        db.select().from(user_persona).where(eq(user_persona.user_id, user_id)),
        db.select().from(userInsights).where(eq(userInsights.user_id, user_id)),
        db.select().from(writing_style).where(eq(writing_style.user_id, user_id)),
        db.select().from(keys).where(eq(keys.user_id, user_id)),
    ]);
    return { persona, insights, style, key };
}

export const generatePostContent = async (user_id: string) => {
    const { persona, insights, style, key } = await getUserPostContext(user_id);
    
    if (!persona) throw new Error('User persona not found');
    if (!style) throw new Error('Writing style not found');
    if (!key) throw new Error('AI key not configured');
    
    const prompt = buildPrompt(
    { role: persona.role, focus: persona.focus, goal: persona.goal },
    insights ?? null,
    style
);
    
    const content = await contentGenerationService(
        prompt,
        key.ai_key_provider,
        key.ai_api_key,
        user_id
    );
    
    return { content, key };
}