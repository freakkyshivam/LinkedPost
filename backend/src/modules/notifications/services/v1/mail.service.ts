import {
  welcomeEmailTemplate,
  postFailedEmailTemplate,
  tokenExpiringSoonEmailTemplate,
  tokenExpiredEmailTemplate,
  postSuccessEmailTemplate
} from '../../templates/v1/email.templates.js'
import transporter from '../../../../integrations/email/nodemailer.js';
import { env } from '../../../../config/env.js';
import logger from '../../../../shared/logger/logger.js';


export const sendWelcomeEmail = async(name : string, email : string)=>{
const { subject, html, text } = welcomeEmailTemplate(name);
  try {
   await transporter.sendMail({
    from: `"LinkedPost" <${env.SENDER_EMAIL}>`, 
      to : email,
      text,
      subject,
      html
    })
    logger.info({emailType : "welcome-email", module : "notification", service : "email-service-v1"}, "welcome email successfully sent")
  } catch (error : any) {
    logger.error({emailType : "welcome-email", module : "notification", service : "email-service-v1", err : error.message}, "welcome email sending error")
  }
}

export const sendPostFailedEmail = async (name : string,email : string, topicName : string, contentPreview : string, attemptedAt : string )=>{
const { subject, html, text } = postFailedEmailTemplate(
  name, topicName, contentPreview, attemptedAt
);
try {
   await transporter.sendMail({
    from: `"LinkedPost" <${env.SENDER_EMAIL}>`, 
      to : email,
      text,
      subject,
      html
    })
     logger.info({emailType : "post-failed-email", module : "notification", service : "email-service-v1"}, "post failed email successfully sent")
  } catch (error : any) {
     logger.error({emailType : "post-failed-email", module : "notification", service : "email-service-v1", err : error.message}, "post failed email sending error")
  }

}

export const sendTokenExpiringSoonEmail = async (name : string, email : string, daysLeft : number, expiredDate : string)=>{
const { subject, html, text } = tokenExpiringSoonEmailTemplate(name, daysLeft, expiredDate)
try {
   await transporter.sendMail({
    from: `"LinkedPost" <${env.SENDER_EMAIL}>`, 
      to : email,
      text,
      subject,
      html
    })
     logger.info({emailType : "token-expiring-soon-email", module : "notification", service : "email-service-v1"}, "token expiring soon email successfully sent")
  } catch (error : any) {
      logger.error({emailType : "token-expiring-soong-email", module : "notification", service : "email-service-v1", err : error.message}, "token expiring email sending error")
  }
}

export const sendTokenExpiredEmail = async (name : string, email : string, expiredDate : string, activeTopics : number, pendingPosts : number)=>{
const { subject, html, text } = tokenExpiredEmailTemplate(name, expiredDate, activeTopics, pendingPosts);
try {
   await transporter.sendMail({
    from: `"LinkedPost" <${env.SENDER_EMAIL}>`, 
      to : email,
      text,
      subject,
      html
    })
     logger.info({emailType : "token-expired-email", module : "notification", service : "email-service-v1"}, "token expired email successfully sent")
  } catch (error : any) {
      logger.error({emailType : "token-expired-email", module : "notification", service : "email-service-v1", err : error.message}, "token expired email sending error")
  }
}

export const sendPostSuccessEmail =  async (
  name : string, 
  email : string,
  topicName : string,
  postContent : string, 
  publishedAt : string,
  postUrl ?: string
)=>{
    const {subject,html,text} = postSuccessEmailTemplate(name,topicName,postContent, publishedAt,postUrl);
    try {
      await transporter.sendMail({
    from: `"LinkedPost" <${env.SENDER_EMAIL}>`, 
      to : email,
      text,
      subject,
      html
    })

     logger.info({emailType : "post-success-email", module : "notification", service : "email-service-v1"}, "post success email successfully sent")
    } catch (error : any) {
        logger.error({emailType : "post-success-email", module : "notification", service : "email-service-v1", err : error.message}, "post success email sending error")
    }
}

 

