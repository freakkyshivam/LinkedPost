import { env } from "../../../../config/env.js";

const dashboardUrl = `${env.CLIENT_URL}/dashboard`;

export const reviewDraftEmailTemplateV2 = (
  name: string,
  postContent: string,
  topicName: string,
  generatedAt: string,
  reviewUrl: string,
) => ({
  subject: "📝 Your LinkedIn draft is ready for review",

  text: `Hey ${name},

Your AI-generated LinkedIn draft about "${topicName}" is ready for review.

Generated at: ${generatedAt}

Preview:
${postContent.slice(0, 250)}${postContent.length > 250 ? "..." : ""}

Review and edit your draft: ${reviewUrl}

Open Dashboard: ${dashboardUrl}
`,

  html: `
<!doctype html>
<html lang="en">
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <title>Review Your Draft</title>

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
        background: linear-gradient(135deg, #7c3aed, #a855f7);
        text-align: center;
        padding: 48px 32px;
      }

      .logo {
        width: 62px;
        height: 62px;
        margin: 0 auto 18px;
        border-radius: 18px;
        background: white;
        color: #7c3aed;
        font-weight: 800;
        font-size: 22px;
        line-height: 62px;
      }

      .header h1 {
        color: white;
        font-size: 28px;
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
        line-height: 1.6;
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
        font-weight: 700;
        font-size: 13px;
      }

      .badge-review {
        background: #fef3c7;
        color: #92400e;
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
        display: flex;
        align-items: center;
        gap: 10px;
      }

      .preview-title {
        font-weight: 700;
        color: #7c3aed;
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
        white-space: pre-line;
      }

      /* Tips */

      .tips {
        background: #f0fdf4;
        border: 1px solid #bbf7d0;
        border-radius: 14px;
        padding: 20px;
        margin-bottom: 28px;
      }

      .tips-title {
        font-weight: 700;
        font-size: 14px;
        color: #166534;
        margin-bottom: 12px;
      }

      .tips ul {
        list-style: none;
        padding: 0;
      }

      .tips li {
        font-size: 14px;
        color: #15803d;
        padding: 4px 0;
        padding-left: 20px;
        position: relative;
      }

      .tips li::before {
        content: "✓";
        position: absolute;
        left: 0;
        font-weight: 700;
        color: #22c55e;
      }

      /* CTA */

      .cta {
        text-align: center;
        margin: 34px 0;
      }

      .button {
        display: inline-block;
        padding: 15px 34px;
        background: linear-gradient(135deg, #7c3aed, #a855f7);
        color: white !important;
        text-decoration: none;
        border-radius: 12px;
        font-weight: 700;
        font-size: 15px;
      }

      .button-secondary {
        display: inline-block;
        padding: 12px 28px;
        background: transparent;
        color: #7c3aed !important;
        text-decoration: none;
        border-radius: 12px;
        font-weight: 600;
        font-size: 14px;
        border: 2px solid #7c3aed;
        margin-left: 12px;
      }

      .dashboard {
        display: block;
        text-align: center;
        color: #7c3aed;
        margin-top: 18px;
        text-decoration: none;
        font-weight: 600;
      }

      /* Expiry notice */

      .expiry-notice {
        background: #fff7ed;
        border: 1px solid #fed7aa;
        border-radius: 12px;
        padding: 14px 18px;
        margin-bottom: 24px;
        text-align: center;
      }

      .expiry-notice p {
        font-size: 13px;
        color: #9a3412;
      }

      .expiry-notice strong {
        color: #c2410c;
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

        .button-secondary {
          margin-left: 0;
          margin-top: 12px;
        }
      }
    </style>
  </head>

  <body>
    <div class="wrapper">
      <div class="card">
        <div class="header">
          <div class="logo">LP</div>

          <h1>📝 Draft Ready for Review</h1>

          <p>Your AI-generated content is waiting for your feedback</p>
        </div>

        <div class="body">
          <p class="greeting">
            Hi <strong>${name}</strong>, your LinkedIn draft about
            <strong>"${topicName}"</strong> has been generated and is ready for
            your review. Edit, refine, or publish it directly.
          </p>

          <div class="stats">
            <div class="stat">
              <div class="stat-title">Status</div>
              <div class="stat-value">
                <span class="badge badge-review">Pending Review</span>
              </div>
            </div>

            <div class="stat">
              <div class="stat-title">Generated At</div>
              <div class="stat-value">${generatedAt}</div>
            </div>
          </div>

          <div class="preview">
            <div class="preview-header">
              <div>
                <div class="preview-title">📄 Draft Preview</div>

                <div class="preview-sub">Topic: ${topicName}</div>
              </div>
            </div>

            <div class="preview-body">
              <p>
                ${postContent.slice(0, 300)}${postContent.length > 300 ? "..." : ""}
              </p>
            </div>
          </div>

          <div class="tips">
            <div class="tips-title">💡 Review Tips</div>
            <ul>
              <li>Check the tone matches your personal brand</li>
              <li>Add a personal story or insight for authenticity</li>
              <li>Ensure the hook grabs attention in the first 2 lines</li>
              <li>Include a clear call-to-action at the end</li>
            </ul>
          </div>

          <div class="expiry-notice">
            <p>
              ⏱ This review link expires in <strong>24 hours</strong>. Review
              and publish before it expires.
            </p>
          </div>

          <div class="cta">
            <a href="${reviewUrl}" class="button">
              Review & Edit Draft
            </a>
          </div>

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
