import { Worker, type Job } from 'bullmq'
import redis from '../../../../config/redis.js'
 
import {sendPostSuccessEmailV2, sendPostFailedEmailV2} from '../../service/v2/mail.v2.service.js'

 

 
interface BaseEmailJob {
  to: string
  name: string,
  type : "post_success_v2"  |  "post_failed_v2"
}

 
 
const emailWorkerV2 = new Worker(
  'email-queue-v2',
  async (job: Job) => {
    const { type, to, name } = job.data

    console.log(`📧 Sending ${type} email to ${to}`)

    switch (job.data.type) {
     

      case 'post_failed_v2':
        await sendPostFailedEmailV2(name, to, job.data.contentPreview, job.data.attemptedAt)
        break
 
 
      case 'post_success_v2':
        await sendPostSuccessEmailV2(name, to, job.data.contentPreview, job.data.publishedAt, job.data.postUrl)
        break

        

      default: {
        throw new Error(`Unknown email type`)
      }
    }

    console.log(`✅ ${type} email sent to ${to}`)
  },
  { connection: redis }
)

emailWorkerV2.on('completed', (job) => console.log(`✅ Email job ${job.id} completed`))
emailWorkerV2.on('failed', (job, err) => console.error(`🔴 Email job ${job?.id} failed:`, err.message))

export default emailWorkerV2