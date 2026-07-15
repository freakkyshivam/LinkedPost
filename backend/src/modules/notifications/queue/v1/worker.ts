import { Worker, type Job } from 'bullmq'
import redis from '../../../../config/redis.js'
import db from '../../../../db/db.js'
import { users, user_preferences } from '../../../../db/index.js'
import { eq } from 'drizzle-orm'
import {
  sendWelcomeEmail,
  sendPostFailedEmail,
  sendTokenExpiringSoonEmail,
  sendTokenExpiredEmail,
  sendPostSuccessEmail
} from '../../service/v1/mail.service.js'


// Shared base — every job has these
interface BaseEmailJob {
  to: string
  name: string
}

// Meta payload reused by all "alert" jobs that include device/IP info

export interface SecurityMeta {
  ip: string
  device: string
  time: string
  location?: string
}

 
export type EmailJobData =
  // ── v1 jobs 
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

async function isEmailNotificationEnabled(email: string): Promise<boolean> {
  try {
    const [result] = await db
      .select({ enabled: user_preferences.email_notification_enabled })
      .from(users)
      .innerJoin(user_preferences, eq(user_preferences.user_id, users.id))
      .where(eq(users.email, email));
    
    return result ? result.enabled ?? true : true;
  } catch (error) {
    console.error("Error checking email notification preference:", error);
    return true;
  }
}

// Worker
const emailWorker = new Worker<EmailJobData>(
  'email-send',
  async (job: Job<EmailJobData>) => {
    const { type, to, name } = job.data

    if (['post_success', 'post_failed', 'token_expiring', 'token_expired'].includes(type)) {
      const enabled = await isEmailNotificationEnabled(to);
      if (!enabled) {
        console.log(`Soft-cancelled: Skipping ${type} email to ${to} because user notifications are disabled`);
        return;
      }
    }

    console.log(`📧 Sending ${type} email to ${to}`)

    switch (job.data.type) {
      // v1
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