 
 import {
    twoFaEnabledAlertTemplate,
    twoFaDisabledAlertTemplate,
    newBackupCodesAlertTemplate,
    newBackupCodesOtpTemplate,
    setPasswordOtpTemplate,
    disableTwoFaOtpTemplate,
    passwordUpdatedAlertTemplate,
    passwordResetAlertTemplate,
    passwordResetOtpTemplate
 } from '../../templates/v2/email.templates.js'
import transporter from '../../../../integrations/email/nodemailer.js';
import { env } from '../../../../config/env.js';
import { postFailedEmailTemplateV2 } from '../../templates/v2/post-failed.template.js';
import { postSuccessEmailTemplateV2 } from '../../templates/v2/post-success.template.js';
import { reviewDraftEmailTemplateV2 } from '../../templates/v2/review-draft.template.js';
import logger from '../../../../shared/logger/logger.js';

type metaI = {
    ip: string;
    device: string; 
    time: string; 
    location?: string 
}

// 1. Two-Factor Authentication ENABLED Alert
export const sendTwoFaEnabledAlertEmail = async(name : string, email : string, meta :metaI )=>{
const { subject, html, text } = twoFaEnabledAlertTemplate(name,meta);
  try {
   await transporter.sendMail({
    from: `"LinkedPost" <${env.SENDER_EMAIL}>`, 
      to : email,
      text,
      subject,
      html
    })
     logger.info({emailType : "two-fa-enabled-email", module : "notification", service : "email-service-v2"}, "two fa enabled email successfully sent")
  } catch (error : any) {
      logger.error({emailType : "two-fa-enabled-email", module : "notification", service : "email-service-v2", err : error.message}, "two fa enabled email sending error")
  }
}


// 2. Two-Factor Authentication DISABLED Alert

export const sendTwoFaDisabledAlertEmail = async(name : string, email : string, meta :metaI )=>{
const { subject, html, text } = twoFaDisabledAlertTemplate(name,meta);
  try {
   await transporter.sendMail({
    from: `"LinkedPost" <${env.SENDER_EMAIL}>`, 
      to : email,
      text,
      subject,
      html
    })
       logger.info({emailType : "two-fa-disabled-email", module : "notification", service : "email-service-v2"}, "two fa disabled email successfully sent")
  } catch (error : any) {
    logger.error({emailType : "two-fa-disabled-email", module : "notification", service : "email-service-v2", err : error.message}, "two fa disabled email sending error")
  }
}

// 3. New Backup Codes Generated — Alert (no OTP, just notification)

export const sendNewBackupCodesAlertEmail = async(name : string, email : string, meta :metaI )=>{
const { subject, html, text } = newBackupCodesAlertTemplate(name,meta);
  try {
   await transporter.sendMail({
    from: `"LinkedPost" <${env.SENDER_EMAIL}>`, 
      to : email,
      text,
      subject,
      html
    })
       logger.info({emailType : "new-backup-code-alert-email", module : "notification", service : "email-service-v2"}, "new backup code generated email successfully sent")
  } catch (error : any) {
     logger.error({emailType : "new-backup-code-alert-email", module : "notification", service : "email-service-v2", err : error.message}, "new backup code generated email sending error")
  }
}


// 4. Password Reset Alert (after reset completes)

export const sendPasswordResetAlertEmail = async(name : string, email : string, meta :metaI )=>{
const { subject, html, text } = passwordResetAlertTemplate(name,meta);
  try {
   await transporter.sendMail({
    from: `"LinkedPost" <${env.SENDER_EMAIL}>`, 
      to : email,
      text,
      subject,
      html
    })
       logger.info({emailType : "password-reset-alert-email", module : "notification", service : "email-service-v2"}, "password reset alert email successfully sent")
  } catch (error : any) {
     logger.error({emailType : "password-reset-alert-email", module : "notification", service : "email-service-v2", err : error.message}, "password reset alert email sending error")
  }
}


// 5. Password Updated Alert

export const sendPasswordUpdatedAlertEmail = async(name : string, email : string, meta :metaI )=>{
const { subject, html, text } = passwordUpdatedAlertTemplate(name,meta);
  try {
   await transporter.sendMail({
    from: `"LinkedPost" <${env.SENDER_EMAIL}>`, 
      to : email,
      text,
      subject,
      html
    })
       logger.info({emailType : "password-reset-alert-email", module : "notification", service : "email-service-v2"}, "password reset alert email successfully sent")
  } catch (error : any) {
     logger.error({emailType : "password-updated-alert-email", module : "notification", service : "email-service-v2", err : error.message}, "password updated alert email sending error")
  }
}



// 6. Set Password OTP

export const sendSetPasswordOtpEmail = async(name : string, email : string, otp:string )=>{
const { subject, html, text } = setPasswordOtpTemplate(name,otp);
  try {
   await transporter.sendMail({
    from: `"LinkedPost" <${env.SENDER_EMAIL}>`, 
      to : email,
      text,
      subject,
      html
    })
       logger.info({emailType : "set-password-otp-email", module : "notification", service : "email-service-v2"}, "set password  otp email successfully sent")
  } catch (error : any) {
     logger.error({emailType : "set-password-otp-email", module : "notification", service : "email-service-v2", err : error.message}, "set password otp email sending error")
  }
}


// 7. New Backup Codes Generation OTP


export const sendNewBackupCodesOtpEmail = async(name : string, email : string, otp:string )=>{
const { subject, html, text } = newBackupCodesOtpTemplate(name,otp);
  try {
   await transporter.sendMail({
    from: `"LinkedPost" <${env.SENDER_EMAIL}>`, 
      to : email,
      text,
      subject,
      html
    })
       logger.info({emailType : "new-backupcode-otp-email", module : "notification", service : "email-service-v2"}, "new backup code otp email successfully sent")
  } catch (error : any) {
     logger.error({emailType : "new-backupcode-otp-email", module : "notification", service : "email-service-v2", err : error.message}, "new backup code otp email sending error")
  }
}

// 8. Disable 2FA OTP

export const sendDisableTwoFaOtpEmail = async(name : string, email : string, otp:string )=>{
const { subject, html, text } = disableTwoFaOtpTemplate(name,otp);
  try {
   await transporter.sendMail({
    from: `"LinkedPost" <${env.SENDER_EMAIL}>`, 
      to : email,
      text,
      subject,
      html
    })
       logger.info({emailType : "2fa-disabled-otp-email", module : "notification", service : "email-service-v2"}, "2fa disabled otp email successfully sent")
  } catch (error : any) {
     logger.error({emailType : "2fa-disabled-otp-email", module : "notification", service : "email-service-v2", err : error.message}, "2fa disabled otp email sending error")
  }
}


// 9.Password Reset OTP

export const sendPasswordResetOtpEmail = async(name : string, email : string, otp:string )=>{
const { subject, html, text } = passwordResetOtpTemplate(name,otp);
  try {
   await transporter.sendMail({
    from: `"LinkedPost" <${env.SENDER_EMAIL}>`, 
      to : email,
      text,
      subject,
      html
    })
       logger.info({emailType : "password-reset-otp-email", module : "notification", service : "email-service-v2"}, "password reset otp email successfully sent")
  } catch (error : any) {
     logger.error({emailType : "password-reset-otp-email", module : "notification", service : "email-service-v2", err : error.message}, "password reset otp email sending error")
  }
}

// 10. Post Failed
export const sendPostFailedEmailV2 = async(name : string, email : string, content:string , attemptedAt: string)=>{
const { subject, html, text } = postFailedEmailTemplateV2(name,content,attemptedAt)
  try {
   await transporter.sendMail({
    from: `"LinkedPost" <${env.SENDER_EMAIL}>`, 
      to : email,
      text,
      subject,
      html
    })
       logger.info({emailType : "post-failed-v2-email", module : "notification", service : "email-service-v2"}, "post failed v2 email successfully sent")
  } catch (error : any) {
     logger.error({emailType : "post-failed-v2-email", module : "notification", service : "email-service-v2", err : error.message}, "post failed v2 email sending error")
  }
}


// 11 Post Success
export const sendPostSuccessEmailV2 = async(name : string, email : string, content:string , publishedAt: string, postUrl : string)=>{
const { subject, html, text } = postSuccessEmailTemplateV2(name,content,publishedAt, postUrl)

  try {
   await transporter.sendMail({
    from: `"LinkedPost" <${env.SENDER_EMAIL}>`, 
      to : email,
      text,
      subject,
      html
    })
       logger.info({emailType : "post-success-v2-email", module : "notification", service : "email-service-v2"}, "post success v2 email successfully sent")
  } catch (error : any) {
     logger.error({emailType : "post-success-v2-email", module : "notification", service : "email-service-v2", err : error.message}, "post success v2 email sending error")
  }
}

// 12. Review Draft
export const sendReviewDraftEmailV2 = async(name : string, email : string, content: string, generatedAt: string, reviewUrl: string)=>{
const { subject, html, text } = reviewDraftEmailTemplateV2(name, content, generatedAt, reviewUrl)
  try {
   await transporter.sendMail({
    from: `"LinkedPost" <${env.SENDER_EMAIL}>`, 
      to : email,
      text,
      subject,
      html
    })
       logger.info({emailType : "review-draft-email", module : "notification", service : "email-service-v2"}, "review draft email successfully sent")
  } catch (error : any) {
     logger.error({emailType : "review-draft-email", module : "notification", service : "email-service-v2", err : error.message}, "review draft email sending error")
  }
}

export async function sendGenerationFailureEmail(to: string, reason: string) {
  await transporter.sendMail({
    from: `"LinkedPost" <${env.SENDER_EMAIL}>`,
    to,
    subject: "LinkedPost could not generate your scheduled post",
    text: `Scheduled content generation failed. ${reason}\n\nReview your provider, key and model in API Keys before the next scheduled run.`,
  });
}
