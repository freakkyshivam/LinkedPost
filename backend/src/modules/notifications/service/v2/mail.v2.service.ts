 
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
 } from '../../template/v2/email.templates.v2.js'
import transporter from '../../../../config/nodemailer.js';
import { env } from '../../../../config/env.js';

type metaI = {
    ip: string;
    device: string; 
    time: string; 
    location?: string 
}

// ─────────────────────────────────────────────────────────────────────────────
// 1. Two-Factor Authentication ENABLED Alert
// ─────────────────────────────────────────────────────────────────────────────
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
  } catch (error) {
    console.error("Two factor enabled alert email sending error ", error)
  }
}


// ─────────────────────────────────────────────────────────────────────────────
// 2. Two-Factor Authentication DISABLED Alert
// ─────────────────────────────────────────────────────────────────────────────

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
  } catch (error) {
    console.error("Two factor disabled alert email sending error ", error)
  }
}

// ─────────────────────────────────────────────────────────────────────────────
// 3. New Backup Codes Generated — Alert (no OTP, just notification)
// ─────────────────────────────────────────────────────────────────────────────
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
  } catch (error) {
    console.error("New backupcode alert email sending error ", error)
  }
}

// ─────────────────────────────────────────────────────────────────────────────
// 4. Password Reset Alert (after reset completes)
// ─────────────────────────────────────────────────────────────────────────────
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
  } catch (error) {
    console.error("New backupcode alert email sending error ", error)
  }
}


// ─────────────────────────────────────────────────────────────────────────────
// 5. Password Updated Alert
// ─────────────────────────────────────────────────────────────────────────────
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
  } catch (error) {
    console.error("New backupcode alert email sending error ", error)
  }
}



// ─────────────────────────────────────────────────────────────────────────────
// 6. Set Password OTP
// ─────────────────────────────────────────────────────────────────────────────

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
  } catch (error) {
    console.error("Set password otp email sending error ", error)
  }
}

// ─────────────────────────────────────────────────────────────────────────────
// 7. New Backup Codes Generation OTP
// ─────────────────────────────────────────────────────────────────────────────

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
  } catch (error) {
    console.error("New backup codes otp email sending error ", error)
  }
}

// ─────────────────────────────────────────────────────────────────────────────
// 8. Disable 2FA OTP
// ─────────────────────────────────────────────────────────────────────────────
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
  } catch (error) {
    console.error("Disabled two FA otp email sending error ", error)
  }
}

// ─────────────────────────────────────────────────────────────────────────────
// 9.Password Reset OTP
// ─────────────────────────────────────────────────────────────────────────────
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
  } catch (error) {
    console.error("Disabled two FA otp email sending error ", error)
  }
}
