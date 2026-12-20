import nodemailer from 'nodemailer';
import { env } from '../../config/env.js';
 

export const transporter = nodemailer.createTransport({
    host : "smtp-relay.brevo.com",
    port : 587,
    secure : false,
    auth  : {
        user : env.SMTP_USER,
        pass : env.SMTP_PASS
    }
})

export default transporter;