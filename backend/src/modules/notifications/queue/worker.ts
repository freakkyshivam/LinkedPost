
import { Worker, type Job } from 'bullmq'
import redis from '../../../config/redis.js'
import {
  sendWelcomeEmail,
  sendPostFailedEmail,
  sendTokenExpiringSoonEmail,
  sendTokenExpiredEmail,
  sendPostSuccessEmail
} from '../service/mail.service.js'

export type EmailJobType =
  | 'welcome'
  | 'post_failed'
  | 'token_expiring'
  | 'token_expired'
  | 'post_success'

export interface EmailJobData {
  type:          EmailJobType
  to:            string
  name:          string
  // post_failed
  topicName?:    string
  contentPreview?: string
  attemptedAt?:  string
  // token_expiring
  daysLeft?:     number
  expiryDate?:   string
  // token_expired
  expiredDate?:  string
  activeTopics?: number
  pendingPosts?: number,
  publishedAt?: string,
  postUrl ?: string
}

const emailWorker = new Worker<EmailJobData>(
  'email-send',
  async (job: Job<EmailJobData>) => {
    const { type, to, name } = job.data

    console.log(`📧 Sending ${type} email to ${to}`)

    switch (type) {
      case 'welcome':
        await sendWelcomeEmail(name, to)
        break

      case 'post_failed':
        await sendPostFailedEmail(
          name, to,
          job.data.topicName!,
          job.data.contentPreview!,
          job.data.attemptedAt!
        )
        break

      case 'token_expiring':
        await sendTokenExpiringSoonEmail(
          name, to,
          job.data.daysLeft!,
          job.data.expiryDate!
        )
        break

      case 'token_expired':
        await sendTokenExpiredEmail(
          name, to,
          job.data.expiredDate!,
          job.data.activeTopics!,
          job.data.pendingPosts!
        )
        break

        case 'post_success':
          await sendPostSuccessEmail(
            name,
            to,
            job.data.topicName!,
            job.data.contentPreview!,
            job.data.publishedAt!,
            job.data.postUrl
          )
          break

      default:
        throw new Error(`Unknown email type: ${type}`)
    }

    console.log(`✅ ${type} email sent to ${to}`)
  },
  { connection: redis }
)

emailWorker.on('completed', (job) => console.log(`✅ Email job ${job.id} completed`))
emailWorker.on('failed', (job, err) => console.error(`🔴 Email job ${job?.id} failed:`, err.message))

export default emailWorker