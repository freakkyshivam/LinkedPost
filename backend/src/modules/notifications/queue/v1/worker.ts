import { Worker, type Job } from 'bullmq'
import redis from '../../../../config/redis.js'
import {
  sendWelcomeEmail,
  sendPostFailedEmail,
  sendTokenExpiringSoonEmail,
  sendTokenExpiredEmail,
  sendPostSuccessEmail
} from '../../service/v1/mail.service.js'

import {
  sendTwoFaEnabledAlertEmail,
  sendTwoFaDisabledAlertEmail,
  sendNewBackupCodesAlertEmail,
  sendPasswordUpdatedAlertEmail,
  sendPasswordResetAlertEmail,
  sendDisableTwoFaOtpEmail,
  sendNewBackupCodesOtpEmail,
  sendPasswordResetOtpEmail,
  sendSetPasswordOtpEmail
} from '../../service/v2/mail.v2.service.js'

// ─────────────────────────────────────────────────────────────────────────────
// Shared base — every job has these
// ─────────────────────────────────────────────────────────────────────────────
interface BaseEmailJob {
  to: string
  name: string
}

// ─────────────────────────────────────────────────────────────────────────────
// Meta payload reused by all "alert" jobs that include device/IP info
// ─────────────────────────────────────────────────────────────────────────────
export interface SecurityMeta {
  ip: string
  device: string
  time: string
  location?: string
}

 
export type EmailJobData =
  // ── v1 jobs ──────────────────────────────────────────────────────────────
  | (BaseEmailJob & { type: 'welcome' })

  | (BaseEmailJob & {
      type: 'post_failed'
      topicName: string
      contentPreview: string
      attemptedAt: string
    })

  | (BaseEmailJob & {
      type: 'token_expiring'
      daysLeft: number
      expiryDate: string
    })

  | (BaseEmailJob & {
      type: 'token_expired'
      expiredDate: string
      activeTopics: number
      pendingPosts: number
    })

  | (BaseEmailJob & {
      type: 'post_success'
      topicName: string
      contentPreview: string
      publishedAt: string
      postUrl?: string
    })

  // ── v2 alert jobs (no OTP, just notification + device meta) ──────────────
  | (BaseEmailJob & { type: '2fa_enabled_alert';          meta: SecurityMeta })
  | (BaseEmailJob & { type: '2fa_disabled_alert';         meta: SecurityMeta })
  | (BaseEmailJob & { type: 'backup_code_generation_alert'; meta: SecurityMeta })
  | (BaseEmailJob & { type: 'password_update_alert';      meta: SecurityMeta })
  | (BaseEmailJob & { type: 'password_reset_alert';       meta: SecurityMeta })

  // ── v2 OTP jobs ───────────────────────────────────────────────────────────
  | (BaseEmailJob & { type: 'password_set_otp';           otp: string })
  | (BaseEmailJob & { type: 'backup_code_generation_otp'; otp: string })
  | (BaseEmailJob & { type: 'password_reset_otp';         otp: string })
  | (BaseEmailJob & { type: '2fa_disabled_otp';           otp: string })

// ─────────────────────────────────────────────────────────────────────────────
// Worker
// ─────────────────────────────────────────────────────────────────────────────
const emailWorker = new Worker<EmailJobData>(
  'email-send',
  async (job: Job<EmailJobData>) => {
    const { type, to, name } = job.data

    console.log(`📧 Sending ${type} email to ${to}`)

    switch (job.data.type) {
      // ── v1 ────────────────────────────────────────────────────────────────
      case 'welcome':
        await sendWelcomeEmail(name, to)
        break

      case 'post_failed':
        await sendPostFailedEmail(name, to, job.data.topicName, job.data.contentPreview, job.data.attemptedAt)
        break

      case 'token_expiring':
        await sendTokenExpiringSoonEmail(name, to, job.data.daysLeft, job.data.expiryDate)
        break

      case 'token_expired':
        await sendTokenExpiredEmail(name, to, job.data.expiredDate, job.data.activeTopics, job.data.pendingPosts)
        break

      case 'post_success':
        await sendPostSuccessEmail(name, to, job.data.topicName, job.data.contentPreview, job.data.publishedAt, job.data.postUrl)
        break

      // ── v2 alerts ─────────────────────────────────────────────────────────
      case '2fa_enabled_alert':
        await sendTwoFaEnabledAlertEmail(name, to, job.data.meta)
        break

      case '2fa_disabled_alert':
        await sendTwoFaDisabledAlertEmail(name, to, job.data.meta)
        break

      case 'backup_code_generation_alert':
        await sendNewBackupCodesAlertEmail(name, to, job.data.meta)
        break

      case 'password_update_alert':
        await sendPasswordUpdatedAlertEmail(name, to, job.data.meta)
        break

      case 'password_reset_alert':
        await sendPasswordResetAlertEmail(name, to, job.data.meta)
        break

      // ── v2 OTPs ───────────────────────────────────────────────────────────
      case 'password_set_otp':
        await sendSetPasswordOtpEmail(name, to, job.data.otp)
        break

      case 'backup_code_generation_otp':
        await sendNewBackupCodesOtpEmail(name, to, job.data.otp)
        break

      case 'password_reset_otp':
        await sendPasswordResetOtpEmail(name, to, job.data.otp)
        break

      case '2fa_disabled_otp':
        await sendDisableTwoFaOtpEmail(name, to, job.data.otp)
        break

      default: {
        const _exhaustive: never = job.data
        throw new Error(`Unknown email type: ${(_exhaustive as EmailJobData).type}`)
      }
    }

    console.log(`✅ ${type} email sent to ${to}`)
  },
  { connection: redis }
)

emailWorker.on('completed', (job) => console.log(`✅ Email job ${job.id} completed`))
emailWorker.on('failed', (job, err) => console.error(`🔴 Email job ${job?.id} failed:`, err.message))

export default emailWorker