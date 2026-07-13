import { tryCatch, Worker, type Job } from "bullmq";
import redis from "../../../../../config/redis.js";

import { saveUserInsights } from "../../../service/insights/insights.service.js";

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

    try {
      await saveUserInsights(user_id, {
        generated_content,
        edited_content,
        published_content,
      });
    } catch (error) {
      console.error("User insights job error ", error);
    }
  },
  {
    connection: redis,
  },
);

insightsWorker.on("completed", (job) => {
  console.log(`User insights job ${job.id} completed`);
});

insightsWorker.on("failed", async (job, err) => {
  console.error(`
        User insights job ${job?.id} failed,
        attempt : ${job?.attemptsMade},
        error : ${err.message}
        `);
});
