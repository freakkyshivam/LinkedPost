import rateLimit from 'express-rate-limit'

export const authRateLimit = rateLimit({
    windowMs: 15 * 60 * 1000, // 15 minutes
    max: 10, // 10 requests per window
    message: {
        success: false,
        msg: "Too many requests, please try again later"
    }
})

 
export const loginRateLimit = rateLimit({
    windowMs: 15 * 60 * 1000,
    max: 5, // sirf 5 attempts
     message: {
        success: false,
        msg: "Too many requests, please try again later"
    }
})

export const otpRateLimit = rateLimit({
    windowMs: 10 * 60 * 1000,
    max: 3, // sirf 3 attempts
     message: {
        success: false,
        msg: "Too many requests, please try again later"
    }
})
 
export const generalAuthRateLimit = rateLimit({
    windowMs: 15 * 60 * 1000,
    max: 20,
     message: {
        success: false,
        msg: "Too many requests, please try again later"
    }
})