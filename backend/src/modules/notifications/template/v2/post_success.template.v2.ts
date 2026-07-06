import { env } from "../../../../config/env.js";

const dashboardUrl = `${env.CLIENT_URL}/dashboard`;

export const postSuccessEmailTemplateV2 = (
  name: string,
  postContent: string,
  publishedAt: string,
  postUrl?: string,
) => ({
  subject: "🎉 Your LinkedIn post is now live!",

  text: `Hey ${name},

Your LinkedIn post has been published successfully.

Published at: ${publishedAt}

${postUrl ? `View your post: ${postUrl}` : ""}

Open Dashboard: ${dashboardUrl}
`,

  html: `
<!doctype html>
<html lang="en">
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <title>Post Published</title>

    <style>
      * {
        margin: 0;
        padding: 0;
        box-sizing: border-box;
      }

      body {
        background: #f4f7fb;
        font-family:
          -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif;
        color: #1f2937;
      }

      .wrapper {
        max-width: 640px;
        margin: 40px auto;
        padding: 20px;
      }

      .card {
        background: #ffffff;
        border-radius: 20px;
        overflow: hidden;
        border: 1px solid #e5e7eb;
        box-shadow: 0 12px 40px rgba(0, 0, 0, 0.06);
      }

      /* Header */

      .header {
        background: linear-gradient(135deg, #0a66c2, #3b82f6);
        text-align: center;
        padding: 48px 32px;
      }

      .logo {
        width: 62px;
        height: 62px;
        margin: 0 auto 18px;
        border-radius: 18px;
        background: white;
        color: #0a66c2;
        font-weight: 800;
        font-size: 22px;
        line-height: 62px;
      }

      .header h1 {
        color: white;
        font-size: 30px;
        margin-bottom: 10px;
      }

      .header p {
        color: rgba(255, 255, 255, 0.9);
        font-size: 15px;
      }

      /* Body */

      .body {
        padding: 36px;
      }

      .greeting {
        font-size: 17px;
        margin-bottom: 26px;
      }

      .stats {
        margin-bottom: 28px;
        text-align: center;
      }

      .stat {
        display: inline-block;
        width: 46%;
        margin: 2%;
        background: #f8fafc;
        border: 1px solid #e5e7eb;
        border-radius: 14px;
        padding: 18px;
        vertical-align: top;
      }

      .stat-title {
        color: #6b7280;
        font-size: 13px;
        margin-bottom: 8px;
      }

      .stat-value {
        font-weight: 700;
        font-size: 15px;
      }

      .badge {
        display: inline-block;
        padding: 6px 14px;
        border-radius: 999px;
        background: #dcfce7;
        color: #15803d;
        font-weight: 700;
        font-size: 13px;
      }

      /* Preview */

      .preview {
        border: 1px solid #dbe4f0;
        border-radius: 16px;
        overflow: hidden;
        margin-bottom: 30px;
      }

      .preview-header {
        padding: 16px 18px;
        border-bottom: 1px solid #eef2f7;
      }

      .preview-title {
        font-weight: 700;
        color: #0a66c2;
      }

      .preview-sub {
        color: #6b7280;
        font-size: 13px;
        margin-top: 3px;
      }

      .preview-body {
        padding: 20px;
        background: #fafcff;
      }

      .preview-body p {
        line-height: 1.7;
        color: #374151;
        word-break: break-word;
      }

      /* CTA */

      .cta {
        text-align: center;
        margin: 34px 0;
      }

      .button {
        display: inline-block;
        padding: 15px 34px;
        background: #0a66c2;
        color: white !important;
        text-decoration: none;
        border-radius: 12px;
        font-weight: 700;
      }

      .dashboard {
        display: block;
        text-align: center;
        color: #0a66c2;
        margin-top: 18px;
        text-decoration: none;
        font-weight: 600;
      }

      /* Footer */

      .footer {
        border-top: 1px solid #eef2f7;
        padding: 24px;
        text-align: center;
        color: #94a3b8;
        font-size: 13px;
      }

      @media (max-width: 600px) {
        .stat {
          display: block;
          width: 100%;
          margin: 0 0 14px;
        }

        .body {
          padding: 24px;
        }

        .header {
          padding: 36px 24px;
        }

        .header h1 {
          font-size: 24px;
        }
      }
    </style>
  </head>

  <body>
    <div class="wrapper">
      <div class="card">
        <div class="header">
          <div class="logo">LP</div>

          <h1>🎉 Your post is live!</h1>

          <p>Your audience can now see and engage with your content.</p>
        </div>

        <div class="body">
          <p class="greeting">
            Hi <strong>${name}</strong>, your LinkedIn post has been
            successfully published. Now is a great time to reply to comments and
            engage with your audience.
          </p>

          <div class="stats">
            <div class="stat">
              <div class="stat-title">Status</div>
              <div class="stat-value">
                <span class="badge">Published</span>
              </div>
            </div>

            <div class="stat">
              <div class="stat-title">Published At</div>
              <div class="stat-value">${publishedAt}</div>
            </div>
          </div>

          <div class="preview">
            <div class="preview-header">
              <div class="preview-title">📝 Post Preview</div>

              <div class="preview-sub">This is what was published</div>
            </div>

            <div class="preview-body">
              <p>
                ${postContent.slice(0, 250)} ${postContent.length > 250 ? "..."
                : ""}
              </p>
            </div>
          </div>

          ${ postUrl ? `
          <div class="cta">
            <a href="${postUrl}" class="button"> View LinkedIn Post </a>
          </div>
          ` : "" }

          <a href="${dashboardUrl}" class="dashboard"> Open Dashboard → </a>
        </div>

        <div class="footer">
          LinkedPost • Grow consistently with AI-powered content
        </div>
      </div>
    </div>
  </body>
</html>
`,
});
