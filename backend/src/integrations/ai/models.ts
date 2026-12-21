import axios from "axios";

export const defaults = {
  openai: "gpt-4o-mini",
  gemini: "gemini-2.0-flash-lite",
  claude: "claude-haiku-4-5-20251001",
  groq: "openai/gpt-oss-20b",
};
type Provider = keyof typeof defaults;

const endpoints = {
  openai: "https://api.openai.com/v1/models",
  gemini: "https://generativelanguage.googleapis.com/v1beta/models",
  claude: "https://api.anthropic.com/v1/models",
  groq: "https://api.groq.com/openai/v1/models",
};

export class ModelError extends Error {
  constructor(readonly status: number, message: string) {
    super(message);
  }
}

export function modelError(error: unknown, generation = false): ModelError {
  if (error instanceof ModelError) return error;
  const status = axios.isAxiosError(error) ? error.response?.status : (error as { status?: number })?.status;
  if (status === 401 || (!generation && status === 400))
    return new ModelError(422, "The provider rejected the API key. Check the key and provider.");
  if (status === 403) return new ModelError(403, "Provider access denied. Check key permissions and model access.");
  if (status === 429) return new ModelError(429, "Provider limit reached. Check quota or retry later.");
  if (status === 404 || status === 400 || status === 422)
    return new ModelError(422, "Model unavailable or incompatible. Choose another text model in API Keys.");
  if (generation && !status && error instanceof Error && error.message.endsWith("empty content"))
    return new ModelError(422, "No text returned. Choose another text model in API Keys.");
  return new ModelError(503, "AI provider unavailable. Retry later or check your model in API Keys.");
}

type Model = {
  id?: string;
  name?: string;
  active?: boolean;
  supportedGenerationMethods?: string[];
  outputModalities?: string[];
};
type Page = { data?: Model[]; models?: Model[]; nextPageToken?: string; has_more?: boolean; last_id?: string };

function textModel(provider: Provider, model: Model, custom: boolean) {
  const id = provider === "gemini" ? model.name?.replace(/^models\//, "") : model.id;
  if (!id || model.active === false || model.outputModalities?.every(mode => mode.toLowerCase() !== "text")) return;
  if (model.supportedGenerationMethods && !model.supportedGenerationMethods.includes("generateContent")) return;
  if (/embed|moderation|whisper|transcri|tts|speech|audio|realtime|image|dall-e|sora|video|veo-|imagen|music|lyria|computer-use|deep-research|safeguard|guard-|rerank|prompt-guard|instruct-pix|native-audio|robotics|predict|aqa|codex|guard$|babbage|davinci|gpt-5.*-pro|^o[13]-pro/i.test(id)) return;
  // OpenAI and Groq list IDs without reliable endpoint support metadata.
  if (!custom && provider === "openai" && !/^(ft:)?(gpt-(4|5)|o[134])/.test(id)) return;
  if (!custom && provider === "gemini" && !model.supportedGenerationMethods) return;
  return id;
}

async function metadata(provider: Provider, key: string, signal: AbortSignal, params: Record<string,string>, id?: string) {
  const headers: Record<string,string> = provider === "claude"
    ? { "x-api-key": key, "anthropic-version": "2023-06-01" }
    : provider === "gemini" ? { "x-goog-api-key": key } : { Authorization: `Bearer ${key}` };
  const url = endpoints[provider] + (id ? "/" + id.split("/").map(encodeURIComponent).join("/") : "");
  try {
    const { data } = await axios.get<Page & Model>(url, { headers, params, timeout: 8000, signal, maxRedirects: 0 });
    return data;
  } catch (error) {
    throw modelError(error);
  }
}

export async function listModels(provider: Provider, key: string) {
  const signal = AbortSignal.timeout(15000);
  const models = new Set<string>();
  let params: Record<string,string> = {};
  for (let page = 0; page < 30; page++) {
    const result = await metadata(provider, key, signal, params);
    const entries = provider === "gemini" ? result.models : result.data;
    for (const model of entries ?? []) {
      const id = textModel(provider, model, false);
      if (id) models.add(id);
    }
    if (provider === "gemini" && result.nextPageToken) params = { pageToken: result.nextPageToken };
    else if (provider === "claude" && result.has_more && result.last_id) params = { after_id: result.last_id };
    else return [...models].sort();
  }
  throw new ModelError(503, "Model list too large. Enter a custom model ID.");
}

export async function validateModel(provider: Provider, key: string, id: string) {
  const model = await metadata(provider, key, AbortSignal.timeout(8000), {}, id);
  if (!textModel(provider, model, true) || !textModel(provider, { id, name: id }, true))
    throw new ModelError(422, "Choose a model that supports text generation.");
}
