import * as Sentry from '@sentry/node'
import { env } from './env.js'

console.log(env.SENTRY_DSN);


Sentry.init({
    dsn : env.SENTRY_DSN,
      environment: process.env.NODE_ENV || "development",
    tracesSampleRate : 0.1
})