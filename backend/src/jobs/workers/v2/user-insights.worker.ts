import {  Worker, type Job } from "bullmq";
import redis from "../../../config/redis.js";
import logger from "../../../shared/logger/logger.js";

import { saveUserInsights } from "../../../modules/automation/services/insights.service.js";

export interface InsightsJob {
    user_id : string,
    generated_content : string,
    edited_content : string,
    published_content : string
}

export const insightsWorker = new Worker(
  "user_insights",
  async (job: Job<InsightsJob>) => {
    const { user_id, generated_content, edited_content, published_content } =
      job.data;

      logger.info({jobId : job.id, userId : user_id, module : "automation", worker : "user_insights"}, "user insights job started")

    try {
      await saveUserInsights(user_id, {
        generated_content,
        edited_content,
        published_content,
      });
      logger.info({jobId : job.id, userId : user_id, module : "automation", worker : "user_insights"}, "user insights inserted")
    } catch (err : any) {
      logger.error({jobId : job.id, userId : user_id, module : "automation", worker : "user_insights", err : err.message}, "user insights inserting error")
      throw err;
    }
  },
  {
    connection: redis,
  },
);

insightsWorker.on("completed", (job) => {
  logger.info({jobId : job.id, userId : job?.data?.user_id, module : "automation", worker : "user_insights"}, "user insights job completed")
});

insightsWorker.on("failed", async (job, err) => {
        logger.error({jobId : job?.id,
          attemptMade : job?.attemptsMade,
          userId : job?.data?.user_id,
          module : "automation",
          worker : "user_insights",
          err : err.message
        })
});
