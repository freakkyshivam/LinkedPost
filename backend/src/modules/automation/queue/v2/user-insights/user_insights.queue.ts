import {  Queue } from "bullmq";
 
import redis from "../../../../../config/redis.js";
import type { InsightsJob } from "./user_insights.worker.js";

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
    console.log("User insights queue error")
})

console.log("User insights queue is enabled")