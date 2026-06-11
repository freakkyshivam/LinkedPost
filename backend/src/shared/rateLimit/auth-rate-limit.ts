import rateLimit from 'express-rate-limit'

export const authRateLimit = rateLimit({
    windowMs: 15 * 60 * 1000, // 15 minutes
    max: 10, // 10 requests per window
    message: {
        success: false,
        msg: "Too many requests, please try again later"
    }
})