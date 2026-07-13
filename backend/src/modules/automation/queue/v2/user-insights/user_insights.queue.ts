import { Queue } from "bullmq";
import redis from "../../../../../config/redis.js";

export const insightsQueue = new Queue('insights_queue',{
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