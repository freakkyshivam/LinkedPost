import { Worker, type Job } from "bullmq";
import redis from "../../../config/redis.js";
import db from "../../../db/db.js";
import { users, user_preferences } from "../../../db/index.js";
import { eq } from "drizzle-orm";

import {
  sendGenerationFailureEmail,
  sendPostSuccessEmailV2,
  sendPostFailedEmailV2,
  sendReviewDraftEmailV2,
} from "../../../modules/notifications/services/v2/mail.service.js";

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
} from '../../../modules/notifications/services/v2/mail.service.js'
import logger from "../../../shared/logger/logger.js";
export interface BaseEmailJob {
  to: string;
  name: string;
}

export interface SecurityMeta {
  ip: string;
  device: string;
  time: string;
  location?: string;
}

export type EmailJobData =
  | (BaseEmailJob & { type: "generation_failed"; reason: string })
  // v2 post alert
  | (BaseEmailJob & {
      type: "post_failed_v2";
      contentPreview: string;
      attemptedAt: string;
    })
  | (BaseEmailJob & {
      type: "post_success_v2";
      contentPreview: string;
      publishedAt: string;
      postUrl: string;
    })

  // v2 alert jobs (no OTP, just notification + device meta) 
  | (BaseEmailJob & { type: "2fa_enabled_alert"; meta: SecurityMeta })
  | (BaseEmailJob & { type: "2fa_disabled_alert"; meta: SecurityMeta })
  | (BaseEmailJob & {
      type: "backup_code_generation_alert";
      meta: SecurityMeta;
    })
  | (BaseEmailJob & { type: "password_update_alert"; meta: SecurityMeta })
  | (BaseEmailJob & { type: "password_reset_alert"; meta: SecurityMeta })

  //v2 OTP jobs
  | (BaseEmailJob & { type: "password_set_otp"; otp: string })
  | (BaseEmailJob & { type: "backup_code_generation_otp"; otp: string })
  | (BaseEmailJob & { type: "password_reset_otp"; otp: string })
  | (BaseEmailJob & { type: "2fa_disabled_otp"; otp: string })

  //  v2 review draft
  | (BaseEmailJob & {
      type: "review_draft";
      contentPreview: string;
      generatedAt: string;
      reviewUrl: string;
    });

async function isEmailNotificationEnabled(email: string): Promise<boolean> {
  try {
    const [result] = await db
      .select({ enabled: user_preferences.email_notification_enabled })
      .from(users)
      .innerJoin(user_preferences, eq(user_preferences.user_id, users.id))
      .where(eq(users.email, email));
    
    return result ? result.enabled ?? true : true;
  } catch (error : any) {
    logger.error({module : "notification", worker : "email-send-v2", err : error.message}, "error checking email notification preference")
    return true;
  }
}

const emailWorkerV2 = new Worker<EmailJobData>(
  "email-queue-v2",
  async (job: Job<EmailJobData>) => {
    const { type, to, name } = job.data;

    if (["post_success_v2", "post_failed_v2", "generation_failed"].includes(type)) {
      const enabled = await isEmailNotificationEnabled(to);
      if (!enabled) {
        logger.warn({jobId : job.id, emailType : type, module : "notification", worker : "email-send-v2"}, 'skipping email because user notifications are disabled');
        return;
      }
    }

    logger.info({jobId : job.id, emailType : type , module : "notification", worker : "email-send-v2"}, "sending email")

    switch (job.data.type) {
      case "generation_failed":
        await sendGenerationFailureEmail(to, job.data.reason);
        break;

      case "post_failed_v2":
        await sendPostFailedEmailV2(
          name,
          to,
          job.data.contentPreview,
          job.data.attemptedAt,
        );
        break;

      case "post_success_v2":
        await sendPostSuccessEmailV2(
          name,
          to,
          job.data.contentPreview,
          job.data.publishedAt,
          job.data.postUrl,
        );
        break;

         //  v2 alerts 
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
        
              //   v2 OTPs 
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

              //   v2 review draft  
              case 'review_draft':
                await sendReviewDraftEmailV2(
                  name,
                  to,
                  job.data.contentPreview,
                  job.data.generatedAt,
                  job.data.reviewUrl,
                )
                break

      default: {
        logger.error({jobId : job.id, emailType : type , module : "notification", worker : "email-send-v2"}, 'unknown type email')
        throw new Error(`Unknown email type`);
      }
    }

  },
  { connection: redis },
);

emailWorkerV2.on("completed", (job) =>
  logger.info({jobId : job.id, emailType : job.data.type, module : "notification", worker : "email-send-v2"}, 'email sending job completed')
);
emailWorkerV2.on("failed", (job, err) =>
  
  logger.info({jobId : job?.id, emailType : job?.data.type, module : "notification", worker : "email-send-v2", err : err.message}, 'email sending job failed')
);

export default emailWorkerV2;
