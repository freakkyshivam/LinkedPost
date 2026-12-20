 import { env } from "../../../../config/env.js"

const dashboardUrl = `${env.CLIENT_URL}/dashboard`
const securityUrl  = `${env.CLIENT_URL}/dashboard/settings`
const appUrl       = env.CLIENT_URL

// ─── Shared helpers ──────────────────────────────────────────────────────────

/** Inlined base CSS shared by every template */
const baseStyles = `
  * { margin: 0; padding: 0; box-sizing: border-box; }
  body { background: #0f0f0f; font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif; }
  .wrapper { max-width: 600px; margin: 0 auto; padding: 40px 20px; }
  .card { background: #1a1a1a; border-radius: 16px; overflow: hidden; border: 1px solid #2a2a2a; }
  .logo { display: inline-flex; align-items: center; gap: 10px; margin-bottom: 24px; }
  .logo-icon { width: 40px; height: 40px; background: #fff; border-radius: 8px; display: flex; align-items: center; justify-content: center; font-weight: 800; font-size: 18px; color: #0077b5; }
  .logo-text { color: #fff; font-size: 20px; font-weight: 700; letter-spacing: -0.3px; }
  .body { padding: 40px; }
  .greeting { color: #e5e5e5; font-size: 16px; line-height: 1.6; margin-bottom: 28px; }
  .cta { text-align: center; margin: 32px 0; }
  .btn { display: inline-block; color: #fff; text-decoration: none; padding: 14px 36px; border-radius: 8px; font-size: 15px; font-weight: 600; letter-spacing: 0.2px; }
  .btn-blue { background: linear-gradient(135deg, #0077b5, #00a0dc); }
  .btn-red  { background: linear-gradient(135deg, #c0392b, #e74c3c); }
  .btn-green{ background: linear-gradient(135deg, #1a7a4a, #27ae60); }
  .divider { height: 1px; background: #2a2a2a; margin: 28px 0; }
  .info-box { border-radius: 10px; padding: 16px 20px; margin-bottom: 24px; }
  .info-blue  { background: #0f2a3d; border: 1px solid #0077b5; }
  .info-red   { background: #2d0f0f; border: 1px solid #c0392b; }
  .info-yellow{ background: #2d270f; border: 1px solid #b8860b; }
  .info-green { background: #0f2d1a; border: 1px solid #1a7a4a; }
  .info-box p { font-size: 14px; line-height: 1.6; }
  .info-blue p   { color: #7ec8e3; } .info-blue strong   { color: #00a0dc; }
  .info-red p    { color: #e88; }    .info-red strong    { color: #e74c3c; }
  .info-yellow p { color: #e8d06a; } .info-yellow strong { color: #f0c040; }
  .info-green p  { color: #7ecba0; } .info-green strong  { color: #27ae60; }
  .otp-block { text-align: center; margin: 28px 0; }
  .otp-code { display: inline-block; background: #111; border: 2px dashed #0077b5; border-radius: 12px; padding: 18px 36px; font-size: 36px; font-weight: 800; letter-spacing: 10px; color: #00a0dc; font-family: 'Courier New', monospace; }
  .otp-expires { color: #555; font-size: 13px; margin-top: 10px; }
  .meta-table { width: 100%; border-collapse: collapse; margin-bottom: 24px; }
  .meta-table td { padding: 10px 0; border-bottom: 1px solid #222; font-size: 14px; vertical-align: top; }
  .meta-table td:first-child { color: #666; width: 130px; }
  .meta-table td:last-child { color: #ccc; }
  .backup-codes { display: flex; flex-wrap: wrap; gap: 10px; margin: 20px 0; }
  .backup-code { background: #111; border: 1px solid #333; border-radius: 6px; padding: 8px 14px; font-family: 'Courier New', monospace; font-size: 14px; font-weight: 700; color: #e5e5e5; letter-spacing: 2px; }
  .footer { padding: 24px 40px; border-top: 1px solid #2a2a2a; text-align: center; }
  .footer p { color: #555; font-size: 12px; line-height: 1.6; }
  .footer a { color: #0077b5; text-decoration: none; }
`;

/** Generates the standard header block */
function header(
  gradientFrom: string,
  gradientTo: string,
  icon: string,
  title: string,
  subtitle: string
) {
  return `
    <div style="background: linear-gradient(135deg, ${gradientFrom} 0%, ${gradientTo} 100%); padding: 40px 40px 32px; text-align: center;">
      <div class="logo">
        <div class="logo-icon">LP</div>
        <span class="logo-text">LinkedPost</span>
      </div>
      <div style="font-size: 40px; margin-bottom: 12px;">${icon}</div>
      <h1 style="color:#fff; font-size:26px; font-weight:700; line-height:1.3; margin-bottom:8px;">${title}</h1>
      <p style="color:rgba(255,255,255,0.8); font-size:15px;">${subtitle}</p>
    </div>`;
}

/** Standard footer */
const footer = `
  <div class="footer">
    <p>You received this security alert because you have an account at <a href="${appUrl}">LinkedPost</a>.<br/>
    Didn't do this? <a href="${securityUrl}">Secure your account</a> immediately or reply to this email.</p>
  </div>`;

/** Wraps content in the shared card/wrapper */
function wrap(headerHtml: string, bodyHtml: string) {
  return `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="UTF-8"/>
<meta name="viewport" content="width=device-width, initial-scale=1.0"/>
<style>${baseStyles}</style>
</head>
<body>
<div class="wrapper">
  <div class="card">
    ${headerHtml}
    <div class="body">${bodyHtml}</div>
    ${footer}
  </div>
</div>
</body>
</html>`;
}

// ─────────────────────────────────────────────────────────────────────────────
// 1. Two-Factor Authentication ENABLED Alert
// ─────────────────────────────────────────────────────────────────────────────
export const twoFaEnabledAlertTemplate = (
  name: string,
  meta: { ip: string; device: string; time: string; location?: string }
) => ({
  subject: "Two-factor authentication enabled on your account",
  text: `Hi ${name}, two-factor authentication has been successfully enabled on your LinkedPost account from ${meta.device} (${meta.ip}) at ${meta.time}. If this wasn't you, secure your account immediately: ${securityUrl}`,
  html: wrap(
    header("#1a7a4a", "#27ae60", "🔐", "Two-Factor Authentication Enabled", "Your account just got a lot more secure"),
    `
    <p class="greeting">Hi ${name}, two-factor authentication (2FA) has been successfully enabled on your LinkedPost account. Future logins will require a verification code in addition to your password.</p>

    <table class="meta-table">
      <tr><td>Device</td><td>${meta.device}</td></tr>
      <tr><td>IP Address</td><td>${meta.ip}</td></tr>
      <tr><td>Time</td><td>${meta.time}</td></tr>
      ${meta.location ? `<tr><td>Location</td><td>${meta.location}</td></tr>` : ""}
    </table>

    <div class="info-box info-green">
      <p><strong>What this means:</strong> Even if someone gets your password, they won't be able to log in without your authenticator app or backup codes.</p>
    </div>

    <div class="info-box info-yellow">
      <p><strong>⚠️ Didn't enable this yourself?</strong> Your account may be compromised. Change your password and disable 2FA immediately.</p>
    </div>

    <div class="cta">
      <a href="${securityUrl}" class="btn btn-blue">Review Security Settings</a>
    </div>`
  ),
});

// ─────────────────────────────────────────────────────────────────────────────
// 2. Two-Factor Authentication DISABLED Alert
// ─────────────────────────────────────────────────────────────────────────────
export const twoFaDisabledAlertTemplate = (
  name: string,
  meta: { ip: string; device: string; time: string; location?: string }
) => ({
  subject: "⚠️ Two-factor authentication disabled on your account",
  text: `Hi ${name}, two-factor authentication has been disabled on your LinkedPost account from ${meta.device} (${meta.ip}) at ${meta.time}. If this wasn't you, secure your account immediately: ${securityUrl}`,
  html: wrap(
    header("#8b1a1a", "#c0392b", "🔓", "Two-Factor Authentication Disabled", "Your account protection level has changed"),
    `
    <p class="greeting">Hi ${name}, two-factor authentication has been <strong style="color:#e74c3c;">disabled</strong> on your LinkedPost account. Your account now only requires a password to log in.</p>

    <table class="meta-table">
      <tr><td>Device</td><td>${meta.device}</td></tr>
      <tr><td>IP Address</td><td>${meta.ip}</td></tr>
      <tr><td>Time</td><td>${meta.time}</td></tr>
      ${meta.location ? `<tr><td>Location</td><td>${meta.location}</td></tr>` : ""}
    </table>

    <div class="info-box info-red">
      <p><strong>Security alert:</strong> Disabling 2FA significantly reduces your account security. Anyone with your password can now log in without a second verification step.</p>
    </div>

    <div class="info-box info-yellow">
      <p><strong>⚠️ Didn't do this yourself?</strong> Your account may be compromised. Change your password immediately and re-enable 2FA.</p>
    </div>

    <div class="cta">
      <a href="${securityUrl}" class="btn btn-red">Secure My Account</a>
    </div>`
  ),
});

// ─────────────────────────────────────────────────────────────────────────────
// 3. New Backup Codes Generated — Alert (no OTP, just notification)
// ─────────────────────────────────────────────────────────────────────────────
export const newBackupCodesAlertTemplate = (
  name: string,
  meta: { ip: string; device: string; time: string; location?: string }
) => ({
  subject: "New backup codes generated for your account",
  text: `Hi ${name}, new two-factor backup codes were generated for your LinkedPost account from ${meta.device} (${meta.ip}) at ${meta.time}. Your old backup codes are now invalid. If this wasn't you, secure your account: ${securityUrl}`,
  html: wrap(
    header("#0077b5", "#00a0dc", "🔑", "New Backup Codes Generated", "Your previous backup codes have been invalidated"),
    `
    <p class="greeting">Hi ${name}, new two-factor authentication backup codes were generated for your LinkedPost account. Your previous backup codes are now <strong style="color:#e74c3c;">permanently invalid</strong> and can no longer be used to access your account.</p>

    <table class="meta-table">
      <tr><td>Device</td><td>${meta.device}</td></tr>
      <tr><td>IP Address</td><td>${meta.ip}</td></tr>
      <tr><td>Time</td><td>${meta.time}</td></tr>
      ${meta.location ? `<tr><td>Location</td><td>${meta.location}</td></tr>` : ""}
    </table>

    <div class="info-box info-blue">
      <p><strong>Action required:</strong> Make sure you've saved your new backup codes somewhere safe — a password manager, printed paper, or encrypted note. Each code can only be used once.</p>
    </div>

    <div class="info-box info-yellow">
      <p><strong>⚠️ Didn't generate new codes?</strong> Someone may have accessed your account. Change your password and review active sessions immediately.</p>
    </div>

    <div class="cta">
      <a href="${securityUrl}" class="btn btn-blue">Review Security Settings</a>
    </div>`
  ),
});

// ─────────────────────────────────────────────────────────────────────────────
// 4. Password Reset Alert (after reset completes)
// ─────────────────────────────────────────────────────────────────────────────
export const passwordResetAlertTemplate = (
  name: string,
  meta: { ip: string; device: string; time: string; location?: string }
) => ({
  subject: "Your LinkedPost password has been reset",
  text: `Hi ${name}, your LinkedPost password was reset from ${meta.device} (${meta.ip}) at ${meta.time}. All previous sessions have been terminated. If this wasn't you, contact support immediately.`,
  html: wrap(
    header("#1a7a4a", "#27ae60", "✅", "Password Reset Successful", "You're back in — your account is secured"),
    `
    <p class="greeting">Hi ${name}, your LinkedPost password has been successfully reset. All active sessions on all devices have been signed out. Use your new password to log in.</p>

    <table class="meta-table">
      <tr><td>Device</td><td>${meta.device}</td></tr>
      <tr><td>IP Address</td><td>${meta.ip}</td></tr>
      <tr><td>Time</td><td>${meta.time}</td></tr>
      ${meta.location ? `<tr><td>Location</td><td>${meta.location}</td></tr>` : ""}
    </table>

    <div class="info-box info-green">
      <p><strong>What happened:</strong> All previous sessions were terminated. You'll need to log in again on every device using your new password.</p>
    </div>

    <div class="info-box info-yellow">
      <p><strong>Strengthen your security:</strong> If you haven't already, enable two-factor authentication to prevent unauthorized access even if your password is ever compromised again.</p>
    </div>

    <div class="cta">
      <a href="${dashboardUrl}" class="btn btn-green">Go to Dashboard</a>
    </div>`
  ),
});

// ─────────────────────────────────────────────────────────────────────────────
// 5. Password Updated Alert
// ─────────────────────────────────────────────────────────────────────────────
export const passwordUpdatedAlertTemplate = (
  name: string,
  meta: { ip: string; device: string; time: string; location?: string }
) => ({
  subject: "Your LinkedPost password was changed",
  text: `Hi ${name}, the password for your LinkedPost account was successfully changed from ${meta.device} (${meta.ip}) at ${meta.time}. If this wasn't you, reset your password immediately: ${appUrl}/reset-password`,
  html: wrap(
    header("#0077b5", "#00a0dc", "🔒", "Password Changed", "Your account password was successfully updated"),
    `
    <p class="greeting">Hi ${name}, the password for your LinkedPost account has been successfully changed. You may need to log in again on other devices.</p>

    <table class="meta-table">
      <tr><td>Device</td><td>${meta.device}</td></tr>
      <tr><td>IP Address</td><td>${meta.ip}</td></tr>
      <tr><td>Time</td><td>${meta.time}</td></tr>
      ${meta.location ? `<tr><td>Location</td><td>${meta.location}</td></tr>` : ""}
    </table>

    <div class="info-box info-blue">
      <p><strong>All good?</strong> No further action is needed. Your new password is active and all other sessions have been logged out for your security.</p>
    </div>

    <div class="info-box info-red">
      <p><strong>⚠️ Didn't change your password?</strong> Someone may have accessed your account. Reset your password immediately and enable 2FA.</p>
    </div>

    <div class="cta">
      <a href="${appUrl}/reset-password" class="btn btn-red">Reset Password Now</a>
    </div>`
  ),
});

// ─────────────────────────────────────────────────────────────────────────────
// 6. Set Password OTP
// ─────────────────────────────────────────────────────────────────────────────
export const setPasswordOtpTemplate = (name: string, otp: string) => ({
  subject: "Your verification code to set a password",
  text: `Hi ${name}, your LinkedPost verification code to set a password is: ${otp}. This code expires in 10 minutes. Do not share it with anyone.`,
  html: wrap(
    header("#0077b5", "#00a0dc", "🛡️", "Set Your Password", "Enter this code to continue"),
    `
    <p class="greeting">Hi ${name}, you requested to set a password for your LinkedPost account. Use the verification code below to proceed.</p>

    <div class="otp-block">
      <div class="otp-code">${otp}</div>
      <p class="otp-expires">⏱ Expires in <strong style="color:#e5e5e5;">10 minutes</strong></p>
    </div>

    <div class="info-box info-blue">
      <p><strong>How to use:</strong> Enter this code in the password setup screen. Once verified, you'll be prompted to create and confirm your new password.</p>
    </div>

    <div class="info-box info-red">
      <p><strong>Never share this code.</strong> LinkedPost support will never ask for your OTP. If you didn't request this, ignore this email — no changes will be made.</p>
    </div>`
  ),
});

// ─────────────────────────────────────────────────────────────────────────────
// 7. New Backup Codes Generation OTP
// ─────────────────────────────────────────────────────────────────────────────
export const newBackupCodesOtpTemplate = (name: string, otp: string) => ({
  subject: "Your verification code to generate new backup codes",
  text: `Hi ${name}, your LinkedPost verification code to generate new 2FA backup codes is: ${otp}. This code expires in 10 minutes. Do not share it with anyone.`,
  html: wrap(
    header("#0077b5", "#00a0dc", "🔑", "Generate New Backup Codes", "Verification required"),
    `
    <p class="greeting">Hi ${name}, you requested to generate new two-factor authentication backup codes. Enter the code below to confirm this action. <strong style="color:#e5e5e5;">Your existing backup codes will be permanently deleted.</strong></p>

    <div class="otp-block">
      <div class="otp-code">${otp}</div>
      <p class="otp-expires">⏱ Expires in <strong style="color:#e5e5e5;">10 minutes</strong></p>
    </div>

    <div class="info-box info-yellow">
      <p><strong>⚠️ Important:</strong> Once confirmed, all your current backup codes become invalid immediately. Make sure to save your new codes securely right after they're shown.</p>
    </div>

    <div class="info-box info-red">
      <p><strong>Didn't request this?</strong> Ignore this email. Your existing backup codes remain valid and no changes will be made to your account.</p>
    </div>`
  ),
});

// ─────────────────────────────────────────────────────────────────────────────
// 8. Disable 2FA OTP
// ─────────────────────────────────────────────────────────────────────────────
export const disableTwoFaOtpTemplate = (name: string, otp: string) => ({
  subject: "Verification code to disable two-factor authentication",
  text: `Hi ${name}, your LinkedPost code to disable 2FA is: ${otp}. This code expires in 10 minutes. Disabling 2FA will reduce your account security.`,
  html: wrap(
    header("#8b1a1a", "#c0392b", "⚠️", "Disable Two-Factor Auth", "This action will reduce your account security"),
    `
    <p class="greeting">Hi ${name}, you requested to disable two-factor authentication on your LinkedPost account. Enter the code below to confirm. Think carefully — disabling 2FA makes your account significantly more vulnerable.</p>

    <div class="otp-block">
      <div class="otp-code" style="border-color:#c0392b; color:#e74c3c;">${otp}</div>
      <p class="otp-expires">⏱ Expires in <strong style="color:#e5e5e5;">10 minutes</strong></p>
    </div>

    <div class="info-box info-red">
      <p><strong>Security warning:</strong> After disabling 2FA, anyone with your password alone can access your account. We strongly recommend keeping 2FA enabled.</p>
    </div>

    <div class="info-box info-blue">
      <p><strong>Didn't request this?</strong> Do not enter this code. Your 2FA remains active. Consider changing your password as someone may have attempted to access your account.</p>
    </div>

    <div class="cta">
      <a href="${securityUrl}" class="btn btn-blue">Review Security Settings</a>
    </div>`
  ),
});


// ─────────────────────────────────────────────────────────────────────────────
// 9.Password Reset OTP
// ─────────────────────────────────────────────────────────────────────────────
export const passwordResetOtpTemplate = (name: string, otp: string) => ({
  subject: "Your LinkedPost password reset code",
  text: `Hi ${name}, your LinkedPost password reset verification code is: ${otp}. This code expires in 10 minutes. If you didn't request this, you can safely ignore this email.`,
  html: `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="UTF-8"/>
<meta name="viewport" content="width=device-width, initial-scale=1.0"/>
<title>Reset Your Password</title>
<style>${baseStyles}</style>
</head>
<body>
<div class="wrapper">
  <div class="card">

    <!-- Header -->
    <div style="background: linear-gradient(135deg, #0077b5 0%, #00a0dc 100%); padding: 40px 40px 32px; text-align: center;">
      <div class="logo">
        <div class="logo-icon">LP</div>
        <span class="logo-text">LinkedPost</span>
      </div>
      <div style="font-size: 40px; margin-bottom: 12px;">🔐</div>
      <h1 style="color:#fff; font-size:26px; font-weight:700; line-height:1.3; margin-bottom:8px;">Reset Your Password</h1>
      <p style="color:rgba(255,255,255,0.8); font-size:15px;">Use the code below to verify it's really you</p>
    </div>

    <!-- Body -->
    <div class="body">
      <p class="greeting">Hi ${name}, we received a request to reset the password for your LinkedPost account. Enter the verification code below to proceed.</p>

      <!-- OTP -->
      <div class="otp-block">
        <div class="otp-code">${otp}</div>
        <p class="otp-expires">⏱ Expires in <strong style="color:#e5e5e5;">10 minutes</strong></p>
      </div>

      <div class="divider"></div>

      <div class="info-box info-blue">
        <p><strong>How to use:</strong> Enter this code on the password reset screen. You'll then be prompted to create and confirm your new password.</p>
      </div>

      <div class="info-box info-yellow">
        <p><strong>This code can only be used once</strong> and will expire after 10 minutes. If it expires, you can request a new one from the login page.</p>
      </div>

      <div class="info-box info-red">
        <p><strong>Didn't request a reset?</strong> Ignore this email — your password won't change and this code will expire automatically. If you're concerned, <a href="${securityUrl}" style="color:#e74c3c;">review your security settings</a>.</p>
      </div>
    </div>

    <!-- Footer -->
    <div class="footer">
      <p>You received this because a password reset was requested for your account at <a href="${appUrl}">LinkedPost</a>.<br/>
      Never share this code with anyone, including LinkedPost support.</p>
    </div>

  </div>
</div>
</body>
</html>`,
});