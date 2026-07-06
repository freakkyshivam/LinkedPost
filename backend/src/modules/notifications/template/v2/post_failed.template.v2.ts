import { env } from "../../../../config/env.js";

const dashboardUrl = `${env.CLIENT_URL}/dashboard`;

export const postFailedEmailTemplateV2 = (
  name: string,
  contentPreview: string,
  attemptedAt: string,
  dashboardUrl: string
) => ({
  subject: "⚠️ We couldn't publish your LinkedIn post",

  text: `Hi ${name},

We couldn't publish your LinkedIn post after multiple attempts.

The good news is that your content has been safely saved.

Open your dashboard:
${dashboardUrl}/posts
`,

  html: `
<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width,initial-scale=1.0">
<title>Publish Failed</title>
<style>
*{margin:0;padding:0;box-sizing:border-box}
body{background:#f4f7fb;font-family:-apple-system,BlinkMacSystemFont,"Segoe UI",Roboto,sans-serif;color:#111827}
.wrapper{max-width:640px;margin:40px auto;padding:20px}
.card{background:#fff;border:1px solid #e5e7eb;border-radius:20px;overflow:hidden;box-shadow:0 12px 40px rgba(0,0,0,.06)}
.header{background:linear-gradient(135deg,#f59e0b,#ea580c);padding:48px 32px;text-align:center}
.logo{width:64px;height:64px;line-height:64px;border-radius:18px;background:#fff;color:#ea580c;font-weight:800;font-size:22px;margin:0 auto 18px}
.header h1{color:#fff;font-size:30px;margin-bottom:10px}
.header p{color:rgba(255,255,255,.9);font-size:15px;line-height:1.6}
.body{padding:36px}
.greeting{font-size:17px;line-height:1.7;margin-bottom:28px}
.stats{text-align:center;margin-bottom:30px}
.stat{display:inline-block;width:46%;margin:2%;padding:18px;background:#fffaf0;border:1px solid #fde68a;border-radius:16px;vertical-align:top}
.label{font-size:13px;color:#6b7280;margin-bottom:8px}
.value{font-weight:700}
.badge{display:inline-block;padding:6px 14px;border-radius:999px;background:#fef3c7;color:#b45309;font-size:13px;font-weight:700}
.preview{border:1px solid #e5e7eb;border-radius:16px;overflow:hidden;margin-bottom:28px}
.preview-head{background:#fafafa;padding:16px 20px;border-bottom:1px solid #e5e7eb}
.preview-head h3{font-size:16px}
.preview-head p{font-size:13px;color:#6b7280;margin-top:4px}
.preview-body{padding:20px;background:#fff}
.preview-body p{line-height:1.8;color:#374151;word-break:break-word}
.info{background:#fff8eb;border:1px solid #fde68a;border-radius:16px;padding:20px;margin-bottom:28px}
.info h3{font-size:16px;margin-bottom:10px;color:#92400e}
.info p{font-size:14px;line-height:1.8;color:#5b4a1b}
.reasons{margin-bottom:32px}
.reasons h3{margin-bottom:14px;font-size:16px}
.reasons ul{padding-left:18px;color:#4b5563}
.reasons li{margin-bottom:10px;line-height:1.6}
.cta{text-align:center}
.btn{display:inline-block;background:#f59e0b;color:#fff!important;text-decoration:none;padding:15px 32px;border-radius:12px;font-weight:700}
.link{display:block;margin-top:18px;color:#0a66c2;text-decoration:none;font-weight:600}
.footer{padding:24px;border-top:1px solid #e5e7eb;text-align:center;color:#94a3b8;font-size:13px}
@media(max-width:600px){
.body{padding:24px}
.header{padding:36px 24px}
.header h1{font-size:24px}
.stat{display:block;width:100%;margin:0 0 14px}
.btn{display:block}
}
</style>
</head>
<body>
<div class="wrapper">
<div class="card">

<div class="header">
<div class="logo">LP</div>
<h1>⚠ We couldn't publish your post</h1>
<p>Don't worry — your content is safe and ready to publish manually.</p>
</div>

<div class="body">

<p class="greeting">
Hi <strong>${name}</strong>, we tried publishing your LinkedIn post multiple times, but LinkedIn didn't accept the request. Your content has been saved safely inside LinkedPost.
</p>

<div class="stats">
<div class="stat">
<div class="label">Status</div>
<div class="value"><span class="badge">Publish Failed</span></div>
</div>

<div class="stat">
<div class="label">Attempted At</div>
<div class="value">${attemptedAt}</div>
</div>
</div>

<div class="preview">
<div class="preview-head">
<h3>📝 Saved Draft</h3>
<p>Your generated content is still available.</p>
</div>

<div class="preview-body">
<p>${contentPreview.slice(0,250)}${contentPreview.length>250?"...":""}</p>
</div>
</div>

<div class="info">
<h3>💡 What happened?</h3>
<p>
We attempted to publish your post several times but LinkedIn rejected the request.
Your content was generated successfully and has been saved, so nothing has been lost.
You can publish it manually from your dashboard anytime.
</p>
</div>

<div class="reasons">
<h3>Possible reasons</h3>
<ul>
<li>LinkedIn authorization expired</li>
<li>LinkedIn API rate limit reached</li>
<li>Temporary network issue</li>
<li>LinkedIn service unavailable</li>
</ul>
</div>

<div class="cta">
<a class="btn" href="${dashboardUrl}/posts">Publish from Dashboard</a>
<a class="link" href="${dashboardUrl}">Open Dashboard →</a>
</div>

</div>

<div class="footer">
<p><strong>LinkedPost</strong></p>
<p>Your content is safe. Publish it whenever you're ready.</p>
</div>

</div>
</div>
</body>
</html>
`
});
