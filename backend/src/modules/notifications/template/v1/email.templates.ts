import { env } from "../../../../config/env.js"

const dashboardUrl = `${env.CLIENT_URL}/dashboard`
const settingsUrl  = `${env.CLIENT_URL}/dashboard/settings`
const appUrl       = env.CLIENT_URL
 

// 1. WELCOME EMAIL
 

export const welcomeEmailTemplate = (name: string) => ({
  subject: `Welcome to LinkedPost, ${name}!`,
  text: `Hey ${name}, welcome to LinkedPost! Go to your dashboard to get started: ${dashboardUrl}`,
  html: `
<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="UTF-8"/>
<meta name="viewport" content="width=device-width, initial-scale=1.0"/>
<title>Welcome to LinkedPost</title>
<style>
  * { margin: 0; padding: 0; box-sizing: border-box; }
  body { background: #0f0f0f; font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif; -webkit-text-size-adjust: 100%; }
  .wrapper { max-width: 600px; margin: 0 auto; padding: 32px 16px; }
  .card { background: #1a1a1a; border-radius: 16px; overflow: hidden; border: 1px solid #2a2a2a; }
  .header { background: linear-gradient(135deg, #0077b5 0%, #00a0dc 100%); padding: 36px 32px 28px; text-align: center; }
  .logo { display: table; margin: 0 auto 20px; }
  .logo-inner { display: table-row; }
  .logo-icon { display: table-cell; width: 40px; height: 40px; background: #fff; border-radius: 8px; text-align: center; vertical-align: middle; font-weight: 800; font-size: 18px; color: #0077b5; }
  .logo-text { display: table-cell; color: #fff; font-size: 20px; font-weight: 700; letter-spacing: -0.3px; vertical-align: middle; padding-left: 10px; }
  .header h1 { color: #fff; font-size: 24px; font-weight: 700; line-height: 1.3; margin-bottom: 8px; }
  .header p { color: rgba(255,255,255,0.8); font-size: 14px; }
  .body { padding: 32px; }
  .greeting { color: #e5e5e5; font-size: 15px; line-height: 1.6; margin-bottom: 28px; }
  .steps { margin-bottom: 32px; }
  .step { margin-bottom: 18px; overflow: hidden; }
  .step-num { float: left; width: 32px; height: 32px; background: #0077b5; border-radius: 50%; color: #fff; font-size: 14px; font-weight: 700; text-align: center; line-height: 32px; flex-shrink: 0; margin-right: 14px; }
  .step-body { margin-left: 46px; }
  .step-body h3 { color: #e5e5e5; font-size: 14px; font-weight: 600; margin-bottom: 4px; }
  .step-body p { color: #888; font-size: 13px; line-height: 1.5; }
  .clearfix::after { content: ''; display: table; clear: both; }
  .cta { text-align: center; margin-bottom: 32px; }
  .btn { display: inline-block; background: linear-gradient(135deg, #0077b5, #00a0dc); color: #fff !important; text-decoration: none; padding: 14px 32px; border-radius: 8px; font-size: 15px; font-weight: 600; letter-spacing: 0.2px; }
  .divider { height: 1px; background: #2a2a2a; margin: 24px 0; }
  .tip { background: #0f2a3d; border: 1px solid #0077b5; border-radius: 10px; padding: 14px 18px; }
  .tip p { color: #7ec8e3; font-size: 13px; line-height: 1.6; }
  .tip strong { color: #00a0dc; }
  .footer { padding: 20px 32px; border-top: 1px solid #2a2a2a; text-align: center; }
  .footer p { color: #555; font-size: 12px; line-height: 1.6; }
  .footer a { color: #0077b5; text-decoration: none; }
  @media only screen and (max-width: 480px) {
    .wrapper { padding: 16px 12px !important; }
    .header { padding: 28px 20px 22px !important; }
    .header h1 { font-size: 20px !important; }
    .body { padding: 24px 20px !important; }
    .footer { padding: 18px 20px !important; }
    .btn { display: block !important; text-align: center !important; padding: 14px 20px !important; }
  }
</style>
</head>
<body>
<div class="wrapper">
  <div class="card">
    <div class="header">
      <div class="logo">
        <div class="logo-inner">
          <div class="logo-icon">LP</div>
          <span class="logo-text">LinkedPost</span>
        </div>
      </div>
      <h1>Welcome aboard, ${name}!</h1>
      <p>Your LinkedIn content is about to run on autopilot.</p>
    </div>
    <div class="body">
      <p class="greeting">
        Hey ${name}, thanks for joining LinkedPost. You're one step away from publishing consistent LinkedIn content — without the daily effort. Here's how to get started:
      </p>
      <div class="steps">
        <div class="step clearfix">
          <div class="step-num">1</div>
          <div class="step-body">
            <h3>Connect your LinkedIn</h3>
            <p>Link your LinkedIn account so posts publish automatically. Without it, posts save as drafts only.</p>
          </div>
        </div>
        <div class="step clearfix">
          <div class="step-num">2</div>
          <div class="step-body">
            <h3>Add your AI API key</h3>
            <p>Connect Gemini, OpenAI, Claude, or Groq — your key is encrypted and never shared.</p>
          </div>
        </div>
        <div class="step clearfix">
          <div class="step-num">3</div>
          <div class="step-body">
            <h3>Create your topics</h3>
            <p>Tell us what you want to post about — your skills, experiences, or insights.</p>
          </div>
        </div>
        <div class="step clearfix">
          <div class="step-num">4</div>
          <div class="step-body">
            <h3>Set your schedule</h3>
            <p>Pick daily, every 2 days, weekly, or weekdays — at any time you choose.</p>
          </div>
        </div>
      </div>
      <div class="cta">
        <a href="${dashboardUrl}" class="btn">Go to Dashboard</a>
      </div>
      <div class="divider"></div>
      <div class="tip">
        <p><strong>Pro tip:</strong> Connect your LinkedIn account right after setup. Without it, generated posts will save as drafts and need manual publishing.</p>
      </div>
    </div>
    <div class="footer">
      <p>You received this because you signed up at <a href="${appUrl}">LinkedPost</a>.<br/>Questions? Reply to this email anytime.</p>
    </div>
  </div>
</div>
</body>
</html>`
})

 
// 2. POST FAILED EMAIL
 

export const postFailedEmailTemplate = (
  name: string,
  topicName: string,
  contentPreview: string,
  attemptedAt: string
) => ({
  subject: `Action required: Post failed to publish — ${topicName}`,
  text: `Hey ${name}, your post for topic "${topicName}" failed after 3 attempts. Go to your dashboard to publish it manually: ${dashboardUrl}/posts`,
  html: `
<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="UTF-8"/>
<meta name="viewport" content="width=device-width, initial-scale=1.0"/>
<title>Post Failed</title>
<style>
  * { margin: 0; padding: 0; box-sizing: border-box; }
  body { background: #0f0f0f; font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif; -webkit-text-size-adjust: 100%; }
  .wrapper { max-width: 600px; margin: 0 auto; padding: 32px 16px; }
  .card { background: #1a1a1a; border-radius: 16px; overflow: hidden; border: 1px solid #2a2a2a; }
  .header { background: linear-gradient(135deg, #7f1d1d 0%, #dc2626 100%); padding: 32px; }
  .logo { display: table; margin: 0 0 18px; }
  .logo-inner { display: table-row; }
  .logo-icon { display: table-cell; width: 36px; height: 36px; background: #fff; border-radius: 8px; text-align: center; vertical-align: middle; font-weight: 800; font-size: 16px; color: #dc2626; }
  .logo-text { display: table-cell; color: #fff; font-size: 18px; font-weight: 700; vertical-align: middle; padding-left: 10px; }
  .header-inner { overflow: hidden; }
  .alert-icon { float: left; width: 48px; height: 48px; background: rgba(255,255,255,0.15); border-radius: 50%; text-align: center; line-height: 48px; font-size: 22px; margin-right: 14px; }
  .header-text { margin-left: 62px; }
  .header-text h1 { color: #fff; font-size: 20px; font-weight: 700; margin-bottom: 4px; }
  .header-text p { color: rgba(255,255,255,0.75); font-size: 13px; }
  .body { padding: 32px; }
  .info-box { background: #111; border: 1px solid #2a2a2a; border-radius: 10px; padding: 16px; margin-bottom: 20px; }
  .info-row { padding: 8px 0; border-bottom: 1px solid #222; overflow: hidden; }
  .info-row:last-child { border-bottom: none; padding-bottom: 0; }
  .info-label { float: left; color: #666; font-size: 13px; }
  .info-value { text-align: right; color: #e5e5e5; font-size: 13px; font-weight: 500; }
  .status-badge { display: inline-block; background: #3d0f0f; color: #f87171; padding: 3px 10px; border-radius: 20px; font-size: 12px; font-weight: 600; }
  .content-preview { background: #111; border: 1px solid #2a2a2a; border-left: 3px solid #dc2626; border-radius: 0 10px 10px 0; padding: 14px 18px; margin-bottom: 20px; }
  .content-preview p { color: #888; font-size: 13px; line-height: 1.6; font-style: italic; word-break: break-word; }
  .message { color: #aaa; font-size: 14px; line-height: 1.7; margin-bottom: 24px; }
  .message strong { color: #e5e5e5; }
  .cta { text-align: center; margin-bottom: 24px; }
  .btn { display: inline-block; background: linear-gradient(135deg, #dc2626, #ef4444); color: #fff !important; text-decoration: none; padding: 13px 28px; border-radius: 8px; font-size: 15px; font-weight: 600; }
  .reasons { margin-bottom: 20px; }
  .reasons h3 { color: #e5e5e5; font-size: 14px; font-weight: 600; margin-bottom: 10px; }
  .reason { overflow: hidden; margin-bottom: 8px; }
  .reason-dot { float: left; width: 6px; height: 6px; background: #dc2626; border-radius: 50%; margin: 7px 10px 0 0; }
  .reason p { color: #888; font-size: 13px; line-height: 1.5; margin-left: 16px; }
  .footer { padding: 18px 32px; border-top: 1px solid #2a2a2a; text-align: center; }
  .footer p { color: #555; font-size: 12px; line-height: 1.6; }
  .footer a { color: #0077b5; text-decoration: none; }
  @media only screen and (max-width: 480px) {
    .wrapper { padding: 16px 12px !important; }
    .header { padding: 24px 20px !important; }
    .header-text h1 { font-size: 17px !important; }
    .body { padding: 24px 20px !important; }
    .footer { padding: 16px 20px !important; }
    .btn { display: block !important; text-align: center !important; }
    .info-label { float: none !important; display: block; margin-bottom: 2px; }
    .info-value { text-align: left !important; display: block; }
  }
</style>
</head>
<body>
<div class="wrapper">
  <div class="card">
    <div class="header">
      <div class="logo">
        <div class="logo-inner">
          <div class="logo-icon">LP</div>
          <span class="logo-text">LinkedPost</span>
        </div>
      </div>
      <div class="header-inner">
        <div class="alert-icon">⚠</div>
        <div class="header-text">
          <h1>Post failed to publish</h1>
          <p>All retry attempts exhausted — action required</p>
        </div>
      </div>
    </div>
    <div class="body">
      <div class="info-box">
        <div class="info-row">
          <span class="info-label">Topic</span>
          <span class="info-value">${topicName}</span>
        </div>
        <div class="info-row">
          <span class="info-label">Attempted</span>
          <span class="info-value">${attemptedAt}</span>
        </div>
        <div class="info-row">
          <span class="info-label">Retries</span>
          <span class="info-value">3 attempts</span>
        </div>
        <div class="info-row">
          <span class="info-label">Status</span>
          <span class="info-value"><span class="status-badge">Failed</span></span>
        </div>
      </div>
      <p style="color:#888;font-size:13px;margin-bottom:8px;font-weight:500;">Generated content (saved):</p>
      <div class="content-preview">
        <p>${contentPreview.slice(0, 200)}${contentPreview.length > 200 ? '...' : ''}</p>
      </div>
      <p class="message">
        Hey ${name}, your post was <strong>generated successfully</strong> and saved — but failed to publish to LinkedIn after 3 attempts. You can publish it manually from your dashboard with one click.
      </p>
      <div class="reasons">
        <h3>Common reasons for failure:</h3>
        <div class="reason"><div class="reason-dot"></div><p>LinkedIn token expired — reconnect your LinkedIn account</p></div>
        <div class="reason"><div class="reason-dot"></div><p>LinkedIn API rate limit — try publishing again in a few hours</p></div>
        <div class="reason"><div class="reason-dot"></div><p>Network error during publishing</p></div>
      </div>
      <div class="cta">
        <a href="${dashboardUrl}/posts" class="btn">Publish Now from Dashboard</a>
      </div>
    </div>
    <div class="footer">
      <p>LinkedPost • <a href="${dashboardUrl}">Dashboard</a></p>
    </div>
  </div>
</div>
</body>
</html>`
})

 
// 3. TOKEN EXPIRING SOON EMAIL
 

export const tokenExpiringSoonEmailTemplate = (
  name: string,
  daysLeft: number,
  expiryDate: string
) => ({
  subject: `Your LinkedIn token expires in ${daysLeft} days — renew now`,
  text: `Hey ${name}, your LinkedIn token expires in ${daysLeft} days on ${expiryDate}. Reconnect now to keep your posts running: ${settingsUrl}`,
  html: `
<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="UTF-8"/>
<meta name="viewport" content="width=device-width, initial-scale=1.0"/>
<title>LinkedIn Token Expiring Soon</title>
<style>
  * { margin: 0; padding: 0; box-sizing: border-box; }
  body { background: #0f0f0f; font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif; -webkit-text-size-adjust: 100%; }
  .wrapper { max-width: 600px; margin: 0 auto; padding: 32px 16px; }
  .card { background: #1a1a1a; border-radius: 16px; overflow: hidden; border: 1px solid #2a2a2a; }
  .header { background: linear-gradient(135deg, #78350f 0%, #f59e0b 100%); padding: 32px; }
  .logo { display: table; margin: 0 0 18px; }
  .logo-inner { display: table-row; }
  .logo-icon { display: table-cell; width: 36px; height: 36px; background: #fff; border-radius: 8px; text-align: center; vertical-align: middle; font-weight: 800; font-size: 16px; color: #f59e0b; }
  .logo-text { display: table-cell; color: #fff; font-size: 18px; font-weight: 700; vertical-align: middle; padding-left: 10px; }
  .header-inner { overflow: hidden; }
  .alert-icon { float: left; width: 48px; height: 48px; background: rgba(255,255,255,0.15); border-radius: 50%; text-align: center; line-height: 48px; font-size: 22px; margin-right: 14px; }
  .header-text { margin-left: 62px; }
  .header-text h1 { color: #fff; font-size: 20px; font-weight: 700; margin-bottom: 4px; }
  .header-text p { color: rgba(255,255,255,0.8); font-size: 13px; }
  .body { padding: 32px; }
  .countdown { background: #1f1500; border: 1px solid #f59e0b; border-radius: 12px; padding: 20px 16px; text-align: center; margin-bottom: 24px; }
  .countdown-number { font-size: 48px; font-weight: 800; color: #f59e0b; line-height: 1; }
  .countdown-label { color: #888; font-size: 14px; margin-top: 6px; }
  .expire-date { color: #f59e0b; font-size: 13px; margin-top: 8px; font-weight: 500; }
  .message { color: #aaa; font-size: 14px; line-height: 1.7; margin-bottom: 24px; }
  .message strong { color: #e5e5e5; }
  .impact-box { background: #111; border: 1px solid #2a2a2a; border-radius: 10px; padding: 16px; margin-bottom: 24px; }
  .impact-box h3 { color: #e5e5e5; font-size: 14px; font-weight: 600; margin-bottom: 12px; }
  .impact-item { overflow: hidden; margin-bottom: 8px; }
  .impact-item:last-child { margin-bottom: 0; }
  .x-icon { float: left; color: #f87171; font-weight: 700; font-size: 14px; margin-right: 8px; line-height: 1.5; }
  .impact-item p { color: #888; font-size: 13px; line-height: 1.5; margin-left: 18px; }
  .cta { text-align: center; margin-bottom: 12px; }
  .btn { display: inline-block; background: linear-gradient(135deg, #d97706, #f59e0b); color: #fff !important; text-decoration: none; padding: 13px 28px; border-radius: 8px; font-size: 15px; font-weight: 600; }
  .sub-note { text-align: center; color: #555; font-size: 12px; margin-bottom: 24px; }
  .footer { padding: 18px 32px; border-top: 1px solid #2a2a2a; text-align: center; }
  .footer p { color: #555; font-size: 12px; line-height: 1.6; }
  .footer a { color: #0077b5; text-decoration: none; }
  @media only screen and (max-width: 480px) {
    .wrapper { padding: 16px 12px !important; }
    .header { padding: 24px 20px !important; }
    .header-text h1 { font-size: 17px !important; }
    .body { padding: 24px 20px !important; }
    .footer { padding: 16px 20px !important; }
    .countdown-number { font-size: 40px !important; }
    .btn { display: block !important; text-align: center !important; }
  }
</style>
</head>
<body>
<div class="wrapper">
  <div class="card">
    <div class="header">
      <div class="logo">
        <div class="logo-inner">
          <div class="logo-icon">LP</div>
          <span class="logo-text">LinkedPost</span>
        </div>
      </div>
      <div class="header-inner">
        <div class="alert-icon">⏰</div>
        <div class="header-text">
          <h1>LinkedIn token expiring soon</h1>
          <p>Renew now to keep your posts running</p>
        </div>
      </div>
    </div>
    <div class="body">
      <div class="countdown">
        <div class="countdown-number">${daysLeft}</div>
        <div class="countdown-label">days remaining</div>
        <div class="expire-date">Expires on ${expiryDate}</div>
      </div>
      <p class="message">
        Hey ${name}, your LinkedIn access token expires in <strong>${daysLeft} days</strong>. Once it expires, LinkedPost won't be able to publish posts on your behalf until you reconnect.
      </p>
      <div class="impact-box">
        <h3>What happens if you don't renew:</h3>
        <div class="impact-item"><span class="x-icon">✕</span><p>Scheduled posts will fail and be saved as drafts</p></div>
        <div class="impact-item"><span class="x-icon">✕</span><p>Your automation will pause until reconnected</p></div>
        <div class="impact-item"><span class="x-icon">✕</span><p>You'll need to manually publish any pending posts</p></div>
      </div>
      <div class="cta">
        <a href="${settingsUrl}" class="btn">Reconnect LinkedIn Now</a>
      </div>
      <p class="sub-note">Takes less than 30 seconds — just click and approve</p>
    </div>
    <div class="footer">
      <p>LinkedPost • <a href="${dashboardUrl}">Dashboard</a></p>
    </div>
  </div>
</div>
</body>
</html>`
})


// 4. TOKEN EXPIRED EMAIL
 

export const tokenExpiredEmailTemplate = (
  name: string,
  expiredDate: string,
  activeTopics: number,
  pendingPosts: number
) => ({
  subject: 'Automation paused — LinkedIn token expired',
  text: `Hey ${name}, your LinkedIn token expired on ${expiredDate}. Your automation is paused. Reconnect now: ${settingsUrl}`,
  html: `
<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="UTF-8"/>
<meta name="viewport" content="width=device-width, initial-scale=1.0"/>
<title>LinkedIn Token Expired</title>
<style>
  * { margin: 0; padding: 0; box-sizing: border-box; }
  body { background: #0f0f0f; font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif; -webkit-text-size-adjust: 100%; }
  .wrapper { max-width: 600px; margin: 0 auto; padding: 32px 16px; }
  .card { background: #1a1a1a; border-radius: 16px; overflow: hidden; border: 1px solid #2a2a2a; }
  .header { background: #111; padding: 32px; border-bottom: 2px solid #dc2626; }
  .logo { display: table; margin: 0 0 20px; }
  .logo-inner { display: table-row; }
  .logo-icon { display: table-cell; width: 36px; height: 36px; background: #0077b5; border-radius: 8px; text-align: center; vertical-align: middle; font-weight: 800; font-size: 16px; color: #fff; }
  .logo-text { display: table-cell; color: #e5e5e5; font-size: 18px; font-weight: 700; vertical-align: middle; padding-left: 10px; }
  .status-banner { background: #1f0a0a; border: 1px solid #dc2626; border-radius: 10px; padding: 14px 16px; overflow: hidden; }
  .status-dot { float: left; width: 10px; height: 10px; background: #dc2626; border-radius: 50%; margin: 5px 12px 0 0; }
  .status-text { margin-left: 22px; }
  .status-text h2 { color: #f87171; font-size: 15px; font-weight: 700; margin-bottom: 2px; }
  .status-text p { color: #888; font-size: 13px; }
  .body { padding: 32px; }
  .message { color: #aaa; font-size: 14px; line-height: 1.7; margin-bottom: 24px; }
  .message strong { color: #e5e5e5; }
  .paused-box { background: #111; border: 1px solid #333; border-radius: 10px; padding: 16px; margin-bottom: 24px; }
  .paused-box h3 { color: #888; font-size: 12px; font-weight: 600; text-transform: uppercase; letter-spacing: 0.5px; margin-bottom: 12px; }
  .stat-row { overflow: hidden; padding: 8px 0; border-bottom: 1px solid #222; }
  .stat-row:last-child { border-bottom: none; padding-bottom: 0; }
  .stat-label { float: left; color: #666; font-size: 13px; }
  .stat-value { text-align: right; color: #e5e5e5; font-size: 13px; font-weight: 500; }
  .stat-paused { text-align: right; color: #f87171; font-size: 13px; font-weight: 600; }
  .steps { margin-bottom: 24px; }
  .steps h3 { color: #e5e5e5; font-size: 14px; font-weight: 600; margin-bottom: 14px; }
  .step { overflow: hidden; margin-bottom: 14px; }
  .step-num { float: left; width: 28px; height: 28px; background: #0077b5; border-radius: 50%; color: #fff; font-size: 13px; font-weight: 700; text-align: center; line-height: 28px; margin-right: 12px; }
  .step-body { margin-left: 40px; padding-top: 4px; }
  .step-body p { color: #888; font-size: 13px; line-height: 1.5; }
  .step-body strong { color: #e5e5e5; }
  .cta { text-align: center; margin-bottom: 24px; }
  .btn { display: inline-block; background: linear-gradient(135deg, #0077b5, #00a0dc); color: #fff !important; text-decoration: none; padding: 14px 32px; border-radius: 8px; font-size: 15px; font-weight: 600; }
  .resume-note { background: #0a1f0a; border: 1px solid #22c55e; border-radius: 10px; padding: 12px 16px; }
  .resume-note p { color: #86efac; font-size: 13px; line-height: 1.5; }
  .footer { padding: 18px 32px; border-top: 1px solid #2a2a2a; text-align: center; }
  .footer p { color: #555; font-size: 12px; line-height: 1.6; }
  .footer a { color: #0077b5; text-decoration: none; }
  @media only screen and (max-width: 480px) {
    .wrapper { padding: 16px 12px !important; }
    .header { padding: 24px 20px !important; }
    .body { padding: 24px 20px !important; }
    .footer { padding: 16px 20px !important; }
    .btn { display: block !important; text-align: center !important; }
    .stat-label { float: none !important; display: block; margin-bottom: 2px; }
    .stat-value, .stat-paused { text-align: left !important; display: block; }
  }
</style>
</head>
<body>
<div class="wrapper">
  <div class="card">
    <div class="header">
      <div class="logo">
        <div class="logo-inner">
          <div class="logo-icon">LP</div>
          <span class="logo-text">LinkedPost</span>
        </div>
      </div>
      <div class="status-banner">
        <div class="status-dot"></div>
        <div class="status-text">
          <h2>Automation paused — LinkedIn disconnected</h2>
          <p>Your LinkedIn token expired on ${expiredDate}</p>
        </div>
      </div>
    </div>
    <div class="body">
      <p class="message">
        Hey ${name}, your LinkedIn access token has expired. <strong>Your automation is currently paused</strong> — no posts will be published until you reconnect your LinkedIn account.
      </p>
      <div class="paused-box">
        <h3>Current status</h3>
        <div class="stat-row"><span class="stat-label">Automation</span><span class="stat-paused">Paused</span></div>
        <div class="stat-row"><span class="stat-label">Active topics</span><span class="stat-value">${activeTopics}</span></div>
        <div class="stat-row"><span class="stat-label">Pending posts</span><span class="stat-value">${pendingPosts}</span></div>
        <div class="stat-row"><span class="stat-label">Token expired</span><span class="stat-value">${expiredDate}</span></div>
      </div>
      <div class="steps">
        <h3>How to reconnect (30 seconds):</h3>
        <div class="step">
          <div class="step-num">1</div>
          <div class="step-body"><p>Go to <strong>Dashboard → Settings</strong></p></div>
        </div>
        <div class="step">
          <div class="step-num">2</div>
          <div class="step-body"><p>Click <strong>"Reconnect LinkedIn"</strong></p></div>
        </div>
        <div class="step">
          <div class="step-num">3</div>
          <div class="step-body"><p>Approve the permissions — automation <strong>resumes immediately</strong></p></div>
        </div>
      </div>
      <div class="cta">
        <a href="${settingsUrl}" class="btn">Reconnect LinkedIn</a>
      </div>
      <div class="resume-note">
        <p>Once reconnected, your schedule resumes automatically. Any failed posts can be published manually from the Posts page.</p>
      </div>
    </div>
    <div class="footer">
      <p>LinkedPost • <a href="${dashboardUrl}">Dashboard</a></p>
    </div>
  </div>
</div>
</body>
</html>`
})

export const postSuccessEmailTemplate = (
  name: string,
  topicName: string,
  postContent: string,
  publishedAt: string,
  postUrl?: string
) => ({
  subject: `✅ Post published successfully — ${topicName}`,
  text: `Hey ${name}, your post for topic "${topicName}" has been successfully published on LinkedIn at ${publishedAt}.${postUrl ? ` View it here: ${postUrl}` : ''}`,
  html: `
<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="UTF-8"/>
<meta name="viewport" content="width=device-width, initial-scale=1.0"/>
<title>Post Published</title>
<style>
  * { margin: 0; padding: 0; box-sizing: border-box; }
  body { background: #0f0f0f; font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif; -webkit-text-size-adjust: 100%; }
  .wrapper { max-width: 600px; margin: 0 auto; padding: 32px 16px; }
  .card { background: #1a1a1a; border-radius: 16px; overflow: hidden; border: 1px solid #2a2a2a; }
  .header { background: linear-gradient(135deg, #065f46 0%, #10b981 100%); padding: 32px; }
  .logo { display: table; margin: 0 0 18px; }
  .logo-inner { display: table-row; }
  .logo-icon { display: table-cell; width: 36px; height: 36px; background: #fff; border-radius: 8px; text-align: center; vertical-align: middle; font-weight: 800; font-size: 16px; color: #10b981; }
  .logo-text { display: table-cell; color: #fff; font-size: 18px; font-weight: 700; vertical-align: middle; padding-left: 10px; }
  .header-inner { overflow: hidden; }
  .success-icon { float: left; width: 48px; height: 48px; background: rgba(255,255,255,0.15); border-radius: 50%; text-align: center; line-height: 48px; font-size: 22px; margin-right: 14px; }
  .header-text { margin-left: 62px; }
  .header-text h1 { color: #fff; font-size: 20px; font-weight: 700; margin-bottom: 4px; }
  .header-text p { color: rgba(255,255,255,0.75); font-size: 13px; }
  .body { padding: 32px; }
  .info-box { background: #111; border: 1px solid #2a2a2a; border-radius: 10px; padding: 16px; margin-bottom: 20px; }
  .info-row { overflow: hidden; padding: 8px 0; border-bottom: 1px solid #222; }
  .info-row:last-child { border-bottom: none; padding-bottom: 0; }
  .info-label { float: left; color: #666; font-size: 13px; }
  .info-value { text-align: right; color: #e5e5e5; font-size: 13px; font-weight: 500; }
  .status-badge { display: inline-block; background: #064e3b; color: #34d399; padding: 3px 10px; border-radius: 20px; font-size: 12px; font-weight: 600; }
  .content-preview { background: #111; border: 1px solid #2a2a2a; border-left: 3px solid #10b981; border-radius: 0 10px 10px 0; padding: 14px 18px; margin-bottom: 20px; }
  .content-preview p { color: #888; font-size: 13px; line-height: 1.6; font-style: italic; word-break: break-word; }
  .message { color: #aaa; font-size: 14px; line-height: 1.7; margin-bottom: 24px; }
  .message strong { color: #e5e5e5; }
  .cta { text-align: center; margin-bottom: 24px; }
  .btn { display: inline-block; background: linear-gradient(135deg, #10b981, #34d399); color: #fff !important; text-decoration: none; padding: 13px 28px; border-radius: 8px; font-size: 15px; font-weight: 600; }
  .footer { padding: 18px 32px; border-top: 1px solid #2a2a2a; text-align: center; }
  .footer p { color: #555; font-size: 12px; line-height: 1.6; }
  .footer a { color: #0077b5; text-decoration: none; }
  @media only screen and (max-width: 480px) {
    .wrapper { padding: 16px 12px !important; }
    .header { padding: 24px 20px !important; }
    .header-text h1 { font-size: 17px !important; }
    .body { padding: 24px 20px !important; }
    .footer { padding: 16px 20px !important; }
    .btn { display: block !important; text-align: center !important; }
    .info-label { float: none !important; display: block; margin-bottom: 2px; }
    .info-value { text-align: left !important; display: block; }
  }
</style>
</head>
<body>
<div class="wrapper">
  <div class="card">
    <div class="header">
      <div class="logo">
        <div class="logo-inner">
          <div class="logo-icon">LP</div>
          <span class="logo-text">LinkedPost</span>
        </div>
      </div>
      <div class="header-inner">
        <div class="success-icon">✅</div>
        <div class="header-text">
          <h1>Post published successfully</h1>
          <p>Your content is now live on LinkedIn</p>
        </div>
      </div>
    </div>

    <div class="body">
      <div class="info-box">
        <div class="info-row">
          <span class="info-label">Topic</span>
          <span class="info-value">${topicName}</span>
        </div>
        <div class="info-row">
          <span class="info-label">Published at</span>
          <span class="info-value">${publishedAt}</span>
        </div>
        <div class="info-row">
          <span class="info-label">Status</span>
          <span class="info-value"><span class="status-badge">Published</span></span>
        </div>
      </div>

      <p style="color:#888;font-size:13px;margin-bottom:8px;font-weight:500;">Published content:</p>
      <div class="content-preview">
        <p>${postContent.slice(0, 200)}${postContent.length > 200 ? '...' : ''}</p>
      </div>

      <p class="message">
        Hey ${name}, your post has been <strong>successfully published</strong> and is now live on LinkedIn 🚀<br/>
        Sit back or jump in and start engaging with your audience.
      </p>

      ${
        postUrl
          ? `
      <div class="cta">
        <a href="${postUrl}" class="btn">View LinkedIn Post</a>
      </div>`
          : ''
      }

    </div>

    <div class="footer">
      <p>LinkedPost • <a href="${dashboardUrl}">Dashboard</a></p>
    </div>
  </div>
</div>
</body>
</html>`
})