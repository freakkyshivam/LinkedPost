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
      headers: {
        Authorization: `Bearer ${accessToken}`,
        "Content-Type": "application/json",
        "X-Restli-Protocol-Version": "2.0.0",
      },
    },
  );
  return data;
}

export async function deleteLinkedInPost(accessToken: string, postUrn: string) {
  await axios.delete(
    `https://api.linkedin.com/rest/posts/${encodeURIComponent(postUrn)}`,
    {
      headers: {
        Authorization: `Bearer ${accessToken}`,
        "LinkedIn-Version": "202506",
        "X-Restli-Protocol-Version": "2.0.0",
      },
    },
  );
}
