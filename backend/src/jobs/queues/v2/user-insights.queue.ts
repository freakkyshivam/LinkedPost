import {  Queue } from "bullmq";
 
import redis from "../../../config/redis.js";
import type { InsightsJob } from "../../workers/v2/user-insights.worker.js";
import logger from "../../../shared/logger/logger.js";

export const insightsQueue = new Queue<InsightsJob>('user_insights',{
    connection : redis,
    defaultJobOptions : {
        attempts : 5,
        removeOnComplete : true,
        removeOnFail : false,
        backoff : {
            type : 'exponential'
        }
    },

})

insightsQueue.on("error", (err)=> {
    logger.error({ module: "automation", queue: "user_insights", err: err.message, stack: err.stack }, "user insights queue error")
})

logger.info({ module: "automation", queue: "user_insights" }, "user insights queue enabled")