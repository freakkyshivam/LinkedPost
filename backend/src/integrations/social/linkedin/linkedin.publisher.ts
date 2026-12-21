import axios from "axios";

export { isAxiosError as isLinkedInRequestError } from "axios";

export function getLinkedInPostUrl(postUrn: string, { trailingSlash = false } = {}) {
  return `https://www.linkedin.com/feed/update/${postUrn}${trailingSlash ? "/" : ""}`;
}

export async function createLinkedInPost(
  accessToken: string,
  linkedinId: string,
  content: string,
) {
  const { data } = await axios.post<{ id: string }>(
    "https://api.linkedin.com/v2/ugcPosts",
    {
      author: `urn:li:person:${linkedinId}`,
      lifecycleState: "PUBLISHED",
      specificContent: {
        "com.linkedin.ugc.ShareContent": {
          shareCommentary: { text: content },
          shareMediaCategory: "NONE",
        },
      },
      visibility: {
        "com.linkedin.ugc.MemberNetworkVisibility": "PUBLIC",
      },
    },
    {
      timeout: 20000,
      headers: {
        Authorization: `Bearer ${accessToken}`,
        "Content-Type": "application/json",
        "X-Restli-Protocol-Version": "2.0.0",
      },
    },
  );
  return data;
}

export class LinkedInDeleteError extends Error {
  constructor(readonly status: number, message: string) {
    super(message);
  }
}

export async function deleteLinkedInPost(accessToken: string, postUrn: string) {
  if (!/^urn:li:(share|ugcPost):\d+$/.test(postUrn)) {
    throw new LinkedInDeleteError(409, "Invalid LinkedIn post ID. Verify the original post on LinkedIn.");
  }
  try {
    const response = await axios.delete(
      `https://api.linkedin.com/rest/posts/${encodeURIComponent(postUrn)}`,
      {
        timeout: 12000,
        maxRedirects: 0,
        headers: {
          Authorization: `Bearer ${accessToken}`,
          "LinkedIn-Version": "202611",
          "X-Restli-Protocol-Version": "2.0.0",
          "X-RestLi-Method": "DELETE",
        },
      },
    );
    // LinkedIn also returns 204 for previously deleted UGC posts.
    if (response.status === 204) return;
  } catch (error) {
    if (axios.isAxiosError(error)) {
      const status = error.response?.status;
      const code = error.response?.data?.code;
      if (!status) throw new LinkedInDeleteError(503, "Could not reach LinkedIn. Retry deletion shortly.");
      if (status === 426 || code === "NONEXISTENT_VERSION" || code === "VERSION_NOT_SUPPORTED") {
        throw new LinkedInDeleteError(502, "LinkedIn rejected the API version. Contact support.");
      }
      if (status === 401) throw new LinkedInDeleteError(409, "Reconnect LinkedIn and try again.");
      if (status === 403) throw new LinkedInDeleteError(403, "Check the connected LinkedIn account and its posting permissions.");
      if (status === 404) throw new LinkedInDeleteError(409, "LinkedIn could not confirm deletion. Check the original post and connected account.");
      if (status === 429) throw new LinkedInDeleteError(429, "LinkedIn rate limit reached. Retry later.");
      if (status === 400 || status === 422) throw new LinkedInDeleteError(409, "LinkedIn rejected the post identifier or request. Verify the post or contact support.");
    }
  }
  throw new LinkedInDeleteError(502, "LinkedIn did not confirm deletion. Retry later.");
}
